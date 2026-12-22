const PREFIX = 'menu-planner.shopping-checklist.';

export function checklistStorageKey(scope: string) {
  return `${PREFIX}${scope}`;
}

export function readCheckedNames(
  scope: string,
  storage: Pick<Storage, 'getItem'> = localStorage,
) {
  try {
    const raw = storage.getItem(checklistStorageKey(scope));
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function writeCheckedNames(
  scope: string,
  names: string[],
  storage: Pick<Storage, 'setItem'> = localStorage,
) {
  storage.setItem(checklistStorageKey(scope), JSON.stringify([...new Set(names)]));
}

export function pruneCheckedNames(checked: string[], itemNames: string[]) {
  const allowed = new Set(itemNames);
  return checked.filter((name) => allowed.has(name));
}

export function toggleCheckedName(checked: string[], name: string) {
  return checked.includes(name) ? checked.filter((item) => item !== name) : [...checked, name];
}
