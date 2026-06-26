import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config();

/**
 * Reads a required environment variable, throwing a clear error if it is missing.
 * Keeps misconfiguration loud and early instead of surfacing as a confusing
 * test failure later.
 */
function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(
      `Missing required environment variable "${name}". ` +
        `Copy .env.example to .env and set it (see README → Setup).`,
    );
  }
  return value;
}

/**
 * The Client Dashboard is an Angular hash-router SPA mounted under `/client/`.
 * Page routes look like `https://rahulshettyacademy.com/client/#/auth/login`, so
 * the UI base URL must keep its trailing slash — `new URL('#/auth/login', base)`
 * only resolves to `…/client/#/auth/login` when `base` ends in `/`.
 */
function withTrailingSlash(url: string): string {
  return url.endsWith('/') ? url : `${url}/`;
}

/**
 * Centralised, typed access to configuration. Importing `ENV` anywhere guarantees
 * `.env` has been loaded and validated exactly once.
 */
export const ENV = {
  baseUrl: withTrailingSlash(required('BASE_URL', 'https://rahulshettyacademy.com/client')),
  apiBaseUrl: required('API_BASE_URL', 'https://rahulshettyacademy.com/api/ecom'),

  user: {
    email: required('USER_EMAIL'),
    password: required('USER_PASSWORD'),
  },

  storageStatePath: path.resolve(process.cwd(), process.env.STORAGE_STATE ?? '.auth/user.json'),

  isCI: Boolean(process.env.CI),
} as const;
