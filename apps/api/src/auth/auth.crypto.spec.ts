import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createSessionToken,
  hashPassword,
  hashSessionToken,
  normalizeUsername,
  passwordMatches,
  readCookie,
} from './auth.crypto';

describe('auth crypto', () => {
  it('hashes a password and rejects another one', async () => {
    const stored = await hashPassword('kitchen-secret');
    assert.equal(stored.startsWith('scrypt$'), true);
    assert.equal(await passwordMatches('kitchen-secret', stored), true);
    assert.equal(await passwordMatches('wrong', stored), false);
  });

  it('creates opaque session tokens and hashes them stably', () => {
    const token = createSessionToken();
    assert.equal(token.includes('.'), false);
    assert.equal(hashSessionToken(token), hashSessionToken(token));
    assert.notEqual(hashSessionToken(token), hashSessionToken(`${token}x`));
  });

  it('normalizes a username and reads a named cookie', () => {
    assert.equal(normalizeUsername(' Admin '), 'admin');
    assert.equal(readCookie('a=1; menu_session=abc; b=2', 'menu_session'), 'abc');
    assert.equal(readCookie(undefined, 'menu_session'), undefined);
  });
});
