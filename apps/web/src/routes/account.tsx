import { FormEvent, useState } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/api/client';
import { roleLabel, useAuth } from '@/auth';
import { accountLabel } from '@/lib/account-label';
import { Button, Card, Field, InlineError, Page, PageHeader } from '@/components/ui';

export const Route = createFileRoute('/account')({
  component: AccountPage,
});

function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const changeMutation = useMutation({
    mutationFn: () => api.post('/auth/password', { currentPassword, newPassword }),
    onSuccess: () => {
      setCurrentPassword('');
      setNewPassword('');
    },
  });
  const revokeMutation = useMutation({
    mutationFn: () => api.post('/auth/revoke-sessions'),
    onSuccess: async () => {
      await logout();
      await navigate({ to: '/login' });
    },
  });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    changeMutation.mutate();
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Аккаунт"
        title={user ? accountLabel(user) : 'Профиль'}
        description={user ? `${user.email} · роль: ${roleLabel(user.role)}.` : undefined}
      />
      <Card className="max-w-md">
        <form onSubmit={handleSubmit}>
          <Field label="Текущий пароль">
            <input
              className="field"
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
            />
          </Field>
          <Field label="Новый пароль" hint="Не короче 8 символов. Остальные сессии закроются.">
            <input
              className="field"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
            />
          </Field>
          {changeMutation.isError ? (
            <InlineError>{(changeMutation.error as Error).message}</InlineError>
          ) : null}
          {changeMutation.isSuccess ? (
            <p className="mt-3 text-sm text-forest-700">Пароль обновлён.</p>
          ) : null}
          <Button
            type="submit"
            className="mt-4"
            disabled={!currentPassword || newPassword.length < 8 || changeMutation.isPending}
          >
            Сменить пароль
          </Button>
        </form>
        <Button
          variant="secondary"
          className="mt-4"
          onClick={() => revokeMutation.mutate()}
          disabled={revokeMutation.isPending}
        >
          Выйти на всех устройствах
        </Button>
      </Card>
    </Page>
  );
}
