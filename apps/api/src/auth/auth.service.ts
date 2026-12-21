import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import {
  SESSION_COOKIE,
  createSessionToken,
  isSessionTokenValid,
  passwordsMatch,
  readCookie,
} from '@/auth/auth.crypto';

@Injectable()
export class AuthService {
  constructor(private readonly config: ConfigService) {}

  login(password: string) {
    const expected = this.config.get<string>('AUTH_PASSWORD');
    if (!expected || !passwordsMatch(password, expected)) {
      throw new UnauthorizedException('Неверный пароль');
    }
    return createSessionToken(this.secret());
  }

  isAuthenticated(request: Request) {
    const token = readCookie(request.headers.cookie, SESSION_COOKIE);
    return isSessionTokenValid(token, this.secret());
  }

  cookieOptions() {
    return {
      ...this.clearCookieOptions(),
      maxAge: 1000 * 60 * 60 * 24 * 30,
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

  private secret() {
    return this.config.get<string>('AUTH_SECRET') || 'dev-only-auth-secret';
  }
}
