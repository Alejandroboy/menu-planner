export type QualityIssueKind =
  | 'incomplete-recipe'
  | 'missing-portion'
  | 'duplicate-recipe'
  | 'invalid-grams'
  | 'invalid-yield'
  | 'unit-mismatch'
  | 'duplicate-ingredient'
  | 'empty-plan';

export type QualityIssue = {
  id: string;
  kind: QualityIssueKind;
  title: string;
  detail: string;
  href: string;
};

type RecipeInput = {
  id: number;
  name: string;
  portionWeightG?: number | null;
  ingredients?: Array<{
    grossWeightG: number;
    ingredient?: { name?: string | null } | null;
  }>;
};

type IngredientInput = {
  id: number;
  name?: string | null;
  gramsPerUnit?: number | null;
  lossCold?: number | null;
  lossFry?: number | null;
  lossBoil?: number | null;
  lossBake?: number | null;
  unit?: { name?: string | null } | null;
};

type PlanInput = {
  id: number;
  name: string;
  items?: unknown[];
};

const KIND_ORDER: QualityIssueKind[] = [
  'incomplete-recipe',
  'missing-portion',
  'duplicate-recipe',
  'invalid-grams',
  'invalid-yield',
  'unit-mismatch',
  'duplicate-ingredient',
  'empty-plan',
];

function recipeIsComplete(recipe: RecipeInput) {
  const ingredients = recipe.ingredients ?? [];
  return ingredients.length > 0 && ingredients.every((row) => row.grossWeightG >= 1);
}

function normalizeName(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? '';
}

function duplicateNames(names: Array<string | null | undefined>) {
  const counts = new Map<string, number>();
  for (const name of names) {
    const key = normalizeName(name);
    if (!key) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

export function unitWeightMismatch(unitName: string | null | undefined, gramsPerUnit: number) {
  const unit = unitName?.trim() ?? '';
  if (unit === 'кг.' && gramsPerUnit !== 1000) {
    return 'Для килограмма ожидается 1000 г на единицу.';
  }
  if (unit === 'л.' && (gramsPerUnit < 900 || gramsPerUnit > 1100)) {
    return 'Для литра ожидается около 1000 г на единицу.';
  }
  if (unit === 'гр.' && gramsPerUnit >= 100) {
    return 'Для грамма вес единицы выглядит слишком большим.';
  }
  return null;
}

export function collectDataQualityIssues(input: {
  recipes: RecipeInput[];
  ingredients: IngredientInput[];
  plans: PlanInput[];
}): QualityIssue[] {
  const issues: QualityIssue[] = [];
  const recipeDupes = duplicateNames(input.recipes.map((recipe) => recipe.name));
  const ingredientDupes = duplicateNames(input.ingredients.map((ingredient) => ingredient.name));

  for (const recipe of input.recipes) {
    if (!recipeIsComplete(recipe)) {
      issues.push({
        id: `incomplete-recipe-${recipe.id}`,
        kind: 'incomplete-recipe',
        title: recipe.name,
        detail:
          (recipe.ingredients?.length ?? 0) === 0
            ? 'В составе нет продуктов, рецепт нельзя положить в план.'
            : 'В составе есть продукты без веса брутто.',
        href: `/recipes/${recipe.id}`,
      });
    }

    if (!(typeof recipe.portionWeightG === 'number' && recipe.portionWeightG > 0)) {
      issues.push({
        id: `missing-portion-${recipe.id}`,
        kind: 'missing-portion',
        title: recipe.name,
        detail: 'Не указан вес порции.',
        href: `/recipes/${recipe.id}`,
      });
    }

    if ((recipeDupes.get(normalizeName(recipe.name)) ?? 0) > 1) {
      issues.push({
        id: `duplicate-recipe-${recipe.id}`,
        kind: 'duplicate-recipe',
        title: recipe.name,
        detail: 'Такое же название есть у другого рецепта.',
        href: `/recipes/${recipe.id}`,
      });
    }
  }

  for (const ingredient of input.ingredients) {
    const name = ingredient.name?.trim() || 'Продукт без названия';
    const grams = ingredient.gramsPerUnit ?? 0;
    const href = `/ingredients/${ingredient.id}`;

    if (!(grams > 0)) {
      issues.push({
        id: `invalid-grams-${ingredient.id}`,
        kind: 'invalid-grams',
        title: name,
        detail: 'Вес единицы должен быть больше нуля.',
        href,
      });
    }

    const yields = [
      ingredient.lossCold,
      ingredient.lossFry,
      ingredient.lossBoil,
      ingredient.lossBake,
    ];
    if (yields.some((value) => !(typeof value === 'number' && value > 0))) {
      issues.push({
        id: `invalid-yield-${ingredient.id}`,
        kind: 'invalid-yield',
        title: name,
        detail: 'Коэффициент выхода должен быть больше нуля.',
        href,
      });
    }

    const mismatch = grams > 0 ? unitWeightMismatch(ingredient.unit?.name, grams) : null;
    if (mismatch) {
      issues.push({
        id: `unit-mismatch-${ingredient.id}`,
        kind: 'unit-mismatch',
        title: name,
        detail: mismatch,
        href,
      });
    }

    if ((ingredientDupes.get(normalizeName(ingredient.name)) ?? 0) > 1) {
      issues.push({
        id: `duplicate-ingredient-${ingredient.id}`,
        kind: 'duplicate-ingredient',
        title: name,
        detail: 'Такое же название есть у другого продукта.',
        href,
      });
    }
  }

  for (const plan of input.plans) {
    if ((plan.items?.length ?? 0) === 0) {
      issues.push({
        id: `empty-plan-${plan.id}`,
        kind: 'empty-plan',
        title: plan.name,
        detail: 'В плане пока нет блюд.',
        href: `/menu-plans/${plan.id}`,
      });
    }
  }

  return issues.sort((left, right) => {
    const kindOrder = KIND_ORDER.indexOf(left.kind) - KIND_ORDER.indexOf(right.kind);
    if (kindOrder !== 0) {
      return kindOrder;
    }
    return left.title.localeCompare(right.title, 'ru');
  });
}

export const QUALITY_KIND_LABELS: Record<QualityIssueKind, string> = {
  'incomplete-recipe': 'Неполные рецепты',
  'missing-portion': 'Рецепты без веса порции',
  'duplicate-recipe': 'Повторяющиеся рецепты',
  'invalid-grams': 'Продукты без веса единицы',
  'invalid-yield': 'Продукты с нулевым выходом',
  'unit-mismatch': 'Странные единицы',
  'duplicate-ingredient': 'Повторяющиеся продукты',
  'empty-plan': 'Пустые планы',
};
