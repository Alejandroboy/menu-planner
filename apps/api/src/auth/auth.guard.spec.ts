import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { UnauthorizedException } from '@nestjs/common';
import { WriteAuthGuard } from './auth.guard';
import { AuthService } from './auth.service';

function context(method: string, path: string) {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ method, path, headers: {} }),
    }),
  } as never;
}

describe('WriteAuthGuard', () => {
  const anonymous = { isAuthenticated: () => false } as unknown as AuthService;
  const signedIn = { isAuthenticated: () => true } as unknown as AuthService;

  it('allows public reads and login without a session', () => {
    const guard = new WriteAuthGuard(anonymous);

    assert.equal(guard.canActivate(context('GET', '/api/recipes')), true);
    assert.equal(guard.canActivate(context('POST', '/api/auth/login')), true);
    assert.equal(guard.canActivate(context('POST', '/api/auth/logout')), true);
  });

  it('blocks anonymous writes and allows signed-in writes', () => {
    const closed = new WriteAuthGuard(anonymous);
    const open = new WriteAuthGuard(signedIn);

    assert.throws(() => closed.canActivate(context('POST', '/api/recipes')), UnauthorizedException);
    assert.equal(open.canActivate(context('PATCH', '/api/recipes/1')), true);
    assert.equal(open.canActivate(context('DELETE', '/api/ingredients/1')), true);
  });
});
