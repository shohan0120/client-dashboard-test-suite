import { Locator, Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';
import { ROUTES } from '@data/constants';

/**
 * `#/dashboard/myorders` — "Your Orders" history table (Order Id · Image · Name ·
 * Price · Ordered Date · View · Delete). Delete is immediate — there is no
 * confirmation modal. The app keeps at most 7 orders (oldest is dropped, FIFO).
 * When empty it shows "You have No Orders to show at this time.".
 */
export class OrdersPage extends BasePage {
  readonly heading: Locator;
  readonly rows: Locator;
  readonly emptyMessage: Locator;
  readonly fifoNote: Locator;
  readonly goBackToShopButton: Locator;
  readonly goBackToCartButton: Locator;

  constructor(page: Page) {
    super(page, ROUTES.myOrders);
    this.heading = page.getByRole('heading', { name: 'Your Orders' });
    this.rows = page.locator('tbody tr');
    this.emptyMessage = page.getByText('You have No Orders to show at this time.');
    this.fifoNote = page.getByText(/more than 7/i);
    this.goBackToShopButton = page.getByRole('button', { name: 'Go Back to Shop' });
    this.goBackToCartButton = page.getByRole('button', { name: 'Go Back to Cart' });
  }

  /** The order row matching the given text (order id or product name). */
  row(text: string): Locator {
    return this.rows.filter({ hasText: text });
  }

  async view(text: string): Promise<void> {
    await this.row(text).getByRole('button', { name: 'View' }).click();
  }

  async delete(text: string): Promise<void> {
    await this.row(text).getByRole('button', { name: 'Delete' }).click();
  }
}
