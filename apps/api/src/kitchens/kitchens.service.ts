import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import {
  STARTER_INGREDIENTS,
  STARTER_PROCESSING_TYPES,
  STARTER_RECIPES,
  STARTER_UNITS,
} from '@/kitchens/starter-pack';

@Injectable()
export class KitchensService {
  constructor(private readonly prisma: PrismaService) {}

  async defaultKitchenId() {
    const kitchen = await this.prisma.kitchen.findFirst({
      orderBy: { id: 'asc' },
      select: { id: true },
    });
    if (!kitchen) {
      throw new NotFoundException('Кухня не найдена');
    }
    return kitchen.id;
  }

  async ensureFounderKitchen() {
    const existing = await this.prisma.kitchen.findFirst({
      orderBy: { id: 'asc' },
    });
    if (existing) {
      await this.ensureSettings(existing.id, existing.name);
      return existing;
    }

    return this.createKitchen({ name: 'Меню', starter: false });
  }

  async createKitchen(options: { name: string; starter?: boolean }) {
    return this.prisma.$transaction((tx) => this.createKitchenRecords(tx, options));
  }

  async createKitchenRecords(
    tx: Prisma.TransactionClient,
    options: { name: string; starter?: boolean },
  ) {
    const name = options.name.trim() || 'Меню';
    const starter = options.starter !== false;
    const kitchen = await tx.kitchen.create({
      data: { name },
    });

    await tx.kitchenSettings.create({
      data: { kitchenId: kitchen.id, name },
    });

    await this.copyDirectories(tx, kitchen.id);

    if (starter) {
      await this.copyStarterCatalog(tx, kitchen.id);
    }

    return kitchen;
  }

  private async ensureSettings(kitchenId: number, name: string) {
    const current = await this.prisma.kitchenSettings.findUnique({
      where: { kitchenId },
    });
    if (!current) {
      await this.prisma.kitchenSettings.create({
        data: { kitchenId, name },
      });
    }
  }

  private async copyDirectories(tx: Prisma.TransactionClient, kitchenId: number) {
    const unitCount = await tx.unit.count({ where: { kitchenId } });
    if (unitCount === 0) {
      await tx.unit.createMany({
        data: STARTER_UNITS.map((unit) => ({
          kitchenId,
          name: unit.name,
          gramsPerUnit: unit.gramsPerUnit,
        })),
      });
    }

    const processingCount = await tx.processingType.count({ where: { kitchenId } });
    if (processingCount === 0) {
      await tx.processingType.createMany({
        data: STARTER_PROCESSING_TYPES.map((item) => ({
          kitchenId,
          name: item.name,
          yieldKind: item.yieldKind,
        })),
      });
    }
  }

  private async copyStarterCatalog(tx: Prisma.TransactionClient, kitchenId: number) {
    const units = await tx.unit.findMany({ where: { kitchenId } });
    const unitIds = new Map(units.map((unit) => [unit.name, unit.id]));
    const processingTypes = await tx.processingType.findMany({ where: { kitchenId } });
    const processingIds = new Map(processingTypes.map((item) => [item.yieldKind, item.id]));

    const ingredientIds = new Map<string, number>();
    for (const item of STARTER_INGREDIENTS) {
      const unitId = unitIds.get(item.unit);
      if (!unitId) {
        throw new Error(`Starter unit ${item.unit} is missing`);
      }
      const created = await tx.ingredient.create({
        data: {
          kitchenId,
          name: item.name,
          unitId,
          gramsPerUnit: item.gramsPerUnit,
          lossCold: item.lossCold,
          lossFry: item.lossFry,
          lossBoil: item.lossBoil,
          lossBake: item.lossBake,
        },
      });
      ingredientIds.set(item.name, created.id);
    }

    for (const recipe of STARTER_RECIPES) {
      const created = await tx.recipe.create({
        data: {
          kitchenId,
          name: recipe.name,
          portionWeightG: recipe.portionWeightG,
          defaultServings: recipe.defaultServings,
        },
      });

      await tx.recipeIngredient.createMany({
        data: recipe.ingredients.map((row) => {
          const ingredientId = ingredientIds.get(row.ingredient);
          const processingTypeId = processingIds.get(row.yieldKind);
          if (!ingredientId || !processingTypeId) {
            throw new Error(`Starter recipe ${recipe.name} is incomplete`);
          }
          return {
            recipeId: created.id,
            ingredientId,
            grossWeightG: row.grossWeightG,
            applyColdProcessing: row.applyColdProcessing,
            processingTypeId,
          };
        }),
      });
    }
  }
}
