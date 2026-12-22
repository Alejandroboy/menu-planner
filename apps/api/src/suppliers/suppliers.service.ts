import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateSupplierDto, UpdateSupplierDto } from '@/suppliers/dto/supplier.dto';

@Injectable()
export class SuppliersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.supplier.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { ingredients: true } } },
    });
  }

  async create(dto: CreateSupplierDto) {
    try {
      return await this.prisma.supplier.create({
        data: { name: dto.name, note: dto.note || null },
      });
    } catch (error) {
      this.rethrowUnique(error);
    }
  }

  async update(id: number, dto: UpdateSupplierDto) {
    await this.ensure(id);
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

  async delete(id: number) {
    await this.ensure(id);
    return this.prisma.supplier.delete({ where: { id } });
  }

  private async ensure(id: number) {
    const supplier = await this.prisma.supplier.findUnique({ where: { id } });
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
