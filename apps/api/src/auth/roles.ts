import { UserRole } from '@prisma/client';

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Админ',
  COOK: 'Повар',
  SHOPPER: 'Закупщик',
  GUEST: 'Гость',
};

export function canWriteCatalog(role: UserRole) {
  return role === 'ADMIN' || role === 'COOK';
}

export function canCheckShopping(role: UserRole) {
  return role === 'ADMIN' || role === 'COOK' || role === 'SHOPPER';
}

export function isAdmin(role: UserRole) {
  return role === 'ADMIN';
}
