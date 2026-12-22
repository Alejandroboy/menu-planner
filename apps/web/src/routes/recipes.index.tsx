import { useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useRecipePage } from '@/api/use-recipes.hook';
import { useDeleteRecipe } from '@/api/use-delete-recipe.hook';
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
import { pluralize } from '@/lib/format';
import { CATALOG_PAGE_SIZE, pageCount } from '@/lib/list-page';
import { isRecipeComplete } from '@/lib/recipe-completeness';
import { useAuth } from '@/auth';

export const Route = createFileRoute('/recipes/')({
  component: RecipesPage,
});

function RecipesPage() {
  const mutation = useDeleteRecipe();
  const { canWrite } = useAuth();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const limit = CATALOG_PAGE_SIZE;
  const offset = (page - 1) * limit;
  const { data, isLoading, error } = useRecipePage({ q: query, offset, limit });

  const recipes = data?.items ?? [];
  const total = data?.total ?? 0;
  const pages = pageCount(total, limit);

  if (!data && isLoading) {
    return <StatusMessage title="Загружаем рецепты…" />;
  }

  if (error) {
    return <StatusMessage title="Не удалось загрузить рецепты" description={error.message} />;
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Каталог"
        title="Рецепты"
        description="Состав блюд, вес порции и число ингредиентов."
        actions={
          canWrite ? (
            <Link to="/recipes/new" className={buttonClass()}>
              <IconPlus />
              Новый рецепт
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
        placeholder="Найти рецепт"
      />

      {mutation.isError ? (
        <InlineError>
          {(mutation.error as Error)?.message || 'Не удалось удалить рецепт'}
        </InlineError>
      ) : null}

      {recipes.length === 0 ? (
        <EmptyState
          title={query ? 'Ничего не найдено' : 'Рецептов пока нет'}
          description={
            query ? 'Попробуйте другое название.' : 'Добавьте первое блюдо, чтобы собирать меню.'
          }
          action={
            query || !canWrite ? null : (
              <Link to="/recipes/new" className={buttonClass()}>
                Создать рецепт
              </Link>
            )
          }
        />
      ) : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {recipes.map((recipe) => {
              const ingredientCount = recipe.ingredients?.length ?? 0;
              return (
                <li key={recipe.id}>
                  <article className="flex h-full items-start justify-between gap-3 rounded-3xl border border-line bg-cream p-5 shadow-card">
                    <Link
                      to="/recipes/$recipeId"
                      params={{ recipeId: String(recipe.id) }}
                      className="min-w-0 flex-1"
                    >
                      <h2 className="truncate font-display text-2xl">{recipe.name}</h2>
                      <p className="mt-2 text-sm text-muted">
                        {recipe.portionWeightG
                          ? `${recipe.portionWeightG} г порция`
                          : 'Порция не указана'}
                        {' · '}
                        {ingredientCount}{' '}
                        {pluralize(ingredientCount, 'ингредиент', 'ингредиента', 'ингредиентов')}
                      </p>
                      {isRecipeComplete(recipe) ? null : (
                        <p className="mt-2 text-sm font-semibold text-clay-600">Нет веса брутто</p>
                      )}
                    </Link>
                    {canWrite ? (
                      <DeleteButton
                        label={`Удалить рецепт ${recipe.name}`}
                        confirmMessage={`Удалить рецепт «${recipe.name}»?`}
                        onDelete={() => mutation.mutate({ id: recipe.id })}
                        disabled={mutation.isPending}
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
