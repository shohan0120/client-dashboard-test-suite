import { Locator, Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';

/**
 * `#/dashboard/thanks?prop=[orderId]` — order confirmation. Shows "Thankyou for
 * the order.", the new order id, a CSV download and an "Orders History Page" link.
 */
export class ThanksPage extends BasePage {
  readonly heading: Locator;
  readonly ordersHistoryLink: Locator;
  readonly downloadCsvButton: Locator;

  constructor(page: Page) {
    super(page, '#/dashboard/thanks');
    this.heading = page.getByRole('heading', { name: 'Thankyou for the order.' });
    this.ordersHistoryLink = page.getByText('Orders History Page');
    this.downloadCsvButton = page.getByRole('button', { name: /Download Order Details in CSV/i });
  }

  /** The order id carried in the `?prop=["<id>"]` query of the thanks URL. */
  orderIdFromUrl(): string | null {
    const url = this.page.url();
    const match = url.match(/prop=(.+)$/);
    if (!match) return null;
    try {
      const decoded = JSON.parse(decodeURIComponent(match[1])) as string[];
      return decoded[0] ?? null;
    } catch {
      return null;
    }
  }
}
