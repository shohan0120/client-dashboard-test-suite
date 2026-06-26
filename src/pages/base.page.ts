import { Locator, Page, expect } from '@playwright/test';
import { NavBar } from '@pages/components/navbar.component';

/**
 * Foundation for every page object: holds the `page`, exposes the shared
 * {@link NavBar}, and provides small helpers (navigation + transient toast
 * assertions) so feature pages stay focused on their own behavior.
 */
export abstract class BasePage {
  readonly nav: NavBar;

  protected constructor(
    readonly page: Page,
    /** Hash route this page lives at, relative to BASE_URL (e.g. `#/dashboard/cart`). */
    readonly path: string,
  ) {
    this.nav = new NavBar(page);
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  /** An ngx-toastr / inline message by text. */
  toast(text: string | RegExp): Locator {
    return this.page.getByText(text).first();
  }

  /** Asserts a toast/notification with the given text appears (auto-retries). */
  async expectToast(text: string | RegExp): Promise<void> {
    await expect(this.toast(text)).toBeVisible();
  }
}
