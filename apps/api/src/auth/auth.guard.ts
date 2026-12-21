import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { AuthService } from '@/auth/auth.service';

@Injectable()
export class WriteAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    const method = request.method.toUpperCase();

    if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
      return true;
    }

    if (
      method === 'POST' &&
      (request.path.endsWith('/auth/login') || request.path.endsWith('/auth/logout'))
    ) {
      return true;
    }

    if (this.authService.isAuthenticated(request)) {
      return true;
    }

    throw new UnauthorizedException('Нужно войти, чтобы сохранить изменения');
  }
}
