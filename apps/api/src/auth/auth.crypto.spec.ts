import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createSessionToken,
  isSessionTokenValid,
  passwordsMatch,
  readCookie,
} from './auth.crypto';

describe('auth crypto', () => {
  it('accepts the configured password and rejects another one', () => {
    assert.equal(passwordsMatch('kitchen-secret', 'kitchen-secret'), true);
    assert.equal(passwordsMatch('wrong', 'kitchen-secret'), false);
  });

  it('accepts a fresh session token and rejects a tampered one', () => {
    const token = createSessionToken('signing-secret', 1_000);
    assert.equal(isSessionTokenValid(token, 'signing-secret', 1_000), true);
    assert.equal(isSessionTokenValid(`${token}x`, 'signing-secret', 1_000), false);
    assert.equal(isSessionTokenValid(token, 'other-secret', 1_000), false);
  });

  it('rejects an expired session token', () => {
    const token = createSessionToken('signing-secret', 1_000);
    const thirtyOneDays = 1_000 + 1000 * 60 * 60 * 24 * 31;
    assert.equal(isSessionTokenValid(token, 'signing-secret', thirtyOneDays), false);
  });

  it('reads a named cookie from the request header', () => {
    assert.equal(readCookie('a=1; menu_session=abc.def; b=2', 'menu_session'), 'abc.def');
    assert.equal(readCookie(undefined, 'menu_session'), undefined);
  });
});
