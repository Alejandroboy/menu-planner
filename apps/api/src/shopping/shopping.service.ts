import { PrismaService } from '@/prisma/prisma.service';
import {
  calculateShoppingList,
  InvalidGramsPerUnitError,
  ShoppingPlanItemInput,
} from '@/shopping/shopping-quantity';
import { parsePlanIds } from '@/shopping/dto/combined-shopping-query.dto';
import { isShoppingScope } from '@/shopping/shopping-scope';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

const shoppingPlanInclude = {
  items: {
    include: {
      recipe: {
        include: {
          ingredients: {
            include: { ingredient: { include: { unit: true, supplier: true } } },
          },
        },
      },
    },
  },
} as const;

type ShoppingPlan = {
  id: number;
  items: Array<{
    servings: number;
    recipe: {
      ingredients: Array<{
        ingredientId: number;
        grossWeightG: number;
        ingredient: {
          name: string;
          gramsPerUnit: number;
          unit: { name: string };
          packName: string | null;
          packSize: number | null;
          supplier: { name: string } | null;
        };
      }>;
    };
  }>;
};

@Injectable()
export class ShoppingService {
  constructor(private readonly prismaService: PrismaService) {}

  async getShoppingList(kitchenId: number, menuPlanId: number) {
    const plan = await this.prismaService.menuPlan.findFirst({
      where: {
        id: menuPlanId,
        kitchenId,
      },
      include: shoppingPlanInclude,
    });
    if (!plan) {
      throw new NotFoundException(`No plan found with id ${menuPlanId}`);
    }

    return this.toShoppingList(this.toShoppingItems([plan]));
  }

  async getCombinedShoppingList(
    kitchenId: number,
    query: { planIds?: string; from?: string; to?: string; tripId?: number },
  ) {
    const planIds = parsePlanIds(query.planIds);
    const hasRange = Boolean(query.from || query.to);
    const tripId = query.tripId;

    if (planIds.length === 0 && !hasRange && !tripId) {
      throw new BadRequestException('Укажите планы, даты недели или выезд.');
    }

    if (tripId) {
      const trip = await this.prismaService.trip.findFirst({
        where: { id: tripId, kitchenId },
        include: {
          plans: {
            include: shoppingPlanInclude,
            orderBy: { date: 'asc' },
          },
        },
      });

      if (!trip) {
        throw new NotFoundException('Выезд не найден.');
      }

      return this.toShoppingList(this.toShoppingItems(trip.plans));
    }

    if (hasRange && (!query.from || !query.to)) {
      throw new BadRequestException('Для недельной закупки нужны обе даты.');
    }

    if (query.from && query.to && query.from > query.to) {
      throw new BadRequestException('Начало периода позже конца.');
    }

    const plans = planIds.length
      ? await this.prismaService.menuPlan.findMany({
          where: { kitchenId, id: { in: planIds } },
          include: shoppingPlanInclude,
        })
      : await this.prismaService.menuPlan.findMany({
          where: {
            kitchenId,
            archived: false,
            date: {
              gte: new Date(`${query.from}T00:00:00.000Z`),
              lte: new Date(`${query.to}T00:00:00.000Z`),
            },
          },
          include: shoppingPlanInclude,
          orderBy: { date: 'asc' },
        });

    if (planIds.length > 0 && plans.length !== planIds.length) {
      throw new NotFoundException('Один или несколько планов не найдены.');
    }

    return this.toShoppingList(this.toShoppingItems(plans));
  }

  async getChecklist(kitchenId: number, scope: string) {
    this.assertScope(scope);
    const rows = await this.prismaService.shoppingCheck.findMany({
      where: { kitchenId, scope },
      orderBy: { itemName: 'asc' },
      select: { itemName: true },
    });
    return { scope, names: rows.map((row) => row.itemName) };
  }

  async setChecklistItem(kitchenId: number, scope: string, name: string, checked: boolean) {
    this.assertScope(scope);
    const itemName = name.trim();
    if (!itemName) {
      throw new BadRequestException('Укажите продукт.');
    }

    if (checked) {
      await this.prismaService.shoppingCheck.upsert({
        where: {
          kitchenId_scope_itemName: { kitchenId, scope, itemName },
        },
        create: { kitchenId, scope, itemName },
        update: {},
      });
    } else {
      await this.prismaService.shoppingCheck.deleteMany({
        where: { kitchenId, scope, itemName },
      });
    }

    return this.getChecklist(kitchenId, scope);
  }

  async resetChecklist(kitchenId: number, scope: string) {
    this.assertScope(scope);
    await this.prismaService.shoppingCheck.deleteMany({
      where: { kitchenId, scope },
    });
    return { scope, names: [] as string[] };
  }

  private assertScope(scope: string) {
    if (!isShoppingScope(scope)) {
      throw new BadRequestException('Некорректный список закупки.');
    }
  }

  private toShoppingList(items: ShoppingPlanItemInput[]) {
    try {
      return calculateShoppingList(items);
    } catch (error) {
      if (error instanceof InvalidGramsPerUnitError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  private toShoppingItems(plans: ShoppingPlan[]): ShoppingPlanItemInput[] {
    return plans.flatMap((plan) =>
      plan.items.map((item) => ({
        servings: item.servings,
        ingredients: item.recipe.ingredients.map((row) => ({
          ingredientId: row.ingredientId,
          grossWeightG: row.grossWeightG,
          gramsPerUnit: row.ingredient.gramsPerUnit,
          name: row.ingredient.name,
          unit: row.ingredient.unit.name,
          packName: row.ingredient.packName,
          packSize: row.ingredient.packSize,
          supplier: row.ingredient.supplier?.name ?? null,
        })),
      })),
    );
  }
}
