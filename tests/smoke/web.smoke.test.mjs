import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const webUrl = process.env.WEB_URL ?? 'http://localhost:5173';
const apiUrl = process.env.API_URL ?? 'http://localhost:3000/api';

describe('Web smoke', () => {
  it('serves the SPA shell and proxies API reads', async () => {
    const page = await fetch(webUrl);
    const html = await page.text();
    const proxied = await fetch(`${webUrl}/api/recipes`);
    const recipes = await proxied.json();
    const direct = await fetch(`${apiUrl}/recipes`);

    assert.equal(page.status, 200, 'web server should be up');
    assert.match(html, /id="root"/);
    assert.equal(proxied.status, 200, 'Vite should proxy /api to the backend');
    assert.equal(direct.status, 200);
    assert.equal(Array.isArray(recipes), true);
    assert.equal(recipes.length > 0, true);
  });
});
