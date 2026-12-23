import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { formatInUseMessage } from '@/common/in-use-conflict';
import { CreateUnitDto, UpdateUnitDto } from '@/catalog/dto/unit.dto';
import {
  CreateProcessingTypeDto,
  UpdateProcessingTypeDto,
} from '@/catalog/dto/processing-type.dto';

@Injectable()
export class CatalogService {
  constructor(private readonly prismaService: PrismaService) {}

  findUnits(kitchenId: number) {
    return this.prismaService.unit.findMany({
      where: { kitchenId },
      orderBy: { id: 'asc' },
    });
  }

  findProcessingTypes(kitchenId: number) {
    return this.prismaService.processingType.findMany({
      where: { kitchenId },
      orderBy: { id: 'asc' },
    });
  }

  async createUnit(kitchenId: number, dto: CreateUnitDto) {
    try {
      return await this.prismaService.unit.create({
        data: {
          kitchenId,
          name: dto.name,
          gramsPerUnit: dto.gramsPerUnit ?? null,
        },
      });
    } catch (error) {
      this.rethrowUnique(error, 'Такая единица уже есть');
    }
  }

  async updateUnit(kitchenId: number, id: number, dto: UpdateUnitDto) {
    await this.ensureUnit(kitchenId, id);
    try {
      return await this.prismaService.unit.update({
        where: { id },
        data: {
          name: dto.name,
          gramsPerUnit: dto.gramsPerUnit === undefined ? undefined : dto.gramsPerUnit,
        },
      });
    } catch (error) {
      this.rethrowUnique(error, 'Такая единица уже есть');
    }
  }

  async deleteUnit(kitchenId: number, id: number) {
    const unit = await this.ensureUnit(kitchenId, id);
    const usages = await this.prismaService.ingredient.findMany({
      where: { unitId: id, kitchenId },
      select: { name: true },
    });
    if (usages.length > 0) {
      throw new ConflictException(
        formatInUseMessage({
          entity: 'единицу',
          name: unit.name,
          usageSingular: 'продукте',
          usagePlural: 'продуктах',
          names: usages.map((item) => item.name),
        }),
      );
    }
    return this.prismaService.unit.delete({ where: { id } });
  }

  async createProcessingType(kitchenId: number, dto: CreateProcessingTypeDto) {
    try {
      return await this.prismaService.processingType.create({
        data: {
          kitchenId,
          name: dto.name,
          yieldKind: dto.yieldKind ?? 'NONE',
        },
      });
    } catch (error) {
      this.rethrowUnique(error, 'Такой тип обработки уже есть');
    }
  }

  async updateProcessingType(kitchenId: number, id: number, dto: UpdateProcessingTypeDto) {
    await this.ensureProcessingType(kitchenId, id);
    try {
      return await this.prismaService.processingType.update({
        where: { id },
        data: dto,
      });
    } catch (error) {
      this.rethrowUnique(error, 'Такой тип обработки уже есть');
    }
  }

  async deleteProcessingType(kitchenId: number, id: number) {
    const processingType = await this.ensureProcessingType(kitchenId, id);
    const usages = await this.prismaService.recipeIngredient.findMany({
      where: { processingTypeId: id },
      select: { recipe: { select: { name: true } } },
    });
    if (usages.length > 0) {
      throw new ConflictException(
        formatInUseMessage({
          entity: 'тип обработки',
          name: processingType.name,
          usageSingular: 'рецепте',
          usagePlural: 'рецептах',
          names: usages.map((item) => item.recipe.name),
        }),
      );
    }
    return this.prismaService.processingType.delete({ where: { id } });
  }

  private async ensureUnit(kitchenId: number, id: number) {
    const unit = await this.prismaService.unit.findFirst({ where: { id, kitchenId } });
    if (!unit) {
      throw new NotFoundException('Единица не найдена');
    }
    return unit;
  }

  private async ensureProcessingType(kitchenId: number, id: number) {
    const processingType = await this.prismaService.processingType.findFirst({
      where: { id, kitchenId },
    });
    if (!processingType) {
      throw new NotFoundException('Тип обработки не найден');
    }
    return processingType;
  }

  private rethrowUnique(error: unknown, message: string): never {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
      throw new ConflictException(message);
    }
    throw error instanceof Error ? error : new BadRequestException('Не удалось сохранить справочник');
  }
}
