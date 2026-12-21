import { Link } from '@tanstack/react-router';
import { useIngredient } from '@/api/use-ingredient.hook';
import { RecipeIngredient } from '@/api/types';
import { processingTypeHelper } from '@/api/processing-type-helper';

export const SmallIngredient = ({
  ingredientId,
  applyColdProcessing,
  grossWeightG,
  processingTypeId,
}: RecipeIngredient) => {
  const { data, isLoading, error } = useIngredient(ingredientId);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-line bg-paper/60 p-4 text-sm text-muted">
        Загрузка…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-line bg-paper/60 p-4 text-sm">{error.message}</div>
    );
  }

  return (
    <Link
      to="/ingredients/$ingredientId"
      params={{ ingredientId: String(ingredientId) }}
      className="block rounded-2xl border border-line bg-paper/70 p-4 transition hover:border-forest-500"
    >
      <div className="font-semibold">{data.name}</div>
      <div className="mt-2 grid gap-1 text-sm text-muted">
        <div>{grossWeightG} г брутто</div>
        <div>{processingTypeHelper(processingTypeId)}</div>
        <div>Холодная обработка: {applyColdProcessing ? 'да' : 'нет'}</div>
      </div>
    </Link>
  );
};
