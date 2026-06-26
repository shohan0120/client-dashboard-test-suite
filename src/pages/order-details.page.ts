import { Locator, Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';
import { ROUTES } from '@data/constants';

/**
 * `#/dashboard/order-details/{orderId}` — a placed order's summary: order id,
 * billing + delivery address (email + country) and the product ordered.
 */
export class OrderDetailsPage extends BasePage {
  readonly thankYouNote: Locator;
  readonly summaryHeading: Locator;
  readonly orderIdValue: Locator;
  readonly viewOrdersButton: Locator;

  constructor(page: Page, orderId: string) {
    super(page, ROUTES.orderDetails(orderId));
    this.thankYouNote = page.getByText('Thank you for Shopping With Us');
    this.summaryHeading = page.getByText('order summary');
    this.orderIdValue = page.getByText(orderId);
    this.viewOrdersButton = page.getByText('View Orders');
  }

  /** The product-name node shown under "Product Ordered". */
  product(name: string): Locator {
    return this.page.getByText(name);
  }
}
