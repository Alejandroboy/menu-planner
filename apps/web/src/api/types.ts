export interface MenuPlan {
  id: number;
  name: string;
  date: string;
  defaultServings?: number;
  archived?: boolean;
  tripId?: number | null;
  items: MenuPlanItem[];
}

export interface Trip {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  servings: number;
  plans: MenuPlan[];
}

export interface MenuPlanItem {
  id: number;
  menuPlanId: number;
  recipeId: number;
  mealType: 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK' | null;
  servings: number;
  recipe?: {
    id: number;
    name: string;
    ingredients?: Array<{
      grossWeightG: number;
      ingredient?: { name: string };
    }>;
  };
}

export interface Recipe {
  defaultServings: number;
  description: string | null;
  id: number;
  ingredients: RecipeIngredient[] | [];
  name: string;
  portionWeightG: number;
}

export interface RecipeIngredient {
  applyColdProcessing: boolean;
  grossWeightG: number;
  id: number;
  ingredientId: number;
  processingTypeId: number;
  recipeId: number;
  ingredient?: {
    id: number;
    name: string;
    lossCold?: number;
    lossFry?: number;
    lossBoil?: number;
    lossBake?: number;
  };
  processingType?: {
    id: number;
    name: string;
    yieldKind?: YieldKind;
  };
}

export interface Unit {
  id: number;
  name: string;
  gramsPerUnit: number | null;
}

export type YieldKind = 'NONE' | 'BOIL' | 'FRY' | 'BAKE';

export interface ProcessingType {
  id: number;
  name: string;
  yieldKind: YieldKind;
}

export interface Supplier {
  id: number;
  name: string;
  note?: string | null;
  _count?: { ingredients: number };
}

export interface KitchenSettings {
  id: number;
  name: string;
  weekStartsOn: number;
  catalogPublic: boolean;
  breakfastLabel: string;
  lunchLabel: string;
  dinnerLabel: string;
  snackLabel: string;
  snackEnabled: boolean;
}

export interface Ingredient {
  id: number;
  name?: string;
  unitId?: number;
  gramsPerUnit?: number;
  lossCold?: number;
  lossFry?: number;
  lossBoil?: number;
  lossBake?: number;
  supplierId?: number | null;
  packName?: string | null;
  packSize?: number | null;
  supplier?: Supplier | null;
  unit: {
    id: number;
    name: string;
    gramsPerUnit: number;
  };
}

export interface ShoppingItem {
  grams: number;
  quantity: number;
  gramsPerUnit: number;
  name: string;
  unit: string;
  packs?: number | null;
  packName?: string | null;
  supplier?: string | null;
}

export enum MutationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  ADD = 'add',
}

export enum MealType {
  BREAKFAST = 'BREAKFAST',
  LUNCH = 'LUNCH',
  DINNER = 'DINNER',
  SNACK = 'SNACK',
}
