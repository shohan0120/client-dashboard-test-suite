import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '@pages/base.page';
import { ROUTES } from '@data/constants';

/**
 * `#/auth/login` — sign-in screen.
 *
 * The email/password inputs carry stable ids (`#userEmail` / `#userPassword`),
 * which we use directly. The submit button's accessible name is "Login".
 */
export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly registerLink: Locator;
  readonly registerHereText: Locator;
  readonly forgotPasswordLink: Locator;

  constructor(page: Page) {
    super(page, ROUTES.login);
    this.emailInput = page.locator('#userEmail');
    this.passwordInput = page.locator('#userPassword');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.registerLink = page.getByRole('link', { name: 'Register' });
    this.registerHereText = page.getByText('Register here');
    this.forgotPasswordLink = page.getByRole('link', { name: 'Forgot password?' });
  }

  /** Fills credentials and submits. Does not assert the outcome (caller decides). */
  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /** Logs in and waits until the app has navigated to the dashboard. */
  async loginAndExpectSuccess(email: string, password: string): Promise<void> {
    await this.login(email, password);
    await expect(this.page).toHaveURL(/#\/dashboard/);
  }

  async goToRegister(): Promise<void> {
    await this.registerLink.click();
  }
}
