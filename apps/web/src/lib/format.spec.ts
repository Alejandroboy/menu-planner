import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  formatDate,
  formatGrams,
  formatRecipeGrams,
  formatShoppingListText,
  formatShoppingQuantity,
  pluralize,
  toDateInputValue,
} from './format.ts';

describe('format helpers', () => {
  it('formats a calendar date in Russian', () => {
    assert.equal(formatDate('2026-06-15T12:00:00.000Z'), '15 июня 2026 г.');
  });

  it('keeps the date part for an input field', () => {
    assert.equal(toDateInputValue('2026-06-15T00:00:00.000Z'), '2026-06-15');
  });

  it('formats grams and shopping quantities with Russian grouping', () => {
    assert.equal(formatGrams(3740), '3\u00a0740 г');
    assert.equal(formatRecipeGrams(149.6), '149,6 г');
    assert.equal(formatShoppingQuantity(3.74, 'кг.'), '3,74 кг.');
  });

  it('picks Russian plural forms', () => {
    assert.equal(pluralize(1, 'план', 'плана', 'планов'), 'план');
    assert.equal(pluralize(2, 'план', 'плана', 'планов'), 'плана');
    assert.equal(pluralize(5, 'план', 'плана', 'планов'), 'планов');
    assert.equal(pluralize(11, 'план', 'плана', 'планов'), 'планов');
    assert.equal(pluralize(21, 'план', 'плана', 'планов'), 'план');
    assert.equal(pluralize(22, 'план', 'плана', 'планов'), 'плана');
  });

  it('renders a shopping list that can be copied or printed', () => {
    const text = formatShoppingListText({
      planName: 'Понедельник',
      planDate: '15 июня 2026 г.',
      items: [
        {
          name: 'Капуста белокачанная',
          grams: 187,
          quantity: 0.187,
          unit: 'кг.',
        },
        {
          name: 'Сметана',
          grams: 20,
          quantity: 20,
          unit: 'г.',
        },
      ],
    });

    assert.equal(
      text,
      [
        'Понедельник',
        '15 июня 2026 г.',
        '',
        'Список покупок',
        'Капуста белокачанная — 0,187 кг.',
        'Сметана — 20 г.',
        '',
        'Итого: 207 г',
      ].join('\n'),
    );
  });

  it('keeps the incomplete-recipe warning in the copied shopping list', () => {
    const text = formatShoppingListText({
      items: [],
      incompleteRecipes: ['Азу по-татарски'],
    });

    assert.match(text, /Азу по-татарски/);
    assert.match(text, /не хватает веса/);
  });
});
