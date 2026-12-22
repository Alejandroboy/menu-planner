import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pageCount } from './list-page.ts';

describe('pageCount', () => {
  it('keeps at least one page and rounds up leftover rows', () => {
    assert.equal(pageCount(0, 24), 1);
    assert.equal(pageCount(24, 24), 1);
    assert.equal(pageCount(25, 24), 2);
  });
});
