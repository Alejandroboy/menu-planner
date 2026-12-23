import { FormEvent, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { roleLabel, useAuth, type UserRole } from '@/auth';
import { Button, Card, Field, InlineError, Page, PageHeader, StatusMessage } from '@/components/ui';

type KitchenPerson = {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  disabled: boolean;
};

type PlatformKitchen = {
  id: number;
  name: string;
  createdAt: string;
  users: KitchenPerson[];
};

type PromoCode = {
  id: number;
  code: string;
  maxUses: number;
  usedCount: number;
  disabled: boolean;
  note: string | null;
};

export const Route = createFileRoute('/platform')({
  component: PlatformPage,
});

function PlatformPage() {
  const { isPlatformAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [code, setCode] = useState('');
  const [maxUses, setMaxUses] = useState('1');
  const [note, setNote] = useState('');
  const [resetUserId, setResetUserId] = useState<number | null>(null);
  const [resetPassword, setResetPassword] = useState('');

  const kitchensQuery = useQuery({
    queryKey: ['platform-kitchens'],
    queryFn: () =>
      api.get('/platform/kitchens').then((response) => response.data as PlatformKitchen[]),
    enabled: isPlatformAdmin,
  });
  const promosQuery = useQuery({
    queryKey: ['platform-promos'],
    queryFn: () => api.get('/platform/promos').then((response) => response.data as PromoCode[]),
    enabled: isPlatformAdmin,
  });
  const createPromo = useMutation({
    mutationFn: () =>
      api.post('/platform/promos', {
        code: code.trim() || undefined,
        maxUses: Number(maxUses) || 1,
        note: note.trim() || undefined,
      }),
    onSuccess: async () => {
      setCode('');
      setNote('');
      setMaxUses('1');
      await queryClient.invalidateQueries({ queryKey: ['platform-promos'] });
    },
  });
  const revokePromo = useMutation({
    mutationFn: (id: number) => api.patch(`/platform/promos/${id}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['platform-promos'] });
    },
  });
  const resetMutation = useMutation({
    mutationFn: () =>
      api.post(`/platform/users/${resetUserId}/password`, { password: resetPassword }),
    onSuccess: () => {
      setResetUserId(null);
      setResetPassword('');
    },
  });

  if (!isPlatformAdmin) {
    return (
      <StatusMessage title="Недостаточно прав" description="Площадку видит только суперадмин." />
    );
  }

  function handleCreate(event: FormEvent) {
    event.preventDefault();
    createPromo.mutate();
  }

  function handleReset(event: FormEvent) {
    event.preventDefault();
    resetMutation.mutate();
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Площадка"
        title="Кухни и коды"
        description="Выпуск и гашение промокодов, список кухонь и ручной сброс пароля. Писем на этом этапе нет."
      />

      <Card className="mb-6 max-w-xl">
        <h2 className="font-display text-2xl">Промокоды</h2>
        <form onSubmit={handleCreate}>
          <Field label="Код" hint="Если пусто, код сгенерируется сам.">
            <input
              className="field"
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
          </Field>
          <Field label="Сколько кухонь">
            <input
              className="field"
              type="number"
              min={1}
              value={maxUses}
              onChange={(event) => setMaxUses(event.target.value)}
            />
          </Field>
          <Field label="Заметка">
            <input
              className="field"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </Field>
          {createPromo.isError ? (
            <InlineError>{(createPromo.error as Error).message}</InlineError>
          ) : null}
          <Button type="submit" className="mt-4" disabled={createPromo.isPending}>
            Выпустить код
          </Button>
        </form>
        <ul className="mt-4 space-y-2">
          {(promosQuery.data ?? []).map((promo) => (
            <li key={promo.id} className="flex items-center justify-between gap-2 text-sm">
              <span>
                {promo.code} · {promo.usedCount}/{promo.maxUses}
                {promo.disabled ? ' · погашен' : ''}
                {promo.note ? ` · ${promo.note}` : ''}
              </span>
              {promo.disabled ? null : (
                <Button variant="secondary" onClick={() => revokePromo.mutate(promo.id)}>
                  Погасить
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <ul className="grid gap-3">
        {(kitchensQuery.data ?? []).map((kitchen) => (
          <li key={kitchen.id}>
            <Card>
              <h2 className="font-display text-2xl">{kitchen.name}</h2>
              <p className="mt-1 text-sm text-muted">
                Кухня {kitchen.id} · {new Date(kitchen.createdAt).toLocaleDateString('ru-RU')}
              </p>
              <ul className="mt-4 space-y-3">
                {kitchen.users.map((person) => (
                  <li
                    key={person.id}
                    className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span className="text-sm">
                      {person.username} · {person.email} · {roleLabel(person.role)}
                      {person.disabled ? ' · отключён' : ''}
                    </span>
                    <Button variant="secondary" onClick={() => setResetUserId(person.id)}>
                      Сбросить пароль
                    </Button>
                  </li>
                ))}
              </ul>
            </Card>
          </li>
        ))}
      </ul>

      {resetUserId ? (
        <Card className="mt-6 max-w-md">
          <form onSubmit={handleReset}>
            <Field label="Новый пароль" hint="Не короче 8 символов. Старые сессии закроются.">
              <input
                className="field"
                type="password"
                value={resetPassword}
                onChange={(event) => setResetPassword(event.target.value)}
              />
            </Field>
            {resetMutation.isError ? (
              <InlineError>{(resetMutation.error as Error).message}</InlineError>
            ) : null}
            {resetMutation.isSuccess ? (
              <p className="mt-3 text-sm text-forest-700">Пароль обновлён.</p>
            ) : null}
            <div className="mt-4 flex gap-2">
              <Button type="submit" disabled={resetPassword.length < 8 || resetMutation.isPending}>
                Сохранить пароль
              </Button>
              <Button type="button" variant="secondary" onClick={() => setResetUserId(null)}>
                Отмена
              </Button>
            </div>
          </form>
        </Card>
      ) : null}
    </Page>
  );
}
