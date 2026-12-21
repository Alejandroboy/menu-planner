import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from '@/auth/auth.service';
import { LoginDto } from '@/auth/dto/login.dto';
import { SESSION_COOKIE } from '@/auth/auth.crypto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('session')
  session(@Req() request: Request) {
    return { authenticated: this.authService.isAuthenticated(request) };
  }

  @Post('login')
  login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response) {
    const token = this.authService.login(dto.password);
    response.cookie(SESSION_COOKIE, token, this.authService.cookieOptions());
    return { authenticated: true };
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) response: Response) {
    const { maxAge: _maxAge, ...cookieOptions } = this.authService.cookieOptions();
    response.clearCookie(SESSION_COOKIE, cookieOptions);
    return { authenticated: false };
  }
}
