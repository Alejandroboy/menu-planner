import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { planItemServings } from './plan-servings.ts';

describe('plan item servings', () => {
  it('uses the plan group size before the recipe default', () => {
    assert.equal(
      planItemServings({ planServings: 20, recipeServings: 22, itemServings: [] }),
      20,
    );
  });

  it('keeps the last dish size for old plans without a group size', () => {
    assert.equal(
      planItemServings({ planServings: 1, recipeServings: 22, itemServings: [15, 18] }),
      18,
    );
  });

  it('falls back to the recipe default on an empty old plan', () => {
    assert.equal(planItemServings({ planServings: 1, recipeServings: 22 }), 22);
  });
});
