import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { filterSelectOptions } from './select-options.ts';

const options = [
  { value: 1, label: 'Борщ' },
  { value: 2, label: 'Азу по-татарски — нет веса', disabled: true },
  { value: 3, label: 'Салат' },
];

describe('filterSelectOptions', () => {
  it('returns every option when the query is empty', () => {
    assert.deepEqual(filterSelectOptions(options, '  '), options);
  });

  it('matches labels case-insensitively', () => {
    assert.deepEqual(
      filterSelectOptions(options, 'азу').map((option) => option.value),
      [2],
    );
  });

  it('keeps the selected option even if it does not match the query', () => {
    assert.deepEqual(
      filterSelectOptions(options, 'салат', 1).map((option) => option.value),
      [1, 3],
    );
  });
});
