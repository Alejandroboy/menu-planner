import { request } from '@playwright/test';

export default async function globalSetup() {
  const apiUrl = process.env.API_URL ?? 'http://localhost:3000/api';
  const webUrl = process.env.WEB_URL ?? 'http://localhost:5173';
  const api = await request.newContext();

  const recipes = await api.get(`${apiUrl}/recipes`);
  if (!recipes.ok()) {
    throw new Error(`API is not ready at ${apiUrl}. Start PostgreSQL and yarn dev.`);
  }

  const web = await api.get(webUrl);
  if (!web.ok()) {
    throw new Error(`Web app is not ready at ${webUrl}. Start yarn dev.`);
  }

  await api.dispose();
}
