import { test, expect } from '@fixtures/test-options';
import { ENV } from '@utils/env';
import { MESSAGES } from '@data/constants';
import { uniqueEmail, validPassword } from '@data/test-data';

// These tests must start signed-out — opt out of the shared authenticated session.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login @ui @auth', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('CD-LOG-01 logs in with valid credentials @smoke', async ({ loginPage, page }) => {
    await loginPage.login(ENV.user.email, ENV.user.password);

    await expect(page).toHaveURL(/#\/dashboard/);
    await expect(loginPage.nav.signOutButton).toBeVisible();
  });

  test('CD-LOG-02 rejects a wrong password @negative', async ({ loginPage, page }) => {
    await loginPage.login(ENV.user.email, 'WrongPassword99!');

    await loginPage.expectToast(MESSAGES.incorrectCredentials);
    await expect(page).toHaveURL(/#\/auth\/login/);
  });

  test('CD-LOG-03 rejects an unknown email @negative', async ({ loginPage, page }) => {
    await loginPage.login(uniqueEmail('ghost'), validPassword());

    await loginPage.expectToast(MESSAGES.incorrectCredentials);
    await expect(page).toHaveURL(/#\/auth\/login/);
  });

  test('CD-LOG-04 renders all login controls', async ({ loginPage }) => {
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.registerLink).toBeVisible();
    await expect(loginPage.forgotPasswordLink).toBeVisible();
  });

  test('CD-LOG-05 links to the registration page', async ({ loginPage, page }) => {
    await loginPage.goToRegister();
    await expect(page).toHaveURL(/#\/auth\/register/);
  });
});
