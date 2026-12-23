export function planItemServings({
  planServings,
  itemServings,
  recipeServings,
}: {
  planServings?: number | null;
  itemServings?: Array<number | null | undefined>;
  recipeServings?: number | null;
}) {
  if (typeof planServings === 'number' && planServings > 1) {
    return planServings;
  }

  const lastItem = [...(itemServings ?? [])]
    .reverse()
    .find((value) => typeof value === 'number' && value > 0);
  if (typeof lastItem === 'number') {
    return lastItem;
  }

  if (typeof recipeServings === 'number' && recipeServings > 0) {
    return recipeServings;
  }

  return 1;
}
