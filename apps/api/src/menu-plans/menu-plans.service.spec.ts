import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { MenuPlansService } from './menu-plans.service';

async function createService(prisma: unknown) {
  const moduleRef = await Test.createTestingModule({
    providers: [MenuPlansService, { provide: PrismaService, useValue: prisma }],
  }).compile();
  return moduleRef.get(MenuPlansService);
}

const plan = { id: 4, name: 'Понедельник', items: [] };

describe('MenuPlansService', () => {
  it('throws when the plan does not exist', async () => {
    const service = await createService({
      menuPlan: { findUnique: async () => null },
    });

    await assert.rejects(() => service.findOne(4), NotFoundException);
  });

  it('refuses to update or delete a dish that belongs to another plan', async () => {
    const findFirstCalls: unknown[] = [];
    const service = await createService({
      menuPlan: { findUnique: async () => plan },
      menuPlanItem: {
        findFirst: async (args: unknown) => {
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
    });

    await assert.rejects(() => service.updateMenuItem(4, 18, { servings: 2 }), NotFoundException);
    await assert.rejects(() => service.deleteMenuItem(4, 18), NotFoundException);
    assert.deepEqual(findFirstCalls, [
      { where: { id: 18, menuPlanId: 4 } },
      { where: { id: 18, menuPlanId: 4 } },
    ]);
  });

  it('throws when updating a dish to a missing recipe', async () => {
    const service = await createService({
      menuPlan: { findUnique: async () => plan },
      menuPlanItem: {
        findFirst: async () => ({ id: 18, menuPlanId: 4 }),
        update: async () => {
          throw new Error('should not update');
        },
      },
      recipe: { findUnique: async () => null },
    });

    await assert.rejects(() => service.updateMenuItem(4, 18, { recipeId: 99 }), NotFoundException);
  });

  it('refuses to put a recipe with missing brutto weights into a plan', async () => {
    const service = await createService({
      menuPlan: { findUnique: async () => plan },
      menuPlanItem: {
        create: async () => {
          throw new Error('should not create');
        },
      },
      recipe: {
        findUnique: async () => ({
          id: 77,
          name: 'Азу по-татарски',
          ingredients: [{ grossWeightG: 0, ingredient: { name: 'Картофель' } }],
        }),
      },
    });

    await assert.rejects(
      () => service.addMenuItem(4, { recipeId: 77, mealType: 'LUNCH', servings: 2 } as never),
      BadRequestException,
    );
  });
});
