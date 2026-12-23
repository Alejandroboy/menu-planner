import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { hashPassword } from '@/auth/auth.crypto';
import { PromosService } from '@/promos/promos.service';
import { CreatePromoDto } from '@/platform/dto/create-promo.dto';

@Injectable()
export class PlatformService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly promos: PromosService,
  ) {}

  listKitchens() {
    return this.prisma.kitchen.findMany({
      orderBy: { id: 'asc' },
      select: {
        id: true,
        name: true,
        createdAt: true,
        users: {
          orderBy: { username: 'asc' },
          select: {
            id: true,
            username: true,
            email: true,
            role: true,
            disabled: true,
            platformAdmin: true,
          },
        },
      },
    });
  }

  listPromos() {
    return this.promos.findAll();
  }

  createPromo(dto: CreatePromoDto, createdById: number) {
    return this.promos.create({ ...dto, createdById });
  }

  revokePromo(id: number) {
    return this.promos.revoke(id);
  }

  async resetPassword(userId: number, password: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await hashPassword(password) },
    });
    await this.prisma.session.deleteMany({ where: { userId } });
    return { ok: true };
  }
}
