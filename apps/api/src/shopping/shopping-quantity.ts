export type ShoppingIngredientInput = {
  ingredientId: number;
  grossWeightG: number;
  gramsPerUnit: number;
  name: string;
  unit: string;
  packName?: string | null;
  packSize?: number | null;
  supplier?: string | null;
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
  packs: number | null;
  packName: string | null;
  supplier: string | null;
};

export class InvalidGramsPerUnitError extends Error {
  readonly names: string[];

  constructor(names: string[]) {
    const unique = [...new Set(names)];
    super(
      unique.length === 1
        ? `У продукта «${unique[0]}» вес единицы должен быть больше нуля.`
        : `Вес единицы должен быть больше нуля: ${unique.join(', ')}.`,
    );
    this.name = 'InvalidGramsPerUnitError';
    this.names = unique;
  }
}

/**
 * Access query «Продукты по меню»:
 * Sum([вес брутто] * [Количество порций] / [Гр/ед]).
 * Coefficients of cold/thermal processing belong to «Выход блюда», not shopping.
 */
export function calculateShoppingList(items: ShoppingPlanItemInput[]): ShoppingLine[] {
  const totals = new Map<
    number,
    {
      name: string;
      grams: number;
      gramsPerUnit: number;
      unit: string;
      packName: string | null;
      packSize: number | null;
      supplier: string | null;
    }
  >();
  const invalidNames: string[] = [];

  for (const item of items) {
    for (const ingredient of item.ingredients) {
      if (!(ingredient.gramsPerUnit > 0)) {
        invalidNames.push(ingredient.name);
      }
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
          packName: ingredient.packName ?? null,
          packSize: ingredient.packSize ?? null,
          supplier: ingredient.supplier ?? null,
        });
      }
    }
  }

  if (invalidNames.length > 0) {
    throw new InvalidGramsPerUnitError(invalidNames);
  }

  return Array.from(totals.values()).map((line) => ({
    name: line.name,
    grams: Math.round(line.grams),
    quantity: line.grams / line.gramsPerUnit,
    gramsPerUnit: line.gramsPerUnit,
    unit: line.unit,
    packs:
      line.packSize && line.packSize > 0
        ? Math.ceil(line.grams / line.gramsPerUnit / line.packSize)
        : null,
    packName: line.packName,
    supplier: line.supplier,
  }));
}
