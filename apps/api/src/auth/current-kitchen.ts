import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthenticatedRequest } from '@/auth/auth.types';

export const CurrentKitchen = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
  if (!request.kitchenId) {
    throw new UnauthorizedException('Нужно войти, чтобы открыть кухню');
  }
  return request.kitchenId;
});
