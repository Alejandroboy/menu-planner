export type RecipeCompletenessInput = {
  name: string;
  ingredients: Array<{
    grossWeightG: number;
    ingredient?: { name?: string | null } | null;
  }>;
};

export function missingGrossWeightNames(recipe: RecipeCompletenessInput): string[] {
  return recipe.ingredients
    .filter((row) => !(row.grossWeightG >= 1))
    .map((row) => row.ingredient?.name?.trim() || 'продукт без названия');
}

export function incompleteRecipeMessage(recipe: RecipeCompletenessInput): string | null {
  if (recipe.ingredients.length === 0) {
    return `Нельзя добавить рецепт «${recipe.name}»: в составе нет продуктов.`;
  }

  const missing = missingGrossWeightNames(recipe);
  if (missing.length === 0) {
    return null;
  }

  const listed = missing.map((name) => `«${name}»`).join(', ');
  return `Нельзя добавить рецепт «${recipe.name}»: не указан вес брутто у ${listed}.`;
}
