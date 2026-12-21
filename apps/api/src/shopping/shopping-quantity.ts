export type ShoppingIngredientInput = {
  ingredientId: number;
  grossWeightG: number;
  gramsPerUnit: number;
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
  quantity: number;
  gramsPerUnit: number;
  unit: string;
};

/**
 * Access query «Продукты по меню»:
 * Sum([вес брутто] * [Количество порций] / [Гр/ед]).
 * Coefficients of cold/thermal processing belong to «Выход блюда», not shopping.
 */
export function calculateShoppingList(items: ShoppingPlanItemInput[]): ShoppingLine[] {
  const totals = new Map<
    number,
    { name: string; grams: number; gramsPerUnit: number; unit: string }
  >();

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
          gramsPerUnit: ingredient.gramsPerUnit,
          unit: ingredient.unit,
        });
      }
    }
  }

  return Array.from(totals.values()).map((line) => {
    const gramsPerUnit = line.gramsPerUnit > 0 ? line.gramsPerUnit : 1;
    return {
      name: line.name,
      grams: Math.round(line.grams),
      quantity: line.grams / gramsPerUnit,
      gramsPerUnit,
      unit: line.unit,
    };
  });
}
