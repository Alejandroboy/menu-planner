import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { collectDataQualityIssues, unitWeightMismatch } from './data-quality.ts';

describe('data quality', () => {
  it('flags gram products with a kilogram-sized unit weight', () => {
    assert.equal(
      unitWeightMismatch('гр.', 1000),
      'Для грамма вес единицы выглядит слишком большим.',
    );
    assert.equal(unitWeightMismatch('кг.', 1000), null);
    assert.equal(unitWeightMismatch('л.', 1029), null);
  });

  it('collects incomplete recipes, empty plans and duplicate names', () => {
    const issues = collectDataQualityIssues({
      recipes: [
        { id: 1, name: 'Азу', portionWeightG: 250, ingredients: [] },
        {
          id: 2,
          name: 'Борщ',
          portionWeightG: 0,
          ingredients: [{ grossWeightG: 80, ingredient: { name: 'Свекла' } }],
        },
        {
          id: 3,
          name: 'Борщ',
          portionWeightG: 300,
          ingredients: [{ grossWeightG: 80, ingredient: { name: 'Свекла' } }],
        },
      ],
      ingredients: [
        {
          id: 10,
          name: 'Колбаса копченая',
          gramsPerUnit: 1000,
          lossCold: 1,
          lossFry: 1,
          lossBoil: 1,
          lossBake: 1,
          unit: { name: 'гр.' },
        },
        {
          id: 11,
          name: 'Соль',
          gramsPerUnit: 0,
          lossCold: 1,
          lossFry: 1,
          lossBoil: 1,
          lossBake: 1,
          unit: { name: 'гр.' },
        },
      ],
      plans: [{ id: 5, name: 'Лазаньи', items: [] }],
    });

    assert.deepEqual(
      issues.map((issue) => issue.kind),
      [
        'incomplete-recipe',
        'missing-portion',
        'duplicate-recipe',
        'duplicate-recipe',
        'invalid-grams',
        'unit-mismatch',
        'empty-plan',
      ],
    );
  });
});
