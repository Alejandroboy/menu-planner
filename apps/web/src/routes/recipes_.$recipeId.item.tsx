import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { MutationType, RecipeIngredient } from '@/api/types';
import { useRecipeIngredient } from '@/api/use-recipe-ingredient.hook';
import { useIngredients } from '@/api/use-ingredients.hook';
import { useProcessingTypes } from '@/api/use-processing-types.hook';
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
    data: processingTypes,
    isLoading: processingTypesLoading,
    error: processingTypesError,
  } = useProcessingTypes();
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
    processingTypeId: 0,
    ingredientId: 0,
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!ingredients?.length || !processingTypes?.length || hydrated) return;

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

    const none = processingTypes.find((item) => item.name === 'Нет обработки') ?? processingTypes[0];
    setForm((current) => ({ ...current, processingTypeId: none.id }));
    setHydrated(true);
  }, [ingredients, processingTypes, recipe, isEdit, recipeIngredientId, hydrated]);

  if (ingredientsLoading || processingTypesLoading || (isEdit && recipeLoading)) {
    return <StatusMessage title="Загружаем ингредиенты…" />;
  }

  if (processingTypesError) {
    return (
      <StatusMessage
        title="Не удалось загрузить типы обработки"
        description={processingTypesError.message}
      />
    );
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
  if (!processingTypes?.length) {
    return <StatusMessage title="Нет типов обработки в справочнике" />;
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
              {processingTypes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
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
            disabled={
              mutation.isPending ||
              form.ingredientId < 1 ||
              form.processingTypeId < 1 ||
              !(grossWeightG >= 1)
            }
          >
            {mutation.isPending ? 'Сохраняем…' : isEdit ? 'Сохранить' : 'Добавить'}
          </Button>
        </Card>
      </Page>
    </RequireAuth>
  );
}
