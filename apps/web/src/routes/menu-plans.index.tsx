import { useMemo, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useMenuPlans } from '@/api/use-menu-plans.hook';
import { useDeleteMenuPlan } from '@/api/use-delete-menu-plan.hook';
import { MenuPlan } from '@/api/types';
import { IconPlus } from '@/components/icons';
import {
  DeleteButton,
  EmptyState,
  InlineError,
  Page,
  PageHeader,
  SearchField,
  StatusMessage,
  buttonClass,
} from '@/components/ui';
import { formatDate, pluralize } from '@/lib/format';
import { sortPlansByDateDesc } from '@/lib/plan-sort';
import { useAuth } from '@/auth';

export const Route = createFileRoute('/menu-plans/')({
  component: MenuPlansPage,
});

function MenuPlansPage() {
  const { data, isLoading, error } = useMenuPlans();
  const mutation = useDeleteMenuPlan();
  const { authenticated } = useAuth();
  const [query, setQuery] = useState('');

  const plans = sortPlansByDateDesc((data ?? []) as MenuPlan[]);
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return plans;
    return plans.filter((plan) => plan.name.toLowerCase().includes(normalized));
  }, [query, plans]);

  if (isLoading) {
    return <StatusMessage title="Загружаем планы…" />;
  }

  if (error) {
    return <StatusMessage title="Не удалось загрузить планы" description={error.message} />;
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Расписание"
        title="Планы меню"
        description="Соберите блюда на день и получите список покупок."
        actions={
          authenticated ? (
            <Link to="/menu-plans/new" className={buttonClass()}>
              <IconPlus />
              Новый план
            </Link>
          ) : null
        }
      />

      <SearchField value={query} onChange={setQuery} placeholder="Найти план" />

      {mutation.isError ? (
        <InlineError>{(mutation.error as Error)?.message || 'Не удалось удалить план'}</InlineError>
      ) : null}

      {filtered.length === 0 ? (
        <EmptyState
          title={query ? 'Ничего не найдено' : 'Планов пока нет'}
          description={
            query
              ? 'Попробуйте другое название.'
              : 'Создайте первый план и добавьте в него рецепты.'
          }
          action={
            query || !authenticated ? null : (
              <Link to="/menu-plans/new" className={buttonClass()}>
                Создать план
              </Link>
            )
          }
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((plan) => {
            const itemCount = plan.items?.length ?? 0;
            return (
              <li key={plan.id}>
                <article className="flex h-full items-start justify-between gap-3 rounded-3xl border border-line bg-cream p-5 shadow-card">
                  <Link
                    to="/menu-plans/$menuPlanId"
                    params={{ menuPlanId: String(plan.id) }}
                    className="min-w-0 flex-1"
                  >
                    <h2 className="truncate font-display text-2xl">{plan.name}</h2>
                    <p className="mt-2 text-sm text-muted">
                      {formatDate(plan.date)}
                      {' · '}
                      {itemCount} {pluralize(itemCount, 'блюдо', 'блюда', 'блюд')}
                    </p>
                  </Link>
                  {authenticated ? (
                    <DeleteButton
                      label={`Удалить план ${plan.name}`}
                      confirmMessage={`Удалить план «${plan.name}»?`}
                      onDelete={() => mutation.mutate({ id: plan.id })}
                    />
                  ) : null}
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </Page>
  );
}
