import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { useAuth } from '@/auth';
import { Card, Page, StatusMessage, buttonClass } from '@/components/ui';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { authenticated, canWrite, isLoading } = useAuth();

  if (isLoading) {
    return <StatusMessage title="Проверяем вход…" />;
  }

  if (!authenticated) {
    return (
      <Page>
        <Card className="max-w-lg">
          <p className="font-semibold">Нужно войти</p>
          <p className="mt-1 text-sm text-muted">Каталог и изменения доступны после входа.</p>
          <Link to="/login" className={buttonClass({ className: 'mt-4' })}>
            Войти
          </Link>
        </Card>
      </Page>
    );
  }

  if (!canWrite) {
    return (
      <Page>
        <Card className="max-w-lg">
          <p className="font-semibold">Недостаточно прав</p>
          <p className="mt-1 text-sm text-muted">
            Эта роль может смотреть каталог, планы и закупку. Менять данные могут повар и админ.
          </p>
        </Card>
      </Page>
    );
  }

  return children;
}
