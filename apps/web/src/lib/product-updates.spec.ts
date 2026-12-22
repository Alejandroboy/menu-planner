import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PRODUCT_UPDATES, updatesByStatus } from './product-updates.ts';

describe('product updates', () => {
  it('keeps shipped kitchen changes and remaining improvements apart', () => {
    const done = updatesByStatus('done');
    const next = updatesByStatus('next');

    assert.equal(done.length > 0, true);
    assert.equal(next.length > 0, true);
    assert.equal(
      done.every((item) => item.status === 'done' && item.date && item.items.length > 0),
      true,
    );
    assert.equal(
      next.every((item) => item.status === 'next' && item.items.length > 0),
      true,
    );
    assert.equal(new Set(PRODUCT_UPDATES.map((item) => item.id)).size, PRODUCT_UPDATES.length);
    assert.equal(
      done.some((item) => item.id === 'access'),
      true,
    );
    assert.equal(
      done.some((item) => item.id === 'kitchen-week'),
      true,
    );
  });
});
