import { useMemo, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useIngredients } from '@/api/use-ingredients.hook';
import { useDeleteIngredient } from '@/api/use-delete-ingredient.hook';
import { Ingredient } from '@/api/types';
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
import { useAuth } from '@/auth';

export const Route = createFileRoute('/ingredients/')({
  component: IngredientsPage,
});

function IngredientsPage() {
  const { data, isLoading, error } = useIngredients();
  const mutation = useDeleteIngredient();
  const { authenticated } = useAuth();
  const [query, setQuery] = useState('');

  const ingredients = (data ?? []) as Ingredient[];
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return ingredients;
    return ingredients.filter((ingredient) =>
      (ingredient.name ?? '').toLowerCase().includes(normalized),
    );
  }, [query, ingredients]);

  if (isLoading) {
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
          authenticated ? (
            <Link to="/ingredients/new" className={buttonClass()}>
              <IconPlus />
              Новый ингредиент
            </Link>
          ) : null
        }
      />

      <SearchField value={query} onChange={setQuery} placeholder="Найти продукт" />

      {mutation.isError ? (
        <InlineError>
          {(mutation.error as Error)?.message || 'Не удалось удалить ингредиент'}
        </InlineError>
      ) : null}

      {filtered.length === 0 ? (
        <EmptyState
          title={query ? 'Ничего не найдено' : 'Ингредиентов пока нет'}
          description={
            query ? 'Попробуйте другое название.' : 'Добавьте продукты, чтобы собирать рецепты.'
          }
          action={
            query || !authenticated ? null : (
              <Link to="/ingredients/new" className={buttonClass()}>
                Создать ингредиент
              </Link>
            )
          }
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((ingredient) => (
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
                {authenticated ? (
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
      )}
    </Page>
  );
}
