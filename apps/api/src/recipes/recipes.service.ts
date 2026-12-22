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

  async findAll(query: ListQueryDto = {}) {
    const where = nameContains(query.q);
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

  async findOne(id: number) {
    const recipe = await this.prismaService.recipe.findUnique({
      where: { id },
      include: recipeInclude,
    });

    if (!recipe) {
      throw new NotFoundException(`Recipe with id ${id} not found`);
    }

    return recipe;
  }

  create(dto: CreateRecipeDto) {
    return this.prismaService.recipe.create({ data: dto });
  }

  async update(id: number, dto: UpdateRecipeDto) {
    await this.findOne(id);
    return this.prismaService.recipe.update({
      where: { id },
      data: dto,
    });
  }

  async duplicate(id: number, dto: DuplicateRecipeDto = {}) {
    const source = await this.findOne(id);
    const created = await this.prismaService.$transaction(async (tx) => {
      const recipe = await tx.recipe.create({
        data: {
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

    return this.findOne(created.id);
  }

  async delete(id: number) {
    const recipe = await this.findOne(id);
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

  async addIngredient(recipeId: number, dto: AddRecipeIngredientDto) {
    await this.findOne(recipeId);
    await this.assertIngredientExists(dto.ingredientId);
    return this.prismaService.recipeIngredient.create({
      data: { ...dto, recipeId },
    });
  }

  async updateIngredient(recipeId: number, id: number, dto: UpdateRecipeIngredientDto) {
    await this.findOne(recipeId);
    const existing = await this.prismaService.recipeIngredient.findFirst({
      where: { id, recipeId },
    });
    if (!existing) {
      throw new NotFoundException(`Recipe ingredient with id ${id} not found`);
    }
    if (dto.ingredientId) {
      await this.assertIngredientExists(dto.ingredientId);
    }
    return this.prismaService.recipeIngredient.update({
      where: { id },
      data: dto,
    });
  }

  async deleteIngredient(recipeId: number, id: number) {
    await this.findOne(recipeId);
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

  private async assertIngredientExists(ingredientId: number) {
    const ingredient = await this.prismaService.ingredient.findUnique({
      where: { id: ingredientId },
      select: { id: true },
    });
    if (!ingredient) {
      throw new NotFoundException(`Ingredient ${ingredientId} not found`);
    }
  }
}
