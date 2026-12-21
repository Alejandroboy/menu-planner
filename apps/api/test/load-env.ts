import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function loadApiEnv() {
  const envPath = resolve(__dirname, '../.env');
  if (!existsSync(envPath)) {
    return;
  }

  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const separator = trimmed.indexOf('=');
    if (separator < 1) continue;
    const key = trimmed.slice(0, separator);
    let value = trimmed.slice(separator + 1);
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

export function requireAuthPassword() {
  loadApiEnv();
  const password = process.env.AUTH_PASSWORD;
  if (!password) {
    throw new Error('AUTH_PASSWORD is required for API integration tests');
  }
  return password;
}
