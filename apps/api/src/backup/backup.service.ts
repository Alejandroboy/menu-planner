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
  menuPlans: Array<Record<string, unknown>>;
};

@Injectable()
export class BackupService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
  ) {}

  async exportCatalog() {
    const [settings, units, processingTypes, suppliers, ingredients, recipes, menuPlans] =
      await Promise.all([
        this.settings.get(),
        this.prisma.unit.findMany({ orderBy: { id: 'asc' } }),
        this.prisma.processingType.findMany({ orderBy: { id: 'asc' } }),
        this.prisma.supplier.findMany({ orderBy: { id: 'asc' } }),
        this.prisma.ingredient.findMany({ orderBy: { id: 'asc' } }),
        this.prisma.recipe.findMany({
          orderBy: { id: 'asc' },
          include: { ingredients: { orderBy: { id: 'asc' } } },
        }),
        this.prisma.menuPlan.findMany({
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
      menuPlans,
    };
  }

  async importCatalog(raw: Record<string, unknown>, mode: 'merge' | 'replace' = 'merge') {
    const backup = this.parse(raw);

    await this.prisma.$transaction(async (tx) => {
      if (mode === 'replace') {
        await tx.menuPlanItem.deleteMany();
        await tx.menuPlan.deleteMany();
        await tx.recipeIngredient.deleteMany();
        await tx.recipe.deleteMany();
        await tx.ingredient.deleteMany();
        await tx.supplier.deleteMany();
      }

      for (const unit of backup.units) {
        const id = this.int(unit.id, 'unit.id');
        await tx.unit.upsert({
          where: { id },
          create: {
            id,
            name: this.str(unit.name, 'unit.name'),
            gramsPerUnit: this.optionalNumber(unit.gramsPerUnit),
          },
          update: {
            name: this.str(unit.name, 'unit.name'),
            gramsPerUnit: this.optionalNumber(unit.gramsPerUnit),
          },
        });
      }

      for (const item of backup.processingTypes) {
        const id = this.int(item.id, 'processingType.id');
        const yieldKind = this.yieldKind(item.yieldKind);
        await tx.processingType.upsert({
          where: { id },
          create: { id, name: this.str(item.name, 'processingType.name'), yieldKind },
          update: { name: this.str(item.name, 'processingType.name'), yieldKind },
        });
      }

      for (const supplier of backup.suppliers) {
        const id = this.int(supplier.id, 'supplier.id');
        await tx.supplier.upsert({
          where: { id },
          create: {
            id,
            name: this.str(supplier.name, 'supplier.name'),
            note: this.optionalStr(supplier.note),
          },
          update: {
            name: this.str(supplier.name, 'supplier.name'),
            note: this.optionalStr(supplier.note),
          },
        });
      }

      for (const ingredient of backup.ingredients) {
        const id = this.int(ingredient.id, 'ingredient.id');
        const data = {
          name: this.str(ingredient.name, 'ingredient.name'),
          unitId: this.int(ingredient.unitId, 'ingredient.unitId'),
          gramsPerUnit: this.num(ingredient.gramsPerUnit, 'ingredient.gramsPerUnit'),
          lossCold: this.num(ingredient.lossCold, 'ingredient.lossCold'),
          lossFry: this.num(ingredient.lossFry, 'ingredient.lossFry'),
          lossBoil: this.num(ingredient.lossBoil, 'ingredient.lossBoil'),
          lossBake: this.num(ingredient.lossBake, 'ingredient.lossBake'),
          supplierId: this.optionalInt(ingredient.supplierId),
          packName: this.optionalStr(ingredient.packName),
          packSize: this.optionalNumber(ingredient.packSize),
        };
        await tx.ingredient.upsert({
          where: { id },
          create: { id, ...data },
          update: data,
        });
      }

      for (const recipe of backup.recipes) {
        const id = this.int(recipe.id, 'recipe.id');
        const data = {
          name: this.str(recipe.name, 'recipe.name'),
          portionWeightG: this.optionalInt(recipe.portionWeightG),
          defaultServings: this.int(recipe.defaultServings ?? 1, 'recipe.defaultServings'),
          description: this.optionalStr(recipe.description),
        };
        await tx.recipe.upsert({
          where: { id },
          create: { id, ...data },
          update: data,
        });

        const rows = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
        if (mode === 'replace' || mode === 'merge') {
          await tx.recipeIngredient.deleteMany({ where: { recipeId: id } });
        }
        for (const row of rows as Array<Record<string, unknown>>) {
          await tx.recipeIngredient.create({
            data: {
              id: this.optionalInt(row.id) ?? undefined,
              recipeId: id,
              ingredientId: this.int(row.ingredientId, 'recipeIngredient.ingredientId'),
              grossWeightG: this.int(row.grossWeightG, 'recipeIngredient.grossWeightG'),
              applyColdProcessing: Boolean(row.applyColdProcessing),
              processingTypeId: this.int(row.processingTypeId, 'recipeIngredient.processingTypeId'),
            },
          });
        }
      }

      for (const plan of backup.menuPlans) {
        const id = this.int(plan.id, 'menuPlan.id');
        const data = {
          name: this.str(plan.name, 'menuPlan.name'),
          date: new Date(`${String(plan.date).slice(0, 10)}T00:00:00.000Z`),
          archived: Boolean(plan.archived),
        };
        await tx.menuPlan.upsert({
          where: { id },
          create: { id, ...data },
          update: data,
        });
        await tx.menuPlanItem.deleteMany({ where: { menuPlanId: id } });
        const items = Array.isArray(plan.items) ? plan.items : [];
        for (const item of items as Array<Record<string, unknown>>) {
          await tx.menuPlanItem.create({
            data: {
              id: this.optionalInt(item.id) ?? undefined,
              menuPlanId: id,
              recipeId: this.int(item.recipeId, 'menuPlanItem.recipeId'),
              mealType: this.mealType(item.mealType),
              servings: this.int(item.servings, 'menuPlanItem.servings'),
            },
          });
        }
      }

      if (backup.settings && typeof backup.settings === 'object') {
        const settings = backup.settings;
        await tx.kitchenSettings.upsert({
          where: { id: 1 },
          create: {
            id: 1,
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
