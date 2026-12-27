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
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { Button, Field } from '@/components/ui';

export const Route = createFileRoute('/menu-plans/')({
  component: MenuPlansPage,
});

function MenuPlansPage() {
  const mutation = useDeleteMenuPlan();
  const queryClient = useQueryClient();
  const { canWrite, isAdmin } = useAuth();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [archived, setArchived] = useState(false);
  const [archiveBefore, setArchiveBefore] = useState('');
  const limit = CATALOG_PAGE_SIZE;
  const offset = (page - 1) * limit;
  const { data, isLoading, error } = useMenuPlanPage({
    q: query,
    offset,
    limit,
    archived: archived ? 'true' : 'false',
  });
  const archiveMutation = useMutation({
    mutationFn: ({ id, next }: { id: number; next: boolean }) =>
      api.patch(`/menu-plans/${id}`, { archived: next }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['menu-plans'] });
    },
  });
  const archiveBeforeMutation = useMutation({
    mutationFn: () => api.post('/menu-plans/archive-before', { date: archiveBefore }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['menu-plans'] });
    },
  });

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
            <>
              <Link to="/trips/new" className={buttonClass({ variant: 'secondary' })}>
                Новый выезд
              </Link>
              <Link to="/menu-plans/new" className={buttonClass()}>
                <IconPlus />
                Новый план
              </Link>
            </>
          ) : null
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <Button
          variant={archived ? 'secondary' : 'primary'}
          onClick={() => {
            setArchived(false);
            setPage(1);
          }}
        >
          Активные
        </Button>
        <Button
          variant={archived ? 'primary' : 'secondary'}
          onClick={() => {
            setArchived(true);
            setPage(1);
          }}
        >
          Архив
        </Button>
      </div>

      {isAdmin && !archived ? (
        <div className="mb-4 flex flex-wrap items-end gap-2">
          <Field label="Архивировать планы старше">
            <input
              className="field"
              type="date"
              value={archiveBefore}
              onChange={(event) => setArchiveBefore(event.target.value)}
            />
          </Field>
          <Button
            variant="secondary"
            disabled={!archiveBefore || archiveBeforeMutation.isPending}
            onClick={() => archiveBeforeMutation.mutate()}
          >
            В архив
          </Button>
        </div>
      ) : null}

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
                      <div className="flex flex-col items-end gap-2">
                        <Button
                          variant="secondary"
                          onClick={() =>
                            archiveMutation.mutate({ id: plan.id, next: !plan.archived })
                          }
                        >
                          {plan.archived ? 'Вернуть' : 'В архив'}
                        </Button>
                        <DeleteButton
                          label={`Удалить план ${plan.name}`}
                          confirmMessage={`Удалить план «${plan.name}»?`}
                          onDelete={() => mutation.mutate({ id: plan.id })}
                        />
                      </div>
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
