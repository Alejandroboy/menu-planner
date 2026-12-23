import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { FormEvent, useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { useAuth } from '@/auth';
import { Button, Card, Field, InlineError, Page, PageHeader } from '@/components/ui';

export const Route = createFileRoute('/register')({
  component: RegisterPage,
});

function RegisterPage() {
  const { authenticated } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [kitchenName, setKitchenName] = useState('');
  const [displayName, setDisplayName] = useState('');

  useEffect(() => {
    if (authenticated) {
      void navigate({ to: '/' });
    }
  }, [authenticated, navigate]);

  const registerMutation = useMutation({
    mutationFn: () =>
      api
        .post('/auth/register', {
          email,
          password,
          promoCode,
          kitchenName: kitchenName.trim() || undefined,
          displayName: displayName.trim() || undefined,
        })
        .then((response) => response.data),
    onSuccess: async (data) => {
      queryClient.setQueryData(['auth'], data);
      await navigate({ to: '/' });
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    registerMutation.mutate();
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Доступ"
        title="Новая кухня"
        description="Почта, пароль и промокод. После регистрации откроется кухня со стартовыми продуктами и рецептами."
      />
      <Card className="max-w-md">
        <form onSubmit={handleSubmit}>
          <Field label="Ваше имя" hint="Так вас будет видно в шапке. Можно оставить пустым.">
            <input
              className="field"
              autoComplete="name"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
            />
          </Field>
          <Field label="Почта">
            <input
              className="field"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Field label="Пароль" hint="Не короче 8 символов.">
            <input
              className="field"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          <Field label="Промокод">
            <input
              className="field"
              value={promoCode}
              onChange={(event) => setPromoCode(event.target.value)}
            />
          </Field>
          <Field label="Название кухни" hint="Можно оставить пустым.">
            <input
              className="field"
              value={kitchenName}
              onChange={(event) => setKitchenName(event.target.value)}
            />
          </Field>
          {registerMutation.isError ? (
            <InlineError>{(registerMutation.error as Error).message}</InlineError>
          ) : null}
          <Button
            type="submit"
            className="mt-6"
            disabled={!email || password.length < 8 || !promoCode || registerMutation.isPending}
          >
            {registerMutation.isPending ? 'Создаём кухню…' : 'Зарегистрироваться'}
          </Button>
        </form>
        <p className="mt-4 text-sm text-muted">
          Уже есть кухня?{' '}
          <Link to="/login" className="font-semibold text-forest-700">
            Войти
          </Link>
        </p>
      </Card>
    </Page>
  );
}
