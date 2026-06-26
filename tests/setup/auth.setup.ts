import { test as setup, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { LoginPage } from '@pages/login.page';
import { ENV } from '@utils/env';

/**
 * Runs first (the `setup` project). Signs the known user in through the UI and
 * persists the authenticated session (the `token` localStorage entry) to
 * `.auth/user.json`, which every UI spec then reuses — so we log in once per run
 * instead of once per test.
 */
setup('authenticate as the known user', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(ENV.user.email, ENV.user.password);

  // Confirm we actually authenticated before saving the state.
  await expect(page).toHaveURL(/#\/dashboard/);
  await expect(login.nav.signOutButton).toBeVisible();

  fs.mkdirSync(path.dirname(ENV.storageStatePath), { recursive: true });
  await page.context().storageState({ path: ENV.storageStatePath });
});
