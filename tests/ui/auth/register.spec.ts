import { test, expect } from '@fixtures/test-options';
import { ENV } from '@utils/env';
import { MESSAGES } from '@data/constants';
import { registerInput } from '@data/test-data';

// Registration is a guest flow — opt out of the shared authenticated session.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Register @ui @auth', () => {
  test.beforeEach(async ({ registerPage }) => {
    await registerPage.goto();
  });

  test('CD-REG-01 registers a new account successfully @smoke', async ({ registerPage }) => {
    await registerPage.registerAndExpectSuccess(registerInput());

    await expect(registerPage.successHeading).toBeVisible();
    await expect(registerPage.loginButton).toBeVisible();
  });

  test('CD-REG-02 renders all registration controls', async ({ registerPage }) => {
    await expect(registerPage.firstNameInput).toBeVisible();
    await expect(registerPage.lastNameInput).toBeVisible();
    await expect(registerPage.emailInput).toBeVisible();
    await expect(registerPage.phoneInput).toBeVisible();
    await expect(registerPage.occupationSelect).toBeVisible();
    await expect(registerPage.maleRadio).toBeVisible();
    await expect(registerPage.passwordInput).toBeVisible();
    await expect(registerPage.confirmPasswordInput).toBeVisible();
    await expect(registerPage.registerButton).toBeVisible();
  });

  test('CD-REG-03 rejects an already-registered email @negative', async ({
    registerPage,
    page,
  }) => {
    await registerPage.register(registerInput({ userEmail: ENV.user.email }));

    await registerPage.expectToast(MESSAGES.emailAlreadyExists);
    await expect(page).toHaveURL(/#\/auth\/register/);
    await expect(registerPage.successHeading).toBeHidden();
  });

  // The UI enforces the password match the API (BUG-001) does not. The inline
  // error is revealed by a submit attempt, so we fill, submit, then assert.
  test('CD-REG-04 flags mismatched passwords @negative', async ({ registerPage }) => {
    await registerPage.passwordInput.fill('Passw0rd@123');
    await registerPage.confirmPasswordInput.fill('Totally@Different9');
    await registerPage.submit();

    await expect(registerPage.passwordMismatchError).toBeVisible();
    await expect(registerPage.successHeading).toBeHidden();
  });

  test('CD-REG-05 rejects an invalid email format @negative', async ({ registerPage, page }) => {
    await registerPage.register(registerInput({ userEmail: 'not-an-email' }));

    // Whether blocked inline (type="email") or by the API, no account is created.
    await expect(registerPage.successHeading).toBeHidden();
    await expect(page).toHaveURL(/#\/auth\/register/);
  });

  test('CD-REG-06 links back to the login page', async ({ registerPage, page }) => {
    // The "Login here" paragraph sits at the bottom of the form where a
    // third-party widget injected on CI can overlay it (making a real click time
    // out). Dispatching the click straight to its handler is reliable and still
    // exercises the navigation.
    await registerPage.loginHereText.dispatchEvent('click');
    await expect(page).toHaveURL(/#\/auth\/login/);
  });
});
