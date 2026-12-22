import { UserRole } from '@prisma/client';
import { Request } from 'express';

export type SessionUser = {
  id: number;
  username: string;
  role: UserRole;
};

export type AuthenticatedRequest = Request & {
  user?: SessionUser;
  sessionId?: string;
};
