import { useIngredient } from '@/api/use-ingredient.hook';
import { MutationType, RecipeIngredient } from '@/api/types';
import { processingTypeHelper } from '@/api/processing-type-helper';
import { Link } from '@tanstack/react-router';
import { useRecipeIngredient } from '@/api/use-recipe-ingredient.hook';

export const SmallIngredient = ({
  id,
  recipeId,
  ingredientId,
  applyColdProcessing,
  grossWeightG,
  processingTypeId,
}: RecipeIngredient) => {
  const { data, isLoading, error } = useIngredient(ingredientId);
  const deleteMutation = useRecipeIngredient(MutationType.DELETE, recipeId);

  if (isLoading) {
    return 'Loading...';
  }

  if (error) {
    return `Error: ${error.message}`;
  }

  function handleDelete() {
    if (!confirm(`Удалить «${data.name}» из рецепта?`)) return;
    deleteMutation.mutate({ recipeIngredientId: id });
  }

  return (
    <div className="p-2 border rounded-md w-fit">
      <div>{data.name}</div>
      <div>Холодная обработка - {applyColdProcessing ? 'Да' : 'Нет'}</div>
      <div>Способ обработки - {processingTypeHelper(processingTypeId)}</div>
      <div>Вес брутто - {grossWeightG} гр.</div>
      <div className="mt-2 flex gap-2">
        <Link
          to="/recipes/$recipeId/item"
          params={{ recipeId: String(recipeId) }}
          search={{ recipeIngredientId: id }}
          className="border rounded-md px-2 py-1 text-sm"
        >
          Изменить
        </Link>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteMutation.isPending}
          className="border rounded-md px-2 py-1 text-sm disabled:opacity-50"
        >
          Удалить
        </button>
      </div>
    </div>
  );
};
