import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  pruneCheckedNames,
  readCheckedNames,
  toggleCheckedName,
  writeCheckedNames,
} from './shopping-checklist.ts';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    getItem(key: string) {
      return data[key] ?? null;
    },
    setItem(key: string, value: string) {
      data[key] = value;
    },
  };
}

describe('shopping checklist', () => {
  it('keeps checked names for a shopping scope and ignores broken storage', () => {
    const storage = memoryStorage();
    writeCheckedNames('week:2026-12-21:2026-12-27', ['Морковь', 'Лук'], storage);
    assert.deepEqual(readCheckedNames('week:2026-12-21:2026-12-27', storage), ['Морковь', 'Лук']);
    assert.deepEqual(readCheckedNames('week:other', storage), []);

    const broken = memoryStorage({ 'menu-planner.shopping-checklist.week:x': '{nope' });
    assert.deepEqual(readCheckedNames('week:x', broken), []);
  });

  it('toggles a product and drops names that left the list', () => {
    assert.deepEqual(toggleCheckedName(['Морковь'], 'Лук'), ['Морковь', 'Лук']);
    assert.deepEqual(toggleCheckedName(['Морковь', 'Лук'], 'Морковь'), ['Лук']);
    assert.deepEqual(pruneCheckedNames(['Морковь', 'Соль'], ['Морковь', 'Лук']), ['Морковь']);
  });
});
