export type YieldIngredient = {
  lossCold?: number;
  lossFry?: number;
  lossBoil?: number;
  lossBake?: number;
};

export type YieldRow = {
  grossWeightG: number;
  applyColdProcessing: boolean;
  processingTypeId: number;
  ingredient?: YieldIngredient;
};

function retention(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 1;
}

export function thermalRetention(
  processingTypeId: number,
  ingredient: YieldIngredient | undefined,
): number {
  switch (processingTypeId) {
    case 1:
      return retention(ingredient?.lossBoil);
    case 2:
      return retention(ingredient?.lossFry);
    case 3:
      return retention(ingredient?.lossBake);
    default:
      return 1;
  }
}

export function recipeRowWeights(row: YieldRow): {
  grossG: number;
  netG: number;
  yieldG: number;
} {
  const grossG = Number.isFinite(row.grossWeightG) ? row.grossWeightG : 0;
  const netG = row.applyColdProcessing ? grossG * retention(row.ingredient?.lossCold) : grossG;
  const yieldG = netG * thermalRetention(row.processingTypeId, row.ingredient);

  return { grossG, netG, yieldG };
}

export function recipeTotals(rows: YieldRow[]): {
  grossG: number;
  netG: number;
  yieldG: number;
} {
  return rows.reduce(
    (totals, row) => {
      const weights = recipeRowWeights(row);
      return {
        grossG: totals.grossG + weights.grossG,
        netG: totals.netG + weights.netG,
        yieldG: totals.yieldG + weights.yieldG,
      };
    },
    { grossG: 0, netG: 0, yieldG: 0 },
  );
}
