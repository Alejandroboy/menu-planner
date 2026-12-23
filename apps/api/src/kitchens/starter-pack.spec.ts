import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { STARTER_INGREDIENTS, STARTER_RECIPES } from './starter-pack';

describe('starter pack', () => {
  it('copies forty products and twelve group recipes with filled brutto', () => {
    assert.equal(STARTER_INGREDIENTS.length, 40);
    assert.equal(STARTER_RECIPES.length, 12);
    assert.equal(new Set(STARTER_INGREDIENTS.map((item) => item.name)).size, 40);

    const names = new Set(STARTER_INGREDIENTS.map((item) => item.name));
    for (const recipe of STARTER_RECIPES) {
      assert.equal(recipe.defaultServings >= 15, true);
      assert.equal(recipe.portionWeightG > 0, true);
      assert.equal(recipe.ingredients.length > 0, true);
      for (const row of recipe.ingredients) {
        assert.equal(row.grossWeightG > 0, true);
        assert.equal(names.has(row.ingredient), true);
      }
    }
  });
});
