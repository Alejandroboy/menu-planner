import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PrismaExceptionFilter, PrismaValidationExceptionFilter } from './prisma-exception.filter';

function host() {
  const payload: { status?: number; body?: unknown } = {};
  return {
    payload,
    switchToHttp: () => ({
      getResponse: () => ({
        status(code: number) {
          payload.status = code;
          return {
            json(body: unknown) {
              payload.body = body;
            },
          };
        },
      }),
    }),
  };
}

describe('PrismaExceptionFilter', () => {
  const filter = new PrismaExceptionFilter();

  it('maps missing rows to 404 and foreign-key conflicts to 409', () => {
    const missing = host();
    filter.catch(
      { code: 'P2025', message: 'Record to update not found.' } as never,
      missing as never,
    );
    assert.equal(missing.payload.status, 404);
    assert.deepEqual(missing.payload.body, {
      statusCode: 404,
      message: 'Запись не найдена.',
    });

    const conflict = host();
    filter.catch(
      {
        code: 'P2003',
        message: 'Foreign key constraint failed on the field: `recipe_ingredients_recipeId_fkey`',
      } as never,
      conflict as never,
    );
    assert.equal(conflict.payload.status, 409);
    assert.deepEqual(conflict.payload.body, {
      statusCode: 409,
      message: 'Нельзя сохранить запись: связанные данные отсутствуют или ещё используются.',
    });
  });

  it('hides raw Prisma details for unknown error codes', () => {
    const unknown = host();
    filter.catch(
      {
        code: 'P2010',
        message: 'Raw query failed. Table `recipe_ingredients` does not exist.',
      } as never,
      unknown as never,
    );

    assert.equal(unknown.payload.status, 500);
    assert.deepEqual(unknown.payload.body, {
      statusCode: 500,
      message: 'Не удалось сохранить данные.',
    });
    assert.equal(JSON.stringify(unknown.payload.body).includes('recipe_ingredients'), false);
  });
});

describe('PrismaValidationExceptionFilter', () => {
  it('returns a stable message instead of the Prisma validation text', () => {
    const filter = new PrismaValidationExceptionFilter();
    const invalid = host();
    filter.catch(
      {
        message: 'Unknown arg `recipeId` in data.recipeId for type RecipeIngredientCreateInput',
      } as never,
      invalid as never,
    );

    assert.equal(invalid.payload.status, 400);
    assert.deepEqual(invalid.payload.body, {
      statusCode: 400,
      message: 'Некорректные данные запроса.',
    });
  });
});
