import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { SESSION_COOKIE } from './auth.crypto';

function createService(values: Record<string, string | undefined>) {
  const config = {
    get: (key: string) => values[key],
  } as ConfigService;
  return new AuthService(config);
}

describe('AuthService', () => {
  it('issues a session token for the configured password', () => {
    const service = createService({
      AUTH_PASSWORD: 'kitchen-secret',
      AUTH_SECRET: 'signing-secret',
    });

    const token = service.login('kitchen-secret');
    assert.equal(typeof token, 'string');
    assert.equal(token.includes('.'), true);
    assert.equal(
      service.isAuthenticated({
        headers: { cookie: `${SESSION_COOKIE}=${token}` },
      } as never),
      true,
    );
  });

  it('rejects a wrong password', () => {
    const service = createService({
      AUTH_PASSWORD: 'kitchen-secret',
      AUTH_SECRET: 'signing-secret',
    });

    assert.throws(() => service.login('wrong'), UnauthorizedException);
  });

  it('treats a request without a session cookie as anonymous', () => {
    const service = createService({
      AUTH_PASSWORD: 'kitchen-secret',
      AUTH_SECRET: 'signing-secret',
    });

    assert.equal(service.isAuthenticated({ headers: {} } as never), false);
  });

  it('clears the session cookie with the same flags used to set it', () => {
    const service = createService({
      AUTH_PASSWORD: 'kitchen-secret',
      AUTH_SECRET: 'signing-secret',
      NODE_ENV: 'production',
    });

    const setOptions = service.cookieOptions();
    const clearOptions = service.clearCookieOptions();

    assert.equal(setOptions.httpOnly, true);
    assert.equal(setOptions.secure, true);
    assert.equal(clearOptions.httpOnly, setOptions.httpOnly);
    assert.equal(clearOptions.sameSite, setOptions.sameSite);
    assert.equal(clearOptions.secure, setOptions.secure);
    assert.equal(clearOptions.path, setOptions.path);
    assert.equal('maxAge' in clearOptions, false);
  });
});
