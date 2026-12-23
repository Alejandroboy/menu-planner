import { expect, test } from '@playwright/test';
import { login } from './helpers';

test('rejects a wrong password and signs in with the bootstrap admin', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Почта').fill('admin');
  await page.getByLabel('Пароль').fill('definitely-wrong');
  await page.getByRole('button', { name: 'Войти' }).click();
  await expect(page.getByText('Неверная почта или пароль')).toBeVisible();

  await login(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Кухня на неделю' })).toBeVisible();
  await page.getByRole('button', { name: 'Ещё' }).click();
  await page.getByRole('menuitem', { name: 'Обновления' }).click();
  await expect(page.getByRole('heading', { name: 'Изменения' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Сделано' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Доступ кухни' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Дальше' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Цены' })).toBeVisible();
  await page.getByRole('button', { name: 'Ещё' }).click();
  await page.getByRole('menuitem', { name: 'Справочники' }).click();
  await expect(page.getByRole('heading', { name: 'Справочники' })).toBeVisible();
  await page.getByRole('button', { name: 'Ещё' }).click();
  await page.getByRole('menuitem', { name: 'Настройки' }).click();
  await expect(page.getByRole('heading', { name: 'Настройки кухни' })).toBeVisible();
  await page.getByRole('link', { name: 'Планы' }).click();
  await expect(page.getByRole('button', { name: 'Архив', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Выйти' }).click();
  await expect(page.getByRole('heading', { name: 'Вход' })).toBeVisible();
});
