import { useEffect, useRef, useState } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { cn } from '@/lib/cn';

type MoreNavItem = {
  to: string;
  label: string;
};

export function MoreNav({ items }: { items: MoreNavItem[] }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const rootRef = useRef<HTMLDivElement>(null);
  const active = items.some((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        className={cn(
          'rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-forest-50 hover:text-forest-700',
          (open || active) && 'bg-forest-600 text-cream hover:bg-forest-600 hover:text-cream',
        )}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((current) => !current)}
      >
        Ещё
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-2 min-w-44 rounded-2xl border border-line bg-cream p-2 shadow-card"
        >
          {items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              role="menuitem"
              className={cn(
                'block rounded-xl px-3 py-2 text-sm font-semibold text-muted transition hover:bg-forest-50 hover:text-forest-700',
                '[&.active]:bg-forest-50 [&.active]:text-forest-700',
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
