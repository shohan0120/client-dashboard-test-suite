import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '@pages/base.page';
import { ROUTES } from '@data/constants';
import type { RegisterInput } from '@models/models';

/**
 * `#/auth/register` — account creation.
 *
 * Fields are matched by their labels/placeholders. Note the app's placeholder
 * typo: the password field's placeholder is literally `"Passsword"`, so we match
 * it exactly to avoid also selecting "Confirm Passsword".
 */
export class RegisterPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly occupationSelect: Locator;
  readonly maleRadio: Locator;
  readonly femaleRadio: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly termsCheckbox: Locator;
  readonly registerButton: Locator;
  readonly loginHereText: Locator;

  /** Inline validation shown when the two password fields differ. */
  readonly passwordMismatchError: Locator;

  // Post-submit success state
  readonly successHeading: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    super(page, ROUTES.register);
    this.firstNameInput = page.getByRole('textbox', { name: 'First Name' });
    this.lastNameInput = page.getByRole('textbox', { name: 'Last Name' });
    this.emailInput = page.getByPlaceholder('email@example.com');
    this.phoneInput = page.getByPlaceholder('enter your number');
    this.occupationSelect = page.getByRole('combobox');
    this.maleRadio = page.getByRole('radio', { name: 'Male', exact: true });
    this.femaleRadio = page.getByRole('radio', { name: 'Female', exact: true });
    // Match the app's literal placeholder typo ("Passsword"); a CSS placeholder
    // selector is exact and avoids accidentally matching "Confirm Passsword".
    this.passwordInput = page.locator('input[placeholder="Passsword"]');
    this.confirmPasswordInput = page.locator('input[placeholder="Confirm Passsword"]');
    this.termsCheckbox = page.getByRole('checkbox');
    this.registerButton = page.getByRole('button', { name: 'Register' });
    // The whole "Already have an account? Login here" paragraph is the click
    // target (a bigger, more reliably actionable hit area than the bare text).
    this.loginHereText = page.locator('p').filter({ hasText: 'Login here' }).first();
    this.passwordMismatchError = page.getByText(/must match with each other/i);

    this.successHeading = page.getByRole('heading', { name: 'Account Created Successfully' });
    this.loginButton = page.getByRole('button', { name: 'Login' });
  }

  /** Fills every field from a registration payload (does not submit). */
  async fillForm(input: RegisterInput): Promise<void> {
    await this.firstNameInput.fill(input.firstName);
    await this.lastNameInput.fill(input.lastName);
    await this.emailInput.fill(input.userEmail);
    await this.phoneInput.fill(input.userMobile);
    await this.occupationSelect.selectOption(input.occupation);
    await (input.gender === 'Male' ? this.maleRadio : this.femaleRadio).check();
    await this.passwordInput.fill(input.userPassword);
    await this.confirmPasswordInput.fill(input.confirmPassword);
    if (input.required) await this.termsCheckbox.check();
  }

  async submit(): Promise<void> {
    await this.registerButton.click();
  }

  /** Fills the form and submits. */
  async register(input: RegisterInput): Promise<void> {
    await this.fillForm(input);
    await this.submit();
  }

  /** Registers and waits for the "Account Created Successfully" confirmation. */
  async registerAndExpectSuccess(input: RegisterInput): Promise<void> {
    await this.register(input);
    await expect(this.successHeading).toBeVisible();
  }

  async goToLogin(): Promise<void> {
    await this.loginButton.click();
  }
}
