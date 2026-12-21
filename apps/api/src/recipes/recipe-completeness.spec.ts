import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { incompleteRecipeMessage, missingGrossWeightNames } from './recipe-completeness';

describe('recipe completeness', () => {
  it('rejects a recipe without ingredients', () => {
    assert.equal(
      incompleteRecipeMessage({ name: 'Азу по-татарски', ingredients: [] }),
      'Нельзя добавить рецепт «Азу по-татарски»: в составе нет продуктов.',
    );
  });

  it('lists products whose brutto weight is missing', () => {
    const recipe = {
      name: 'Азу по-татарски',
      ingredients: [
        { grossWeightG: 0, ingredient: { name: 'Говядина мякоть' } },
        { grossWeightG: 0, ingredient: { name: 'Лук репчатый' } },
        { grossWeightG: 40, ingredient: { name: 'Картофель' } },
      ],
    };

    assert.deepEqual(missingGrossWeightNames(recipe), ['Говядина мякоть', 'Лук репчатый']);
    assert.equal(
      incompleteRecipeMessage(recipe),
      'Нельзя добавить рецепт «Азу по-татарски»: не указан вес брутто у «Говядина мякоть», «Лук репчатый».',
    );
  });

  it('accepts a recipe whose rows all have brutto weight', () => {
    assert.equal(
      incompleteRecipeMessage({
        name: 'Салат',
        ingredients: [{ grossWeightG: 187, ingredient: { name: 'Капуста белокачанная' } }],
      }),
      null,
    );
  });
});
