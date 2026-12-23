import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';

export function normalizePromoCode(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, '');
}

@Injectable()
export class PromosService {
  constructor(private readonly prisma: PrismaService) {}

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
