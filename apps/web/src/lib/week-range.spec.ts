import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { defaultShoppingWeekDate, weekDays, weekRange } from './week-range.ts';

describe('weekRange', () => {
  it('returns Monday through Sunday for a midweek date', () => {
    assert.deepEqual(weekRange('2026-12-23'), { from: '2026-12-21', to: '2026-12-27' });
  });

  it('keeps Monday as the start of its own week', () => {
    assert.deepEqual(weekRange('2026-12-21T00:00:00.000Z'), {
      from: '2026-12-21',
      to: '2026-12-27',
    });
  });

  it('treats Sunday as the end of the current week', () => {
    assert.deepEqual(weekRange('2026-12-27'), { from: '2026-12-21', to: '2026-12-27' });
  });

  it('starts the week on Sunday when asked', () => {
    assert.deepEqual(weekRange('2026-12-23', 0), { from: '2026-12-20', to: '2026-12-26' });
  });

  it('lists Monday through Sunday for a week start', () => {
    assert.deepEqual(weekDays('2026-12-21'), [
      '2026-12-21',
      '2026-12-22',
      '2026-12-23',
      '2026-12-24',
      '2026-12-25',
      '2026-12-26',
      '2026-12-27',
    ]);
  });
});

describe('defaultShoppingWeekDate', () => {
  it('keeps today when the current week already has a plan', () => {
    assert.equal(
      defaultShoppingWeekDate(['2026-12-22T00:00:00.000Z', '2026-11-25'], '2026-12-22'),
      '2026-12-22',
    );
  });

  it('opens the latest plan week when the current week is empty', () => {
    assert.equal(
      defaultShoppingWeekDate(['2018-04-11', '2026-11-25T00:00:00.000Z'], '2026-12-22'),
      '2026-11-25',
    );
  });

  it('keeps today when there are no plans yet', () => {
    assert.equal(defaultShoppingWeekDate([], '2026-12-22'), '2026-12-22');
  });
});
