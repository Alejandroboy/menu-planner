import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  incompletePlanRecipes,
  incompleteRecipeWarning,
  isRecipeComplete,
  recipeOptionLabel,
} from './recipe-completeness.ts';

describe('recipe completeness helpers', () => {
  it('flags recipes with empty composition or zero brutto', () => {
    assert.equal(isRecipeComplete({ ingredients: [] }), false);
    assert.equal(
      isRecipeComplete({
        ingredients: [{ grossWeightG: 0, ingredient: { name: 'Лимон' } }],
      }),
      false,
    );
    assert.equal(
      isRecipeComplete({
        ingredients: [{ grossWeightG: 35, ingredient: { name: 'Чечевица красная' } }],
      }),
      true,
    );
  });

  it('explains why a recipe cannot go into a plan', () => {
    assert.match(
      incompleteRecipeWarning({
        name: 'Мерджимек',
        ingredients: [{ grossWeightG: 0, ingredient: { name: 'Лимон' } }],
      }) ?? '',
      /Лимон/,
    );
  });

  it('marks incomplete recipes in selectors and plan warnings', () => {
    assert.equal(
      recipeOptionLabel({
        name: 'Азу по-татарски',
        ingredients: [{ grossWeightG: 0 }],
      }),
      'Азу по-татарски — нет веса',
    );
    assert.deepEqual(
      incompletePlanRecipes([
        { name: 'Салат', ingredients: [{ grossWeightG: 187 }] },
        { name: 'Азу по-татарски', ingredients: [{ grossWeightG: 0 }] },
      ]),
      ['Азу по-татарски'],
    );
  });
});
