import { Link } from '@tanstack/react-router';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { IconArrowLeft, IconSearch, IconTrash } from '@/components/icons';

export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8', className)}>
      {children}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-clay-500">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 hidden text-base text-muted sm:block">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-3xl border border-line bg-cream p-5 shadow-card', className)}>
      {children}
    </div>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export function buttonClass({
  variant = 'primary',
  className,
}: {
  variant?: ButtonVariant;
  className?: string;
} = {}) {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-forest-100 disabled:cursor-not-allowed disabled:opacity-60',
    variant === 'primary' && 'bg-forest-600 text-cream hover:bg-forest-700',
    variant === 'secondary' && 'border border-line bg-cream text-ink hover:border-forest-500',
    variant === 'ghost' && 'text-forest-700 hover:bg-forest-50',
    variant === 'danger' && 'bg-clay-50 text-clay-600 hover:bg-clay-500 hover:text-cream',
    className,
  );
}

export function Button({
  variant = 'primary',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button className={buttonClass({ variant, className })} {...props} />;
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="mb-4 block last:mb-0">
      <span className="text-sm font-semibold text-ink">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export function InlineError({ children }: { children: ReactNode }) {
  return (
    <p className="mb-4 rounded-2xl border border-line bg-clay-50 px-4 py-3 text-sm text-clay-600">
      {children}
    </p>
  );
}

export function StatusMessage({ title, description }: { title: string; description?: string }) {
  return (
    <Page>
      <Card className="max-w-lg">
        <p className="font-semibold">{title}</p>
        {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
      </Card>
    </Page>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <Card className="flex flex-col items-start gap-3">
      <p className="font-display text-2xl">{title}</p>
      {description ? <p className="text-muted">{description}</p> : null}
      {action}
    </Card>
  );
}

export function BackLink({
  to,
  params,
  children,
}: {
  to: string;
  params?: Record<string, string>;
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      params={params}
      className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink"
    >
      <IconArrowLeft />
      {children}
    </Link>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="relative mb-6 block max-w-md">
      <span className="sr-only">{placeholder}</span>
      <IconSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
      <input
        className="field mt-0 pl-11"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function Pager({
  page,
  pageCount,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  if (pageCount <= 1) {
    return null;
  }

  return (
    <div className="mt-6 flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="secondary"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Назад
      </Button>
      <p className="text-sm text-muted">
        Страница {page} из {pageCount}
      </p>
      <Button
        type="button"
        variant="secondary"
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        Дальше
      </Button>
    </div>
  );
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-paper/70 px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold text-ink">{value}</p>
    </div>
  );
}

export function DeleteButton({
  label,
  confirmMessage,
  onDelete,
  disabled = false,
}: {
  label: string;
  confirmMessage: string;
  onDelete: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className={buttonClass({ variant: 'danger', className: 'h-9 w-9 px-0 py-0' })}
      aria-label={label}
      disabled={disabled}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (window.confirm(confirmMessage)) {
          onDelete();
        }
      }}
    >
      <IconTrash />
    </button>
  );
}
