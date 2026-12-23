import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { PrismaService } from '@/prisma/prisma.service';
import { AuthenticatedRequest } from '@/auth/auth.types';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const method = request.method.toUpperCase();

    return next.handle().pipe(
      tap(() => {
        if (
          !request.user ||
          !request.kitchenId ||
          method === 'GET' ||
          method === 'HEAD' ||
          method === 'OPTIONS'
        ) {
          return;
        }
        if (
          request.path.startsWith('/api/auth/login') ||
          request.path.startsWith('/api/auth/register') ||
          request.path.startsWith('/api/auth/logout')
        ) {
          return;
        }

        void this.prisma.auditEvent
          .create({
            data: {
              kitchenId: request.kitchenId,
              userId: request.user.id,
              username: request.user.username,
              action: method,
              path: request.path.slice(0, 255),
            },
          })
          .catch(() => undefined);
      }),
    );
  }
}
