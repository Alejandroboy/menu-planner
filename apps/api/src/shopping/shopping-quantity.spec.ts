import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { calculateShoppingList } from './shopping-quantity';

describe('calculateShoppingList', () => {
  it('uses brutto times servings, matching Access plan 111 salad', () => {
    const lines = calculateShoppingList([
      {
        servings: 20,
        ingredients: [
          {
            ingredientId: 6,
            grossWeightG: 187,
            name: 'Капуста белокачанная',
            unit: 'кг.',
          },
        ],
      },
    ]);

    assert.deepEqual(lines, [
      { name: 'Капуста белокачанная', grams: 3740, unit: 'кг.' },
    ]);
  });

  it('keeps full brutto even when the recipe used cold processing or frying', () => {
    const lines = calculateShoppingList([
      {
        servings: 20,
        ingredients: [
          {
            ingredientId: 6,
            grossWeightG: 187,
            name: 'Капуста белокачанная',
            unit: 'кг.',
          },
          {
            ingredientId: 1,
            grossWeightG: 100,
            name: 'Лук репчатый',
            unit: 'кг.',
          },
        ],
      },
    ]);

    assert.equal(lines.find((line) => line.name === 'Капуста белокачанная')?.grams, 3740);
    assert.equal(lines.find((line) => line.name === 'Лук репчатый')?.grams, 2000);
  });

  it('sums the same ingredient across dishes', () => {
    const lines = calculateShoppingList([
      {
        servings: 2,
        ingredients: [
          { ingredientId: 1, grossWeightG: 41, name: 'Лук репчатый', unit: 'кг.' },
        ],
      },
      {
        servings: 3,
        ingredients: [
          { ingredientId: 1, grossWeightG: 14, name: 'Лук репчатый', unit: 'кг.' },
        ],
      },
    ]);

    assert.deepEqual(lines, [{ name: 'Лук репчатый', grams: 124, unit: 'кг.' }]);
  });
});
