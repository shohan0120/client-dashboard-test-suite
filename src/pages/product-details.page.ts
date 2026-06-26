import { Locator, Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';
import { ROUTES } from '@data/constants';

/**
 * `#/dashboard/product-details/{id}` — a single product view with the title,
 * price, description and an "Add to Cart" action. Reached from a card's "View".
 *
 * The price `<h3>` is scoped by its `$` so it does not collide with the navbar's
 * "Automation" `<h3>`.
 */
export class ProductDetailsPage extends BasePage {
  readonly title: Locator;
  readonly price: Locator;
  readonly addToCartButton: Locator;
  readonly continueShoppingLink: Locator;
  readonly detailsHeading: Locator;

  constructor(page: Page, productId: string) {
    super(page, ROUTES.productDetails(productId));
    this.title = page.getByRole('heading', { level: 2 });
    this.price = page.getByRole('heading', { level: 3, name: /\$/ });
    this.addToCartButton = page.getByRole('button', { name: 'Add to Cart' });
    this.continueShoppingLink = page.getByRole('link', { name: 'Continue Shopping' });
    this.detailsHeading = page.getByRole('heading', { name: 'product details' });
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }
}
