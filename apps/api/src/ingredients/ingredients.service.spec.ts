import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { IngredientsService } from './ingredients.service';

async function createService(prisma: unknown) {
  const moduleRef = await Test.createTestingModule({
    providers: [IngredientsService, { provide: PrismaService, useValue: prisma }],
  }).compile();
  return moduleRef.get(IngredientsService);
}

describe('IngredientsService', () => {
  it('throws when the ingredient does not exist', async () => {
    const service = await createService({
      ingredient: {
        findFirst: async () => null,
      },
    });

    await assert.rejects(() => service.findOne(1, 3), NotFoundException);
  });

  it('blocks deleting an ingredient used in a recipe', async () => {
    let deleted = false;
    const service = await createService({
      ingredient: {
        findFirst: async () => ({ id: 3, name: 'Капуста' }),
        delete: async () => {
          deleted = true;
        },
      },
      recipeIngredient: {
        findMany: async () => [{ recipe: { name: 'Салат' } }],
      },
    });

    await assert.rejects(
      () => service.delete(1, 3),
      (error: unknown) => {
        assert.equal(error instanceof ConflictException, true);
        assert.match((error as ConflictException).message, /Капуста/);
        assert.match((error as ConflictException).message, /Салат/);
        return true;
      },
    );
    assert.equal(deleted, false);
  });

  it('deletes an unused ingredient', async () => {
    let deletedId: number | undefined;
    const service = await createService({
      ingredient: {
        findFirst: async () => ({ id: 3, name: 'Капуста' }),
        delete: async (args: { where: { id: number } }) => {
          deletedId = args.where.id;
          return { id: 3 };
        },
      },
      recipeIngredient: {
        findMany: async () => [],
      },
    });

    await service.delete(1, 3);
    assert.equal(deletedId, 3);
  });
});
