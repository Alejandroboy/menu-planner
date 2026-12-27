import { expect, test } from '@playwright/test';
import { login } from './helpers';

test('guest is sent to login before browsing the catalog', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Вход' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Рецепты' })).toHaveCount(0);
});

test('signed-in user can browse plans, recipes, ingredients and a shopping list', async ({
  page,
}) => {
  await login(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Кухня на неделю' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Новый рецепт' })).toHaveCount(0);

  await page.getByRole('navigation').getByRole('link', { name: 'Рецепты', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Рецепты' })).toBeVisible();
  await page
    .locator('article')
    .filter({ hasNotText: '0 ингредиентов' })
    .locator('h2')
    .first()
    .click();
  await expect(page.getByRole('heading', { name: 'Ингредиенты' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Печать техкарты' })).toBeVisible();

  await page.getByRole('navigation').getByRole('link', { name: 'Ингредиенты', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Ингредиенты', exact: true })).toBeVisible();
  await expect(page.locator('article h2').first()).toBeVisible();

  await page.getByRole('navigation').getByRole('link', { name: 'Планы', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Планы меню' })).toBeVisible();
  await page.locator('article h2').first().click();
  await expect(page.getByRole('heading', { name: 'Список покупок' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Скопировать' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Печать' })).toBeVisible();

  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Скопировать' }).click();
  await expect(page.getByRole('button', { name: 'Скопировано' })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('Список покупок');

  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('link', { name: 'Неделя' })).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Список покупок' })).toBeVisible();

  await page.emulateMedia({ media: 'screen' });
  await page.goto('/shopping');
  const firstItem = page.getByRole('checkbox').first();
  await expect(firstItem).toBeVisible();
  const resetMarks = page.getByRole('button', { name: 'Сбросить отметки' });
  if (await resetMarks.isVisible()) {
    await resetMarks.click();
    await expect(firstItem).not.toBeChecked();
  }
  await firstItem.click();
  await expect(firstItem).toBeChecked();
  await page.reload();
  await expect(page.getByRole('checkbox').first()).toBeChecked();
});
