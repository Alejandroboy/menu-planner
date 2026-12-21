import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { recipeRowWeights, recipeTotals } from './recipe-yield.ts';

describe('recipe yield', () => {
  it('matches Access salad: cabbage 187 g with cold processing and no heat', () => {
    assert.deepEqual(
      recipeRowWeights({
        grossWeightG: 187,
        applyColdProcessing: true,
        processingTypeId: 4,
        ingredient: { lossCold: 0.8, lossFry: 0.8, lossBoil: 0.79, lossBake: 0.8 },
      }),
      { grossG: 187, netG: 149.6, yieldG: 149.6 },
    );
  });

  it('keeps brutto as net when cold processing is off', () => {
    assert.deepEqual(
      recipeRowWeights({
        grossWeightG: 8,
        applyColdProcessing: false,
        processingTypeId: 4,
        ingredient: { lossCold: 0.8 },
      }),
      { grossG: 8, netG: 8, yieldG: 8 },
    );
  });

  it('applies fry, boil and bake coefficients after net weight', () => {
    const fried = recipeRowWeights({
      grossWeightG: 100,
      applyColdProcessing: true,
      processingTypeId: 2,
      ingredient: { lossCold: 0.8, lossFry: 0.7 },
    });
    const boiled = recipeRowWeights({
      grossWeightG: 98,
      applyColdProcessing: true,
      processingTypeId: 1,
      ingredient: { lossCold: 0.9, lossBoil: 0.6 },
    });
    const baked = recipeRowWeights({
      grossWeightG: 50,
      applyColdProcessing: false,
      processingTypeId: 3,
      ingredient: { lossCold: 0.8, lossBake: 0.8 },
    });

    assert.equal(fried.netG, 80);
    assert.equal(fried.yieldG, 56);
    assert.equal(boiled.netG, 88.2);
    assert.equal(boiled.yieldG, 52.92);
    assert.equal(baked.netG, 50);
    assert.equal(baked.yieldG, 40);
  });

  it('sums dish brutto, net and yield from the composition', () => {
    const totals = recipeTotals([
      {
        grossWeightG: 98,
        applyColdProcessing: true,
        processingTypeId: 1,
        ingredient: { lossCold: 0.9, lossBoil: 0.6 },
      },
      {
        grossWeightG: 25,
        applyColdProcessing: true,
        processingTypeId: 1,
        ingredient: { lossCold: 0.88, lossBoil: 0.9 },
      },
      {
        grossWeightG: 49,
        applyColdProcessing: true,
        processingTypeId: 1,
        ingredient: { lossCold: 0.75, lossBoil: 0.68 },
      },
      {
        grossWeightG: 16,
        applyColdProcessing: true,
        processingTypeId: 4,
        ingredient: { lossCold: 0.88 },
      },
      {
        grossWeightG: 8,
        applyColdProcessing: false,
        processingTypeId: 4,
        ingredient: { lossCold: 1 },
      },
    ]);

    assert.equal(totals.grossG, 196);
    assert.equal(Number(totals.netG.toFixed(2)), 169.03);
    assert.equal(Number(totals.yieldG.toFixed(2)), 119.79);
  });
});
