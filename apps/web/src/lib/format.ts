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

export function pluralize(count: number, one: string, few: string, many: string) {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
