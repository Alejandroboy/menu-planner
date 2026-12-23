import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';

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

function cookieFrom(response) {
  const cookies = response.headers.getSetCookie?.() ?? [];
  return cookies.map((item) => item.split(';', 1)[0]).join('; ');
}

async function login() {
  loadApiEnv();
  const response = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      email: process.env.AUTH_EMAIL ?? process.env.AUTH_USERNAME ?? 'admin',
      password: process.env.AUTH_PASSWORD,
    }),
  });
  assert.equal(response.status, 201, 'smoke login should succeed');
  return cookieFrom(response);
}

async function getJson(path, cookie) {
  const response = await fetch(`${apiUrl}${path}`, {
    headers: cookie ? { cookie } : undefined,
  });
  const text = await response.text();
  let body = text;
  try {
    body = JSON.parse(text);
  } catch {
    // Keep raw text for assertion messages.
  }
  return { response, body };
}

describe('API smoke', () => {
  it('serves catalog, plans, session and shopping data after login', async () => {
    const health = await getJson('/health');
    assert.equal(health.response.status, 200, 'GET /health should be public');
    assert.equal(health.body.status, 'ok');

    const anonymous = await getJson('/recipes');
    assert.equal(anonymous.response.status, 401, 'GET /recipes should require a session');

    const cookie = await login();
    const recipes = await getJson('/recipes', cookie);
    const ingredients = await getJson('/ingredients', cookie);
    const plans = await getJson('/menu-plans', cookie);
    const session = await getJson('/auth/session', cookie);

    assert.equal(recipes.response.status, 200, 'GET /recipes should be up');
    assert.equal(ingredients.response.status, 200, 'GET /ingredients should be up');
    assert.equal(plans.response.status, 200, 'GET /menu-plans should be up');
    assert.equal(session.response.status, 200, 'GET /auth/session should be up');
    assert.equal(Array.isArray(recipes.body), true);
    assert.equal(Array.isArray(ingredients.body), true);
    assert.equal(Array.isArray(plans.body), true);
    assert.equal(session.body.authenticated, true);
    assert.equal(plans.body.length > 0, true, 'seeded menu plans are required for smoke');

    const recipeWithIngredients = recipes.body.find((recipe) => recipe.ingredients?.length > 0);
    assert.equal(Boolean(recipeWithIngredients), true, 'seeded recipes should include ingredients');
    assert.equal(typeof recipeWithIngredients.ingredients[0].ingredient?.name, 'string');

    const plan = await getJson(`/menu-plans/${plans.body[0].id}`, cookie);
    assert.equal(plan.response.status, 200);
    if (plan.body.items.length > 0) {
      assert.equal(typeof plan.body.items[0].recipe?.name, 'string');
    }

    const shopping = await getJson(`/shopping/${plans.body[0].id}`, cookie);
    assert.equal(shopping.response.status, 200);
    assert.equal(Array.isArray(shopping.body), true);
  });

  it('rejects anonymous writes and unknown records', async () => {
    const cookie = await login();
    const write = await fetch(`${apiUrl}/recipes`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'smoke-blocked', defaultServings: 1 }),
    });
    const missing = await fetch(`${apiUrl}/recipes/999999`, { headers: { cookie } });
    const loginDenied = await fetch(`${apiUrl}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'admin', password: 'definitely-wrong' }),
    });

    assert.equal(write.status, 401);
    assert.equal(missing.status, 404);
    assert.equal(loginDenied.status, 401);
  });
});
