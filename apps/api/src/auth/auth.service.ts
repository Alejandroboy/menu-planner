import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { PrismaService } from '@/prisma/prisma.service';
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_MS,
  createSessionToken,
  hashPassword,
  hashSessionToken,
  normalizeEmail,
  normalizeUsername,
  passwordMatches,
  placeholderEmail,
  readCookie,
} from '@/auth/auth.crypto';
import { SessionUser } from '@/auth/auth.types';
import { RegisterDto } from '@/auth/dto/register.dto';
import { KitchensService } from '@/kitchens/kitchens.service';
import { PromosService, normalizePromoCode } from '@/promos/promos.service';

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly kitchens: KitchensService,
    private readonly promos: PromosService,
  ) {}

  async onModuleInit() {
    await this.ensureBootstrapAdmin();
    await this.prisma.session.deleteMany({
      where: { expiresAt: { lte: new Date() } },
    });
  }

  async login(identifier: string, password: string) {
    const user = await this.findUserByLogin(identifier);
    if (!user || user.disabled || !(await passwordMatches(password, user.passwordHash))) {
      throw new UnauthorizedException('Неверная почта или пароль');
    }

    return this.issueSession(user);
  }

  async register(dto: RegisterDto) {
    const promoCode = normalizePromoCode(dto.promoCode);
    if (!promoCode) {
      throw new BadRequestException('Нужен промокод');
    }

    const email = normalizeEmail(dto.email);
    const username = await this.allocateUsername(dto.username, email);
    const kitchenName = dto.kitchenName?.trim() || 'Моя кухня';
    const displayName = dto.displayName?.trim() || null;
    const passwordHash = await hashPassword(dto.password);

    try {
      const user = await this.prisma.$transaction(
        async (tx) => {
          const kitchen = await this.kitchens.createKitchenRecords(tx, {
            name: kitchenName,
            starter: true,
          });
          const created = await tx.user.create({
            data: {
              kitchenId: kitchen.id,
              username,
              email,
              displayName,
              passwordHash,
              role: 'ADMIN',
            },
          });
          await this.promos.redeem(tx, promoCode, kitchen.id, created.id);
          return created;
        },
        { timeout: 15000 },
      );

      return this.issueSession(user);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      if (this.isUniqueConflict(error)) {
        throw new ConflictException('Такая почта уже занята');
      }
      throw error;
    }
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

  founderEmail() {
    const configured =
      this.config.get<string>('AUTH_EMAIL') || this.config.get<string>('ACME_EMAIL');
    if (configured?.includes('@')) {
      return normalizeEmail(configured);
    }
    return placeholderEmail(this.config.get<string>('AUTH_USERNAME') || 'admin');
  }

  private async issueSession(user: {
    id: number;
    username: string;
    email: string;
    displayName?: string | null;
    role: SessionUser['role'];
    kitchenId: number;
    platformAdmin: boolean;
  }) {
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

  private async allocateUsername(requested: string | undefined, email: string) {
    const raw = requested?.trim()
      ? normalizeUsername(requested)
      : normalizeUsername(email.split('@')[0] ?? '');
    const cleaned = raw.replace(/[^a-z0-9._-]/g, '').slice(0, 42);
    const base = cleaned.length >= 3 ? cleaned : `cook${Date.now().toString().slice(-6)}`;

    for (let index = 0; index < 50; index += 1) {
      const username = index === 0 ? base : `${base.slice(0, 46)}-${index + 1}`;
      const taken = await this.prisma.user.findUnique({ where: { username } });
      if (!taken) {
        return username;
      }
    }

    throw new ConflictException('Не удалось подобрать имя для входа');
  }

  private isUniqueConflict(error: unknown) {
    return Boolean(
      error &&
      typeof error === 'object' &&
      'code' in error &&
      (error as { code?: string }).code === 'P2002',
    );
  }

  private async findUserByLogin(identifier: string) {
    const value = identifier.trim().toLowerCase();
    if (value.includes('@')) {
      return this.prisma.user.findUnique({ where: { email: value } });
    }
    return this.prisma.user.findUnique({ where: { username: normalizeUsername(value) } });
  }

  private async ensureBootstrapAdmin() {
    const kitchen = await this.kitchens.ensureFounderKitchen();
    await this.backfillEmails();
    await this.assignFounderEmail();

    await this.ensurePlatformAdmin();

    const existing = await this.prisma.user.count();
    if (existing > 0) {
      return;
    }

    const password = this.config.get<string>('AUTH_PASSWORD');
    if (!password) {
      throw new Error('AUTH_PASSWORD is required to create the first admin');
    }

    const username = normalizeUsername(this.config.get<string>('AUTH_USERNAME') || 'admin');
    const email = this.founderEmail();
    await this.prisma.user.create({
      data: {
        kitchenId: kitchen.id,
        username,
        email,
        passwordHash: await hashPassword(password),
        role: 'ADMIN',
        platformAdmin: true,
      },
    });
    this.logger.log(`Created bootstrap admin "${username}"`);
  }

  private async ensurePlatformAdmin() {
    const username = normalizeUsername(this.config.get<string>('AUTH_USERNAME') || 'admin');
    const founder = await this.prisma.user.findUnique({ where: { username } });
    if (founder && !founder.platformAdmin) {
      await this.prisma.user.update({
        where: { id: founder.id },
        data: { platformAdmin: true },
      });
    }
  }

  private async backfillEmails() {
    const users = await this.prisma.user.findMany({
      select: { id: true, username: true, email: true },
    });
    for (const user of users) {
      if (user.email) {
        continue;
      }
      await this.prisma.user.update({
        where: { id: user.id },
        data: { email: placeholderEmail(user.username) },
      });
    }
  }

  private async assignFounderEmail() {
    const email = this.founderEmail();
    if (email.endsWith('@users.local')) {
      return;
    }

    const username = normalizeUsername(this.config.get<string>('AUTH_USERNAME') || 'admin');
    const founder = await this.prisma.user.findUnique({ where: { username } });
    if (!founder || founder.email === email || !founder.email.endsWith('@users.local')) {
      return;
    }

    const taken = await this.prisma.user.findUnique({ where: { email } });
    if (taken) {
      this.logger.warn(`Founder email ${email} is already used`);
      return;
    }

    await this.prisma.user.update({
      where: { id: founder.id },
      data: { email },
    });
    this.logger.log(`Assigned founder email to "${username}"`);
  }

  private toSessionUser(user: {
    id: number;
    username: string;
    email: string;
    displayName?: string | null;
    role: SessionUser['role'];
    kitchenId: number;
    platformAdmin: boolean;
  }): SessionUser {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      displayName: user.displayName?.trim() || null,
      role: user.role,
      kitchenId: user.kitchenId,
      platformAdmin: user.platformAdmin,
    };
  }
}
