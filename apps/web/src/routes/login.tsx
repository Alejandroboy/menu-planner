import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { FormEvent, useState } from 'react';
import { useAuth } from '@/auth';
import { Button, Card, Field, Page, PageHeader } from '@/components/ui';

export const Route = createFileRoute('/login')({
  component: LoginPage,
});

function LoginPage() {
  const { login, loginError, isLoggingIn, authenticated } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      await login(password);
      await navigate({ to: '/' });
    } catch {
      // Error text comes from auth state.
    }
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Доступ"
        title={authenticated ? 'Вы уже вошли' : 'Вход'}
        description="Просмотр открыт всем. Чтобы менять рецепты, планы и продукты, нужен пароль."
      />
      <Card className="max-w-md">
        <form onSubmit={handleSubmit}>
          <Field label="Пароль">
            <input
              className="field"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          {loginError ? <p className="mt-3 text-sm text-clay-600">{loginError}</p> : null}
          <Button type="submit" className="mt-6" disabled={!password || isLoggingIn}>
            {isLoggingIn ? 'Входим…' : 'Войти'}
          </Button>
        </form>
      </Card>
    </Page>
  );
}
