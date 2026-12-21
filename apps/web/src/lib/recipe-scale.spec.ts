import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { scaleGrossWeight } from './recipe-scale.ts';

describe('scaleGrossWeight', () => {
  it('multiplies per-serving brutto by the requested portions', () => {
    assert.equal(scaleGrossWeight(150, 1), 150);
    assert.equal(scaleGrossWeight(150, 4), 600);
    assert.equal(scaleGrossWeight(150, 0), 150);
  });
});
