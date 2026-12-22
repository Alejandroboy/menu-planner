import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from '@/auth/auth.service';
import { AuthenticatedRequest } from '@/auth/auth.types';
import { canWriteCatalog, isAdmin } from '@/auth/roles';

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const method = request.method.toUpperCase();
    const path = this.routePath(request.path);

    if (method === 'OPTIONS') {
      return true;
    }

    if (this.isPublic(method, path, request.path)) {
      return true;
    }

    const session = await this.authService.getSession(request);
    if (!session) {
      throw new UnauthorizedException('Нужно войти, чтобы открыть кухню');
    }

    request.user = session.user;
    request.sessionId = session.id;

    if (this.isAdminPath(path) && !isAdmin(session.user.role)) {
      throw new ForbiddenException('Это действие доступно только админу');
    }

    if (this.isWrite(method) && !this.isSelfService(path) && !canWriteCatalog(session.user.role)) {
      throw new ForbiddenException('Эта роль может только смотреть данные');
    }

    return true;
  }

  private routePath(path: string) {
    return path.startsWith('/api/') ? path.slice(4) : path;
  }

  private isPublic(method: string, path: string, rawPath: string) {
    if (rawPath.startsWith('/api/docs') || path.startsWith('/docs')) {
      return true;
    }
    if (method === 'GET' && (path === '/auth/session' || path === '/health')) {
      return true;
    }
    if (method === 'POST' && (path === '/auth/login' || path === '/auth/logout')) {
      return true;
    }
    return false;
  }

  private isAdminPath(path: string) {
    return (
      path === '/users' ||
      path.startsWith('/users/') ||
      path === '/audit' ||
      path.startsWith('/audit/')
    );
  }

  private isSelfService(path: string) {
    return path === '/auth/password' || path === '/auth/revoke-sessions';
  }

  private isWrite(method: string) {
    return method !== 'GET' && method !== 'HEAD';
  }
}
