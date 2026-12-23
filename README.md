# Menu Planner

## Быстрый старт

```bash
# 1. Поднять PostgreSQL
docker compose up -d

# 2. Настроить окружение
cp apps/api/.env.example apps/api/.env

# 3. Установить зависимости
yarn install

# 4. Накатить схему и залить данные
cd apps/api
yarn prisma:migrate
yarn prisma:seed
cd ../..

# 5. Запустить
yarn dev
# API  → http://localhost:3000/api
# Docs → http://localhost:3000/api/docs
# Health → http://localhost:3000/api/health
# Web  → http://localhost:5173
```

## Стек

| Слой        | Технология                    |
| ----------- | ----------------------------- |
| Backend     | NestJS + Express              |
| ORM         | Prisma                        |
| База данных | PostgreSQL 16                 |
| Frontend    | React + Vite + TanStack Query |
| Стили       | Tailwind CSS                  |
| Монорепо    | Yarn Workspaces               |

## Структура

```
menu-planner/
├── apps/
│   ├── api/           # NestJS backend
│   │   ├── prisma/    # schema.prisma + seed.sql
│   │   └── src/
│   └── web/           # React frontend
│       └── src/
├── docker-compose.yml # PostgreSQL
└── packages/          # shared пакеты (по необходимости)
```

## Скрипты

```bash
yarn dev          # api + web одновременно
yarn lint:fix     # автофикс ESLint
yarn format       # prettier по всему репо
yarn typecheck    # проверка типов
yarn test         # unit-тесты api и web
yarn test:api     # API-интеграция с локальной БД
yarn test:smoke   # смок по уже запущенным localhost:3000 и :5173
yarn test:e2e     # Playwright e2e
yarn test:all     # unit + API + смок + e2e
```

Смок и e2e рассчитаны на локальный стек (`docker compose up -d` и `yarn dev`). Первый вход: почта из `AUTH_EMAIL` (или старый логин `admin`) и пароль из `apps/api/.env`. Каталог закрыт без сессии. Pre-push гоняет `lint`, `typecheck` и unit-тесты. CI на GitHub Actions повторяет эти три проверки, гоняет API-интеграцию на Postgres и отдельно поднимает API с Vite для smoke и Playwright e2e.
