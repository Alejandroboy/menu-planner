import { UserRole } from '@prisma/client';
import { Request } from 'express';

export type SessionUser = {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  kitchenId: number;
  platformAdmin: boolean;
};

export type AuthenticatedRequest = Request & {
  user?: SessionUser;
  sessionId?: string;
  kitchenId?: number;
};
