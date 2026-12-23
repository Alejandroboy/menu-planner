import { Injectable, Logger, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { PrismaService } from '@/prisma/prisma.service';
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_MS,
  createSessionToken,
  hashPassword,
  hashSessionToken,
  normalizeUsername,
  passwordMatches,
  readCookie,
} from '@/auth/auth.crypto';
import { SessionUser } from '@/auth/auth.types';
import { KitchensService } from '@/kitchens/kitchens.service';

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly kitchens: KitchensService,
  ) {}

  async onModuleInit() {
    await this.ensureBootstrapAdmin();
    await this.prisma.session.deleteMany({
      where: { expiresAt: { lte: new Date() } },
    });
  }

  async login(username: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { username: normalizeUsername(username) },
    });
    if (!user || user.disabled || !(await passwordMatches(password, user.passwordHash))) {
      throw new UnauthorizedException('Неверный логин или пароль');
    }

    const token = createSessionToken();
    await this.prisma.session.create({
      data: {
        id: hashSessionToken(token),
        userId: user.id,
        expiresAt: new Date(Date.now() + SESSION_MAX_AGE_MS),
      },
    });

    return {
      token,
      user: this.toSessionUser(user),
    };
  }

  async logout(request: Request) {
    const token = readCookie(request.headers.cookie, SESSION_COOKIE);
    if (token) {
      await this.prisma.session.deleteMany({ where: { id: hashSessionToken(token) } });
    }
  }

  async getSessionUser(request: Request): Promise<SessionUser | null> {
    const session = await this.getSession(request);
    return session?.user ?? null;
  }

  async getSession(request: Request) {
    const token = readCookie(request.headers.cookie, SESSION_COOKIE);
    if (!token) return null;

    const session = await this.prisma.session.findUnique({
      where: { id: hashSessionToken(token) },
      include: { user: true },
    });
    if (!session || session.expiresAt.getTime() <= Date.now() || session.user.disabled) {
      if (session) {
        await this.prisma.session.deleteMany({ where: { id: session.id } });
      }
      return null;
    }

    return {
      id: session.id,
      user: this.toSessionUser(session.user),
    };
  }

  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string,
    keepSessionId?: string,
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !(await passwordMatches(currentPassword, user.passwordHash))) {
      throw new UnauthorizedException('Текущий пароль неверный');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await hashPassword(newPassword) },
    });
    await this.prisma.session.deleteMany({
      where: {
        userId,
        ...(keepSessionId ? { id: { not: keepSessionId } } : {}),
      },
    });
  }

  async revokeUserSessions(userId: number) {
    await this.prisma.session.deleteMany({ where: { userId } });
  }

  cookieOptions() {
    return {
      ...this.clearCookieOptions(),
      maxAge: SESSION_MAX_AGE_MS,
    };
  }

  clearCookieOptions() {
    const production = this.config.get<string>('NODE_ENV') === 'production';
    return {
      httpOnly: true,
      sameSite: 'lax' as const,
      secure: production,
      path: '/',
    };
  }

  private async ensureBootstrapAdmin() {
    const kitchen = await this.kitchens.ensureFounderKitchen();
    const existing = await this.prisma.user.count();
    if (existing > 0) {
      return;
    }

    const password = this.config.get<string>('AUTH_PASSWORD');
    if (!password) {
      throw new Error('AUTH_PASSWORD is required to create the first admin');
    }

    const username = normalizeUsername(this.config.get<string>('AUTH_USERNAME') || 'admin');
    await this.prisma.user.create({
      data: {
        kitchenId: kitchen.id,
        username,
        passwordHash: await hashPassword(password),
        role: 'ADMIN',
      },
    });
    this.logger.log(`Created bootstrap admin "${username}"`);
  }

  private toSessionUser(user: {
    id: number;
    username: string;
    role: SessionUser['role'];
    kitchenId: number;
  }): SessionUser {
    return { id: user.id, username: user.username, role: user.role, kitchenId: user.kitchenId };
  }
}
