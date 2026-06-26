import { Locator, Page } from '@playwright/test';

/**
 * The dashboard top navigation bar, shared across every authenticated page.
 *
 * The nav buttons render an icon plus text, so their accessible names carry
 * leading whitespace (`" HOME"`). We target them by their Angular `routerlink`
 * instead, which is stable. "Sign Out" has no routerlink (it clears the token
 * and redirects), so it is matched by its accessible name.
 */
export class NavBar {
  readonly homeButton: Locator;
  readonly ordersButton: Locator;
  readonly cartButton: Locator;
  readonly signOutButton: Locator;

  constructor(page: Page) {
    this.homeButton = page.locator('button[routerlink="/dashboard/"]');
    this.ordersButton = page.locator('button[routerlink="/dashboard/myorders"]');
    this.cartButton = page.locator('button[routerlink="/dashboard/cart"]');
    this.signOutButton = page.getByRole('button', { name: 'Sign Out' });
  }

  async goHome(): Promise<void> {
    await this.homeButton.click();
  }

  async goToOrders(): Promise<void> {
    await this.ordersButton.click();
  }

  async goToCart(): Promise<void> {
    await this.cartButton.click();
  }

  async signOut(): Promise<void> {
    await this.signOutButton.click();
  }

  /** The numeric cart badge shown on the Cart button (0 when no badge renders). */
  async cartCount(): Promise<number> {
    const text = (await this.cartButton.textContent())?.trim() ?? '';
    const match = text.match(/(\d+)/);
    return match ? Number(match[1]) : 0;
  }
}
