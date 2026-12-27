import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateRecipeDto } from './recipes/dto/create-recipe.dto';
import { CreateIngredientDto } from './ingredients/dto/create-ingredient.dto';
import { AddMenuPlanItemDto } from './menu-plans/dto/add-menu-plan-item.dto';
import { CreateMenuPlanDto } from './menu-plans/dto/create-menu-plan.dto';
import { DuplicateMenuPlanDto } from './menu-plans/dto/duplicate-menu-plan.dto';
import { ScaleMenuPlanServingsDto } from './menu-plans/dto/scale-menu-plan-servings.dto';
import { AddRecipeIngredientDto } from './recipes/dto/add-recipe-ingredient.dto';
import { DuplicateRecipeDto } from './recipes/dto/duplicate-recipe.dto';
import { LoginDto } from './auth/dto/login.dto';
import { CreateTripDto } from './trips/dto/create-trip.dto';

async function errorsOf<T extends object>(cls: new () => T, plain: object) {
  return validate(plainToInstance(cls, plain));
}

describe('DTO validation', () => {
  it('rejects a blank recipe name and servings below 1', async () => {
    const blankName = await errorsOf(CreateRecipeDto, {
      name: '   ',
      defaultServings: 2,
    });
    const zeroServings = await errorsOf(CreateRecipeDto, {
      name: 'Азу',
      defaultServings: 0,
    });

    assert.equal(blankName.length > 0, true);
    assert.equal(zeroServings.length > 0, true);
  });

  it('trims a recipe name and accepts valid servings', async () => {
    const dto = plainToInstance(CreateRecipeDto, {
      name: '  Азу  ',
      defaultServings: '4',
      portionWeightG: '250',
    });
    const errors = await validate(dto);

    assert.equal(errors.length, 0);
    assert.equal(dto.name, 'Азу');
    assert.equal(dto.defaultServings, 4);
    assert.equal(dto.portionWeightG, 250);
  });

  it('rejects an ingredient with an empty name or negative grams', async () => {
    const blankName = await errorsOf(CreateIngredientDto, {
      name: '',
      unitId: 1,
      gramsPerUnit: 1,
      lossCold: 1,
      lossFry: 1,
      lossBoil: 1,
      lossBake: 1,
    });
    const negativeGrams = await errorsOf(CreateIngredientDto, {
      name: 'Соль',
      unitId: 1,
      gramsPerUnit: -1,
      lossCold: 1,
      lossFry: 1,
      lossBoil: 1,
      lossBake: 1,
    });

    assert.equal(blankName.length > 0, true);
    assert.equal(negativeGrams.length > 0, true);
  });

  it('rejects an ingredient with zero grams or zero yield', async () => {
    const zeroGrams = await errorsOf(CreateIngredientDto, {
      name: 'Соль',
      unitId: 1,
      gramsPerUnit: 0,
      lossCold: 1,
      lossFry: 1,
      lossBoil: 1,
      lossBake: 1,
    });
    const zeroYield = await errorsOf(CreateIngredientDto, {
      name: 'Соль',
      unitId: 1,
      gramsPerUnit: 1,
      lossCold: 0,
      lossFry: 1,
      lossBoil: 1,
      lossBake: 1,
    });

    assert.equal(zeroGrams.length > 0, true);
    assert.equal(zeroYield.length > 0, true);
  });

  it('rejects a plan dish with an unknown meal type or zero servings', async () => {
    const badMeal = await errorsOf(AddMenuPlanItemDto, {
      recipeId: 1,
      mealType: 'BRUNCH',
      servings: 2,
    });
    const zeroServings = await errorsOf(AddMenuPlanItemDto, {
      recipeId: 1,
      mealType: 'LUNCH',
      servings: 0,
    });
    const valid = await errorsOf(AddMenuPlanItemDto, {
      recipeId: '7',
      mealType: 'DINNER',
      servings: '3',
    });

    assert.equal(badMeal.length > 0, true);
    assert.equal(zeroServings.length > 0, true);
    assert.equal(valid.length, 0);
  });

  it('rejects a menu plan without a date and a recipe row without an ingredient', async () => {
    const plan = await errorsOf(CreateMenuPlanDto, { name: 'Понедельник' });
    const row = await errorsOf(AddRecipeIngredientDto, {
      ingredientId: 0,
      grossWeightG: 10,
      processingTypeId: 4,
    });
    const login = await errorsOf(LoginDto, { email: '', password: '' });

    assert.equal(plan.length > 0, true);
    assert.equal(row.length > 0, true);
    assert.equal(login.length > 0, true);
  });

  it('rejects a recipe row with zero brutto weight', async () => {
    const zeroWeight = await errorsOf(AddRecipeIngredientDto, {
      ingredientId: 1,
      grossWeightG: 0,
      processingTypeId: 4,
    });
    const valid = await errorsOf(AddRecipeIngredientDto, {
      ingredientId: 1,
      grossWeightG: 15,
      processingTypeId: 4,
    });

    assert.equal(zeroWeight.length > 0, true);
    assert.equal(valid.length, 0);
  });

  it('rejects a plan copy without a date and a non-positive servings factor', async () => {
    const missingDate = await errorsOf(DuplicateMenuPlanDto, { name: 'Вторник' });
    const zeroFactor = await errorsOf(ScaleMenuPlanServingsDto, { factor: 0 });
    const validCopy = await errorsOf(DuplicateMenuPlanDto, {
      date: '2026-12-22',
      servingsFactor: '1.5',
    });

    assert.equal(missingDate.length > 0, true);
    assert.equal(zeroFactor.length > 0, true);
    assert.equal(validCopy.length, 0);
  });

  it('trims a recipe copy name and rejects a blank one', async () => {
    const blank = await errorsOf(DuplicateRecipeDto, { name: '   ' });
    const dto = plainToInstance(DuplicateRecipeDto, { name: '  Азу (копия)  ' });
    const errors = await validate(dto);

    assert.equal(blank.length > 0, true);
    assert.equal(errors.length, 0);
    assert.equal(dto.name, 'Азу (копия)');
  });

  it('accepts a four-day trip and rejects a stay longer than two weeks', async () => {
    const valid = await errorsOf(CreateTripDto, {
      name: 'Новый год',
      startDate: '2026-12-31',
      days: 4,
      servings: 15,
    });
    const tooLong = await errorsOf(CreateTripDto, {
      name: 'Новый год',
      startDate: '2026-12-31',
      days: 15,
      servings: 15,
    });

    assert.equal(valid.length, 0);
    assert.equal(tooLong.length > 0, true);
  });
});
