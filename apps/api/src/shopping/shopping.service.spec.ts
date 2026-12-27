import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { ShoppingService } from './shopping.service';

async function createService(prisma: unknown) {
  const moduleRef = await Test.createTestingModule({
    providers: [ShoppingService, { provide: PrismaService, useValue: prisma }],
  }).compile();
  return moduleRef.get(ShoppingService);
}

describe('ShoppingService', () => {
  it('throws when the menu plan does not exist', async () => {
    const service = await createService({
      menuPlan: { findFirst: async () => null },
    });

    await assert.rejects(() => service.getShoppingList(1, 12), NotFoundException);
  });

  it('maps plan dishes into shopping quantities', async () => {
    const service = await createService({
      menuPlan: {
        findFirst: async () => ({
          id: 12,
          items: [
            {
              servings: 20,
              recipe: {
                ingredients: [
                  {
                    ingredientId: 6,
                    grossWeightG: 187,
                    ingredient: {
                      name: 'Капуста белокачанная',
                      gramsPerUnit: 1000,
                      unit: { name: 'кг.' },
                    },
                  },
                ],
              },
            },
          ],
        }),
      },
    });

    const lines = await service.getShoppingList(1, 12);
    assert.deepEqual(lines, [
      {
        name: 'Капуста белокачанная',
        grams: 3740,
        quantity: 3.74,
        gramsPerUnit: 1000,
        unit: 'кг.',
        packs: null,
        packName: null,
        supplier: null,
      },
    ]);
  });

  it('sums the same product across several plans', async () => {
    const cabbagePlan = (id: number, servings: number) => ({
      id,
      items: [
        {
          servings,
          recipe: {
            ingredients: [
              {
                ingredientId: 6,
                grossWeightG: 100,
                ingredient: {
                  name: 'Капуста белокачанная',
                  gramsPerUnit: 1000,
                  unit: { name: 'кг.' },
                },
              },
            ],
          },
        },
      ],
    });
    const service = await createService({
      menuPlan: {
        findMany: async () => [cabbagePlan(1, 2), cabbagePlan(2, 3)],
      },
    });

    const lines = await service.getCombinedShoppingList(1, { planIds: '1,2' });
    assert.deepEqual(lines, [
      {
        name: 'Капуста белокачанная',
        grams: 500,
        quantity: 0.5,
        gramsPerUnit: 1000,
        unit: 'кг.',
        packs: null,
        packName: null,
        supplier: null,
      },
    ]);
  });

  it('sums dishes for every day of a trip', async () => {
    const service = await createService({
      trip: {
        findFirst: async () => ({
          id: 4,
          plans: [
            {
              id: 11,
              items: [
                {
                  servings: 15,
                  recipe: {
                    ingredients: [
                      {
                        ingredientId: 6,
                        grossWeightG: 100,
                        ingredient: {
                          name: 'Капуста белокачанная',
                          gramsPerUnit: 1000,
                          unit: { name: 'кг.' },
                        },
                      },
                    ],
                  },
                },
              ],
            },
            {
              id: 12,
              items: [
                {
                  servings: 15,
                  recipe: {
                    ingredients: [
                      {
                        ingredientId: 6,
                        grossWeightG: 100,
                        ingredient: {
                          name: 'Капуста белокачанная',
                          gramsPerUnit: 1000,
                          unit: { name: 'кг.' },
                        },
                      },
                    ],
                  },
                },
              ],
            },
          ],
        }),
      },
    });

    const lines = await service.getCombinedShoppingList(1, { tripId: 4 });
    assert.deepEqual(lines, [
      {
        name: 'Капуста белокачанная',
        grams: 3000,
        quantity: 3,
        gramsPerUnit: 1000,
        unit: 'кг.',
        packs: null,
        packName: null,
        supplier: null,
      },
    ]);
  });

  it('refuses to invent a unit weight when gramsPerUnit is zero', async () => {
    const service = await createService({
      menuPlan: {
        findFirst: async () => ({
          id: 12,
          items: [
            {
              servings: 2,
              recipe: {
                ingredients: [
                  {
                    ingredientId: 3,
                    grossWeightG: 15,
                    ingredient: {
                      name: 'Соль',
                      gramsPerUnit: 0,
                      unit: { name: 'гр.' },
                    },
                  },
                ],
              },
            },
          ],
        }),
      },
    });

    await assert.rejects(
      () => service.getShoppingList(1, 12),
      (error: unknown) => {
        assert.equal(error instanceof BadRequestException, true);
        assert.match((error as BadRequestException).message, /Соль/);
        return true;
      },
    );
  });
});
