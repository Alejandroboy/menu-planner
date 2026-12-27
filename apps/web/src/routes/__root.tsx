import * as React from 'react';
import { Outlet, createRootRoute, Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { cn } from '@/lib/cn';
import { roleLabel, useAuth } from '@/auth';
import { Button, StatusMessage, buttonClass } from '@/components/ui';
import { MoreNav } from '@/components/more-nav';
import { MobileNav } from '@/components/mobile-nav';
import { DEFAULT_SETTINGS, useSettings } from '@/api/use-settings.hook';
import { accountLabel } from '@/lib/account-label';

export const Route = createRootRoute({
  component: RootComponent,
});

const navItems = [
  { to: '/', label: 'Неделя' },
  { to: '/menu-plans', label: 'Планы' },
  { to: '/shopping', label: 'Закупка' },
  { to: '/recipes', label: 'Рецепты' },
  { to: '/ingredients', label: 'Ингредиенты' },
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
  const moreItems = [
    { to: '/menu-plans', label: 'Планы' },
    { to: '/ingredients', label: 'Ингредиенты' },
    { to: '/quality', label: 'Проверка' },
    ...(isAdmin
      ? [
          { to: '/users', label: 'Люди' },
          { to: '/journal', label: 'Журнал' },
          { to: '/catalog', label: 'Справочники' },
          { to: '/settings', label: 'Настройки' },
          { to: '/updates', label: 'Обновления' },
        ]
      : []),
    ...(isPlatformAdmin ? [{ to: '/platform', label: 'Площадка' }] : []),
  ];
  const desktopMoreItems = moreItems.filter(
    (item) => item.to !== '/menu-plans' && item.to !== '/ingredients',
  );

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
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <Link to="/" className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-forest-600 font-display text-lg text-cream">
                М
              </span>
              <span className="min-w-0">
                <span className="block truncate font-display text-xl leading-none">
                  {settings.name}
                </span>
                <span className="hidden text-xs text-muted sm:block">планировщик питания</span>
              </span>
            </Link>
            <div className="hidden items-center gap-2 md:flex">
              {authenticated ? (
                <nav className="flex flex-wrap items-center gap-1">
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
                  <MoreNav items={desktopMoreItems} />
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
                    {user ? `${accountLabel(user)} · ${roleLabel(user.role)}` : 'Аккаунт'}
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
            {authenticated ? (
              <Link
                to="/account"
                className="max-w-[42%] truncate rounded-full border border-line bg-cream px-3 py-2 text-sm font-semibold text-ink md:hidden"
              >
                {user ? accountLabel(user) : 'Аккаунт'}
              </Link>
            ) : (
              <Link to="/login" className={`${buttonClass({ variant: 'secondary' })} md:hidden`}>
                Войти
              </Link>
            )}
          </div>
        </header>
        <main className={authenticated ? 'pb-40 md:pb-0' : undefined}>
          <Outlet />
        </main>
        {authenticated ? (
          <MobileNav
            moreItems={moreItems}
            accountLabel={user ? `${accountLabel(user)} · ${roleLabel(user.role)}` : 'Аккаунт'}
            onLogout={() => logout()}
          />
        ) : null}
      </div>
    </React.Fragment>
  );
}
