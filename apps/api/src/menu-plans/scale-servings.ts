export function scaleServings(servings: number, factor: number) {
  return Math.max(1, Math.round(servings * factor));
}
