import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateIngredientDto } from '@/ingredients/dto/create-ingredient.dto';
import { UpdateIngredientDto } from '@/ingredients/dto/update-ingredient.dto';
import { formatInUseMessage } from '@/common/in-use-conflict';

@Injectable()
export class IngredientsService {
  constructor(private readonly prismaService: PrismaService) {}

  findAll() {
    return this.prismaService.ingredient.findMany({
      include: { unit: true },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number) {
    const ingredient = await this.prismaService.ingredient.findUnique({
      where: { id },
      include: { unit: true },
    });
    if (!ingredient) {
      throw new NotFoundException(`Ingredient ${id} not found`);
    }
    return ingredient;
  }

  create(dto: CreateIngredientDto) {
    return this.prismaService.ingredient.create({ data: dto });
  }

  async update(id: number, dto: UpdateIngredientDto) {
    await this.findOne(id);
    return this.prismaService.ingredient.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: number) {
    const ingredient = await this.findOne(id);
    const usages = await this.prismaService.recipeIngredient.findMany({
      where: { ingredientId: id },
      select: { recipe: { select: { name: true } } },
    });

    if (usages.length > 0) {
      throw new ConflictException(
        formatInUseMessage({
          entity: 'ингредиент',
          name: ingredient.name,
          usageSingular: 'рецепте',
          usagePlural: 'рецептах',
          names: usages.map((usage) => usage.recipe.name),
        }),
      );
    }

    return this.prismaService.ingredient.delete({
      where: { id },
    });
  }
}
