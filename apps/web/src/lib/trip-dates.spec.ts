import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pickCurrentTrip, tripDates, tripDayCount } from './trip-dates.ts';

describe('trip dates', () => {
  it('spans New Year from 31 December through 3 January', () => {
    assert.deepEqual(tripDates('2026-12-31', 4), [
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ]);
    assert.equal(tripDayCount('2026-12-31', '2027-01-03'), 4);
  });

  it('prefers the current trip, then the nearest upcoming one', () => {
    const trips = [
      { id: 1, startDate: '2026-12-20', endDate: '2026-12-22' },
      { id: 2, startDate: '2026-12-31', endDate: '2027-01-03' },
      { id: 3, startDate: '2027-02-01', endDate: '2027-02-04' },
    ];

    assert.equal(pickCurrentTrip(trips, '2027-01-01')?.id, 2);
    assert.equal(pickCurrentTrip(trips, '2026-12-27')?.id, 2);
    assert.equal(pickCurrentTrip(trips, '2027-03-01'), undefined);
  });
});
