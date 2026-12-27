import { useEffect, useState } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { cn } from '@/lib/cn';
import { IconBowl, IconCalendar, IconLeaf } from '@/components/icons';

type MoreItem = {
  to: string;
  label: string;
};

const tabs = [
  { to: '/', label: 'Неделя', icon: IconCalendar },
  { to: '/shopping', label: 'Закупка', icon: IconLeaf },
  { to: '/recipes', label: 'Рецепты', icon: IconBowl },
] as const;

export function MobileNav({
  moreItems,
  accountLabel,
  onLogout,
}: {
  moreItems: MoreItem[];
  accountLabel: string;
  onLogout: () => void;
}) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [moreOpen, setMoreOpen] = useState(false);
  const moreActive =
    moreOpen ||
    moreItems.some((item) => pathname === item.to || pathname.startsWith(`${item.to}/`)) ||
    pathname === '/account';

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  return (
    <>
      {moreOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-ink/30 md:hidden print:hidden"
          aria-label="Закрыть меню"
          onClick={() => setMoreOpen(false)}
        />
      ) : null}

      {moreOpen ? (
        <div className="fixed inset-x-0 bottom-[4.5rem] z-40 mx-3 rounded-3xl border border-line bg-cream p-3 shadow-card md:hidden print:hidden">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            {accountLabel}
          </p>
          <nav className="grid gap-1">
            {moreItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'rounded-2xl px-3 py-3 text-sm font-semibold text-ink hover:bg-forest-50',
                  pathname === item.to && 'bg-forest-50 text-forest-700',
                )}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/account"
              className={cn(
                'rounded-2xl px-3 py-3 text-sm font-semibold text-ink hover:bg-forest-50',
                pathname === '/account' && 'bg-forest-50 text-forest-700',
              )}
            >
              Аккаунт
            </Link>
            <button
              type="button"
              className="rounded-2xl px-3 py-3 text-left text-sm font-semibold text-clay-600 hover:bg-clay-50"
              onClick={onLogout}
            >
              Выйти
            </button>
          </nav>
        </div>
      ) : null}

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden print:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-4">
          {tabs.map((tab) => {
            const active =
              tab.to === '/'
                ? pathname === '/'
                : pathname === tab.to || pathname.startsWith(`${tab.to}/`);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={cn(
                  'flex min-h-14 flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-semibold',
                  active ? 'text-forest-700' : 'text-muted',
                )}
              >
                <Icon className="h-5 w-5" />
                {tab.label}
              </Link>
            );
          })}
          <button
            type="button"
            className={cn(
              'flex min-h-14 flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-semibold',
              moreActive ? 'text-forest-700' : 'text-muted',
            )}
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen((current) => !current)}
          >
            <span className="flex h-5 items-center text-lg leading-none">•••</span>
            Ещё
          </button>
        </div>
      </nav>
    </>
  );
}
