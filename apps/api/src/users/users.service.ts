import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { hashPassword, normalizeEmail, normalizeUsername } from '@/auth/auth.crypto';
import { CreateUserDto } from '@/users/dto/create-user.dto';
import { UpdateUserDto } from '@/users/dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(kitchenId: number) {
    return this.prisma.user.findMany({
      where: { kitchenId },
      orderBy: { username: 'asc' },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        disabled: true,
        createdAt: true,
      },
    });
  }

  async create(kitchenId: number, dto: CreateUserDto) {
    const username = normalizeUsername(dto.username);
    const email = normalizeEmail(dto.email);
    try {
      return await this.prisma.user.create({
        data: {
          kitchenId,
          username,
          email,
          passwordHash: await hashPassword(dto.password),
          role: dto.role,
        },
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          disabled: true,
          createdAt: true,
        },
      });
    } catch (error) {
      if (this.isUniqueConflict(error)) {
        throw new ConflictException(this.uniqueConflictMessage(error));
      }
      throw error;
    }
  }

  async update(kitchenId: number, id: number, dto: UpdateUserDto, actorId: number) {
    const user = await this.prisma.user.findFirst({ where: { id, kitchenId } });
    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    if (dto.disabled && id === actorId) {
      throw new BadRequestException('Нельзя отключить свою учётную запись');
    }

    if (user.role === 'ADMIN' && ((dto.role && dto.role !== 'ADMIN') || dto.disabled)) {
      await this.assertAnotherAdmin(kitchenId, id);
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        role: dto.role,
        disabled: dto.disabled,
        ...(dto.password ? { passwordHash: await hashPassword(dto.password) } : {}),
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        disabled: true,
        createdAt: true,
      },
    });

    if (dto.password || dto.disabled) {
      await this.prisma.session.deleteMany({ where: { userId: id } });
    }

    return updated;
  }

  async revokeSessions(kitchenId: number, id: number) {
    const user = await this.prisma.user.findFirst({ where: { id, kitchenId } });
    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }
    await this.prisma.session.deleteMany({ where: { userId: id } });
    return { ok: true };
  }

  private async assertAnotherAdmin(kitchenId: number, exceptId: number) {
    const admins = await this.prisma.user.count({
      where: { kitchenId, role: UserRole.ADMIN, disabled: false, id: { not: exceptId } },
    });
    if (admins === 0) {
      throw new BadRequestException('В кухне должен остаться хотя бы один админ');
    }
  }

  private isUniqueConflict(error: unknown) {
    return Boolean(
      error &&
      typeof error === 'object' &&
      'code' in error &&
      (error as { code?: string }).code === 'P2002',
    );
  }

  private uniqueConflictMessage(error: unknown) {
    const target = (error as { meta?: { target?: string[] } }).meta?.target ?? [];
    if (target.includes('email')) {
      return 'Такая почта уже занята';
    }
    return 'Такой логин уже занят';
  }
}
