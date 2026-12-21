import { expect, test } from '@playwright/test';

test('guest can browse plans, recipes, ingredients and a shopping list', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Соберите меню и список покупок' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Войти' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Новый рецепт' })).toHaveCount(0);

  await page.getByRole('link', { name: 'Рецепты' }).click();
  await expect(page.getByRole('heading', { name: 'Рецепты' })).toBeVisible();
  await page.locator('article h2').first().click();
  await expect(page.getByRole('heading', { name: 'Ингредиенты' })).toBeVisible();

  await page.getByRole('link', { name: 'Ингредиенты' }).click();
  await expect(page.getByRole('heading', { name: 'Ингредиенты', exact: true })).toBeVisible();
  await expect(page.locator('article h2').first()).toBeVisible();

  await page.getByRole('link', { name: 'Планы' }).click();
  await expect(page.getByRole('heading', { name: 'Планы меню' })).toBeVisible();
  await page.locator('article h2').first().click();
  await expect(page.getByRole('heading', { name: 'Список покупок' })).toBeVisible();
});

test('guest is asked to sign in before editing', async ({ page }) => {
  await page.goto('/recipes/new');
  await expect(page.getByText('Нужно войти')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Войти' }).last()).toBeVisible();
});
