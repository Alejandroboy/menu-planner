import { Link } from '@tanstack/react-router';
import { MutationType, RecipeIngredient } from '@/api/types';
import { processingTypeHelper } from '@/api/processing-type-helper';
import { useRecipeIngredient } from '@/api/use-recipe-ingredient.hook';
import { buttonClass } from '@/components/ui';
import { formatRecipeGrams } from '@/lib/format';
import { recipeRowWeights } from '@/lib/recipe-yield';
import { scaleGrossWeight } from '@/lib/recipe-scale';
import { useAuth } from '@/auth';

export const SmallIngredient = ({
  id,
  recipeId,
  ingredientId,
  ingredient,
  applyColdProcessing,
  grossWeightG,
  processingTypeId,
  processingType,
  servings = 1,
}: RecipeIngredient & { servings?: number }) => {
  const deleteMutation = useRecipeIngredient(MutationType.DELETE, recipeId);
  const { canWrite } = useAuth();
  const name = ingredient?.name ?? `Ингредиент ${ingredientId}`;
  const scaledGrossWeightG = scaleGrossWeight(grossWeightG, servings);
  const weights = recipeRowWeights({
    grossWeightG: scaledGrossWeightG,
    applyColdProcessing,
    processingTypeId,
    processingType,
    ingredient,
  });

  function handleDelete() {
    if (!confirm(`Удалить «${name}» из рецепта?`)) return;
    deleteMutation.mutate({ recipeIngredientId: id });
  }

  return (
    <div className="rounded-2xl border border-line bg-paper/70 p-4">
      <Link
        to="/ingredients/$ingredientId"
        params={{ ingredientId: String(ingredientId) }}
        className="font-semibold hover:text-forest-700"
      >
        {name}
      </Link>
      <div className="mt-2 grid gap-1 text-sm text-muted">
        <div className={grossWeightG >= 1 ? undefined : 'font-semibold text-clay-600'}>
          {grossWeightG >= 1 ? `${scaledGrossWeightG} г брутто` : 'Вес брутто не указан'}
        </div>
        {grossWeightG >= 1 ? (
          <div className="hidden sm:contents">
            <div>{formatRecipeGrams(weights.netG)} нетто</div>
            <div>{formatRecipeGrams(weights.yieldG)} выход</div>
          </div>
        ) : null}
        <div className="hidden sm:block">
          {processingType?.name ?? processingTypeHelper(processingTypeId)}
        </div>
        <div className="hidden sm:block">
          Холодная обработка: {applyColdProcessing ? 'да' : 'нет'}
        </div>
      </div>
      {canWrite ? (
        <>
          <div className="mt-3 flex gap-2">
            <Link
              to="/recipes/$recipeId/item"
              params={{ recipeId: String(recipeId) }}
              search={{ recipeIngredientId: id }}
              className={buttonClass({ variant: 'secondary', className: 'px-3 py-1.5' })}
            >
              Изменить
            </Link>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className={buttonClass({ variant: 'danger', className: 'px-3 py-1.5' })}
            >
              Удалить
            </button>
          </div>
          {deleteMutation.isError ? (
            <p className="mt-2 text-sm text-clay-600">
              {(deleteMutation.error as Error)?.message || 'Не удалось удалить продукт из рецепта'}
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );
};
