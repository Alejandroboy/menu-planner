import { PrismaService } from '@/prisma/prisma.service';
import { CreateRecipeDto } from '@/recipes/dto/create-recipe.dto';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { UpdateRecipeDto } from '@/recipes/dto/update-recipe.dto';
import { AddRecipeIngredientDto } from '@/recipes/dto/add-recipe-ingredient.dto';
import { UpdateRecipeIngredientDto } from '@/recipes/dto/update-recipe-ingredient.dto';
import { DuplicateRecipeDto } from '@/recipes/dto/duplicate-recipe.dto';
import { recipeCopyName } from '@/recipes/recipe-copy-name';
import { formatInUseMessage } from '@/common/in-use-conflict';
import {
  ListQueryDto,
  nameContains,
  pageResult,
  wantsPage,
} from '@/common/list-query.dto';

const recipeInclude = {
  ingredients: {
    include: {
      ingredient: {
        select: {
          id: true,
          name: true,
          lossCold: true,
          lossFry: true,
          lossBoil: true,
          lossBake: true,
        },
      },
      processingType: {
        select: {
          id: true,
          name: true,
          yieldKind: true,
        },
      },
    },
  },
} as const;

@Injectable()
export class RecipesService {
  constructor(private readonly prismaService: PrismaService) {}

  async findAll(kitchenId: number, query: ListQueryDto = {}) {
    const where = { kitchenId, ...nameContains(query.q) };
    const orderBy = { name: 'asc' as const };

    if (!wantsPage(query)) {
      return this.prismaService.recipe.findMany({
        where,
        include: recipeInclude,
        orderBy,
      });
    }

    const [items, total] = await this.prismaService.$transaction([
      this.prismaService.recipe.findMany({
        where,
        include: recipeInclude,
        orderBy,
        take: query.limit,
        skip: query.offset ?? 0,
      }),
      this.prismaService.recipe.count({ where }),
    ]);

    return pageResult(items, total, query);
  }

  async findOne(kitchenId: number, id: number) {
    const recipe = await this.prismaService.recipe.findFirst({
      where: { id, kitchenId },
      include: recipeInclude,
    });

    if (!recipe) {
      throw new NotFoundException(`Recipe with id ${id} not found`);
    }

    return recipe;
  }

  create(kitchenId: number, dto: CreateRecipeDto) {
    return this.prismaService.recipe.create({ data: { ...dto, kitchenId } });
  }

  async update(kitchenId: number, id: number, dto: UpdateRecipeDto) {
    await this.findOne(kitchenId, id);
    return this.prismaService.recipe.update({
      where: { id },
      data: dto,
    });
  }

  async duplicate(kitchenId: number, id: number, dto: DuplicateRecipeDto = {}) {
    const source = await this.findOne(kitchenId, id);
    const created = await this.prismaService.$transaction(async (tx) => {
      const recipe = await tx.recipe.create({
        data: {
          kitchenId,
          name: dto.name?.trim() || recipeCopyName(source.name),
          description: source.description,
          portionWeightG: source.portionWeightG,
          defaultServings: source.defaultServings,
        },
      });

      if (source.ingredients.length > 0) {
        await tx.recipeIngredient.createMany({
          data: source.ingredients.map((row) => ({
            recipeId: recipe.id,
            ingredientId: row.ingredientId,
            grossWeightG: row.grossWeightG,
            applyColdProcessing: row.applyColdProcessing,
            processingTypeId: row.processingTypeId,
          })),
        });
      }

      return recipe;
    });

    return this.findOne(kitchenId, created.id);
  }

  async delete(kitchenId: number, id: number) {
    const recipe = await this.findOne(kitchenId, id);
    const usages = await this.prismaService.menuPlanItem.findMany({
      where: { recipeId: id },
      select: { menuPlan: { select: { name: true } } },
    });

    if (usages.length > 0) {
      throw new ConflictException(
        formatInUseMessage({
          entity: 'рецепт',
          name: recipe.name,
          usageSingular: 'плане меню',
          usagePlural: 'планах меню',
          names: usages.map((usage) => usage.menuPlan.name),
        }),
      );
    }

    return this.prismaService.recipe.delete({ where: { id } });
  }

  async addIngredient(kitchenId: number, recipeId: number, dto: AddRecipeIngredientDto) {
    await this.findOne(kitchenId, recipeId);
    await this.assertIngredientExists(kitchenId, dto.ingredientId);
    await this.assertProcessingTypeExists(kitchenId, dto.processingTypeId);
    return this.prismaService.recipeIngredient.create({
      data: { ...dto, recipeId },
    });
  }

  async updateIngredient(
    kitchenId: number,
    recipeId: number,
    id: number,
    dto: UpdateRecipeIngredientDto,
  ) {
    await this.findOne(kitchenId, recipeId);
    const existing = await this.prismaService.recipeIngredient.findFirst({
      where: { id, recipeId },
    });
    if (!existing) {
      throw new NotFoundException(`Recipe ingredient with id ${id} not found`);
    }
    if (dto.ingredientId) {
      await this.assertIngredientExists(kitchenId, dto.ingredientId);
    }
    if (dto.processingTypeId) {
      await this.assertProcessingTypeExists(kitchenId, dto.processingTypeId);
    }
    return this.prismaService.recipeIngredient.update({
      where: { id },
      data: dto,
    });
  }

  async deleteIngredient(kitchenId: number, recipeId: number, id: number) {
    await this.findOne(kitchenId, recipeId);
    const existing = await this.prismaService.recipeIngredient.findFirst({
      where: { id, recipeId },
    });
    if (!existing) {
      throw new NotFoundException(`Recipe ingredient with id ${id} not found`);
    }
    return this.prismaService.recipeIngredient.delete({
      where: { id },
    });
  }

  private async assertIngredientExists(kitchenId: number, ingredientId: number) {
    const ingredient = await this.prismaService.ingredient.findFirst({
      where: { id: ingredientId, kitchenId },
      select: { id: true },
    });
    if (!ingredient) {
      throw new NotFoundException(`Ingredient ${ingredientId} not found`);
    }
  }

  private async assertProcessingTypeExists(kitchenId: number, processingTypeId: number) {
    const processingType = await this.prismaService.processingType.findFirst({
      where: { id: processingTypeId, kitchenId },
      select: { id: true },
    });
    if (!processingType) {
      throw new NotFoundException(`Processing type ${processingTypeId} not found`);
    }
  }
}
