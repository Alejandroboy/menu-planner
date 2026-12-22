import { KitchenSettings, MealType } from '@/api/types';
import { DEFAULT_SETTINGS } from '@/api/use-settings.hook';

export function mealLabels(settings: KitchenSettings = DEFAULT_SETTINGS): Record<MealType, string> {
  return {
    [MealType.BREAKFAST]: settings.breakfastLabel,
    [MealType.LUNCH]: settings.lunchLabel,
    [MealType.DINNER]: settings.dinnerLabel,
    [MealType.SNACK]: settings.snackLabel,
  };
}

export function mealOrder(settings: KitchenSettings = DEFAULT_SETTINGS): MealType[] {
  const order = [MealType.BREAKFAST, MealType.LUNCH, MealType.DINNER];
  if (settings.snackEnabled) {
    order.push(MealType.SNACK);
  }
  return order;
}
