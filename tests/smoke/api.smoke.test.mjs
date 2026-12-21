import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const apiUrl = process.env.API_URL ?? 'http://localhost:3000/api';

async function getJson(path) {
  const response = await fetch(`${apiUrl}${path}`);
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
  it('serves catalog, plans, session and shopping data', async () => {
    const recipes = await getJson('/recipes');
    const ingredients = await getJson('/ingredients');
    const plans = await getJson('/menu-plans');
    const session = await getJson('/auth/session');

    assert.equal(recipes.response.status, 200, 'GET /recipes should be up');
    assert.equal(ingredients.response.status, 200, 'GET /ingredients should be up');
    assert.equal(plans.response.status, 200, 'GET /menu-plans should be up');
    assert.equal(session.response.status, 200, 'GET /auth/session should be up');
    assert.equal(Array.isArray(recipes.body), true);
    assert.equal(Array.isArray(ingredients.body), true);
    assert.equal(Array.isArray(plans.body), true);
    assert.equal(typeof session.body.authenticated, 'boolean');
    assert.equal(plans.body.length > 0, true, 'seeded menu plans are required for smoke');

    const recipeWithIngredients = recipes.body.find((recipe) => recipe.ingredients?.length > 0);
    assert.equal(Boolean(recipeWithIngredients), true, 'seeded recipes should include ingredients');
    assert.equal(typeof recipeWithIngredients.ingredients[0].ingredient?.name, 'string');

    const plan = await getJson(`/menu-plans/${plans.body[0].id}`);
    assert.equal(plan.response.status, 200);
    if (plan.body.items.length > 0) {
      assert.equal(typeof plan.body.items[0].recipe?.name, 'string');
    }

    const shopping = await getJson(`/shopping/${plans.body[0].id}`);
    assert.equal(shopping.response.status, 200);
    assert.equal(Array.isArray(shopping.body), true);
  });

  it('rejects anonymous writes and unknown records', async () => {
    const write = await fetch(`${apiUrl}/recipes`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'smoke-blocked', defaultServings: 1 }),
    });
    const missing = await fetch(`${apiUrl}/recipes/999999`);
    const login = await fetch(`${apiUrl}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password: 'definitely-wrong' }),
    });

    assert.equal(write.status, 401);
    assert.equal(missing.status, 404);
    assert.equal(login.status, 401);
  });
});
