import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateSupplierDto, UpdateSupplierDto } from '@/suppliers/dto/supplier.dto';

@Injectable()
export class SuppliersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(kitchenId: number) {
    return this.prisma.supplier.findMany({
      where: { kitchenId },
      orderBy: { name: 'asc' },
      include: { _count: { select: { ingredients: true } } },
    });
  }

  async create(kitchenId: number, dto: CreateSupplierDto) {
    try {
      return await this.prisma.supplier.create({
        data: { kitchenId, name: dto.name, note: dto.note || null },
      });
    } catch (error) {
      this.rethrowUnique(error);
    }
  }

  async update(kitchenId: number, id: number, dto: UpdateSupplierDto) {
    await this.ensure(kitchenId, id);
    try {
      return await this.prisma.supplier.update({
        where: { id },
        data: {
          name: dto.name,
          note: dto.note === undefined ? undefined : dto.note || null,
        },
      });
    } catch (error) {
      this.rethrowUnique(error);
    }
  }

  async delete(kitchenId: number, id: number) {
    await this.ensure(kitchenId, id);
    return this.prisma.supplier.delete({ where: { id } });
  }

  private async ensure(kitchenId: number, id: number) {
    const supplier = await this.prisma.supplier.findFirst({ where: { id, kitchenId } });
    if (!supplier) {
      throw new NotFoundException('Поставщик не найден');
    }
    return supplier;
  }

  private rethrowUnique(error: unknown): never {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
      throw new ConflictException('Такой поставщик уже есть');
    }
    throw error;
  }
}
