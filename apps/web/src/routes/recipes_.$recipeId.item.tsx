import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { MutationType, RecipeIngredient } from '@/api/types';
import { useRecipeIngredient } from '@/api/use-recipe-ingredient.hook';
import { useIngredients } from '@/api/use-ingredients.hook';
import { useRecipe } from '@/api/use-recipe.hook';
import { BackLink, Button, Card, Field, Page, PageHeader, StatusMessage } from '@/components/ui';
import { SearchableSelect } from '@/components/searchable-select';
import { RequireAuth } from '@/components/require-auth';

type ItemSearch = {
  recipeIngredientId?: number;
};

export const Route = createFileRoute('/recipes_/$recipeId/item')({
  validateSearch: (search: Record<string, unknown>): ItemSearch => ({
    recipeIngredientId:
      search.recipeIngredientId !== undefined && search.recipeIngredientId !== ''
        ? Number(search.recipeIngredientId)
        : undefined,
  }),
  component: RecipeItemPage,
});

function RecipeItemPage() {
  const { recipeId } = Route.useParams();
  const { recipeIngredientId } = Route.useSearch();
  const isEdit = Number.isFinite(recipeIngredientId) && (recipeIngredientId as number) > 0;

  const {
    data: ingredients,
    isLoading: ingredientsLoading,
    error: ingredientsError,
  } = useIngredients();
  const {
    data: recipe,
    isLoading: recipeLoading,
    error: recipeError,
  } = useRecipe(Number(recipeId));

  const mutation = useRecipeIngredient(
    isEdit ? MutationType.UPDATE : MutationType.ADD,
    Number(recipeId),
  );

  const [form, setForm] = useState({
    grossWeightG: '',
    applyColdProcessing: true,
    processingTypeId: 4,
    ingredientId: 0,
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!ingredients?.length || hydrated) return;

    if (isEdit && recipe?.ingredients) {
      const row = recipe.ingredients.find((i: RecipeIngredient) => i.id === recipeIngredientId);
      if (row) {
        setForm({
          grossWeightG: row.grossWeightG > 0 ? String(row.grossWeightG) : '',
          applyColdProcessing: row.applyColdProcessing,
          processingTypeId: row.processingTypeId,
          ingredientId: row.ingredientId,
        });
        setHydrated(true);
        return;
      }
    }

    setHydrated(true);
  }, [ingredients, recipe, isEdit, recipeIngredientId, hydrated]);

  if (ingredientsLoading || (isEdit && recipeLoading)) {
    return <StatusMessage title="Загружаем ингредиенты…" />;
  }

  if (ingredientsError) {
    return (
      <StatusMessage
        title="Не удалось загрузить ингредиенты"
        description={ingredientsError.message}
      />
    );
  }
  if (isEdit && recipeError) {
    return <StatusMessage title="Не удалось загрузить рецепт" description={recipeError.message} />;
  }
  if (!ingredients?.length) {
    return <StatusMessage title="Нет ингредиентов в справочнике" />;
  }

  const grossWeightG = Number(form.grossWeightG);

  function handleSubmit() {
    mutation.mutate({
      grossWeightG,
      applyColdProcessing: form.applyColdProcessing,
      processingTypeId: form.processingTypeId,
      ingredientId: form.ingredientId,
      ...(isEdit ? { recipeIngredientId } : {}),
    });
  }

  return (
    <RequireAuth>
      <Page>
        <BackLink to="/recipes/$recipeId" params={{ recipeId }}>
          К рецепту
        </BackLink>
        <PageHeader
          title={isEdit ? 'Изменить ингредиент' : 'Добавить ингредиент'}
          description="Укажите продукт, вес брутто и обработку."
        />
        <Card className="max-w-2xl">
          <SearchableSelect
            label="Ингредиент"
            searchLabel="Найти продукт"
            placeholder="Выберите продукт"
            value={form.ingredientId}
            onChange={(ingredientId) => setForm({ ...form, ingredientId })}
            options={ingredients.map(({ name, id }: { name: string; id: number }) => ({
              value: id,
              label: name,
            }))}
          />
          <Field label="Холодная обработка">
            <select
              className="field"
              value={form.applyColdProcessing ? 1 : 0}
              onChange={(e) => setForm({ ...form, applyColdProcessing: e.target.value === '1' })}
            >
              <option value={0}>Нет</option>
              <option value={1}>Да</option>
            </select>
          </Field>
          <Field label="Тип обработки">
            <select
              className="field"
              value={form.processingTypeId}
              onChange={(e) => setForm({ ...form, processingTypeId: Number(e.target.value) })}
            >
              <option value={1}>Варка</option>
              <option value={2}>Жарка</option>
              <option value={3}>Запекание</option>
              <option value={4}>Нет обработки</option>
            </select>
          </Field>
          <Field label="Масса брутто, г">
            <input
              type="number"
              min={1}
              step={1}
              value={form.grossWeightG}
              placeholder="Например, 150"
              onChange={(e) => setForm({ ...form, grossWeightG: e.target.value })}
              className="field"
            />
          </Field>
          {mutation.isError ? (
            <p className="mt-3 text-sm text-clay-600">
              {(mutation.error as Error)?.message || 'Не удалось сохранить'}
            </p>
          ) : null}
          <Button
            onClick={handleSubmit}
            className="mt-6"
            disabled={mutation.isPending || form.ingredientId < 1 || !(grossWeightG >= 1)}
          >
            {mutation.isPending ? 'Сохраняем…' : isEdit ? 'Сохранить' : 'Добавить'}
          </Button>
        </Card>
      </Page>
    </RequireAuth>
  );
}
