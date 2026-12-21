export function comparePlansByDateDesc<T extends { date: string; name: string }>(
  left: T,
  right: T,
) {
  const dateOrder = right.date.slice(0, 10).localeCompare(left.date.slice(0, 10));
  if (dateOrder !== 0) {
    return dateOrder;
  }

  return left.name.localeCompare(right.name, 'ru');
}

export function sortPlansByDateDesc<T extends { date: string; name: string }>(plans: T[]): T[] {
  return [...plans].sort(comparePlansByDateDesc);
}
