import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { useAuth } from '@/auth';
import { Card, Page, StatusMessage, buttonClass } from '@/components/ui';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { authenticated, isLoading } = useAuth();

  if (isLoading) {
    return <StatusMessage title="Проверяем вход…" />;
  }

  if (!authenticated) {
    return (
      <Page>
        <Card className="max-w-lg">
          <p className="font-semibold">Нужно войти</p>
          <p className="mt-1 text-sm text-muted">
            Просмотр открыт, а изменения сохраняются только после входа.
          </p>
          <Link to="/login" className={buttonClass({ className: 'mt-4' })}>
            Войти
          </Link>
        </Card>
      </Page>
    );
  }

  return children;
}
