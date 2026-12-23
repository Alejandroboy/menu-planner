import { expect, test } from '@playwright/test';
import { confirmDialogs, login } from './helpers';

const stamp = `e2e-${Date.now()}`;
const ingredientName = `${stamp}-морковь`;
const recipeName = `${stamp}-суп`;
const planName = `${stamp}-план`;

test('creates a dish, plans it, shops for it and blocks in-use deletes', async ({ page }) => {
  confirmDialogs(page);
  await login(page);

  await page.goto('/ingredients/new');
  await page.getByLabel('Название', { exact: true }).fill(ingredientName);
  await page.getByRole('combobox', { name: 'Единица' }).selectOption('2');
  await page.getByLabel('Грамм на единицу').fill('1000');
  await page.getByLabel('Выход после холодной обработки').fill('1');
  await page.getByLabel('Выход после жарки').fill('1');
  await page.getByLabel('Выход после варки').fill('1');
  await page.getByLabel('Выход после запекания').fill('1');
  await page.getByRole('button', { name: 'Создать' }).click();
  await expect(page.getByRole('heading', { name: ingredientName })).toBeVisible();

  await page.goto('/recipes/new');
  await page.getByLabel('Название').fill(recipeName);
  await page.getByLabel('Сервировка по умолчанию').fill('2');
  await page.getByLabel('Вес порции, г').fill('300');
  await page.getByRole('button', { name: 'Сохранить' }).click();
  await expect(page.getByRole('heading', { name: recipeName })).toBeVisible();

  await page.getByRole('link', { name: 'Добавить', exact: true }).click();
  await page.getByRole('combobox', { name: 'Ингредиент' }).selectOption({ label: ingredientName });
  await page.getByLabel('Масса брутто, г').fill('150');
  await page.getByRole('button', { name: 'Добавить' }).click();
  await expect(page.getByRole('link', { name: ingredientName })).toBeVisible();
  await expect(page.getByText('300 г брутто')).toBeVisible();
  await page.getByRole('spinbutton', { name: /Порций/ }).fill('1');
  await expect(page.getByText('150 г брутто')).toBeVisible();

  await page.goto('/menu-plans/new');
  await page.getByLabel('Название').fill(planName);
  await page.getByLabel('Дата').fill('2026-12-21');
  await page.getByLabel('Порций').fill('7');
  await page.getByRole('button', { name: 'Сохранить' }).click();
  await expect(page.getByRole('heading', { name: planName })).toBeVisible();

  await page.getByRole('link', { name: 'Добавить блюдо' }).first().click();
  await page.getByRole('combobox', { name: 'Рецепт' }).selectOption({ label: recipeName });
  await expect(page.getByLabel('Количество порций')).toHaveValue('7');
  await page.getByRole('combobox', { name: 'Тип питания' }).selectOption('LUNCH');
  await page.getByLabel('Количество порций').fill('2');
  await page.getByRole('button', { name: 'Добавить' }).click();
  await expect(page.getByRole('link', { name: recipeName })).toBeVisible();
  await expect(page.getByText('2 порц.')).toBeVisible();
  await expect(page.getByText(ingredientName)).toBeVisible();
  await expect(page.getByText('0,3 кг.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Скопировать' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Печать' })).toBeVisible();

  await page
    .locator('li')
    .filter({ hasText: recipeName })
    .getByRole('link', { name: 'Изменить' })
    .click();
  await expect(page.getByRole('combobox', { name: 'Рецепт' })).toHaveValue(/.+/);
  await page.getByLabel('Количество порций').fill('4');
  await page.getByRole('button', { name: 'Сохранить' }).click();
  await expect(page.getByText('4 порц.')).toBeVisible();
  await expect(page.getByText('0,6 кг.')).toBeVisible();

  await page.goto('/ingredients');
  await page.getByPlaceholder('Найти продукт').fill(ingredientName);
  await page.getByRole('button', { name: `Удалить ингредиент ${ingredientName}` }).click();
  await expect(page.getByText(/Нельзя удалить ингредиент/)).toBeVisible();

  await page.goto('/recipes');
  await page.getByPlaceholder('Найти рецепт').fill(recipeName);
  await page.getByRole('button', { name: `Удалить рецепт ${recipeName}` }).click();
  await expect(page.getByText(/Нельзя удалить рецепт/)).toBeVisible();

  await page.goto('/menu-plans');
  await page.getByPlaceholder('Найти план').fill(planName);
  await page.getByRole('button', { name: `Удалить план ${planName}` }).click();
  await expect(page.getByRole('heading', { name: planName })).toHaveCount(0);

  await page.goto('/recipes');
  await page.getByPlaceholder('Найти рецепт').fill(recipeName);
  await page.getByRole('button', { name: `Удалить рецепт ${recipeName}` }).click();
  await expect(page.getByRole('heading', { name: recipeName })).toHaveCount(0);

  await page.goto('/ingredients');
  await page.getByPlaceholder('Найти продукт').fill(ingredientName);
  await page.getByRole('button', { name: `Удалить ингредиент ${ingredientName}` }).click();
  await expect(page.getByRole('heading', { name: ingredientName })).toHaveCount(0);
});
