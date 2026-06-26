import { Locator, Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';

/**
 * `#/dashboard/order?prop=[…]` — checkout. Reached from the cart's "Checkout"
 * button (the route carries the ordered product ids), so it is not navigated to
 * directly. Holds the payment form, a coupon field and the shipping section with
 * a country autocomplete (ngxtypeahead) and a "Place Order" action.
 *
 * The country field only reacts to real keystrokes, so {@link selectCountry}
 * types character-by-character before picking the suggestion. "Place Order" is an
 * `<a>` without `href` (so it has no link role) — we target it by its class.
 */
export class OrderPage extends BasePage {
  readonly countryInput: Locator;
  readonly placeOrderButton: Locator;

  constructor(page: Page) {
    super(page, '#/dashboard/order');
    this.countryInput = page.getByPlaceholder('Select Country');
    this.placeOrderButton = page.locator('a.action__submit');
  }

  /**
   * A suggestion in the country autocomplete dropdown. Each option's accessible
   * name has a leading flag glyph (e.g. `" India"`), so we match the country name
   * anchored to the end — which also rules out partial hits like
   * "British Indian Ocean Territory" when searching for "India".
   */
  countryOption(name: string): Locator {
    return this.page.getByRole('button', { name: new RegExp(`${escapeRegExp(name)}\\s*$`) });
  }

  /** Types a country and selects it from the autocomplete suggestions. */
  async selectCountry(name: string): Promise<void> {
    await this.countryInput.click();
    await this.countryInput.pressSequentially(name, { delay: 50 });
    await this.countryOption(name).click();
  }

  async placeOrder(): Promise<void> {
    await this.placeOrderButton.click();
  }

  /** Selects the given country and submits the order. */
  async placeOrderFor(country: string): Promise<void> {
    await this.selectCountry(country);
    await this.placeOrder();
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
