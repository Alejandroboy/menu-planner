import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cn } from './cn.ts';

describe('cn', () => {
  it('merges conflicting Tailwind classes', () => {
    assert.equal(cn('px-2 py-1', 'px-4'), 'py-1 px-4');
  });
});
