export function scaleGrossWeight(grossWeightG: number, servings: number) {
  const safeServings = Number.isFinite(servings) && servings >= 1 ? servings : 1;
  return grossWeightG * safeServings;
}
