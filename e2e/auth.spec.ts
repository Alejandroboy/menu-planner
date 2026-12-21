import { expect, test } from '@playwright/test';
import { login } from './helpers';

test('rejects a wrong password and signs in with the configured one', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Пароль').fill('definitely-wrong');
  await page.getByRole('button', { name: 'Войти' }).click();
  await expect(page.getByText('Неверный пароль')).toBeVisible();

  await login(page);
  await expect(page.getByRole('heading', { name: 'Соберите меню и список покупок' })).toBeVisible();

  await page.getByRole('button', { name: 'Выйти' }).click();
  await expect(page.getByRole('link', { name: 'Войти' })).toBeVisible();
});
