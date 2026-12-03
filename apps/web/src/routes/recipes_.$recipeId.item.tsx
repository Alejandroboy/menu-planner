import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { MutationType, RecipeIngredient } from '@/api/types';
import { useRecipeIngredient } from '@/api/use-recipe-ingredient.hook';
import { useIngredients } from '@/api/use-ingredients.hook';
import { useRecipe } from '@/api/use-recipe.hook';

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

  const { data: ingredients, isLoading: ingredientsLoading, error: ingredientsError } =
    useIngredients();
  const { data: recipe, isLoading: recipeLoading, error: recipeError } = useRecipe(
    Number(recipeId),
  );

  const mutation = useRecipeIngredient(
    isEdit ? MutationType.UPDATE : MutationType.ADD,
    Number(recipeId),
  );

  const [form, setForm] = useState({
    grossWeightG: 0,
    applyColdProcessing: false,
    processingTypeId: 1,
    ingredientId: 0,
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!ingredients?.length || hydrated) return;

    if (isEdit && recipe?.ingredients) {
      const row = recipe.ingredients.find(
        (i: RecipeIngredient) => i.id === recipeIngredientId,
      );
      if (row) {
        setForm({
          grossWeightG: row.grossWeightG,
          applyColdProcessing: row.applyColdProcessing,
          processingTypeId: row.processingTypeId,
          ingredientId: row.ingredientId,
        });
        setHydrated(true);
        return;
      }
    }

    setForm((prev) => ({
      ...prev,
      ingredientId: prev.ingredientId || ingredients[0].id,
    }));
    setHydrated(true);
  }, [ingredients, recipe, isEdit, recipeIngredientId, hydrated]);

  if (ingredientsLoading || (isEdit && recipeLoading)) {
    return <div>Loading...</div>;
  }

  if (ingredientsError) return <div>Error: {ingredientsError.message}</div>;
  if (isEdit && recipeError) return <div>Error: {recipeError.message}</div>;
  if (!ingredients?.length) return <div>Нет ингредиентов в справочнике</div>;

  function handleSubmit() {
    mutation.mutate({
      grossWeightG: form.grossWeightG,
      applyColdProcessing: form.applyColdProcessing,
      processingTypeId: form.processingTypeId,
      ingredientId: form.ingredientId,
      ...(isEdit ? { recipeIngredientId } : {}),
    });
  }

  return (
    <div className="p-4">
      <h2 className="mb-3 text-lg font-medium">
        {isEdit ? 'Изменить ингредиент рецепта' : 'Добавить ингредиент в рецепт'}
      </h2>
      <label className="block">
        <span className="text-sm font-medium">Ингредиент</span>
        <select
          value={form.ingredientId}
          className="mt-1 w-full rounded-xl border p-3 outline-none"
          onChange={(e) => setForm({ ...form, ingredientId: Number(e.target.value) })}
        >
          {ingredients.map(({ name, id }: { name: string; id: number }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="text-sm font-medium">Применить холодную обработку</span>
        <select
          value={form.applyColdProcessing ? 1 : 0}
          className="mt-1 w-full rounded-xl border p-3 outline-none"
          onChange={(e) =>
            setForm({ ...form, applyColdProcessing: e.target.value === '1' })
          }
        >
          <option value={0}>Нет</option>
          <option value={1}>Да</option>
        </select>
      </label>
      <label className="block">
        <span className="text-sm font-medium">Тип обработки</span>
        <select
          value={form.processingTypeId}
          className="mt-1 w-full rounded-xl border p-3 outline-none"
          onChange={(e) => setForm({ ...form, processingTypeId: Number(e.target.value) })}
        >
          <option value={1}>Варка</option>
          <option value={2}>Жарка</option>
          <option value={3}>Запекание</option>
          <option value={4}>Нет обработки</option>
        </select>
      </label>
      <label className="block">
        <span className="text-sm font-medium">Масса брутто (г)</span>
        <input
          type="number"
          value={form.grossWeightG}
          onChange={(e) => setForm({ ...form, grossWeightG: Number(e.target.value) })}
          className="mt-1 w-full rounded-xl border p-3 outline-none"
        />
      </label>
      {mutation.isError && (
        <div className="mt-2 text-sm text-red-600">
          {(mutation.error as Error)?.message || 'Не удалось сохранить'}
        </div>
      )}
      <button
        onClick={handleSubmit}
        disabled={mutation.isPending || form.ingredientId < 1}
        className="rounded-md border bg-gray-50 p-3 mt-[20px] disabled:opacity-50"
      >
        {isEdit ? 'Сохранить' : 'Добавить'}
      </button>
    </div>
  );
}
