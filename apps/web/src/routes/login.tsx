import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { FormEvent, useEffect, useState } from 'react';
import { useAuth } from '@/auth';
import { Button, Card, Field, Page, PageHeader } from '@/components/ui';

export const Route = createFileRoute('/login')({
  component: LoginPage,
});

function LoginPage() {
  const { login, loginError, isLoggingIn, authenticated } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (authenticated) {
      void navigate({ to: '/' });
    }
  }, [authenticated, navigate]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      await login(email, password);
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
        description="Каталог, планы и закупка открываются после входа. Первый админ входит почтой кухни; старый логин ещё принимается."
      />
      <Card className="max-w-md">
        <form onSubmit={handleSubmit}>
          <Field label="Почта">
            <input
              className="field"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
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
          <Button type="submit" className="mt-6" disabled={!email || !password || isLoggingIn}>
            {isLoggingIn ? 'Входим…' : 'Войти'}
          </Button>
        </form>
        <p className="mt-4 text-sm text-muted">
          Есть промокод?{' '}
          <Link to="/register" className="font-semibold text-forest-700">
            Зарегистрировать кухню
          </Link>
        </p>
      </Card>
    </Page>
  );
}
