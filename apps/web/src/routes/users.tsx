import { FormEvent, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { roleLabel, useAuth, type UserRole } from '@/auth';
import { Button, Card, Field, InlineError, Page, PageHeader, StatusMessage } from '@/components/ui';

type KitchenUser = {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  disabled: boolean;
};

const roles: UserRole[] = ['ADMIN', 'COOK', 'SHOPPER', 'GUEST'];

export const Route = createFileRoute('/users')({
  component: UsersPage,
});

function UsersPage() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/users').then((response) => response.data as KitchenUser[]),
    enabled: isAdmin,
  });
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('COOK');
  const [inviteRole, setInviteRole] = useState<UserRole>('COOK');
  const [inviteLink, setInviteLink] = useState('');

  const createMutation = useMutation({
    mutationFn: () => api.post('/users', { username, email, password, role }),
    onSuccess: async () => {
      setUsername('');
      setEmail('');
      setPassword('');
      await queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, ...payload }: { id: number; role?: UserRole; disabled?: boolean }) =>
      api.patch(`/users/${id}`, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
  const revokeMutation = useMutation({
    mutationFn: (id: number) => api.post(`/users/${id}/revoke-sessions`),
  });
  const invitesQuery = useQuery({
    queryKey: ['invites'],
    queryFn: () =>
      api.get('/invites').then(
        (response) =>
          response.data as Array<{ id: number; role: UserRole; expiresAt: string }>,
      ),
    enabled: isAdmin,
  });
  const inviteMutation = useMutation({
    mutationFn: () => api.post('/invites', { role: inviteRole, days: 7 }),
    onSuccess: async (response) => {
      const token = (response.data as { token: string }).token;
      setInviteLink(`${window.location.origin}/invite/${token}`);
      await queryClient.invalidateQueries({ queryKey: ['invites'] });
    },
  });
  const revokeInviteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/invites/${id}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['invites'] });
    },
  });

  if (!isAdmin) {
    return (
      <StatusMessage title="Недостаточно прав" description="Список людей видит только админ." />
    );
  }

  if (usersQuery.isLoading) {
    return <StatusMessage title="Загружаем пользователей…" />;
  }

  if (usersQuery.error) {
    return (
      <StatusMessage title="Не удалось загрузить людей" description={usersQuery.error.message} />
    );
  }

  function handleCreate(event: FormEvent) {
    event.preventDefault();
    createMutation.mutate();
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Админ"
        title="Люди"
        description="Повар меняет каталог, закупщик и гость только смотрят."
      />

      <Card className="mb-6 max-w-xl">
        <form onSubmit={handleCreate}>
          <Field label="Имя">
            <input
              className="field"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </Field>
          <Field label="Почта">
            <input
              className="field"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Field label="Пароль" hint="Не короче 8 символов.">
            <input
              className="field"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          <Field label="Роль">
            <select
              className="field"
              value={role}
              onChange={(event) => setRole(event.target.value as UserRole)}
            >
              {roles.map((item) => (
                <option key={item} value={item}>
                  {roleLabel(item)}
                </option>
              ))}
            </select>
          </Field>
          {createMutation.isError ? (
            <InlineError>{(createMutation.error as Error).message}</InlineError>
          ) : null}
          <Button
            type="submit"
            className="mt-4"
            disabled={!username || !email || password.length < 8 || createMutation.isPending}
          >
            Добавить
          </Button>
        </form>
      </Card>

      <Card className="mb-6 max-w-xl">
        <h2 className="font-display text-2xl">Приглашение</h2>
        <p className="mt-2 text-sm text-muted">
          Ссылка действует 7 дней. Человек сам задаёт имя, почту и пароль.
        </p>
        <Field label="Роль">
          <select
            className="field"
            value={inviteRole}
            onChange={(event) => setInviteRole(event.target.value as UserRole)}
          >
            {roles.map((item) => (
              <option key={item} value={item}>
                {roleLabel(item)}
              </option>
            ))}
          </select>
        </Field>
        {inviteMutation.isError ? (
          <InlineError>{(inviteMutation.error as Error).message}</InlineError>
        ) : null}
        <Button className="mt-2" onClick={() => inviteMutation.mutate()} disabled={inviteMutation.isPending}>
          Создать ссылку
        </Button>
        {inviteLink ? (
          <p className="mt-3 break-all text-sm">
            {inviteLink}
          </p>
        ) : null}
        <ul className="mt-4 space-y-2">
          {(invitesQuery.data ?? []).map((invite) => (
            <li key={invite.id} className="flex items-center justify-between gap-2 text-sm">
              <span>
                {roleLabel(invite.role)} · до {new Date(invite.expiresAt).toLocaleDateString('ru-RU')}
              </span>
              <Button variant="secondary" onClick={() => revokeInviteMutation.mutate(invite.id)}>
                Отозвать
              </Button>
            </li>
          ))}
        </ul>
      </Card>

      {updateMutation.isError ? (
        <InlineError>{(updateMutation.error as Error).message}</InlineError>
      ) : null}

      <ul className="grid gap-3">
        {(usersQuery.data ?? []).map((user) => (
          <li key={user.id}>
            <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold">{user.username}</p>
                <p className="text-sm text-muted">
                  {user.email} · {roleLabel(user.role)}
                  {user.disabled ? ' · отключён' : ''}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  className="field"
                  value={user.role}
                  onChange={(event) =>
                    updateMutation.mutate({ id: user.id, role: event.target.value as UserRole })
                  }
                >
                  {roles.map((item) => (
                    <option key={item} value={item}>
                      {roleLabel(item)}
                    </option>
                  ))}
                </select>
                <Button
                  variant="secondary"
                  onClick={() => updateMutation.mutate({ id: user.id, disabled: !user.disabled })}
                >
                  {user.disabled ? 'Включить' : 'Отключить'}
                </Button>
                <Button variant="secondary" onClick={() => revokeMutation.mutate(user.id)}>
                  Сбросить вход
                </Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </Page>
  );
}
