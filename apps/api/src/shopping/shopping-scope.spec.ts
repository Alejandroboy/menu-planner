import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isShoppingScope } from './shopping-scope';

describe('shopping scope', () => {
  it('accepts week, plan and combined plan keys', () => {
    assert.equal(isShoppingScope('week:2026-12-28:2027-01-03'), true);
    assert.equal(isShoppingScope('plan:139'), true);
    assert.equal(isShoppingScope('plans:12,15'), true);
    assert.equal(isShoppingScope('trip:4'), true);
  });

  it('rejects empty and foreign keys', () => {
    assert.equal(isShoppingScope(''), false);
    assert.equal(isShoppingScope('week:today'), false);
    assert.equal(isShoppingScope('plans:'), false);
    assert.equal(isShoppingScope('../etc'), false);
  });
});
