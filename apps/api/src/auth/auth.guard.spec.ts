import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { SessionAuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { SettingsService } from '../settings/settings.service';

function context(method: string, path: string) {
  const request = { method, path, headers: {} };
  return {
    switchToHttp: () => ({
      getRequest: () => request,
    }),
    request,
  } as never;
}

describe('SessionAuthGuard', () => {
  const anonymous = { getSession: async () => null } as unknown as AuthService;
  const cook = {
    getSession: async () => ({
      id: 's1',
      user: { id: 2, username: 'cook', role: 'COOK', kitchenId: 1, platformAdmin: false },
    }),
  } as unknown as AuthService;
  const guest = {
    getSession: async () => ({
      id: 's2',
      user: { id: 3, username: 'guest', role: 'GUEST', kitchenId: 1, platformAdmin: false },
    }),
  } as unknown as AuthService;
  const shopper = {
    getSession: async () => ({
      id: 's3',
      user: { id: 4, username: 'shopper', role: 'SHOPPER', kitchenId: 1, platformAdmin: false },
    }),
  } as unknown as AuthService;
  const closed = {
    isCatalogPublic: async () => false,
    defaultKitchenId: async () => 1,
  } as unknown as SettingsService;
  const open = {
    isCatalogPublic: async () => true,
    defaultKitchenId: async () => 1,
  } as unknown as SettingsService;

  it('allows login and session checks without a cookie', async () => {
    const guard = new SessionAuthGuard(anonymous, closed);

    assert.equal(await guard.canActivate(context('GET', '/api/auth/session')), true);
    assert.equal(await guard.canActivate(context('GET', '/api/health')), true);
    assert.equal(await guard.canActivate(context('POST', '/api/auth/login')), true);
    assert.equal(await guard.canActivate(context('POST', '/api/auth/register')), true);
    assert.equal(await guard.canActivate(context('POST', '/api/auth/logout')), true);
  });

  it('blocks anonymous catalog reads and writes', async () => {
    const guard = new SessionAuthGuard(anonymous, closed);

    await assert.rejects(
      () => guard.canActivate(context('GET', '/api/recipes')),
      UnauthorizedException,
    );
    await assert.rejects(
      () => guard.canActivate(context('POST', '/api/recipes')),
      UnauthorizedException,
    );
  });

  it('lets a cook write catalog data and blocks a guest', async () => {
    const cookGuard = new SessionAuthGuard(cook, closed);
    const guestGuard = new SessionAuthGuard(guest, closed);

    assert.equal(await cookGuard.canActivate(context('PATCH', '/api/recipes/1')), true);
    await assert.rejects(
      () => guestGuard.canActivate(context('DELETE', '/api/ingredients/1')),
      ForbiddenException,
    );
    await assert.rejects(
      () => cookGuard.canActivate(context('GET', '/api/users')),
      ForbiddenException,
    );
    await assert.rejects(
      () => cookGuard.canActivate(context('GET', '/api/platform/kitchens')),
      ForbiddenException,
    );
  });

  it('lets a shopper mark purchases and blocks catalog writes', async () => {
    const shopperGuard = new SessionAuthGuard(shopper, closed);
    const guestGuard = new SessionAuthGuard(guest, closed);

    assert.equal(await shopperGuard.canActivate(context('PUT', '/api/shopping/checklist')), true);
    assert.equal(
      await shopperGuard.canActivate(context('POST', '/api/shopping/checklist/reset')),
      true,
    );
    await assert.rejects(
      () => shopperGuard.canActivate(context('PATCH', '/api/recipes/1')),
      ForbiddenException,
    );
    await assert.rejects(
      () => guestGuard.canActivate(context('PUT', '/api/shopping/checklist')),
      ForbiddenException,
    );
  });

  it('lets anonymous readers open a public catalog', async () => {
    const guard = new SessionAuthGuard(anonymous, open);

    assert.equal(await guard.canActivate(context('GET', '/api/recipes')), true);
    assert.equal(await guard.canActivate(context('GET', '/api/settings')), true);
    await assert.rejects(
      () => guard.canActivate(context('POST', '/api/recipes')),
      UnauthorizedException,
    );
  });
});
