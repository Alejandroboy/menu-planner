import type { Recipe, RecipeIngredient } from '@/api/types';

type RecipeLike = {
  name?: string;
  ingredients?: Array<Pick<RecipeIngredient, 'grossWeightG'> & { ingredient?: { name?: string } }>;
};

export function missingGrossWeightNames(recipe: RecipeLike): string[] {
  return (recipe.ingredients ?? [])
    .filter((row) => !(row.grossWeightG >= 1))
    .map((row) => row.ingredient?.name?.trim() || 'продукт без названия');
}

export function isRecipeComplete(recipe: RecipeLike): boolean {
  return (recipe.ingredients?.length ?? 0) > 0 && missingGrossWeightNames(recipe).length === 0;
}

export function incompleteRecipeWarning(recipe: RecipeLike): string | null {
  const ingredients = recipe.ingredients ?? [];
  if (ingredients.length === 0) {
    return 'В составе нет продуктов, поэтому рецепт нельзя добавить в план и посчитать закупку.';
  }

  const missing = missingGrossWeightNames(recipe);
  if (missing.length === 0) {
    return null;
  }

  return `Не указан вес брутто: ${missing.join(', ')}. Пока вес не заполнен, рецепт нельзя добавить в план.`;
}

export function incompletePlanRecipes(recipes: Array<RecipeLike | undefined>): string[] {
  return recipes
    .filter(
      (recipe): recipe is RecipeLike => Boolean(recipe) && !isRecipeComplete(recipe as RecipeLike),
    )
    .map((recipe) => recipe.name?.trim() || 'рецепт без названия');
}

export function recipeOptionLabel(recipe: Pick<Recipe, 'name'> & RecipeLike): string {
  return isRecipeComplete(recipe) ? recipe.name : `${recipe.name} — нет веса`;
}
