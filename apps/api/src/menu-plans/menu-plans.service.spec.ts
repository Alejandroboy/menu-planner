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
  it('lists plans by date descending', async () => {
    let received: unknown;
    const service = await createService({
      menuPlan: {
        findMany: async (args: unknown) => {
          received = args;
          return [];
        },
      },
    });

    await service.findAll(1);
    assert.deepEqual((received as { orderBy: unknown }).orderBy, [
      { date: 'desc' },
      { name: 'asc' },
    ]);
    assert.equal((received as { where: { kitchenId: number } }).where.kitchenId, 1);
  });

  it('returns a page of plans when a limit is set', async () => {
    const service = await createService({
      menuPlan: {
        findMany: async () => [plan],
        count: async () => 3,
      },
      $transaction: async (operations: Array<Promise<unknown>>) => Promise.all(operations),
    });

    const page = await service.findAll(1, { limit: 1, offset: 0 });
    assert.deepEqual(page, { items: [plan], total: 3, limit: 1, offset: 0 });
  });

  it('throws when the plan does not exist', async () => {
    const service = await createService({
      menuPlan: { findFirst: async () => null },
    });

    await assert.rejects(() => service.findOne(1, 4), NotFoundException);
  });

  it('refuses to update or delete a dish that belongs to another plan', async () => {
    const findFirstCalls: unknown[] = [];
    const service = await createService({
      menuPlan: { findFirst: async () => plan },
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

    await assert.rejects(() => service.updateMenuItem(1, 4, 18, { servings: 2 }), NotFoundException);
    await assert.rejects(() => service.deleteMenuItem(1, 4, 18), NotFoundException);
    assert.deepEqual(findFirstCalls, [
      { where: { id: 18, menuPlanId: 4 } },
      { where: { id: 18, menuPlanId: 4 } },
    ]);
  });

  it('throws when updating a dish to a missing recipe', async () => {
    const service = await createService({
      menuPlan: { findFirst: async () => plan },
      menuPlanItem: {
        findFirst: async () => ({ id: 18, menuPlanId: 4 }),
        update: async () => {
          throw new Error('should not update');
        },
      },
      recipe: { findFirst: async () => null },
    });

    await assert.rejects(() => service.updateMenuItem(1, 4, 18, { recipeId: 99 }), NotFoundException);
  });

  it('refuses to put a recipe with missing brutto weights into a plan', async () => {
    const service = await createService({
      menuPlan: { findFirst: async () => plan },
      menuPlanItem: {
        create: async () => {
          throw new Error('should not create');
        },
      },
      recipe: {
        findFirst: async () => ({
          id: 77,
          name: 'Азу по-татарски',
          ingredients: [{ grossWeightG: 0, ingredient: { name: 'Картофель' } }],
        }),
      },
    });

    await assert.rejects(
      () => service.addMenuItem(1, 4, { recipeId: 77, mealType: 'LUNCH', servings: 2 } as never),
      BadRequestException,
    );
  });

  it('copies dishes onto a new date and scales their servings', async () => {
    const createdItems: unknown[] = [];
    const source = {
      id: 4,
      name: 'Понедельник',
      date: new Date('2026-12-21'),
      defaultServings: 2,
      items: [
        { recipeId: 7, mealType: 'LUNCH', servings: 2 },
        { recipeId: 8, mealType: 'DINNER', servings: 1 },
      ],
    };
    let createdPlan: { defaultServings?: number } | undefined;
    const service = await createService({
      menuPlan: {
        findFirst: async ({ where }: { where: { id: number } }) =>
          where.id === 4 ? source : { ...source, id: 9, name: 'Вторник' },
      },
      $transaction: async (fn: (tx: unknown) => Promise<unknown>) =>
        fn({
          menuPlan: {
            create: async ({ data }: { data: { name: string; date: Date; defaultServings: number } }) => {
              createdPlan = data;
              return {
                id: 9,
                ...data,
              };
            },
          },
          menuPlanItem: {
            createMany: async ({ data }: { data: unknown[] }) => {
              createdItems.push(...data);
              return { count: data.length };
            },
          },
        }),
    });

    await service.duplicate(1, 4, {
      name: 'Вторник',
      date: new Date('2026-12-22'),
      servingsFactor: 2,
    });

    assert.equal(createdPlan?.defaultServings, 4);
    assert.deepEqual(createdItems, [
      { menuPlanId: 9, recipeId: 7, mealType: 'LUNCH', servings: 4 },
      { menuPlanId: 9, recipeId: 8, mealType: 'DINNER', servings: 2 },
    ]);
  });
});
