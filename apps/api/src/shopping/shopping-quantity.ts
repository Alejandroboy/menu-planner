export type ShoppingIngredientInput = {
  ingredientId: number;
  grossWeightG: number;
  name: string;
  unit: string;
};

export type ShoppingPlanItemInput = {
  servings: number;
  ingredients: ShoppingIngredientInput[];
};

export type ShoppingLine = {
  name: string;
  grams: number;
  unit: string;
};

/**
 * Access query «Продукты по меню»:
 * Sum([вес брутто] * [Количество порций] / [Гр/ед]).
 * Coefficients of cold/thermal processing belong to «Выход блюда», not shopping.
 * The API still returns grams; unit conversion stays a separate step.
 */
export function calculateShoppingList(items: ShoppingPlanItemInput[]): ShoppingLine[] {
  const totals = new Map<number, { name: string; grams: number; unit: string }>();

  for (const item of items) {
    for (const ingredient of item.ingredients) {
      const grams = ingredient.grossWeightG * item.servings;
      const existing = totals.get(ingredient.ingredientId);
      if (existing) {
        existing.grams += grams;
      } else {
        totals.set(ingredient.ingredientId, {
          name: ingredient.name,
          grams,
          unit: ingredient.unit,
        });
      }
    }
  }

  return Array.from(totals.values()).map((line) => ({
    ...line,
    grams: Math.round(line.grams),
  }));
}
