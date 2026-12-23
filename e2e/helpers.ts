import { expect, type Page } from '@playwright/test';
import { requireAuthPassword } from './load-env';

export const apiUrl = process.env.API_URL ?? 'http://localhost:3000/api';

export async function login(page: Page) {
  await page.goto('/login');
  await page.getByLabel('Почта').fill(process.env.AUTH_EMAIL ?? process.env.AUTH_USERNAME ?? 'admin');
  await page.getByLabel('Пароль').fill(requireAuthPassword());
  await page.getByRole('button', { name: 'Войти' }).click();
  await expect(page.getByRole('button', { name: 'Выйти' })).toBeVisible();
}

export async function confirmDialogs(page: Page) {
  page.on('dialog', (dialog) => dialog.accept());
}
