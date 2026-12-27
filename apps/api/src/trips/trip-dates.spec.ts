import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { dayPlanName, tripDates, tripEndDate } from './trip-dates';

describe('trip dates', () => {
  it('builds four days from New Year eve across the month boundary', () => {
    assert.deepEqual(tripDates('2026-12-31', 4), [
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ]);
    assert.equal(tripEndDate('2026-12-31', 4), '2027-01-03');
    assert.equal(dayPlanName('Новый год', '2026-12-31'), 'Новый год · 31 декабря');
  });
});
