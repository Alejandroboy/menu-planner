import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { RecipesService } from './recipes.service';

type PrismaMock = {
  recipe: {
    findUnique: (args: unknown) => Promise<unknown>;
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
    findFirst: (args: unknown) => Promise<unknown>;
    update: (args: unknown) => Promise<unknown>;
    delete: (args: unknown) => Promise<unknown>;
  };
  ingredient: {
    findUnique: (args: unknown) => Promise<unknown>;
  };
};

const unusedIngredient = {
  findUnique: async () => ({ id: 3 }),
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
        findUnique: async () => null,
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

    await assert.rejects(() => service.findOne(99), NotFoundException);
  });

  it('blocks deleting a recipe that is used in a menu plan', async () => {
    let deleted = false;
    const service = await createService({
      recipe: {
        findUnique: async () => recipe(),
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

    await assert.rejects(() => service.delete(10), ConflictException);
    assert.equal(deleted, false);
  });

  it('deletes a recipe that is not used anywhere', async () => {
    let deletedId: number | undefined;
    const service = await createService({
      recipe: {
        findUnique: async () => recipe(),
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

    await service.delete(10);
    assert.equal(deletedId, 10);
  });

  it('refuses to update or delete an ingredient row from another recipe', async () => {
    const findFirstCalls: unknown[] = [];
    const service = await createService({
      recipe: {
        findUnique: async () => recipe(),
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
      () => service.updateIngredient(10, 55, { grossWeightG: 20 }),
      NotFoundException,
    );
    await assert.rejects(() => service.deleteIngredient(10, 55), NotFoundException);
    assert.deepEqual(findFirstCalls, [
      { where: { id: 55, recipeId: 10 } },
      { where: { id: 55, recipeId: 10 } },
    ]);
  });

  it('refuses to add composition to a missing recipe', async () => {
    let created = false;
    const service = await createService({
      recipe: {
        findUnique: async () => null,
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
        service.addIngredient(99, {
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
        findUnique: async () => recipe(),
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
      ingredient: { findUnique: async () => null },
    });

    await assert.rejects(
      () =>
        service.addIngredient(10, {
          ingredientId: 404,
          grossWeightG: 40,
          processingTypeId: 4,
        }),
      NotFoundException,
    );
    assert.equal(created, false);
  });
});
