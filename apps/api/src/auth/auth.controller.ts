import { Body, Controller, Get, Post, Req, Res, UnauthorizedException } from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from '@/auth/auth.service';
import { LoginDto } from '@/auth/dto/login.dto';
import { RegisterDto } from '@/auth/dto/register.dto';
import { ChangePasswordDto } from '@/auth/dto/change-password.dto';
import { SESSION_COOKIE } from '@/auth/auth.crypto';
import { clientIp, LoginAttemptLimiter } from '@/auth/login-attempt-limiter';
import { AuthenticatedRequest } from '@/auth/auth.types';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly loginAttempts: LoginAttemptLimiter,
  ) {}

  @Get('session')
  async session(@Req() request: AuthenticatedRequest) {
    const user = await this.authService.getSessionUser(request);
    return { authenticated: Boolean(user), user };
  }

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const ip = clientIp(request);
    await this.loginAttempts.assertAllowed(ip);

    try {
      const result = await this.authService.login(dto.email || dto.username || '', dto.password);
      await this.loginAttempts.reset(ip);
      response.cookie(SESSION_COOKIE, result.token, this.authService.cookieOptions());
      return { authenticated: true, user: result.user };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        await this.loginAttempts.recordFailure(ip);
      }
      throw error;
    }
  }

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const ip = clientIp(request);
    await this.loginAttempts.assertAllowed(ip);

    try {
      const result = await this.authService.register(dto);
      await this.loginAttempts.reset(ip);
      response.cookie(SESSION_COOKIE, result.token, this.authService.cookieOptions());
      return { authenticated: true, user: result.user };
    } catch (error) {
      await this.loginAttempts.recordFailure(ip);
      throw error;
    }
  }

  @Post('logout')
  async logout(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.authService.logout(request);
    response.clearCookie(SESSION_COOKIE, this.authService.clearCookieOptions());
    return { authenticated: false };
  }

  @Post('password')
  async changePassword(@Body() dto: ChangePasswordDto, @Req() request: AuthenticatedRequest) {
    if (!request.user) {
      throw new UnauthorizedException('Нужно войти, чтобы открыть кухню');
    }
    await this.authService.changePassword(
      request.user.id,
      dto.currentPassword,
      dto.newPassword,
      request.sessionId,
    );
    return { ok: true };
  }

  @Post('revoke-sessions')
  async revokeSessions(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    if (!request.user) {
      throw new UnauthorizedException('Нужно войти, чтобы открыть кухню');
    }
    await this.authService.revokeUserSessions(request.user.id);
    response.clearCookie(SESSION_COOKIE, this.authService.clearCookieOptions());
    return { authenticated: false };
  }
}
