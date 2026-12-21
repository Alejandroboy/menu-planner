import { PrismaService } from '@/prisma/prisma.service';
import { calculateShoppingList } from '@/shopping/shopping-quantity';
import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class ShoppingService {
  constructor(private readonly prismaService: PrismaService) {}

  async getShoppingList(menuPlanId: number) {
    const plan = await this.prismaService.menuPlan.findUnique({
      where: {
        id: menuPlanId,
      },
      include: {
        items: {
          include: {
            recipe: {
              include: {
                ingredients: {
                  include: { ingredient: { include: { unit: true } } },
                },
              },
            },
          },
        },
      },
    });
    if (!plan) {
      throw new NotFoundException(`No plan found with id ${menuPlanId}`);
    }

    return calculateShoppingList(
      plan.items.map((item) => ({
        servings: item.servings,
        ingredients: item.recipe.ingredients.map((row) => ({
          ingredientId: row.ingredientId,
          grossWeightG: row.grossWeightG,
          gramsPerUnit: row.ingredient.gramsPerUnit,
          name: row.ingredient.name,
          unit: row.ingredient.unit.name,
        })),
      })),
    );
  }
}
