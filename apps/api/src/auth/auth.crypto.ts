import { createHmac, timingSafeEqual } from 'crypto';

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

export function hashSecret(value: string) {
  return createHmac('sha256', 'menu-planner-password').update(value).digest();
}

export function passwordsMatch(input: string, expected: string) {
  const left = hashSecret(input);
  const right = hashSecret(expected);
  return timingSafeEqual(left, right);
}

export function createSessionToken(secret: string, now = Date.now()) {
  const expiresAt = String(now + SESSION_TTL_MS);
  const signature = createHmac('sha256', secret).update(expiresAt).digest('base64url');
  return `${expiresAt}.${signature}`;
}

export function isSessionTokenValid(token: string | undefined, secret: string, now = Date.now()) {
  if (!token) return false;
  const [expiresAt, signature] = token.split('.');
  if (!expiresAt || !signature) return false;

  const expected = createHmac('sha256', secret).update(expiresAt).digest('base64url');
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    return false;
  }

  const expires = Number(expiresAt);
  return Number.isFinite(expires) && expires > now;
}

export function readCookie(header: string | undefined, name: string) {
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const [rawKey, ...rest] = part.trim().split('=');
    if (rawKey === name) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return undefined;
}

export const SESSION_COOKIE = 'menu_session';
export const SESSION_MAX_AGE_MS = SESSION_TTL_MS;
