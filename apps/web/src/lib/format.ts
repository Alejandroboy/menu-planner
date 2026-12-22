export function formatDate(value: string) {
  return new Date(value).toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function toDateInputValue(value: string) {
  return value.slice(0, 10);
}

export function formatGrams(value: number) {
  return `${new Intl.NumberFormat('ru-RU').format(value)} г`;
}

export function formatRecipeGrams(value: number) {
  return `${new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format(value)} г`;
}

export function formatShoppingQuantity(quantity: number, unit: string) {
  const formatted = new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 3,
  }).format(quantity);
  return `${formatted} ${unit}`;
}

export function formatShoppingListText({
  planName,
  planDate,
  items,
  incompleteRecipes = [],
}: {
  planName?: string;
  planDate?: string;
  items: Array<{
    name: string;
    grams: number;
    quantity: number;
    unit: string;
    packs?: number | null;
    packName?: string | null;
    supplier?: string | null;
  }>;
  incompleteRecipes?: string[];
}): string {
  const lines: string[] = [];

  if (planName) {
    lines.push(planName);
  }
  if (planDate) {
    lines.push(planDate);
  }
  if (lines.length > 0) {
    lines.push('');
  }

  lines.push('Список покупок');

  for (const item of items) {
    const pack =
      item.packs && item.packName ? `, ${item.packs} ${item.packName}` : '';
    const supplier = item.supplier ? `, ${item.supplier}` : '';
    lines.push(`${item.name} — ${formatShoppingQuantity(item.quantity, item.unit)}${pack}${supplier}`);
  }

  if (items.length > 0) {
    const totalGrams = items.reduce((sum, item) => sum + item.grams, 0);
    lines.push('');
    lines.push(`Итого: ${formatGrams(totalGrams)}`);
  }

  if (incompleteRecipes.length > 0) {
    lines.push('');
    lines.push(
      `В закупке не хватает веса у рецептов: ${incompleteRecipes.join(', ')}. Заполните брутто в составе, иначе список будет неполным.`,
    );
  }

  return lines.join('\n');
}

export function pluralize(count: number, one: string, few: string, many: string) {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
