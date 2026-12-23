import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';

function createService() {
  const config = {
    get: (key: string) => (key === 'NODE_ENV' ? 'production' : undefined),
  } as ConfigService;
  return new AuthService(config, {} as never, {} as never, {} as never);
}

describe('AuthService', () => {
  it('clears the session cookie with the same flags used to set it', () => {
    const service = createService();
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
