import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateMenuPlanDto } from '@/menu-plans/dto/create-menu-plan.dto';
import { UpdateMenuPlanDto } from '@/menu-plans/dto/update-menu-plan.dto';
import { AddMenuPlanItemDto } from '@/menu-plans/dto/add-menu-plan-item.dto';
import { UpdateMenuPlanItemDto } from '@/menu-plans/dto/update-menu-plan-item.dto';
import { DuplicateMenuPlanDto } from '@/menu-plans/dto/duplicate-menu-plan.dto';
import { ScaleMenuPlanServingsDto } from '@/menu-plans/dto/scale-menu-plan-servings.dto';
import { scaleServings } from '@/menu-plans/scale-servings';
import { incompleteRecipeMessage } from '@/recipes/recipe-completeness';
import {
  ListQueryDto,
  nameContains,
  pageResult,
  wantsPage,
} from '@/common/list-query.dto';

const menuPlanInclude = {
  items: {
    include: {
      recipe: {
        select: {
          id: true,
          name: true,
          ingredients: {
            select: {
              grossWeightG: true,
              ingredient: { select: { name: true } },
            },
          },
        },
      },
    },
  },
} as const;

@Injectable()
export class MenuPlansService {
  constructor(private readonly prismaService: PrismaService) {}

  async findAll(query: ListQueryDto = {}) {
    const where = {
      ...nameContains(query.q),
      ...(query.archived === 'all'
        ? {}
        : { archived: query.archived === 'true' }),
    };
    const orderBy = [{ date: 'desc' as const }, { name: 'asc' as const }];

    if (!wantsPage(query)) {
      return this.prismaService.menuPlan.findMany({
        where,
        include: menuPlanInclude,
        orderBy,
      });
    }

    const [items, total] = await this.prismaService.$transaction([
      this.prismaService.menuPlan.findMany({
        where,
        include: menuPlanInclude,
        orderBy,
        take: query.limit,
        skip: query.offset ?? 0,
      }),
      this.prismaService.menuPlan.count({ where }),
    ]);

    return pageResult(items, total, query);
  }

  async findOne(id: number) {
    const menuPlan = await this.prismaService.menuPlan.findUnique({
      where: { id },
      include: menuPlanInclude,
    });

    if (!menuPlan) {
      throw new NotFoundException(`Menu plan with id ${id} not found`);
    }

    return menuPlan;
  }

  create(dto: CreateMenuPlanDto) {
    return this.prismaService.menuPlan.create({
      data: dto,
    });
  }

  async update(id: number, dto: UpdateMenuPlanDto) {
    await this.findOne(id);
    return this.prismaService.menuPlan.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: number) {
    await this.findOne(id);
    return this.prismaService.menuPlan.delete({
      where: { id },
    });
  }

  async archiveBefore(date: string) {
    const result = await this.prismaService.menuPlan.updateMany({
      where: {
        archived: false,
        date: { lt: new Date(`${date.slice(0, 10)}T00:00:00.000Z`) },
      },
      data: { archived: true },
    });
    return { archived: result.count };
  }

  async duplicate(id: number, dto: DuplicateMenuPlanDto) {
    const source = await this.findOne(id);
    const factor = dto.servingsFactor ?? 1;
    const created = await this.prismaService.$transaction(async (tx) => {
      const plan = await tx.menuPlan.create({
        data: {
          name: dto.name?.trim() || source.name,
          date: dto.date,
        },
      });

      if (source.items.length > 0) {
        await tx.menuPlanItem.createMany({
          data: source.items.map((item) => ({
            menuPlanId: plan.id,
            recipeId: item.recipeId,
            mealType: item.mealType,
            servings: scaleServings(item.servings, factor),
          })),
        });
      }

      return plan;
    });

    return this.findOne(created.id);
  }

  async scaleServings(id: number, dto: ScaleMenuPlanServingsDto) {
    const plan = await this.findOne(id);

    if (plan.items.length > 0) {
      await this.prismaService.$transaction(
        plan.items.map((item) =>
          this.prismaService.menuPlanItem.update({
            where: { id: item.id },
            data: { servings: scaleServings(item.servings, dto.factor) },
          }),
        ),
      );
    }

    return this.findOne(id);
  }

  async addMenuItem(menuPlanId: number, dto: AddMenuPlanItemDto) {
    await this.findOne(menuPlanId);
    await this.assertRecipeReadyForPlan(dto.recipeId);
    return this.prismaService.menuPlanItem.create({
      data: { ...dto, menuPlanId },
    });
  }

  async updateMenuItem(menuPlanId: number, itemId: number, dto: UpdateMenuPlanItemDto) {
    await this.findOne(menuPlanId);
    const existing = await this.prismaService.menuPlanItem.findFirst({
      where: { id: itemId, menuPlanId },
    });

    if (!existing) {
      throw new NotFoundException(`Menu plan item with id ${itemId} not found`);
    }

    if (dto.recipeId) {
      await this.assertRecipeReadyForPlan(dto.recipeId);
    }

    return this.prismaService.menuPlanItem.update({
      where: { id: itemId },
      data: dto,
    });
  }

  async deleteMenuItem(menuPlanId: number, id: number) {
    await this.findOne(menuPlanId);
    const existing = await this.prismaService.menuPlanItem.findFirst({
      where: { id, menuPlanId },
    });
    if (!existing) {
      throw new NotFoundException(`Menu plan item with id ${id} not found`);
    }
    return this.prismaService.menuPlanItem.delete({ where: { id } });
  }

  private async assertRecipeReadyForPlan(recipeId: number) {
    const recipe = await this.prismaService.recipe.findUnique({
      where: { id: recipeId },
      include: {
        ingredients: {
          include: { ingredient: { select: { name: true } } },
        },
      },
    });

    if (!recipe) {
      throw new NotFoundException(`Recipe with id ${recipeId} not found`);
    }

    const message = incompleteRecipeMessage(recipe);
    if (message) {
      throw new BadRequestException(message);
    }
  }
}
