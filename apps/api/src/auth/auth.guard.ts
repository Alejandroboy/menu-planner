import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { AuthService } from '@/auth/auth.service';
import { AuthenticatedRequest } from '@/auth/auth.types';
import { canCheckShopping, canWriteCatalog, isAdmin } from '@/auth/roles';
import { SettingsService } from '@/settings/settings.service';

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(
    private readonly authService: AuthService,
    private readonly settingsService: SettingsService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const method = request.method.toUpperCase();
    const path = this.routePath(request.path);

    if (method === 'OPTIONS') {
      return true;
    }

    if (this.isPublic(method, path, request.path)) {
      if (path === '/settings') {
        await this.attachKitchen(request);
      }
      return true;
    }

    if (
      method === 'GET' &&
      this.isCatalogRead(path) &&
      (await this.settingsService.isCatalogPublic())
    ) {
      await this.attachKitchen(request);
      return true;
    }

    const session = await this.authService.getSession(request);
    if (!session) {
      throw new UnauthorizedException('Нужно войти, чтобы открыть кухню');
    }

    request.user = session.user;
    request.sessionId = session.id;
    request.kitchenId = session.user.kitchenId;

    if (this.isPlatformPath(path) && !session.user.platformAdmin) {
      throw new ForbiddenException('Это действие доступно только суперадмину');
    }

    if (this.isAdminPath(method, path) && !isAdmin(session.user.role)) {
      throw new ForbiddenException('Это действие доступно только админу');
    }

    if (
      this.isWrite(method) &&
      !this.isSelfService(path) &&
      !canWriteCatalog(session.user.role) &&
      !this.canWriteShoppingChecklist(session.user.role, path)
    ) {
      throw new ForbiddenException('Эта роль может только смотреть данные');
    }

    return true;
  }

  private async attachKitchen(request: AuthenticatedRequest) {
    const session = await this.authService.getSession(request);
    if (session) {
      request.user = session.user;
      request.sessionId = session.id;
      request.kitchenId = session.user.kitchenId;
      return;
    }
    request.kitchenId = await this.settingsService.defaultKitchenId();
  }

  private routePath(path: string) {
    return path.startsWith('/api/') ? path.slice(4) : path;
  }

  private isPublic(method: string, path: string, rawPath: string) {
    if (rawPath.startsWith('/api/docs') || path.startsWith('/docs')) {
      return true;
    }
    if (
      method === 'GET' &&
      (path === '/auth/session' || path === '/health' || path === '/settings')
    ) {
      return true;
    }
    if (method === 'GET' && path === '/invites/preview') {
      return true;
    }
    if (
      method === 'POST' &&
      (path === '/auth/login' ||
        path === '/auth/register' ||
        path === '/auth/logout' ||
        path === '/invites/accept')
    ) {
      return true;
    }
    return false;
  }

  private isCatalogRead(path: string) {
    return (
      path === '/recipes' ||
      path.startsWith('/recipes/') ||
      path === '/ingredients' ||
      path.startsWith('/ingredients/') ||
      path === '/menu-plans' ||
      path.startsWith('/menu-plans/') ||
      path === '/trips' ||
      path.startsWith('/trips/') ||
      path === '/units' ||
      path === '/processing-types' ||
      path === '/suppliers' ||
      path.startsWith('/suppliers/') ||
      path === '/shopping' ||
      path.startsWith('/shopping/')
    );
  }

  private isPlatformPath(path: string) {
    return path === '/platform' || path.startsWith('/platform/');
  }

  private isAdminPath(method: string, path: string) {
    if (path === '/settings') {
      return method !== 'GET' && method !== 'HEAD';
    }
    if (
      path === '/units' ||
      path.startsWith('/units/') ||
      path === '/processing-types' ||
      path.startsWith('/processing-types/')
    ) {
      return method !== 'GET' && method !== 'HEAD';
    }
    return (
      path === '/users' ||
      path.startsWith('/users/') ||
      path === '/audit' ||
      path.startsWith('/audit/') ||
      path === '/invites' ||
      (path.startsWith('/invites/') && path !== '/invites/preview' && path !== '/invites/accept') ||
      path === '/backup'
    );
  }

  private isSelfService(path: string) {
    return path === '/auth/password' || path === '/auth/revoke-sessions';
  }

  private canWriteShoppingChecklist(role: UserRole, path: string) {
    return (
      canCheckShopping(role) &&
      (path === '/shopping/checklist' || path === '/shopping/checklist/reset')
    );
  }

  private isWrite(method: string) {
    return method !== 'GET' && method !== 'HEAD';
  }
}
