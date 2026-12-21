import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { scaleServings } from './scale-servings';

describe('scaleServings', () => {
  it('multiplies servings and keeps at least one portion', () => {
    assert.equal(scaleServings(2, 2), 4);
    assert.equal(scaleServings(3, 0.5), 2);
    assert.equal(scaleServings(1, 0.4), 1);
    assert.equal(scaleServings(5, 1), 5);
  });
});
