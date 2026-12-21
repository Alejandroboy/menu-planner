const PREVIEW_LIMIT = 5;

export function uniqueNames(names: Array<string | null | undefined>): string[] {
  return [...new Set(names.map((name) => name?.trim()).filter((name): name is string => Boolean(name)))];
}

export function formatInUseMessage(options: {
  entity: string;
  name: string;
  usageSingular: string;
  usagePlural: string;
  names: string[];
}): string {
  const names = uniqueNames(options.names);
  const listed = names
    .slice(0, PREVIEW_LIMIT)
    .map((item) => `«${item}»`)
    .join(', ');
  const extraCount = Math.max(0, names.length - PREVIEW_LIMIT);
  const extra = extraCount > 0 ? ` и ещё ${extraCount}` : '';
  const usage = names.length === 1 ? options.usageSingular : options.usagePlural;

  return `Нельзя удалить ${options.entity} «${options.name}»: он используется в ${usage} ${listed}${extra}.`;
}
