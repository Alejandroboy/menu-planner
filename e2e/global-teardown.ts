import { request } from '@playwright/test';
import { requireAuthPassword } from './load-env';

type Named = { id: number; name: string | null };

export default async function globalTeardown() {
  const apiUrl = process.env.API_URL ?? 'http://localhost:3000/api';
  const api = await request.newContext();
  const login = await api.post(`${apiUrl}/auth/login`, {
    data: {
      email: process.env.AUTH_EMAIL ?? process.env.AUTH_USERNAME ?? 'admin',
      password: requireAuthPassword(),
    },
  });
  if (!login.ok()) {
    await api.dispose();
    return;
  }

  const plans = (await (await api.get(`${apiUrl}/menu-plans`)).json()) as Named[];
  for (const plan of plans.filter((item) => item.name?.startsWith('e2e-'))) {
    await api.delete(`${apiUrl}/menu-plans/${plan.id}`);
  }

  const recipes = (await (await api.get(`${apiUrl}/recipes`)).json()) as Named[];
  for (const recipe of recipes.filter((item) => item.name?.startsWith('e2e-'))) {
    await api.delete(`${apiUrl}/recipes/${recipe.id}`);
  }

  const ingredients = (await (await api.get(`${apiUrl}/ingredients`)).json()) as Named[];
  for (const ingredient of ingredients.filter((item) => item.name?.startsWith('e2e-'))) {
    await api.delete(`${apiUrl}/ingredients/${ingredient.id}`);
  }

  await api.dispose();
}
