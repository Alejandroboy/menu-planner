import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { shoppingQueryKey } from './shopping-query.ts';

describe('shoppingQueryKey', () => {
  it('scopes the shopping cache to a single menu plan', () => {
    assert.deepEqual(shoppingQueryKey(12), ['shopping', 12]);
    assert.notDeepEqual(shoppingQueryKey(12), shoppingQueryKey(13));
  });
});
