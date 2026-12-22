import { FormEvent, useState } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import { roleLabel, useAuth, type UserRole } from '@/auth';
import { Button, Card, Field, InlineError, Page, PageHeader, StatusMessage } from '@/components/ui';

export const Route = createFileRoute('/invite/$token')({
  component: InvitePage,
});

function InvitePage() {
  const { token } = Route.useParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const preview = useQuery({
    queryKey: ['invite', token],
    queryFn: () =>
      api.get('/invites/preview', { params: { token } }).then(
        (response) => response.data as { role: UserRole; expiresAt: string },
      ),
  });
  const acceptMutation = useMutation({
    mutationFn: () => api.post('/invites/accept', { token, username, password }),
    onSuccess: async () => {
      await login(username, password);
      await navigate({ to: '/' });
    },
  });

  if (preview.isLoading) {
    return <StatusMessage title="Проверяем приглашение…" />;
  }

  if (preview.error) {
    return (
      <StatusMessage
        title="Приглашение недействительно"
        description={(preview.error as Error).message}
      />
    );
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    acceptMutation.mutate();
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Доступ"
        title="Приглашение на кухню"
        description={`Роль: ${roleLabel(preview.data?.role ?? 'GUEST')}. Придумайте логин и пароль.`}
      />
      <Card className="max-w-md">
        <form onSubmit={handleSubmit}>
          <Field label="Логин">
            <input
              className="field"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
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
          {acceptMutation.isError ? (
            <InlineError>{(acceptMutation.error as Error).message}</InlineError>
          ) : null}
          <Button
            type="submit"
            className="mt-4"
            disabled={!username || password.length < 8 || acceptMutation.isPending}
          >
            Войти на кухню
          </Button>
        </form>
      </Card>
    </Page>
  );
}
