# Деплой в продакшен (VPS + Docker Compose)

Архитектура: один сервер, `docker compose`, 4 контейнера:

- **caddy** — единственный, кто слушает 80/443 снаружи. Терминирует TLS
  (автоматический Let's Encrypt), проксирует `/api/*` → `api`, всё
  остальное → `web`.
- **web** — статическая сборка React/Vite, раздаётся nginx.
- **api** — NestJS, слушает только внутри docker-сети (не публикуется наружу).
- **db** — Postgres 16, тоже только внутри docker-сети.

## 0. Требования

- VPS (Ubuntu/Debian) с публичным IP.
- Домен, A-запись которого указывает на IP сервера.
- Установлены Docker + Docker Compose plugin (`docker compose version`).
- Открыты порты 80 и 443 в firewall (ufw/security group). 5432/3000 наружу
  **не** открывать — они и так не публикуются в `docker-compose.prod.yml`.

## 1. Разместить код на сервере

```bash
git clone <url-репозитория> menu-planner
cd menu-planner
```

(или просто `rsync`/`scp` текущей копии — ключевое, чтобы на сервере был
актуальный `docker-compose.prod.yml`, `Caddyfile`, `apps/*/Dockerfile`).

## 2. Настроить переменные окружения

```bash
cp .env.production.example .env
```

Заполнить в `.env`:

- `POSTGRES_PASSWORD` — сгенерировать случайный, например `openssl rand -base64 24`.
- `AUTH_USERNAME` — имя первого админа в шапке, по умолчанию `admin`.
- `AUTH_EMAIL` — почта основателя для входа. Если пусто, берётся `ACME_EMAIL`.
- `AUTH_PASSWORD` — пароль этого админа. После первого запуска людей добавляют в интерфейсе.
- `DOMAIN` — реальный домен (должен уже резолвиться на сервер).
- `ACME_EMAIL` — почта для Let's Encrypt (уведомления об истечении и т.п.).

`VITE_API_URL=/api` трогать не нужно — именно он заставляет фронтенд ходить
на `/api` того же домена, который Caddy проксирует на `api`.

## 3. Собрать и поднять

На ~1 GB VPS собирай через скрипт с `BUILDKIT_MAX_PARALLELISM=1`, иначе
параллельный `yarn`/Vite легко уводит хост в OOM:

```bash
chmod +x scripts/build-prod.sh
./scripts/build-prod.sh
docker compose -f docker-compose.prod.yml up -d
```

(`docker compose ... build` без скрипта допустим на машине ≥2 GB RAM.)

При старте `api`-контейнер сам прогоняет `prisma migrate deploy` перед
запуском (это уже встроено в `apps/api/Dockerfile`), так что схема применится
автоматически.

Проверить:

```bash
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs -f api
docker compose -f docker-compose.prod.yml logs -f caddy   # следить за выпуском TLS-сертификата
curl -fsS https://<DOMAIN>/api/health
```

Через 10-30 секунд сайт должен открыться по `https://<DOMAIN>`.

## 4. (опционально) Засеять базу начальными данными

Образ `api` в продакшене не содержит `ts-node`/`psql`, поэтому
`yarn prisma:seed` там не запустить напрямую. Проще прогнать `seed.sql`
через контейнер `db`:

```bash
docker compose -f docker-compose.prod.yml exec -T db \
  sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < apps/api/prisma/seed.sql
```

(одинарные кавычки важны: переменные раскрываются внутри контейнера `db`,
где они заданы из `.env`, а не в shell хоста).

## 5. Обновление после деплоя новой версии

```bash
git pull
./scripts/build-prod.sh
docker compose -f docker-compose.prod.yml up -d
```

Старые неиспользуемые образы можно почистить: `docker image prune -f`.

## 6. Бэкапы базы

```bash
docker compose -f docker-compose.prod.yml exec -T db \
  sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > backup-$(date +%F).sql
```

Стоит повесить это в cron на сервере и копировать дампы за пределы сервера
(S3/другой хост) — локальный дамп не защищает от потери самого сервера.

## 7. Автоочистка диска

На маленьком VPS (~15 GB) место быстро съедают Docker build cache, journald
и логи. Скрипт `scripts/cleanup-disk.sh` чистит безопасное:

- `docker builder prune` / dangling images
- journald до 100 MB
- старые atop-логи, apt cache, ротированные `*.gz`

Поставить weekly cron (от root):

```bash
chmod +x scripts/cleanup-disk.sh
crontab -l 2>/dev/null | grep -v cleanup-disk.sh | {
  cat
  echo '0 3 * * 0 /root/menu-planner/scripts/cleanup-disk.sh >> /var/log/menu-planner-cleanup.log 2>&1'
} | crontab -
```

Путь к скрипту поправь, если репозиторий лежит не в `/root/menu-planner`.

## 8. Память (~1 GB VPS)

В `docker-compose.prod.yml` стоят лимиты под хост ~1 GB:

| сервис | mem_limit | доп. тюнинг |
|--------|-----------|-------------|
| db     | 256 MB    | `shared_buffers=64MB`, `max_connections=50` |
| api    | 256 MB    | `NODE_OPTIONS=--max-old-space-size=192` |
| web    | 64 MB     | nginx static |
| caddy  | 96 MB     | TLS + proxy |

Сумма лимитов ~672 MB, остальное — ядро, Docker daemon, page cache.

Если при сборке или под нагрузкой снова уходит в swap/OOM — в панели
хостинга (Selectel и т.п.) увеличь RAM до **2 GB**. Лимиты выше можно
тогда поднять (db/api по 512 MB).

## Примечания

- CORS на api выставлен в `https://${DOMAIN}` (см. `docker-compose.prod.yml`)
  — это защита на случай, если кто-то решит достучаться до `api` напрямую
  в будущем; при проксировании через один домен он не критичен, но лучше
  иметь корректное значение.
- В `Caddyfile` включены только HTTP/1.1 и HTTP/2 (без HTTP/3) — на 1 GB VPS
  QUIC часто не поднимает UDP-буферы и рвёт загрузку ассетов.
- `encode` в Caddy и gzip в nginx выключены: на этом 1 GB VPS сжатие через
  reverse_proxy периодически обрывает крупные JS (~20–24 KB) и оставляет
  пустой SPA. У proxy к web стоит `flush_interval -1`.
- Если понадобится несколько окружений (staging/prod), проще всего
  скопировать `docker-compose.prod.yml` + свой `.env` в отдельную директорию
  на том же или другом сервере.
