import 'reflect-metadata';
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { INestApplication } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import { createTestApp } from './create-app';
import { requireAuthPassword } from './load-env';
import { KitchensService } from '../src/kitchens/kitchens.service';
import { hashPassword } from '../src/auth/auth.crypto';

const stamp = `apitest-${Date.now()}`;

describe('API integration', () => {
  let app: INestApplication;
  let password: string;
  let agent: ReturnType<typeof request.agent>;

  before(async () => {
    password = requireAuthPassword();
    const prisma = new PrismaClient();
    await prisma.loginAttempt.deleteMany();
    await prisma.$disconnect();
    app = await createTestApp();
    agent = request.agent(app.getHttpServer());
  });

  after(async () => {
    await app.close();
  });

  it('exposes a public health check and rejects anonymous reads and writes', async () => {
    const health = await request(app.getHttpServer()).get('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');

    const recipes = await request(app.getHttpServer()).get('/api/recipes');
    assert.equal(recipes.status, 401);

    const created = await request(app.getHttpServer())
      .post('/api/recipes')
      .send({ name: `${stamp}-blocked`, defaultServings: 1 });
    assert.equal(created.status, 401);
  });

  it('rejects a wrong password and accepts the bootstrap admin', async () => {
    const denied = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin', password: 'definitely-wrong' });
    assert.equal(denied.status, 401);

    const login = await agent.post('/api/auth/login').send({ email: 'admin', password });
    assert.equal(login.status, 201);
    assert.equal(login.body.authenticated, true);
    assert.equal(login.body.user.role, 'ADMIN');

    const session = await agent.get('/api/auth/session');
    assert.equal(session.body.authenticated, true);
    assert.equal(session.body.user.username, 'admin');

    const recipes = await agent.get('/api/recipes');
    assert.equal(recipes.status, 200);
    assert.equal(Array.isArray(recipes.body), true);

    const units = await agent.get('/api/units');
    const processingTypes = await agent.get('/api/processing-types');
    assert.equal(units.status, 200);
    assert.equal(processingTypes.status, 200);
    assert.equal(
      units.body.some((unit: { name: string }) => unit.name === 'кг.'),
      true,
    );
    assert.equal(
      processingTypes.body.some((item: { name: string }) => item.name === 'Нет обработки'),
      true,
    );

    const page = await agent.get('/api/recipes').query({ limit: 2, offset: 0, q: 'салат' });
    assert.equal(page.status, 200);
    assert.equal(Array.isArray(page.body.items), true);
    assert.equal(page.body.limit, 2);
    assert.equal(page.body.items.length <= 2, true);
  });

  it('validates recipe payload and servings', async () => {
    const blank = await agent.post('/api/recipes').send({ name: '   ', defaultServings: 2 });
    const zero = await agent
      .post('/api/recipes')
      .send({ name: `${stamp}-zero`, defaultServings: 0 });

    assert.equal(blank.status, 400);
    assert.equal(zero.status, 400);
  });

  it('rejects an ingredient with a zero unit weight', async () => {
    const created = await agent.post('/api/ingredients').send({
      name: `${stamp}-ноль-грамм`,
      unitId: 1,
      gramsPerUnit: 0,
      lossCold: 1,
      lossFry: 1,
      lossBoil: 1,
      lossBake: 1,
    });

    assert.equal(created.status, 400);
  });

  it('covers recipe CRUD, nested ingredient ownership, shopping and in-use delete', async () => {
    const ingredient = await agent.post('/api/ingredients').send({
      name: `${stamp}-морковь`,
      unitId: 2,
      gramsPerUnit: 1000,
      lossCold: 1,
      lossFry: 1,
      lossBoil: 1,
      lossBake: 1,
    });
    assert.equal(ingredient.status, 201);
    const ingredientId = ingredient.body.id as number;

    const recipe = await agent.post('/api/recipes').send({
      name: `${stamp}-суп`,
      defaultServings: 2,
      portionWeightG: 300,
      description: 'integration',
    });
    assert.equal(recipe.status, 201);
    const recipeId = recipe.body.id as number;

    const otherRecipe = await agent.post('/api/recipes').send({
      name: `${stamp}-другой`,
      defaultServings: 1,
    });
    assert.equal(otherRecipe.status, 201);
    const otherRecipeId = otherRecipe.body.id as number;

    const missingRecipe = await agent.post('/api/recipes/999999/ingredients').send({
      ingredientId,
      grossWeightG: 150,
      applyColdProcessing: false,
      processingTypeId: 4,
    });
    assert.equal(missingRecipe.status, 404);
    assert.equal(String(missingRecipe.body.message).toLowerCase().includes('prisma'), false);
    assert.equal(String(missingRecipe.body.message).includes('recipe_ingredients'), false);

    const missingIngredient = await agent.post(`/api/recipes/${recipeId}/ingredients`).send({
      ingredientId: 999999,
      grossWeightG: 150,
      applyColdProcessing: false,
      processingTypeId: 4,
    });
    assert.equal(missingIngredient.status, 404);

    const zeroWeight = await agent.post(`/api/recipes/${recipeId}/ingredients`).send({
      ingredientId,
      grossWeightG: 0,
      applyColdProcessing: false,
      processingTypeId: 4,
    });
    assert.equal(zeroWeight.status, 400);

    const row = await agent.post(`/api/recipes/${recipeId}/ingredients`).send({
      ingredientId,
      grossWeightG: 150,
      applyColdProcessing: false,
      processingTypeId: 4,
    });
    assert.equal(row.status, 201);
    const recipeIngredientId = row.body.id as number;

    const nestedPatch = await agent
      .patch(`/api/recipes/${otherRecipeId}/ingredients/${recipeIngredientId}`)
      .send({ grossWeightG: 10 });
    const nestedDelete = await agent.delete(
      `/api/recipes/${otherRecipeId}/ingredients/${recipeIngredientId}`,
    );
    assert.equal(nestedPatch.status, 404);
    assert.equal(nestedDelete.status, 404);

    const recipeDetail = await agent.get(`/api/recipes/${recipeId}`);
    assert.equal(recipeDetail.status, 200);
    assert.equal(recipeDetail.body.ingredients[0].ingredient.name, `${stamp}-морковь`);
    assert.equal(recipeDetail.body.ingredients[0].ingredient.lossCold, 1);

    const plan = await agent.post('/api/menu-plans').send({
      name: `${stamp}-план`,
      date: '2026-12-21',
      defaultServings: 20,
    });
    assert.equal(plan.status, 201);
    assert.equal(plan.body.defaultServings, 20);
    const planId = plan.body.id as number;

    const otherPlan = await agent.post('/api/menu-plans').send({
      name: `${stamp}-другой-план`,
      date: '2026-12-22',
    });
    assert.equal(otherPlan.status, 201);
    const otherPlanId = otherPlan.body.id as number;

    const badMeal = await agent.post(`/api/menu-plans/${planId}/item`).send({
      recipeId,
      mealType: 'BRUNCH',
      servings: 2,
    });
    assert.equal(badMeal.status, 400);

    const incompletePlanItem = await agent.post(`/api/menu-plans/${planId}/item`).send({
      recipeId: otherRecipeId,
      mealType: 'LUNCH',
      servings: 2,
    });
    assert.equal(incompletePlanItem.status, 400);
    assert.match(String(incompletePlanItem.body.message), /составе нет продуктов|вес брутто/);

    const item = await agent.post(`/api/menu-plans/${planId}/item`).send({
      recipeId,
      mealType: 'LUNCH',
      servings: 2,
    });
    assert.equal(item.status, 201);
    const itemId = item.body.id as number;

    const foreignDelete = await agent.delete(`/api/menu-plans/${otherPlanId}/item/${itemId}`);
    assert.equal(foreignDelete.status, 404);

    const updatedItem = await agent.patch(`/api/menu-plans/${planId}/item/${itemId}`).send({
      servings: 4,
    });
    assert.equal(updatedItem.status, 200);
    assert.equal(updatedItem.body.servings, 4);

    const planDetail = await agent.get(`/api/menu-plans/${planId}`);
    assert.equal(planDetail.body.items[0].recipe.name, `${stamp}-суп`);

    const shopping = await agent.get(`/api/shopping/${planId}`);
    assert.equal(shopping.status, 200);
    assert.equal(shopping.body[0].name, `${stamp}-морковь`);
    assert.equal(shopping.body[0].grams, 600);
    assert.equal(shopping.body[0].quantity, 0.6);

    const ingredientInUse = await agent.delete(`/api/ingredients/${ingredientId}`);
    assert.equal(ingredientInUse.status, 409);
    assert.match(String(ingredientInUse.body.message), /используется/);

    const recipeInUse = await agent.delete(`/api/recipes/${recipeId}`);
    assert.equal(recipeInUse.status, 409);
    assert.match(String(recipeInUse.body.message), /используется/);

    assert.equal((await agent.delete(`/api/menu-plans/${planId}`)).status, 200);
    assert.equal((await agent.delete(`/api/menu-plans/${otherPlanId}`)).status, 200);
    assert.equal((await agent.delete(`/api/recipes/${recipeId}`)).status, 200);
    assert.equal((await agent.delete(`/api/recipes/${otherRecipeId}`)).status, 200);
    assert.equal((await agent.delete(`/api/ingredients/${ingredientId}`)).status, 200);
  });

  it('duplicates a recipe with its composition', async () => {
    const ingredient = await agent.post('/api/ingredients').send({
      name: `${stamp}-копия-морковь`,
      unitId: 2,
      gramsPerUnit: 1000,
      lossCold: 1,
      lossFry: 1,
      lossBoil: 1,
      lossBake: 1,
    });
    const recipe = await agent.post('/api/recipes').send({
      name: `${stamp}-копия-суп`,
      defaultServings: 3,
      portionWeightG: 280,
      description: 'Для ретрита',
    });
    await agent.post(`/api/recipes/${recipe.body.id}/ingredients`).send({
      ingredientId: ingredient.body.id,
      grossWeightG: 120,
      applyColdProcessing: true,
      processingTypeId: 1,
    });

    const copy = await agent.post(`/api/recipes/${recipe.body.id}/duplicate`).send({});
    assert.equal(copy.status, 201);
    assert.equal(copy.body.name, `${stamp}-копия-суп (копия)`);
    assert.equal(copy.body.defaultServings, 3);
    assert.equal(copy.body.portionWeightG, 280);
    assert.equal(copy.body.description, 'Для ретрита');
    assert.equal(copy.body.ingredients.length, 1);
    assert.equal(copy.body.ingredients[0].grossWeightG, 120);
    assert.equal(copy.body.ingredients[0].ingredientId, ingredient.body.id);
    assert.notEqual(copy.body.id, recipe.body.id);

    assert.equal((await agent.delete(`/api/recipes/${copy.body.id}`)).status, 200);
    assert.equal((await agent.delete(`/api/recipes/${recipe.body.id}`)).status, 200);
    assert.equal((await agent.delete(`/api/ingredients/${ingredient.body.id}`)).status, 200);
  });

  it('duplicates a plan onto another date and scales servings', async () => {
    const ingredient = await agent.post('/api/ingredients').send({
      name: `${stamp}-лук`,
      unitId: 2,
      gramsPerUnit: 1000,
      lossCold: 1,
      lossFry: 1,
      lossBoil: 1,
      lossBake: 1,
    });
    const recipe = await agent.post('/api/recipes').send({
      name: `${stamp}-каша`,
      defaultServings: 2,
    });
    await agent.post(`/api/recipes/${recipe.body.id}/ingredients`).send({
      ingredientId: ingredient.body.id,
      grossWeightG: 100,
      applyColdProcessing: false,
      processingTypeId: 4,
    });
    const plan = await agent.post('/api/menu-plans').send({
      name: `${stamp}-копия-источник`,
      date: '2026-12-21',
    });
    await agent.post(`/api/menu-plans/${plan.body.id}/item`).send({
      recipeId: recipe.body.id,
      mealType: 'BREAKFAST',
      servings: 2,
    });

    const copy = await agent.post(`/api/menu-plans/${plan.body.id}/duplicate`).send({
      name: `${stamp}-копия`,
      date: '2026-12-22',
      servingsFactor: 2,
    });
    assert.equal(copy.status, 201);
    assert.equal(copy.body.name, `${stamp}-копия`);
    assert.equal(String(copy.body.date).slice(0, 10), '2026-12-22');
    assert.equal(copy.body.items[0].servings, 4);

    const scaled = await agent.patch(`/api/menu-plans/${plan.body.id}/servings`).send({
      factor: 0.5,
    });
    assert.equal(scaled.status, 200);
    assert.equal(scaled.body.items[0].servings, 1);

    const combined = await agent.get(`/api/shopping?planIds=${plan.body.id},${copy.body.id}`);
    assert.equal(combined.status, 200);
    assert.equal(combined.body[0].name, `${stamp}-лук`);
    assert.equal(combined.body[0].grams, 500);

    const week = await agent.get('/api/shopping?from=2026-12-21&to=2026-12-27');
    assert.equal(week.status, 200);
    assert.equal(
      week.body.some((line: { name: string; grams: number }) => line.name === `${stamp}-лук`),
      true,
    );

    assert.equal((await agent.delete(`/api/menu-plans/${copy.body.id}`)).status, 200);
    assert.equal((await agent.delete(`/api/menu-plans/${plan.body.id}`)).status, 200);
    assert.equal((await agent.delete(`/api/recipes/${recipe.body.id}`)).status, 200);
    assert.equal((await agent.delete(`/api/ingredients/${ingredient.body.id}`)).status, 200);
  });

  it('creates a four-day trip with a plan for each day and combined shopping', async () => {
    const ingredient = await agent.post('/api/ingredients').send({
      name: `${stamp}-картофель`,
      unitId: 2,
      gramsPerUnit: 1000,
      lossCold: 1,
      lossFry: 1,
      lossBoil: 1,
      lossBake: 1,
    });
    const recipe = await agent.post('/api/recipes').send({
      name: `${stamp}-пюре`,
      defaultServings: 2,
    });
    await agent.post(`/api/recipes/${recipe.body.id}/ingredients`).send({
      ingredientId: ingredient.body.id,
      grossWeightG: 200,
      applyColdProcessing: false,
      processingTypeId: 4,
    });

    const createdTrip = await agent.post('/api/trips').send({
      name: `${stamp}-выезд`,
      startDate: '2026-12-31',
      days: 4,
      servings: 15,
    });
    assert.equal(createdTrip.status, 201);
    assert.equal(createdTrip.body.plans.length, 4);
    assert.equal(String(createdTrip.body.startDate).slice(0, 10), '2026-12-31');
    assert.equal(String(createdTrip.body.endDate).slice(0, 10), '2027-01-03');
    assert.equal(createdTrip.body.servings, 15);
    assert.equal(createdTrip.body.plans[0].defaultServings, 15);

    const tripId = createdTrip.body.id as number;
    const firstPlanId = createdTrip.body.plans[0].id as number;
    const added = await agent.post(`/api/menu-plans/${firstPlanId}/item`).send({
      recipeId: recipe.body.id,
      mealType: 'DINNER',
      servings: 15,
    });
    assert.equal(added.status, 201);

    const shopping = await agent.get('/api/shopping').query({ tripId });
    assert.equal(shopping.status, 200);
    assert.equal(shopping.body[0].name, `${stamp}-картофель`);
    assert.equal(shopping.body[0].grams, 3000);

    const marked = await agent.put('/api/shopping/checklist').send({
      scope: `trip:${tripId}`,
      name: `${stamp}-картофель`,
      checked: true,
    });
    assert.equal(marked.status, 200);

    const listed = await agent.get('/api/trips');
    assert.equal(listed.status, 200);
    assert.equal(
      listed.body.some((item: { id: number }) => item.id === tripId),
      true,
    );

    assert.equal((await agent.delete(`/api/trips/${tripId}`)).status, 200);
    assert.equal((await agent.get(`/api/menu-plans/${firstPlanId}`)).status, 404);
    assert.equal((await agent.delete(`/api/recipes/${recipe.body.id}`)).status, 200);
    assert.equal((await agent.delete(`/api/ingredients/${ingredient.body.id}`)).status, 200);
  });

  it('returns 404 for a missing recipe and shopping plan', async () => {
    const recipe = await agent.get('/api/recipes/999999');
    const shopping = await agent.get('/api/shopping/999999');
    const combinedMissing = await agent.get('/api/shopping');
    assert.equal(recipe.status, 404);
    assert.equal(shopping.status, 404);
    assert.equal(combinedMissing.status, 400);
  });

  it('lets a guest read the catalog and blocks writes', async () => {
    const created = await agent.post('/api/users').send({
      username: `${stamp}-guest`,
      email: `${stamp}-guest@users.local`,
      password: 'guest-pass',
      role: 'GUEST',
    });
    assert.equal(created.status, 201);

    const guest = request.agent(app.getHttpServer());
    const login = await guest
      .post('/api/auth/login')
      .send({ email: `${stamp}-guest@users.local`, password: 'guest-pass' });
    assert.equal(login.status, 201);

    const recipes = await guest.get('/api/recipes');
    assert.equal(recipes.status, 200);

    const blocked = await guest
      .post('/api/recipes')
      .send({ name: `${stamp}-guest-write`, defaultServings: 1 });
    assert.equal(blocked.status, 403);

    const users = await guest.get('/api/users');
    assert.equal(users.status, 403);
  });

  it('shares shopping checks across the kitchen and lets a shopper mark them', async () => {
    const shopperCreated = await agent.post('/api/users').send({
      username: `${stamp}-shopper`,
      email: `${stamp}-shopper@users.local`,
      password: 'shopper-pass',
      role: 'SHOPPER',
    });
    assert.equal(shopperCreated.status, 201);

    const shopper = request.agent(app.getHttpServer());
    const shopperLogin = await shopper
      .post('/api/auth/login')
      .send({ email: `${stamp}-shopper@users.local`, password: 'shopper-pass' });
    assert.equal(shopperLogin.status, 201);

    const scope = 'week:2026-12-28:2027-01-03';
    const marked = await shopper.put('/api/shopping/checklist').send({
      scope,
      name: 'Картофель',
      checked: true,
    });
    assert.equal(marked.status, 200);
    assert.deepEqual(marked.body.names, ['Картофель']);

    const seenByAdmin = await agent.get('/api/shopping/checklist').query({ scope });
    assert.equal(seenByAdmin.status, 200);
    assert.deepEqual(seenByAdmin.body.names, ['Картофель']);

    const guestCreated = await agent.post('/api/users').send({
      username: `${stamp}-check-guest`,
      email: `${stamp}-check-guest@users.local`,
      password: 'guest-pass',
      role: 'GUEST',
    });
    assert.equal(guestCreated.status, 201);

    const guest = request.agent(app.getHttpServer());
    await guest
      .post('/api/auth/login')
      .send({ email: `${stamp}-check-guest@users.local`, password: 'guest-pass' });
    const guestWrite = await guest.put('/api/shopping/checklist').send({
      scope,
      name: 'Лук репчатый',
      checked: true,
    });
    assert.equal(guestWrite.status, 403);

    const recipeBlocked = await shopper
      .post('/api/recipes')
      .send({ name: `${stamp}-shopper-write`, defaultServings: 1 });
    assert.equal(recipeBlocked.status, 403);

    const reset = await shopper.post('/api/shopping/checklist/reset').send({ scope });
    assert.equal(reset.status, 201);
    assert.deepEqual(reset.body.names, []);
  });

  it('lets the admin manage directories, archive, invites and backup', async () => {
    const unit = await agent
      .post('/api/units')
      .send({ name: `${stamp}-пучок`, gramsPerUnit: null });
    assert.equal(unit.status, 201);

    const processing = await agent
      .post('/api/processing-types')
      .send({ name: `${stamp}-тушение`, yieldKind: 'BOIL' });
    assert.equal(processing.status, 201);

    const supplier = await agent.post('/api/suppliers').send({ name: `${stamp}-ферма` });
    assert.equal(supplier.status, 201);

    const settings = await agent.get('/api/settings');
    assert.equal(settings.status, 200);
    assert.equal(settings.body.catalogPublic, false);

    const invite = await agent.post('/api/invites').send({ role: 'COOK', days: 2 });
    assert.equal(invite.status, 201);
    assert.equal(typeof invite.body.token, 'string');

    const preview = await request(app.getHttpServer())
      .get('/api/invites/preview')
      .query({ token: invite.body.token });
    assert.equal(preview.status, 200);
    assert.equal(preview.body.role, 'COOK');

    const accepted = await request(app.getHttpServer())
      .post('/api/invites/accept')
      .send({
        token: invite.body.token,
        username: `${stamp}-cook`,
        email: `${stamp}-cook@users.local`,
        password: 'cook-pass',
      });
    assert.equal(accepted.status, 201);

    const plan = await agent.post('/api/menu-plans').send({
      name: `${stamp}-архив`,
      date: '2020-01-01',
    });
    const archived = await agent.patch(`/api/menu-plans/${plan.body.id}`).send({ archived: true });
    assert.equal(archived.status, 200);
    assert.equal(archived.body.archived, true);

    const active = await agent.get('/api/menu-plans');
    assert.equal(
      active.body.some((item: { id: number }) => item.id === plan.body.id),
      false,
    );
    const archiveList = await agent.get('/api/menu-plans').query({ archived: 'true' });
    assert.equal(
      archiveList.body.some((item: { id: number }) => item.id === plan.body.id),
      true,
    );

    const backup = await agent.get('/api/backup');
    assert.equal(backup.status, 200);
    assert.equal(backup.body.version, 1);
    const merged = await agent.post('/api/backup').send({ backup: backup.body, mode: 'merge' });
    assert.equal(merged.status, 201);

    assert.equal((await agent.delete(`/api/menu-plans/${plan.body.id}`)).status, 200);
    assert.equal((await agent.delete(`/api/processing-types/${processing.body.id}`)).status, 200);
    assert.equal((await agent.delete(`/api/units/${unit.body.id}`)).status, 200);
    assert.equal((await agent.delete(`/api/suppliers/${supplier.body.id}`)).status, 200);
  });

  it('revokes a session on logout', async () => {
    const isolated = request.agent(app.getHttpServer());
    const login = await isolated.post('/api/auth/login').send({ email: 'admin', password });
    assert.equal(login.status, 201);
    const cookie = login.headers['set-cookie'];

    const logout = await isolated.post('/api/auth/logout');
    assert.equal(logout.status, 201);

    const reused = await request(app.getHttpServer()).get('/api/recipes').set('Cookie', cookie);
    assert.equal(reused.status, 401);
  });

  it('locks login after five failed passwords', async () => {
    for (let i = 0; i < 5; i += 1) {
      const denied = await request(app.getHttpServer())
        .post('/api/auth/login')
        .set('X-Forwarded-For', '203.0.113.10')
        .send({ email: 'admin', password: 'definitely-wrong' });
      assert.equal(denied.status, 401);
    }

    const locked = await request(app.getHttpServer())
      .post('/api/auth/login')
      .set('X-Forwarded-For', '203.0.113.10')
      .send({ email: 'admin', password });
    assert.equal(locked.status, 429);
    assert.equal(locked.body.message, 'Слишком много попыток входа. Попробуйте через 15 минут.');
  });

  it('keeps a new kitchen on the starter pack and away from the founder catalog', async () => {
    const founderRecipes = await agent.get('/api/recipes');
    assert.equal(founderRecipes.status, 200);
    const starterNames = new Set([
      'Каша овсяная',
      'Омлет',
      'Салат из помидоров и огурцов',
      'Салат из капусты',
      'Борщ',
      'Суп с фрикадельками',
      'Рассольник',
      'Греча с грибами',
      'Пюре картофельное',
      'Гуляш',
      'Овощи с фаршем в сметане',
      'Лапша с овощами',
    ]);
    const founderRecipe = (founderRecipes.body as Array<{ id: number; name: string }>).find(
      (item) => !starterNames.has(item.name),
    );
    assert.equal(Boolean(founderRecipe), true);

    const kitchens = app.get(KitchensService);
    const kitchen = await kitchens.createKitchen({
      name: `${stamp}-вторая`,
      starter: true,
    });
    const prisma = new PrismaClient();
    const username = `${stamp}-second-admin`;
    await prisma.user.create({
      data: {
        kitchenId: kitchen.id,
        username,
        email: `${username}@users.local`,
        passwordHash: await hashPassword('second-pass'),
        role: 'ADMIN',
      },
    });

    const second = request.agent(app.getHttpServer());
    const login = await second.post('/api/auth/login').send({
      email: `${username}@users.local`,
      password: 'second-pass',
    });
    assert.equal(login.status, 201);
    assert.equal(login.body.user.kitchenId, kitchen.id);

    const recipes = await second.get('/api/recipes');
    assert.equal(recipes.status, 200);
    assert.equal(recipes.body.length, 12);
    assert.equal(
      recipes.body.some((item: { name: string }) => item.name === 'Борщ'),
      true,
    );
    assert.equal(
      recipes.body.some((item: { name: string }) => item.name === founderRecipe?.name),
      false,
    );

    const stolen = await second.get(`/api/recipes/${founderRecipe?.id}`);
    assert.equal(stolen.status, 404);

    const founderAgain = await agent.get(`/api/recipes/${founderRecipe?.id}`);
    assert.equal(founderAgain.status, 200);
    assert.equal(founderAgain.body.name, founderRecipe?.name);

    const units = await second.get('/api/units');
    assert.equal(units.body.length, 4);
    assert.equal(
      units.body.some((unit: { id: number }) => unit.id === 1),
      false,
    );

    await prisma.session.deleteMany({ where: { user: { kitchenId: kitchen.id } } });
    await prisma.user.deleteMany({ where: { kitchenId: kitchen.id } });
    await prisma.recipe.deleteMany({ where: { kitchenId: kitchen.id } });
    await prisma.ingredient.deleteMany({ where: { kitchenId: kitchen.id } });
    await prisma.processingType.deleteMany({ where: { kitchenId: kitchen.id } });
    await prisma.unit.deleteMany({ where: { kitchenId: kitchen.id } });
    await prisma.kitchenSettings.deleteMany({ where: { kitchenId: kitchen.id } });
    await prisma.kitchen.delete({ where: { id: kitchen.id } });
    await prisma.$disconnect();
  });

  it('opens a starter kitchen only with a valid promo code', async () => {
    const denied = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: `${stamp}-ncode@users.local`,
        password: 'register-pass',
      });
    assert.equal(denied.status, 400);

    const prisma = new PrismaClient();
    const promo = await prisma.promoCode.create({
      data: { code: `${stamp}-PROMO`.toUpperCase(), maxUses: 1 },
    });

    const registered = request.agent(app.getHttpServer());
    const created = await registered.post('/api/auth/register').send({
      email: `${stamp}-friend@users.local`,
      password: 'register-pass',
      promoCode: promo.code.toLowerCase(),
      kitchenName: `${stamp}-друзья`,
      displayName: 'Маша',
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.user.role, 'ADMIN');
    assert.equal(created.body.user.displayName, 'Маша');
    assert.notEqual(created.body.user.kitchenId, 1);

    const recipes = await registered.get('/api/recipes');
    assert.equal(recipes.status, 200);
    assert.equal(recipes.body.length, 12);
    const ingredients = await registered.get('/api/ingredients');
    assert.equal(ingredients.body.length, 40);

    const reused = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: `${stamp}-second@users.local`,
        password: 'register-pass',
        promoCode: promo.code,
      });
    assert.equal(reused.status, 400);

    const kitchenId = created.body.user.kitchenId as number;
    await prisma.session.deleteMany({ where: { user: { kitchenId } } });
    await prisma.promoRedemption.deleteMany({ where: { kitchenId } });
    await prisma.user.deleteMany({ where: { kitchenId } });
    await prisma.recipe.deleteMany({ where: { kitchenId } });
    await prisma.ingredient.deleteMany({ where: { kitchenId } });
    await prisma.processingType.deleteMany({ where: { kitchenId } });
    await prisma.unit.deleteMany({ where: { kitchenId } });
    await prisma.kitchenSettings.deleteMany({ where: { kitchenId } });
    await prisma.promoCode.delete({ where: { id: promo.id } });
    await prisma.kitchen.delete({ where: { id: kitchenId } });
    await prisma.$disconnect();
  });

  it('lets the platform admin issue codes, list kitchens and reset a password', async () => {
    const kitchens = await agent.get('/api/platform/kitchens');
    assert.equal(kitchens.status, 200);
    assert.equal(
      kitchens.body.some((item: { id: number }) => item.id === 1),
      true,
    );

    const created = await agent.post('/api/platform/promos').send({
      code: `${stamp}-family`,
      maxUses: 1,
      note: 'друзья',
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.code, `${stamp}-FAMILY`.toUpperCase());

    const listed = await agent.get('/api/platform/promos');
    assert.equal(
      listed.body.some((item: { code: string }) => item.code === created.body.code),
      true,
    );

    const prisma = new PrismaClient();
    const guest = await prisma.user.findFirst({
      where: { username: `${stamp}-guest` },
    });
    assert.equal(Boolean(guest), true);

    const cookAgent = request.agent(app.getHttpServer());
    const cookLogin = await cookAgent.post('/api/auth/login').send({
      email: `${stamp}-cook@users.local`,
      password: 'cook-pass',
    });
    assert.equal(cookLogin.status, 201);
    const blocked = await cookAgent.get('/api/platform/kitchens');
    assert.equal(blocked.status, 403);

    const reset = await agent.post(`/api/platform/users/${guest?.id}/password`).send({
      password: 'guest-pass-2',
    });
    assert.equal(reset.status, 201);

    const oldLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: `${stamp}-guest@users.local`,
        password: 'guest-pass',
      });
    assert.equal(oldLogin.status, 401);

    const newLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: `${stamp}-guest@users.local`,
        password: 'guest-pass-2',
      });
    assert.equal(newLogin.status, 201);

    const revoked = await agent.patch(`/api/platform/promos/${created.body.id}`);
    assert.equal(revoked.status, 200);
    assert.equal(revoked.body.disabled, true);

    const denied = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: `${stamp}-late@users.local`,
        password: 'register-pass',
        promoCode: created.body.code,
      });
    assert.equal(denied.status, 400);

    await prisma.promoCode.delete({ where: { id: created.body.id } });
    await prisma.$disconnect();
  });
});
