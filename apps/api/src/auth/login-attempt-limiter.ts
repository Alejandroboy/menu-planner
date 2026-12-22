import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { PrismaService } from '@/prisma/prisma.service';

const DEFAULT_MAX_ATTEMPTS = 5;
const DEFAULT_WINDOW_MS = 15 * 60 * 1000;
const LOCKED_MESSAGE = 'Слишком много попыток входа. Попробуйте через 15 минут.';

type AttemptWindow = {
  count: number;
  resetAt: number;
};

export type AttemptStore = {
  get(ip: string): Promise<AttemptWindow | null>;
  set(ip: string, value: AttemptWindow): Promise<void>;
  delete(ip: string): Promise<void>;
};

export class MemoryAttemptStore implements AttemptStore {
  private readonly attempts = new Map<string, AttemptWindow>();

  async get(ip: string) {
    return this.attempts.get(ip) ?? null;
  }

  async set(ip: string, value: AttemptWindow) {
    this.attempts.set(ip, value);
  }

  async delete(ip: string) {
    this.attempts.delete(ip);
  }
}

export class PrismaAttemptStore implements AttemptStore {
  constructor(private readonly prisma: PrismaService) {}

  async get(ip: string) {
    const row = await this.prisma.loginAttempt.findUnique({ where: { ip } });
    if (!row) return null;
    return { count: row.count, resetAt: row.resetAt.getTime() };
  }

  async set(ip: string, value: AttemptWindow) {
    await this.prisma.loginAttempt.upsert({
      where: { ip },
      create: { ip, count: value.count, resetAt: new Date(value.resetAt) },
      update: { count: value.count, resetAt: new Date(value.resetAt) },
    });
  }

  async delete(ip: string) {
    await this.prisma.loginAttempt.deleteMany({ where: { ip } });
  }
}

@Injectable()
export class LoginAttemptLimiter {
  private readonly store: AttemptStore;
  private readonly maxAttempts: number;
  private readonly windowMs: number;
  private readonly now: () => number;

  constructor(
    options: {
      store?: AttemptStore;
      maxAttempts?: number;
      windowMs?: number;
      now?: () => number;
    } = {},
  ) {
    this.store = options.store ?? new MemoryAttemptStore();
    this.maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
    this.windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;
    this.now = options.now ?? (() => Date.now());
  }

  async assertAllowed(ip: string) {
    const entry = await this.current(ip);
    if (entry && entry.count >= this.maxAttempts) {
      throw new HttpException(LOCKED_MESSAGE, HttpStatus.TOO_MANY_REQUESTS);
    }
  }

  async recordFailure(ip: string) {
    const current = await this.current(ip);
    if (!current) {
      await this.store.set(ip, { count: 1, resetAt: this.now() + this.windowMs });
      return;
    }
    await this.store.set(ip, { count: current.count + 1, resetAt: current.resetAt });
  }

  async reset(ip: string) {
    await this.store.delete(ip);
  }

  private async current(ip: string) {
    const entry = await this.store.get(ip);
    if (entry && entry.resetAt <= this.now()) {
      await this.store.delete(ip);
      return null;
    }
    return entry;
  }
}

export function clientIp(request: Request) {
  return request.ip || request.socket.remoteAddress || 'unknown';
}
