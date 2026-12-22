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
            gramsPerUnit: 1000,
            name: 'Капуста белокачанная',
            unit: 'кг.',
          },
        ],
      },
    ]);

    assert.deepEqual(lines, [
      {
        name: 'Капуста белокачанная',
        grams: 3740,
        quantity: 3.74,
        gramsPerUnit: 1000,
        unit: 'кг.',
        packs: null,
        packName: null,
        supplier: null,
      },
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
            gramsPerUnit: 1000,
            name: 'Капуста белокачанная',
            unit: 'кг.',
          },
          {
            ingredientId: 1,
            grossWeightG: 100,
            gramsPerUnit: 1000,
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
          {
            ingredientId: 1,
            grossWeightG: 41,
            gramsPerUnit: 1000,
            name: 'Лук репчатый',
            unit: 'кг.',
          },
        ],
      },
      {
        servings: 3,
        ingredients: [
          {
            ingredientId: 1,
            grossWeightG: 14,
            gramsPerUnit: 1000,
            name: 'Лук репчатый',
            unit: 'кг.',
          },
        ],
      },
    ]);

    assert.deepEqual(lines, [
      {
        name: 'Лук репчатый',
        grams: 124,
        quantity: 0.124,
        gramsPerUnit: 1000,
        unit: 'кг.',
        packs: null,
        packName: null,
        supplier: null,
      },
    ]);
  });

  it('rounds packs up when a product is bought by pack', () => {
    const lines = calculateShoppingList([
      {
        servings: 1,
        ingredients: [
          {
            ingredientId: 14,
            grossWeightG: 600,
            gramsPerUnit: 50,
            name: 'Яйцо куриное',
            unit: 'шт.',
            packName: 'десяток',
            packSize: 10,
            supplier: 'Ферма',
          },
        ],
      },
    ]);

    assert.equal(lines[0]?.quantity, 12);
    assert.equal(lines[0]?.packs, 2);
    assert.equal(lines[0]?.packName, 'десяток');
    assert.equal(lines[0]?.supplier, 'Ферма');
  });

  it('converts grams to product units the way Access divided by Гр/ед', () => {
    const lines = calculateShoppingList([
      {
        servings: 20,
        ingredients: [
          {
            ingredientId: 14,
            grossWeightG: 50,
            gramsPerUnit: 50,
            name: 'Яйцо куриное',
            unit: 'шт.',
          },
          {
            ingredientId: 9,
            grossWeightG: 25,
            gramsPerUnit: 1029,
            name: 'Молоко',
            unit: 'л.',
          },
          {
            ingredientId: 8,
            grossWeightG: 16,
            gramsPerUnit: 1,
            name: 'Томат паста',
            unit: 'гр.',
          },
        ],
      },
    ]);

    assert.equal(lines.find((line) => line.name === 'Яйцо куриное')?.quantity, 20);
    assert.equal(lines.find((line) => line.name === 'Молоко')?.quantity, 500 / 1029);
    assert.equal(lines.find((line) => line.name === 'Томат паста')?.quantity, 320);
  });

  it('returns an empty list when the plan has no dishes', () => {
    assert.deepEqual(calculateShoppingList([]), []);
  });

  it('rejects a product whose unit weight is missing or zero', () => {
    assert.throws(
      () =>
        calculateShoppingList([
          {
            servings: 2,
            ingredients: [
              {
                ingredientId: 3,
                grossWeightG: 15,
                gramsPerUnit: 0,
                name: 'Соль',
                unit: 'гр.',
              },
            ],
          },
        ]),
      (error: unknown) => {
        assert.equal(error instanceof Error, true);
        assert.match((error as Error).message, /Соль/);
        assert.match((error as Error).message, /больше нуля/);
        return true;
      },
    );
  });

  it('rounds total grams to the nearest integer', () => {
    const lines = calculateShoppingList([
      {
        servings: 1,
        ingredients: [
          {
            ingredientId: 4,
            grossWeightG: 10.4,
            gramsPerUnit: 1,
            name: 'Перец',
            unit: 'гр.',
          },
        ],
      },
    ]);

    assert.equal(lines[0]?.grams, 10);
  });
});
