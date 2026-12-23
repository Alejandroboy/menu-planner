import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateIngredientDto } from '@/ingredients/dto/create-ingredient.dto';
import { UpdateIngredientDto } from '@/ingredients/dto/update-ingredient.dto';
import { formatInUseMessage } from '@/common/in-use-conflict';
import {
  ListQueryDto,
  nameContains,
  pageResult,
  wantsPage,
} from '@/common/list-query.dto';

@Injectable()
export class IngredientsService {
  constructor(private readonly prismaService: PrismaService) {}

  async findAll(kitchenId: number, query: ListQueryDto = {}) {
    const where = { kitchenId, ...nameContains(query.q) };
    const orderBy = { name: 'asc' as const };

    if (!wantsPage(query)) {
      return this.prismaService.ingredient.findMany({
        where,
        include: { unit: true, supplier: true },
        orderBy,
      });
    }

    const [items, total] = await this.prismaService.$transaction([
      this.prismaService.ingredient.findMany({
        where,
        include: { unit: true, supplier: true },
        orderBy,
        take: query.limit,
        skip: query.offset ?? 0,
      }),
      this.prismaService.ingredient.count({ where }),
    ]);

    return pageResult(items, total, query);
  }

  async findOne(kitchenId: number, id: number) {
    const ingredient = await this.prismaService.ingredient.findFirst({
      where: { id, kitchenId },
      include: { unit: true, supplier: true },
    });
    if (!ingredient) {
      throw new NotFoundException(`Ingredient ${id} not found`);
    }
    return ingredient;
  }

  async create(kitchenId: number, dto: CreateIngredientDto) {
    await this.ensureUnit(kitchenId, dto.unitId);
    await this.ensureSupplier(kitchenId, dto.supplierId);
    return this.prismaService.ingredient.create({
      data: {
        kitchenId,
        name: dto.name,
        unitId: dto.unitId,
        gramsPerUnit: dto.gramsPerUnit,
        lossCold: dto.lossCold,
        lossFry: dto.lossFry,
        lossBoil: dto.lossBoil,
        lossBake: dto.lossBake,
        supplierId: dto.supplierId ?? null,
        packName: dto.packName || null,
        packSize: dto.packSize ?? null,
      },
      include: { unit: true, supplier: true },
    });
  }

  async update(kitchenId: number, id: number, dto: UpdateIngredientDto) {
    await this.findOne(kitchenId, id);
    if (dto.unitId !== undefined) {
      await this.ensureUnit(kitchenId, dto.unitId);
    }
    if (dto.supplierId !== undefined) {
      await this.ensureSupplier(kitchenId, dto.supplierId);
    }
    return this.prismaService.ingredient.update({
      where: { id },
      data: {
        name: dto.name,
        unitId: dto.unitId,
        gramsPerUnit: dto.gramsPerUnit,
        lossCold: dto.lossCold,
        lossFry: dto.lossFry,
        lossBoil: dto.lossBoil,
        lossBake: dto.lossBake,
        supplierId: dto.supplierId === undefined ? undefined : dto.supplierId,
        packName: dto.packName === undefined ? undefined : dto.packName || null,
        packSize: dto.packSize === undefined ? undefined : dto.packSize,
      },
      include: { unit: true, supplier: true },
    });
  }

  private async ensureUnit(kitchenId: number, unitId: number) {
    const unit = await this.prismaService.unit.findFirst({ where: { id: unitId, kitchenId } });
    if (!unit) {
      throw new BadRequestException('Такой единицы измерения нет');
    }
  }

  private async ensureSupplier(kitchenId: number, supplierId?: number | null) {
    if (!supplierId) {
      return;
    }
    const supplier = await this.prismaService.supplier.findFirst({
      where: { id: supplierId, kitchenId },
    });
    if (!supplier) {
      throw new BadRequestException('Такого поставщика нет');
    }
  }

  async delete(kitchenId: number, id: number) {
    const ingredient = await this.findOne(kitchenId, id);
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
