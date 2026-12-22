import { useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useIngredientPage } from '@/api/use-ingredients.hook';
import { useDeleteIngredient } from '@/api/use-delete-ingredient.hook';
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
import { CATALOG_PAGE_SIZE, pageCount } from '@/lib/list-page';
import { useAuth } from '@/auth';

export const Route = createFileRoute('/ingredients/')({
  component: IngredientsPage,
});

function IngredientsPage() {
  const mutation = useDeleteIngredient();
  const { canWrite } = useAuth();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const limit = CATALOG_PAGE_SIZE;
  const offset = (page - 1) * limit;
  const { data, isLoading, error } = useIngredientPage({ q: query, offset, limit });

  const ingredients = data?.items ?? [];
  const total = data?.total ?? 0;
  const pages = pageCount(total, limit);

  if (!data && isLoading) {
    return <StatusMessage title="Загружаем ингредиенты…" />;
  }

  if (error) {
    return <StatusMessage title="Не удалось загрузить ингредиенты" description={error.message} />;
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Склад"
        title="Ингредиенты"
        description="Продукты, единицы измерения и коэффициенты выхода после обработки."
        actions={
          canWrite ? (
            <Link to="/ingredients/new" className={buttonClass()}>
              <IconPlus />
              Новый ингредиент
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
        placeholder="Найти продукт"
      />

      {mutation.isError ? (
        <InlineError>
          {(mutation.error as Error)?.message || 'Не удалось удалить ингредиент'}
        </InlineError>
      ) : null}

      {ingredients.length === 0 ? (
        <EmptyState
          title={query ? 'Ничего не найдено' : 'Ингредиентов пока нет'}
          description={
            query ? 'Попробуйте другое название.' : 'Добавьте продукты, чтобы собирать рецепты.'
          }
          action={
            query || !canWrite ? null : (
              <Link to="/ingredients/new" className={buttonClass()}>
                Создать ингредиент
              </Link>
            )
          }
        />
      ) : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {ingredients.map((ingredient) => (
              <li key={ingredient.id}>
                <article className="flex h-full items-start justify-between gap-3 rounded-3xl border border-line bg-cream p-5 shadow-card">
                  <Link
                    to="/ingredients/$ingredientId"
                    params={{ ingredientId: String(ingredient.id) }}
                    className="min-w-0 flex-1"
                  >
                    <h2 className="truncate font-display text-2xl">{ingredient.name}</h2>
                    <p className="mt-2 text-sm text-muted">
                      {ingredient.unit?.name ?? 'Единица не указана'}
                      {ingredient.gramsPerUnit ? ` · ${ingredient.gramsPerUnit} г` : ''}
                    </p>
                  </Link>
                  {canWrite ? (
                    <DeleteButton
                      label={`Удалить ингредиент ${ingredient.name}`}
                      confirmMessage={`Удалить ингредиент «${ingredient.name}»?`}
                      onDelete={() => mutation.mutate({ id: ingredient.id })}
                      disabled={mutation.isPending}
                    />
                  ) : null}
                </article>
              </li>
            ))}
          </ul>
          <Pager page={page} pageCount={pages} onPageChange={setPage} />
        </>
      )}
    </Page>
  );
}
