import { Link } from '@tanstack/react-router';

export const SmallRecipe = ({ recipeId, name }: { recipeId: number; name: string }) => {
  return (
    <Link
      to="/recipes/$recipeId"
      params={{ recipeId: String(recipeId) }}
      className="font-display text-xl hover:text-forest-700"
    >
      {name}
    </Link>
  );
};
