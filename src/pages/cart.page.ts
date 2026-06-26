import { Locator, Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';
import { ROUTES } from '@data/constants';

/**
 * `#/dashboard/cart` — "My Cart". Line items render as `li.items` (product name
 * in an `<h3>`, an `.itemNumber` showing `#productId`, stock status, line total,
 * a "Buy Now" button and a remove button). An order-summary list below shows the
 * Subtotal / Total and a "Checkout" button. When empty it shows
 * "No Products in Your Cart !".
 */
export class CartPage extends BasePage {
  readonly heading: Locator;
  readonly items: Locator;
  readonly emptyMessage: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    super(page, ROUTES.cart);
    this.heading = page.getByRole('heading', { name: 'My Cart' });
    this.items = page.locator('li.items');
    this.emptyMessage = page.getByRole('heading', { name: 'No Products in Your Cart !' });
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
  }

  /** The cart line item for a product (by name). */
  item(name: string): Locator {
    return this.items.filter({ hasText: name });
  }

  /** Removes a product from the cart via its row's remove (`❯`) button. */
  async removeItem(name: string): Promise<void> {
    await this.item(name).locator('.removeWrap button').last().click();
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }

  /** The `$` amount shown for a labelled summary row ("Subtotal" / "Total"). */
  private amountFor(label: string): Locator {
    return this.page
      .locator('li')
      .filter({ has: this.page.getByText(label, { exact: true }) })
      .getByText(/\$\s*\d/);
  }

  subtotal(): Locator {
    return this.amountFor('Subtotal');
  }

  total(): Locator {
    return this.amountFor('Total');
  }
}
