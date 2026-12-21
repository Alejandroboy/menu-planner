import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateMenuPlanDto } from '@/menu-plans/dto/create-menu-plan.dto';
import { UpdateMenuPlanDto } from '@/menu-plans/dto/update-menu-plan.dto';
import { AddMenuPlanItemDto } from '@/menu-plans/dto/add-menu-plan-item.dto';
import { UpdateMenuPlanItemDto } from '@/menu-plans/dto/update-menu-plan-item.dto';
import { incompleteRecipeMessage } from '@/recipes/recipe-completeness';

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

  findAll() {
    return this.prismaService.menuPlan.findMany({
      include: menuPlanInclude,
      orderBy: { name: 'asc' },
    });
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
