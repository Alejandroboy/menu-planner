export type YieldKind = 'NONE' | 'BOIL' | 'FRY' | 'BAKE';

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
  processingType?: { yieldKind?: YieldKind | null };
  ingredient?: YieldIngredient;
};

function retention(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 1;
}

function yieldKindOf(row: YieldRow): YieldKind {
  if (row.processingType?.yieldKind) {
    return row.processingType.yieldKind;
  }
  switch (row.processingTypeId) {
    case 1:
      return 'BOIL';
    case 2:
      return 'FRY';
    case 3:
      return 'BAKE';
    default:
      return 'NONE';
  }
}

export function thermalRetention(
  processing: number | YieldRow,
  ingredient: YieldIngredient | undefined,
): number {
  const kind =
    typeof processing === 'number'
      ? yieldKindOf({
          grossWeightG: 0,
          applyColdProcessing: false,
          processingTypeId: processing,
        })
      : yieldKindOf(processing);

  switch (kind) {
    case 'BOIL':
      return retention(ingredient?.lossBoil);
    case 'FRY':
      return retention(ingredient?.lossFry);
    case 'BAKE':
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
  const yieldG = netG * thermalRetention(row, row.ingredient);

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
