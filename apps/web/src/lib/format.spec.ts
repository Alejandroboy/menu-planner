import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  formatDate,
  formatGrams,
  formatRecipeGrams,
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
});
