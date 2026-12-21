import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from '@/auth/auth.service';
import { LoginDto } from '@/auth/dto/login.dto';
import { SESSION_COOKIE } from '@/auth/auth.crypto';
import { clientIp, LoginAttemptLimiter } from '@/auth/login-attempt-limiter';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly loginAttempts: LoginAttemptLimiter,
  ) {}

  @Get('session')
  session(@Req() request: Request) {
    return { authenticated: this.authService.isAuthenticated(request) };
  }

  @Post('login')
  login(
    @Body() dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const ip = clientIp(request);
    this.loginAttempts.assertAllowed(ip);

    try {
      const token = this.authService.login(dto.password);
      this.loginAttempts.reset(ip);
      response.cookie(SESSION_COOKIE, token, this.authService.cookieOptions());
      return { authenticated: true };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        this.loginAttempts.recordFailure(ip);
      }
      throw error;
    }
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie(SESSION_COOKIE, this.authService.clearCookieOptions());
    return { authenticated: false };
  }
}
