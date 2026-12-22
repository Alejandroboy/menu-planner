import { expect, test } from '@playwright/test';
import { login } from './helpers';

test('rejects a wrong password and signs in with the bootstrap admin', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Логин').fill('admin');
  await page.getByLabel('Пароль').fill('definitely-wrong');
  await page.getByRole('button', { name: 'Войти' }).click();
  await expect(page.getByText('Неверный логин или пароль')).toBeVisible();

  await login(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Соберите меню и список покупок' })).toBeVisible();

  await page.getByRole('button', { name: 'Выйти' }).click();
  await expect(page.getByRole('heading', { name: 'Вход' })).toBeVisible();
});
