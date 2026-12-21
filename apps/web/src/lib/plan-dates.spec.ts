import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { shiftDateInput } from './plan-dates.ts';

describe('shiftDateInput', () => {
  it('moves a calendar date without timezone drift', () => {
    assert.equal(shiftDateInput('2026-12-21T00:00:00.000Z', 1), '2026-12-22');
    assert.equal(shiftDateInput('2026-12-31', 1), '2027-01-01');
  });
});
