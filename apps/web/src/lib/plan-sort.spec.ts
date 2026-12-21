import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sortPlansByDateDesc } from './plan-sort.ts';

describe('sortPlansByDateDesc', () => {
  it('puts newer plans first and sorts the same date by name', () => {
    const sorted = sortPlansByDateDesc([
      { name: 'Ышо Тест', date: '2018-11-26' },
      { name: 'Ретрит', date: '2026-06-12T00:00:00.000Z' },
      { name: 'Автобусный тур', date: '2019-12-17' },
      { name: 'Завтрак', date: '2026-06-12' },
    ]);

    assert.deepEqual(
      sorted.map((plan) => plan.name),
      ['Завтрак', 'Ретрит', 'Автобусный тур', 'Ышо Тест'],
    );
  });
});
