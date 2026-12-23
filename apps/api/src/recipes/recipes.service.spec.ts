import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { RecipesService } from './recipes.service';

type PrismaMock = {
  recipe: {
    findFirst: (args: unknown) => Promise<unknown>;
    findMany: (args: unknown) => Promise<unknown>;
    create: (args: unknown) => Promise<unknown>;
    update: (args: unknown) => Promise<unknown>;
    delete: (args: unknown) => Promise<unknown>;
  };
  menuPlanItem: {
    findMany: (args: unknown) => Promise<unknown>;
  };
  recipeIngredient: {
    create: (args: unknown) => Promise<unknown>;
    createMany?: (args: unknown) => Promise<unknown>;
    findFirst: (args: unknown) => Promise<unknown>;
    update: (args: unknown) => Promise<unknown>;
    delete: (args: unknown) => Promise<unknown>;
  };
  ingredient: {
    findFirst: (args: unknown) => Promise<unknown>;
  };
  processingType?: {
    findFirst: (args: unknown) => Promise<unknown>;
  };
  $transaction?: (fn: (tx: PrismaMock) => Promise<unknown>) => Promise<unknown>;
};

const unusedIngredient = {
  findFirst: async () => ({ id: 3 }),
};
const unusedProcessing = {
  findFirst: async () => ({ id: 4 }),
};

async function createService(prisma: PrismaMock) {
  const moduleRef = await Test.createTestingModule({
    providers: [RecipesService, { provide: PrismaService, useValue: prisma }],
  }).compile();
  return moduleRef.get(RecipesService);
}

function recipe(overrides: Record<string, unknown> = {}) {
  return {
    id: 10,
    name: 'Азу',
    defaultServings: 4,
    ingredients: [],
    ...overrides,
  };
}

describe('RecipesService', () => {
  it('throws when the recipe does not exist', async () => {
    const service = await createService({
      recipe: {
        findFirst: async () => null,
        findMany: async () => [],
        create: async () => recipe(),
        update: async () => recipe(),
        delete: async () => recipe(),
      },
      menuPlanItem: { findMany: async () => [] },
      recipeIngredient: {
        create: async () => ({}),
        findFirst: async () => null,
        update: async () => ({}),
        delete: async () => ({}),
      },
      ingredient: unusedIngredient,
    });

    await assert.rejects(() => service.findOne(1, 99), NotFoundException);
  });

  it('blocks deleting a recipe that is used in a menu plan', async () => {
    let deleted = false;
    const service = await createService({
      recipe: {
        findFirst: async () => recipe(),
        findMany: async () => [],
        create: async () => recipe(),
        update: async () => recipe(),
        delete: async () => {
          deleted = true;
          return recipe();
        },
      },
      menuPlanItem: {
        findMany: async () => [{ menuPlan: { name: 'Понедельник' } }],
      },
      recipeIngredient: {
        create: async () => ({}),
        findFirst: async () => null,
        update: async () => ({}),
        delete: async () => ({}),
      },
      ingredient: unusedIngredient,
    });

    await assert.rejects(() => service.delete(1, 10), ConflictException);
    assert.equal(deleted, false);
  });

  it('deletes a recipe that is not used anywhere', async () => {
    let deletedId: number | undefined;
    const service = await createService({
      recipe: {
        findFirst: async () => recipe(),
        findMany: async () => [],
        create: async () => recipe(),
        update: async () => recipe(),
        delete: async (args) => {
          deletedId = (args as { where: { id: number } }).where.id;
          return recipe();
        },
      },
      menuPlanItem: { findMany: async () => [] },
      recipeIngredient: {
        create: async () => ({}),
        findFirst: async () => null,
        update: async () => ({}),
        delete: async () => ({}),
      },
      ingredient: unusedIngredient,
    });

    await service.delete(1, 10);
    assert.equal(deletedId, 10);
  });

  it('refuses to update or delete an ingredient row from another recipe', async () => {
    const findFirstCalls: unknown[] = [];
    const service = await createService({
      recipe: {
        findFirst: async () => recipe(),
        findMany: async () => [],
        create: async () => recipe(),
        update: async () => recipe(),
        delete: async () => recipe(),
      },
      menuPlanItem: { findMany: async () => [] },
      recipeIngredient: {
        create: async () => ({}),
        findFirst: async (args) => {
          findFirstCalls.push(args);
          return null;
        },
        update: async () => {
          throw new Error('should not update');
        },
        delete: async () => {
          throw new Error('should not delete');
        },
      },
      ingredient: unusedIngredient,
    });

    await assert.rejects(
      () => service.updateIngredient(1, 10, 55, { grossWeightG: 20 }),
      NotFoundException,
    );
    await assert.rejects(() => service.deleteIngredient(1, 10, 55), NotFoundException);
    assert.deepEqual(findFirstCalls, [
      { where: { id: 55, recipeId: 10 } },
      { where: { id: 55, recipeId: 10 } },
    ]);
  });

  it('refuses to add composition to a missing recipe', async () => {
    let created = false;
    const service = await createService({
      recipe: {
        findFirst: async () => null,
        findMany: async () => [],
        create: async () => recipe(),
        update: async () => recipe(),
        delete: async () => recipe(),
      },
      menuPlanItem: { findMany: async () => [] },
      recipeIngredient: {
        create: async () => {
          created = true;
          return {};
        },
        findFirst: async () => null,
        update: async () => ({}),
        delete: async () => ({}),
      },
      ingredient: unusedIngredient,
    });

    await assert.rejects(
      () =>
        service.addIngredient(1, 99, {
          ingredientId: 3,
          grossWeightG: 40,
          processingTypeId: 4,
        }),
      NotFoundException,
    );
    assert.equal(created, false);
  });

  it('refuses to add a missing ingredient to a recipe', async () => {
    let created = false;
    const service = await createService({
      recipe: {
        findFirst: async () => recipe(),
        findMany: async () => [],
        create: async () => recipe(),
        update: async () => recipe(),
        delete: async () => recipe(),
      },
      menuPlanItem: { findMany: async () => [] },
      recipeIngredient: {
        create: async () => {
          created = true;
          return {};
        },
        findFirst: async () => null,
        update: async () => ({}),
        delete: async () => ({}),
      },
      ingredient: { findFirst: async () => null },
      processingType: unusedProcessing,
    });

    await assert.rejects(
      () =>
        service.addIngredient(1, 10, {
          ingredientId: 404,
          grossWeightG: 40,
          processingTypeId: 4,
        }),
      NotFoundException,
    );
    assert.equal(created, false);
  });

  it('duplicates a recipe and copies its ingredient rows', async () => {
    const source = recipe({
      description: 'Для ретрита',
      portionWeightG: 250,
      ingredients: [
        {
          ingredientId: 3,
          grossWeightG: 120,
          applyColdProcessing: true,
          processingTypeId: 1,
        },
      ],
    });
    const created = recipe({ id: 22, name: 'Азу (копия)', ingredients: source.ingredients });
    let copiedRows: unknown;
    const prisma: PrismaMock = {
      recipe: {
        findFirst: async (args) => {
          const id = (args as { where: { id: number } }).where.id;
          return id === 22 ? created : source;
        },
        findMany: async () => [],
        create: async (args) => {
          assert.deepEqual((args as { data: { name: string } }).data.name, 'Азу (копия)');
          return { id: 22 };
        },
        update: async () => recipe(),
        delete: async () => recipe(),
      },
      menuPlanItem: { findMany: async () => [] },
      recipeIngredient: {
        create: async () => ({}),
        createMany: async (args) => {
          copiedRows = args;
          return { count: 1 };
        },
        findFirst: async () => null,
        update: async () => ({}),
        delete: async () => ({}),
      },
      ingredient: unusedIngredient,
    };
    prisma.$transaction = async (fn) => fn(prisma);

    const service = await createService(prisma);
    const copy = await service.duplicate(1, 10, {});

    assert.equal((copy as { id: number }).id, 22);
    assert.deepEqual(copiedRows, {
      data: [
        {
          recipeId: 22,
          ingredientId: 3,
          grossWeightG: 120,
          applyColdProcessing: true,
          processingTypeId: 1,
        },
      ],
    });
  });
});
