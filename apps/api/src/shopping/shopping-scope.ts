const SCOPE_PATTERN =
  /^(week:\d{4}-\d{2}-\d{2}:\d{4}-\d{2}-\d{2}|plan:\d+|plans:\d+(,\d+)*|trip:\d+)$/;

export function isShoppingScope(scope: string) {
  return SCOPE_PATTERN.test(scope);
}
