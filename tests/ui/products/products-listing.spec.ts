import { test, expect } from '@fixtures/test-options';
import { SEED_PRODUCTS } from '@data/constants';

test.describe('Products listing @ui @products', () => {
  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.goto();
  });

  test('CD-PRD-01 renders the product catalog @smoke', async ({ dashboardPage }) => {
    await expect(dashboardPage.productCards.first()).toBeVisible();
    expect(await dashboardPage.productCards.count()).toBeGreaterThan(0);
    await expect(dashboardPage.resultsCount).toBeVisible();
    await expect(dashboardPage.pagination).toBeVisible();
    await expect(dashboardPage.card(SEED_PRODUCTS.adidas.name)).toBeVisible();
  });

  test('CD-PRD-02 each product card shows its details and actions', async ({ dashboardPage }) => {
    for (const product of Object.values(SEED_PRODUCTS)) {
      const card = dashboardPage.card(product.name);
      await expect(card).toBeVisible();
      await expect(card).toContainText(String(product.price));
      await expect(card.getByRole('button', { name: 'View' })).toBeVisible();
      await expect(card.getByRole('button', { name: 'Add To Cart' })).toBeVisible();
    }
  });

  test('CD-PRD-03 filters the catalog by category', async ({ dashboardPage }) => {
    const adidas = dashboardPage.card(SEED_PRODUCTS.adidas.name);
    await expect(adidas).toBeVisible();

    // Every seed product is `electronics`, so `fashion` yields an empty grid.
    await dashboardPage.filterByCategory('fashion');
    await expect(adidas).toBeHidden();

    await dashboardPage.filterCheckbox('fashion').uncheck();
    await expect(adidas).toBeVisible();
  });

  test('CD-PRD-04 opens a product detail page from a card', async ({ dashboardPage, page }) => {
    await dashboardPage.openProduct(SEED_PRODUCTS.adidas.name);
    await expect(page).toHaveURL(/#\/dashboard\/product-details\//);
  });
});
