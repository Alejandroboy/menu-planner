import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { randomBytes } from 'crypto';
import { PrismaService } from '@/prisma/prisma.service';

export function normalizePromoCode(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, '');
}

@Injectable()
export class PromosService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.promoCode.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        code: true,
        maxUses: true,
        usedCount: true,
        disabled: true,
        expiresAt: true,
        note: true,
        createdAt: true,
      },
    });
  }

  async create(input: { code?: string; maxUses?: number; note?: string; createdById: number }) {
    const code = normalizePromoCode(input.code || randomBytes(4).toString('hex'));
    if (code.length < 4) {
      throw new BadRequestException('Промокод слишком короткий');
    }
    try {
      return await this.prisma.promoCode.create({
        data: {
          code,
          maxUses: input.maxUses && input.maxUses > 0 ? input.maxUses : 1,
          note: input.note?.trim() || null,
          createdById: input.createdById,
        },
        select: {
          id: true,
          code: true,
          maxUses: true,
          usedCount: true,
          disabled: true,
          expiresAt: true,
          note: true,
          createdAt: true,
        },
      });
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
        throw new ConflictException('Такой промокод уже есть');
      }
      throw error;
    }
  }

  async revoke(id: number) {
    const promo = await this.prisma.promoCode.findUnique({ where: { id } });
    if (!promo) {
      throw new NotFoundException('Промокод не найден');
    }
    return this.prisma.promoCode.update({
      where: { id },
      data: { disabled: true },
      select: {
        id: true,
        code: true,
        maxUses: true,
        usedCount: true,
        disabled: true,
        expiresAt: true,
        note: true,
        createdAt: true,
      },
    });
  }

  async redeem(tx: Prisma.TransactionClient, code: string, kitchenId: number, userId: number) {
    const normalized = normalizePromoCode(code);
    const promo = await tx.promoCode.findUnique({ where: { code: normalized } });
    if (
      !promo ||
      promo.disabled ||
      promo.usedCount >= promo.maxUses ||
      (promo.expiresAt && promo.expiresAt <= new Date())
    ) {
      throw new BadRequestException('Промокод недействителен');
    }

    const updated = await tx.promoCode.updateMany({
      where: {
        id: promo.id,
        disabled: false,
        usedCount: { lt: promo.maxUses },
      },
      data: { usedCount: { increment: 1 } },
    });
    if (updated.count !== 1) {
      throw new BadRequestException('Промокод недействителен');
    }

    await tx.promoRedemption.create({
      data: { promoCodeId: promo.id, kitchenId, userId },
    });
  }
}
