import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { createSessionToken, hashPassword, hashSessionToken, normalizeUsername } from '@/auth/auth.crypto';
import { CreateInviteDto } from '@/invites/dto/create-invite.dto';
import { AcceptInviteDto } from '@/invites/dto/accept-invite.dto';

@Injectable()
export class InvitesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(kitchenId: number) {
    return this.prisma.invite.findMany({
      where: { kitchenId, usedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        role: true,
        expiresAt: true,
        createdAt: true,
      },
    });
  }

  async create(kitchenId: number, dto: CreateInviteDto, createdById: number) {
    const token = createSessionToken();
    const days = dto.days ?? 7;
    const invite = await this.prisma.invite.create({
      data: {
        kitchenId,
        tokenHash: hashSessionToken(token),
        role: dto.role,
        expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
        createdById,
      },
      select: {
        id: true,
        role: true,
        expiresAt: true,
        createdAt: true,
      },
    });

    return { ...invite, token };
  }

  async preview(token: string) {
    const invite = await this.findActive(token);
    return { role: invite.role, expiresAt: invite.expiresAt };
  }

  async accept(dto: AcceptInviteDto) {
    const invite = await this.findActive(dto.token);
    const username = normalizeUsername(dto.username);

    try {
      const user = await this.prisma.$transaction(async (tx) => {
        const created = await tx.user.create({
          data: {
            kitchenId: invite.kitchenId,
            username,
            passwordHash: await hashPassword(dto.password),
            role: invite.role,
          },
          select: { id: true, username: true, role: true },
        });
        await tx.invite.update({
          where: { id: invite.id },
          data: { usedAt: new Date() },
        });
        return created;
      });
      return user;
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
        throw new ConflictException('Такой логин уже занят');
      }
      throw error;
    }
  }

  async revoke(kitchenId: number, id: number) {
    const invite = await this.prisma.invite.findFirst({ where: { id, kitchenId } });
    if (!invite) {
      throw new NotFoundException('Приглашение не найдено');
    }
    await this.prisma.invite.delete({ where: { id } });
    return { ok: true };
  }

  private async findActive(token: string) {
    if (!token) {
      throw new BadRequestException('Нужна ссылка приглашения');
    }
    const invite = await this.prisma.invite.findUnique({
      where: { tokenHash: hashSessionToken(token) },
    });
    if (!invite || invite.usedAt || invite.expiresAt <= new Date()) {
      throw new NotFoundException('Приглашение недействительно');
    }
    return invite;
  }
}
