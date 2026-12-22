import { useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useMenuPlanPage } from '@/api/use-menu-plans.hook';
import { useDeleteMenuPlan } from '@/api/use-delete-menu-plan.hook';
import { IconPlus } from '@/components/icons';
import {
  DeleteButton,
  EmptyState,
  InlineError,
  Page,
  PageHeader,
  Pager,
  SearchField,
  StatusMessage,
  buttonClass,
} from '@/components/ui';
import { formatDate, pluralize } from '@/lib/format';
import { CATALOG_PAGE_SIZE, pageCount } from '@/lib/list-page';
import { useAuth } from '@/auth';

export const Route = createFileRoute('/menu-plans/')({
  component: MenuPlansPage,
});

function MenuPlansPage() {
  const mutation = useDeleteMenuPlan();
  const { canWrite } = useAuth();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const limit = CATALOG_PAGE_SIZE;
  const offset = (page - 1) * limit;
  const { data, isLoading, error } = useMenuPlanPage({ q: query, offset, limit });

  const plans = data?.items ?? [];
  const total = data?.total ?? 0;
  const pages = pageCount(total, limit);

  if (!data && isLoading) {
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
          canWrite ? (
            <Link to="/menu-plans/new" className={buttonClass()}>
              <IconPlus />
              Новый план
            </Link>
          ) : null
        }
      />

      <SearchField
        value={query}
        onChange={(value) => {
          setQuery(value);
          setPage(1);
        }}
        placeholder="Найти план"
      />

      {mutation.isError ? (
        <InlineError>{(mutation.error as Error)?.message || 'Не удалось удалить план'}</InlineError>
      ) : null}

      {plans.length === 0 ? (
        <EmptyState
          title={query ? 'Ничего не найдено' : 'Планов пока нет'}
          description={
            query
              ? 'Попробуйте другое название.'
              : 'Создайте первый план и добавьте в него рецепты.'
          }
          action={
            query || !canWrite ? null : (
              <Link to="/menu-plans/new" className={buttonClass()}>
                Создать план
              </Link>
            )
          }
        />
      ) : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {plans.map((plan) => {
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
                    {canWrite ? (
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
          <Pager page={page} pageCount={pages} onPageChange={setPage} />
        </>
      )}
    </Page>
  );
}
