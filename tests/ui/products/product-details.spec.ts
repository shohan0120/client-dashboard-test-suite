import { test, expect } from '@fixtures/test-options';
import { ProductDetailsPage } from '@pages/product-details.page';
import { SEED_PRODUCTS } from '@data/constants';

test.describe('Product details @ui @products', () => {
  test('CD-PDP-01 shows the product title, price and details @smoke', async ({ page }) => {
    const details = new ProductDetailsPage(page, SEED_PRODUCTS.adidas.id);
    await details.goto();

    await expect(details.title).toContainText(SEED_PRODUCTS.adidas.name);
    await expect(details.price).toContainText(String(SEED_PRODUCTS.adidas.price));
    await expect(details.addToCartButton).toBeVisible();
    await expect(details.detailsHeading).toBeVisible();
  });

  test('CD-PDP-02 returns to the catalog via Continue Shopping', async ({ page }) => {
    const details = new ProductDetailsPage(page, SEED_PRODUCTS.adidas.id);
    await details.goto();

    await details.continueShoppingLink.click();
    await expect(page).toHaveURL(/#\/dashboard/);
  });
});
