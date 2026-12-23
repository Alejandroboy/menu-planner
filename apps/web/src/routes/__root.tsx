import * as React from 'react';
import { Outlet, createRootRoute, Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { cn } from '@/lib/cn';
import { roleLabel, useAuth } from '@/auth';
import { Button, StatusMessage, buttonClass } from '@/components/ui';
import { DEFAULT_SETTINGS, useSettings } from '@/api/use-settings.hook';

export const Route = createRootRoute({
  component: RootComponent,
});

const navItems = [
  { to: '/', label: 'Неделя' },
  { to: '/menu-plans', label: 'Планы' },
  { to: '/shopping', label: 'Закупка' },
  { to: '/recipes', label: 'Рецепты' },
  { to: '/ingredients', label: 'Ингредиенты' },
  { to: '/quality', label: 'Проверка' },
] as const;

function RootComponent() {
  const { authenticated, isAdmin, isPlatformAdmin, isLoading, logout, user } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const settingsQuery = useSettings();
  const settings = settingsQuery.data ?? DEFAULT_SETTINGS;
  const onLogin = pathname === '/login';
  const onRegister = pathname === '/register';
  const onInvite = pathname.startsWith('/invite/');
  const publicCatalog = Boolean(settings.catalogPublic);
  const allowAnonymous = onLogin || onRegister || onInvite || publicCatalog;

  React.useEffect(() => {
    if (!isLoading && !settingsQuery.isLoading && !authenticated && !allowAnonymous) {
      void navigate({ to: '/login' });
    }
  }, [authenticated, allowAnonymous, isLoading, navigate, settingsQuery.isLoading]);

  if (isLoading || (!authenticated && settingsQuery.isLoading)) {
    return <StatusMessage title="Проверяем вход…" />;
  }

  if (!authenticated && !allowAnonymous) {
    return <StatusMessage title="Нужно войти…" />;
  }

  return (
    <React.Fragment>
      <div className="min-h-screen">
        <header className="sticky top-0 z-20 border-b border-line/80 bg-cream/85 backdrop-blur print:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <Link to="/" className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest-600 font-display text-lg text-cream">
                М
              </span>
              <span>
                <span className="block font-display text-xl leading-none">{settings.name}</span>
                <span className="text-xs text-muted">планировщик питания</span>
              </span>
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              {authenticated ? (
                <nav className="flex flex-wrap gap-1">
                  {navItems.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={cn(
                        'rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-forest-50 hover:text-forest-700',
                        '[&.active]:bg-forest-600 [&.active]:text-cream',
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                  {isAdmin ? (
                    <>
                      <Link
                        to="/users"
                        className={cn(
                          'rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-forest-50 hover:text-forest-700',
                          '[&.active]:bg-forest-600 [&.active]:text-cream',
                        )}
                      >
                        Люди
                      </Link>
                      <Link
                        to="/journal"
                        className={cn(
                          'rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-forest-50 hover:text-forest-700',
                          '[&.active]:bg-forest-600 [&.active]:text-cream',
                        )}
                      >
                        Журнал
                      </Link>
                      <Link
                        to="/catalog"
                        className={cn(
                          'rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-forest-50 hover:text-forest-700',
                          '[&.active]:bg-forest-600 [&.active]:text-cream',
                        )}
                      >
                        Справочники
                      </Link>
                      <Link
                        to="/settings"
                        className={cn(
                          'rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-forest-50 hover:text-forest-700',
                          '[&.active]:bg-forest-600 [&.active]:text-cream',
                        )}
                      >
                        Настройки
                      </Link>
                      <Link
                        to="/updates"
                        className={cn(
                          'rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-forest-50 hover:text-forest-700',
                          '[&.active]:bg-forest-600 [&.active]:text-cream',
                        )}
                      >
                        Обновления
                      </Link>
                    </>
                  ) : null}
                  {isPlatformAdmin ? (
                    <Link
                      to="/platform"
                      className={cn(
                        'rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-forest-50 hover:text-forest-700',
                        '[&.active]:bg-forest-600 [&.active]:text-cream',
                      )}
                    >
                      Площадка
                    </Link>
                  ) : null}
                </nav>
              ) : null}
              {authenticated ? (
                <>
                  <Link to="/account" className={buttonClass({ variant: 'secondary' })}>
                    {user ? `${user.username} · ${roleLabel(user.role)}` : 'Аккаунт'}
                  </Link>
                  <Button variant="secondary" onClick={() => logout()}>
                    Выйти
                  </Button>
                </>
              ) : (
                <Link to="/login" className={buttonClass({ variant: 'secondary' })}>
                  Войти
                </Link>
              )}
            </div>
          </div>
        </header>
        <main>
          <Outlet />
        </main>
      </div>
    </React.Fragment>
  );
}
