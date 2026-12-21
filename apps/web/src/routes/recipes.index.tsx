import { useMemo, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useRecipes } from '@/api/use-recipes.hook';
import { useDeleteRecipe } from '@/api/use-delete-recipe.hook';
import { Recipe } from '@/api/types';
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
import { pluralize } from '@/lib/format';
import { isRecipeComplete } from '@/lib/recipe-completeness';
import { useAuth } from '@/auth';

export const Route = createFileRoute('/recipes/')({
  component: RecipesPage,
});

function RecipesPage() {
  const { data, isLoading, error } = useRecipes();
  const mutation = useDeleteRecipe();
  const { authenticated } = useAuth();
  const [query, setQuery] = useState('');

  const recipes = (data ?? []) as Recipe[];
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return recipes;
    return recipes.filter((recipe) => recipe.name.toLowerCase().includes(normalized));
  }, [query, recipes]);

  if (isLoading) {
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
          authenticated ? (
            <Link to="/recipes/new" className={buttonClass()}>
              <IconPlus />
              Новый рецепт
            </Link>
          ) : null
        }
      />

      <SearchField value={query} onChange={setQuery} placeholder="Найти рецепт" />

      {mutation.isError ? (
        <InlineError>
          {(mutation.error as Error)?.message || 'Не удалось удалить рецепт'}
        </InlineError>
      ) : null}

      {filtered.length === 0 ? (
        <EmptyState
          title={query ? 'Ничего не найдено' : 'Рецептов пока нет'}
          description={
            query ? 'Попробуйте другое название.' : 'Добавьте первое блюдо, чтобы собирать меню.'
          }
          action={
            query || !authenticated ? null : (
              <Link to="/recipes/new" className={buttonClass()}>
                Создать рецепт
              </Link>
            )
          }
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((recipe) => {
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
                  {authenticated ? (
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
      )}
    </Page>
  );
}
