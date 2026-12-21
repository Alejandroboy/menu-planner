import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Request } from 'express';

const DEFAULT_MAX_ATTEMPTS = 5;
const DEFAULT_WINDOW_MS = 15 * 60 * 1000;
const LOCKED_MESSAGE = 'Слишком много попыток входа. Попробуйте через 15 минут.';

type AttemptWindow = {
  count: number;
  resetAt: number;
};

@Injectable()
export class LoginAttemptLimiter {
  private readonly attempts = new Map<string, AttemptWindow>();
  private readonly maxAttempts: number;
  private readonly windowMs: number;
  private readonly now: () => number;

  constructor(options: { maxAttempts?: number; windowMs?: number; now?: () => number } = {}) {
    this.maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
    this.windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;
    this.now = options.now ?? (() => Date.now());
  }

  assertAllowed(ip: string) {
    this.forgetExpired(ip);
    const entry = this.attempts.get(ip);
    if (entry && entry.count >= this.maxAttempts) {
      throw new HttpException(LOCKED_MESSAGE, HttpStatus.TOO_MANY_REQUESTS);
    }
  }

  recordFailure(ip: string) {
    this.forgetExpired(ip);
    const current = this.attempts.get(ip);
    if (!current) {
      this.attempts.set(ip, { count: 1, resetAt: this.now() + this.windowMs });
      return;
    }
    current.count += 1;
  }

  reset(ip: string) {
    this.attempts.delete(ip);
  }

  private forgetExpired(ip: string) {
    const entry = this.attempts.get(ip);
    if (entry && entry.resetAt <= this.now()) {
      this.attempts.delete(ip);
    }
  }
}

export function clientIp(request: Request) {
  return request.ip || request.socket.remoteAddress || 'unknown';
}
