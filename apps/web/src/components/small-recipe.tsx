import { Link } from '@tanstack/react-router';
import { useRecipe } from '@/api/use-recipe.hook';

export const SmallRecipe = ({ recipeId }: { recipeId: number }) => {
  const { data, isLoading, error } = useRecipe(recipeId);

  if (isLoading) {
    return <span className="text-sm text-muted">Загрузка…</span>;
  }
  if (error) {
    return <span className="text-sm">{error.message}</span>;
  }

  return (
    <Link
      to="/recipes/$recipeId"
      params={{ recipeId: String(recipeId) }}
      className="font-display text-xl hover:text-forest-700"
    >
      {data.name}
    </Link>
  );
};
