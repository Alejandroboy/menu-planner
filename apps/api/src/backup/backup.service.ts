import { BadRequestException, Injectable } from '@nestjs/common';
import { MealType, Prisma, YieldKind } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { SettingsService } from '@/settings/settings.service';

type BackupPayload = {
  version: number;
  exportedAt: string;
  settings: Record<string, unknown>;
  units: Array<Record<string, unknown>>;
  processingTypes: Array<Record<string, unknown>>;
  suppliers: Array<Record<string, unknown>>;
  ingredients: Array<Record<string, unknown>>;
  recipes: Array<Record<string, unknown>>;
  trips?: Array<Record<string, unknown>>;
  menuPlans: Array<Record<string, unknown>>;
};

@Injectable()
export class BackupService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
  ) {}

  async exportCatalog(kitchenId: number) {
    const [settings, units, processingTypes, suppliers, ingredients, recipes, trips, menuPlans] =
      await Promise.all([
        this.settings.get(kitchenId),
        this.prisma.unit.findMany({ where: { kitchenId }, orderBy: { id: 'asc' } }),
        this.prisma.processingType.findMany({ where: { kitchenId }, orderBy: { id: 'asc' } }),
        this.prisma.supplier.findMany({ where: { kitchenId }, orderBy: { id: 'asc' } }),
        this.prisma.ingredient.findMany({ where: { kitchenId }, orderBy: { id: 'asc' } }),
        this.prisma.recipe.findMany({
          where: { kitchenId },
          orderBy: { id: 'asc' },
          include: { ingredients: { orderBy: { id: 'asc' } } },
        }),
        this.prisma.trip.findMany({ where: { kitchenId }, orderBy: { id: 'asc' } }),
        this.prisma.menuPlan.findMany({
          where: { kitchenId },
          orderBy: { id: 'asc' },
          include: { items: { orderBy: { id: 'asc' } } },
        }),
      ]);

    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      units,
      processingTypes,
      suppliers,
      ingredients,
      recipes,
      trips,
      menuPlans,
    };
  }

  async importCatalog(
    kitchenId: number,
    raw: Record<string, unknown>,
    mode: 'merge' | 'replace' = 'merge',
  ) {
    const backup = this.parse(raw);

    await this.prisma.$transaction(async (tx) => {
      if (mode === 'replace') {
        await tx.menuPlan.deleteMany({ where: { kitchenId } });
        await tx.trip.deleteMany({ where: { kitchenId } });
        await tx.recipe.deleteMany({ where: { kitchenId } });
        await tx.ingredient.deleteMany({ where: { kitchenId } });
        await tx.supplier.deleteMany({ where: { kitchenId } });
      }

      const unitIds = new Map<number, number>();
      const processingIds = new Map<number, number>();
      const supplierIds = new Map<number, number>();
      const ingredientIds = new Map<number, number>();
      const recipeIds = new Map<number, number>();
      const tripIds = new Map<number, number>();

      for (const unit of backup.units) {
        const incomingId = this.int(unit.id, 'unit.id');
        unitIds.set(
          incomingId,
          await this.upsertOwned(tx, 'unit', kitchenId, incomingId, {
            name: this.str(unit.name, 'unit.name'),
            gramsPerUnit: this.optionalNumber(unit.gramsPerUnit),
          }),
        );
      }

      for (const item of backup.processingTypes) {
        const incomingId = this.int(item.id, 'processingType.id');
        processingIds.set(
          incomingId,
          await this.upsertOwned(tx, 'processingType', kitchenId, incomingId, {
            name: this.str(item.name, 'processingType.name'),
            yieldKind: this.yieldKind(item.yieldKind),
          }),
        );
      }

      for (const supplier of backup.suppliers) {
        const incomingId = this.int(supplier.id, 'supplier.id');
        supplierIds.set(
          incomingId,
          await this.upsertOwned(tx, 'supplier', kitchenId, incomingId, {
            name: this.str(supplier.name, 'supplier.name'),
            note: this.optionalStr(supplier.note),
          }),
        );
      }

      for (const ingredient of backup.ingredients) {
        const incomingId = this.int(ingredient.id, 'ingredient.id');
        const unitId = unitIds.get(this.int(ingredient.unitId, 'ingredient.unitId'));
        if (!unitId) {
          throw new BadRequestException('В копии продукт ссылается на неизвестную единицу');
        }
        const supplierId = this.optionalInt(ingredient.supplierId);
        const data = {
          name: this.str(ingredient.name, 'ingredient.name'),
          unitId,
          gramsPerUnit: this.num(ingredient.gramsPerUnit, 'ingredient.gramsPerUnit'),
          lossCold: this.num(ingredient.lossCold, 'ingredient.lossCold'),
          lossFry: this.num(ingredient.lossFry, 'ingredient.lossFry'),
          lossBoil: this.num(ingredient.lossBoil, 'ingredient.lossBoil'),
          lossBake: this.num(ingredient.lossBake, 'ingredient.lossBake'),
          supplierId: supplierId ? (supplierIds.get(supplierId) ?? null) : null,
          packName: this.optionalStr(ingredient.packName),
          packSize: this.optionalNumber(ingredient.packSize),
        };
        ingredientIds.set(
          incomingId,
          await this.upsertOwned(tx, 'ingredient', kitchenId, incomingId, data),
        );
      }

      for (const recipe of backup.recipes) {
        const incomingId = this.int(recipe.id, 'recipe.id');
        const recipeId = await this.upsertOwned(tx, 'recipe', kitchenId, incomingId, {
          name: this.str(recipe.name, 'recipe.name'),
          portionWeightG: this.optionalInt(recipe.portionWeightG),
          defaultServings: this.int(recipe.defaultServings ?? 1, 'recipe.defaultServings'),
          description: this.optionalStr(recipe.description),
        });
        recipeIds.set(incomingId, recipeId);

        await tx.recipeIngredient.deleteMany({ where: { recipeId } });
        const rows = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
        for (const row of rows as Array<Record<string, unknown>>) {
          const ingredientId = ingredientIds.get(
            this.int(row.ingredientId, 'recipeIngredient.ingredientId'),
          );
          const processingTypeId = processingIds.get(
            this.int(row.processingTypeId, 'recipeIngredient.processingTypeId'),
          );
          if (!ingredientId || !processingTypeId) {
            throw new BadRequestException('В копии состав ссылается на неизвестный продукт');
          }
          await tx.recipeIngredient.create({
            data: {
              recipeId,
              ingredientId,
              grossWeightG: this.int(row.grossWeightG, 'recipeIngredient.grossWeightG'),
              applyColdProcessing: Boolean(row.applyColdProcessing),
              processingTypeId,
            },
          });
        }
      }

      for (const trip of backup.trips ?? []) {
        const incomingId = this.int(trip.id, 'trip.id');
        const tripId = await this.upsertOwned(tx, 'trip', kitchenId, incomingId, {
          name: this.str(trip.name, 'trip.name'),
          startDate: new Date(`${String(trip.startDate).slice(0, 10)}T00:00:00.000Z`),
          endDate: new Date(`${String(trip.endDate).slice(0, 10)}T00:00:00.000Z`),
          servings: this.optionalInt(trip.servings) ?? 1,
        });
        tripIds.set(incomingId, tripId);
      }

      for (const plan of backup.menuPlans) {
        const incomingId = this.int(plan.id, 'menuPlan.id');
        const incomingTripId = this.optionalInt(plan.tripId);
        const planId = await this.upsertOwned(tx, 'menuPlan', kitchenId, incomingId, {
          name: this.str(plan.name, 'menuPlan.name'),
          date: new Date(`${String(plan.date).slice(0, 10)}T00:00:00.000Z`),
          defaultServings: this.optionalInt(plan.defaultServings) ?? 1,
          archived: Boolean(plan.archived),
          tripId: incomingTripId ? (tripIds.get(incomingTripId) ?? null) : null,
        });
        await tx.menuPlanItem.deleteMany({ where: { menuPlanId: planId } });
        const items = Array.isArray(plan.items) ? plan.items : [];
        for (const item of items as Array<Record<string, unknown>>) {
          const recipeId = recipeIds.get(this.int(item.recipeId, 'menuPlanItem.recipeId'));
          if (!recipeId) {
            throw new BadRequestException('В копии план ссылается на неизвестный рецепт');
          }
          await tx.menuPlanItem.create({
            data: {
              menuPlanId: planId,
              recipeId,
              mealType: this.mealType(item.mealType),
              servings: this.int(item.servings, 'menuPlanItem.servings'),
            },
          });
        }
      }

      if (backup.settings && typeof backup.settings === 'object') {
        const settings = backup.settings;
        await tx.kitchenSettings.upsert({
          where: { kitchenId },
          create: {
            kitchenId,
            name: this.optionalStr(settings.name) ?? 'Меню',
            weekStartsOn: this.optionalInt(settings.weekStartsOn) ?? 1,
            catalogPublic: Boolean(settings.catalogPublic),
            breakfastLabel: this.optionalStr(settings.breakfastLabel) ?? 'Завтрак',
            lunchLabel: this.optionalStr(settings.lunchLabel) ?? 'Обед',
            dinnerLabel: this.optionalStr(settings.dinnerLabel) ?? 'Ужин',
            snackLabel: this.optionalStr(settings.snackLabel) ?? 'Перекус',
            snackEnabled: settings.snackEnabled !== false,
          },
          update: {
            name: this.optionalStr(settings.name) ?? undefined,
            weekStartsOn: this.optionalInt(settings.weekStartsOn) ?? undefined,
            catalogPublic:
              settings.catalogPublic === undefined ? undefined : Boolean(settings.catalogPublic),
            breakfastLabel: this.optionalStr(settings.breakfastLabel) ?? undefined,
            lunchLabel: this.optionalStr(settings.lunchLabel) ?? undefined,
            dinnerLabel: this.optionalStr(settings.dinnerLabel) ?? undefined,
            snackLabel: this.optionalStr(settings.snackLabel) ?? undefined,
            snackEnabled:
              settings.snackEnabled === undefined ? undefined : Boolean(settings.snackEnabled),
          },
        });
      }

      await this.resetSequences(tx);
    });

    return { ok: true, mode };
  }

  private async upsertOwned(
    tx: Prisma.TransactionClient,
    model: 'unit' | 'processingType' | 'supplier' | 'ingredient' | 'recipe' | 'menuPlan' | 'trip',
    kitchenId: number,
    incomingId: number,
    data: Record<string, unknown>,
  ) {
    const delegate = tx[model] as unknown as {
      findUnique: (args: { where: { id: number } }) => Promise<{ id: number; kitchenId: number } | null>;
      update: (args: { where: { id: number }; data: Record<string, unknown> }) => Promise<unknown>;
      create: (args: { data: Record<string, unknown> }) => Promise<{ id: number }>;
    };
    const existing = await delegate.findUnique({ where: { id: incomingId } });
    if (existing?.kitchenId === kitchenId) {
      await delegate.update({ where: { id: incomingId }, data });
      return incomingId;
    }
    if (!existing) {
      const created = await delegate.create({ data: { id: incomingId, kitchenId, ...data } });
      return created.id;
    }
    const created = await delegate.create({ data: { kitchenId, ...data } });
    return created.id;
  }

  private parse(raw: Record<string, unknown>): BackupPayload {
    if (raw.version !== 1) {
      throw new BadRequestException('Нужна резервная копия версии 1');
    }
    for (const key of [
      'units',
      'processingTypes',
      'suppliers',
      'ingredients',
      'recipes',
      'menuPlans',
    ] as const) {
      if (!Array.isArray(raw[key])) {
        throw new BadRequestException(`В копии нет списка ${key}`);
      }
    }
    return raw as unknown as BackupPayload;
  }

  private async resetSequences(tx: Prisma.TransactionClient) {
    const tables = [
      'units',
      'processing_types',
      'suppliers',
      'ingredients',
      'recipes',
      'recipe_ingredients',
      'trips',
      'menu_plans',
      'menu_plan_items',
    ];
    for (const table of tables) {
      await tx.$executeRawUnsafe(
        `SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE((SELECT MAX(id) FROM ${table}), 1), true)`,
      );
    }
  }

  private int(value: unknown, field: string) {
    const parsed = Number(value);
    if (!Number.isInteger(parsed)) {
      throw new BadRequestException(`Некорректное поле ${field}`);
    }
    return parsed;
  }

  private optionalInt(value: unknown) {
    if (value === null || value === undefined || value === '') {
      return null;
    }
    const parsed = Number(value);
    return Number.isInteger(parsed) ? parsed : null;
  }

  private num(value: unknown, field: string) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
      throw new BadRequestException(`Некорректное поле ${field}`);
    }
    return parsed;
  }

  private optionalNumber(value: unknown) {
    if (value === null || value === undefined || value === '') {
      return null;
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  private str(value: unknown, field: string) {
    if (typeof value !== 'string' || !value.trim()) {
      throw new BadRequestException(`Некорректное поле ${field}`);
    }
    return value.trim();
  }

  private optionalStr(value: unknown) {
    return typeof value === 'string' && value.trim() ? value.trim() : null;
  }

  private yieldKind(value: unknown): YieldKind {
    if (value === 'BOIL' || value === 'FRY' || value === 'BAKE' || value === 'NONE') {
      return value;
    }
    return 'NONE';
  }

  private mealType(value: unknown): MealType | null {
    if (value === 'BREAKFAST' || value === 'LUNCH' || value === 'DINNER' || value === 'SNACK') {
      return value;
    }
    return null;
  }
}
