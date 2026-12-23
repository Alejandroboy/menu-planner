import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';

const webUrl = process.env.WEB_URL ?? 'http://localhost:5173';
const apiUrl = process.env.API_URL ?? 'http://localhost:3000/api';

function loadApiEnv() {
  const envPath = resolve(process.cwd(), 'apps/api/.env');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const separator = trimmed.indexOf('=');
    if (separator < 1) continue;
    const key = trimmed.slice(0, separator);
    let value = trimmed.slice(separator + 1);
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

describe('Web smoke', () => {
  it('serves the SPA shell and proxies authenticated API reads', async () => {
    loadApiEnv();
    const page = await fetch(webUrl);
    const html = await page.text();
    const anonymous = await fetch(`${webUrl}/api/recipes`);
    const login = await fetch(`${apiUrl}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: process.env.AUTH_EMAIL ?? process.env.AUTH_USERNAME ?? 'admin',
        password: process.env.AUTH_PASSWORD,
      }),
    });
    const cookie = (login.headers.getSetCookie?.() ?? [])
      .map((item) => item.split(';', 1)[0])
      .join('; ');
    const proxied = await fetch(`${webUrl}/api/recipes`, { headers: { cookie } });
    const recipes = await proxied.json();
    const direct = await fetch(`${apiUrl}/recipes`, { headers: { cookie } });

    assert.equal(page.status, 200, 'web server should be up');
    assert.match(html, /id="root"/);
    assert.equal(anonymous.status, 401, 'anonymous catalog reads should be closed');
    assert.equal(login.status, 201, 'smoke login should succeed');
    assert.equal(proxied.status, 200, 'Vite should proxy /api to the backend');
    assert.equal(direct.status, 200);
    assert.equal(Array.isArray(recipes), true);
    assert.equal(recipes.length > 0, true);
  });
});
