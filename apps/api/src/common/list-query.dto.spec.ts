import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { nameContains, pageResult, wantsPage } from './list-query.dto';

describe('list query helpers', () => {
  it('pages only when a limit is present', () => {
    assert.equal(wantsPage({}), false);
    assert.equal(wantsPage({ limit: 24 }), true);
  });

  it('builds a case-insensitive name filter', () => {
    assert.deepEqual(nameContains(undefined), {});
    assert.deepEqual(nameContains('борщ'), {
      name: { contains: 'борщ', mode: 'insensitive' },
    });
  });

  it('wraps a page with total and offsets', () => {
    assert.deepEqual(pageResult(['a'], 9, { limit: 1, offset: 2 }), {
      items: ['a'],
      total: 9,
      limit: 1,
      offset: 2,
    });
  });
});
