import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { weekRange } from './week-range.ts';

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
});
