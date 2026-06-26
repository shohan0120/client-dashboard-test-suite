import { test, expect } from '@fixtures/test-options';
import { CHECKOUT_COUNTRY, MESSAGES, SEED_PRODUCTS } from '@data/constants';
import type { ApiClient } from '@api/api-client';
import type { Product } from '@models/models';

/**
 * Cart + checkout share one per-account cart, so they live in a single serial
 * spec. The cart view is driven by the app's in-memory cart (populated by the UI
 * "Add To Cart"), so each test adds the product through the UI in its own page
 * session before viewing the cart — a fresh page or an API seed would show an
 * empty cart. Orders placed here are deleted afterwards to keep the 7-order FIFO
 * history tidy.
 */
test.describe.configure({ mode: 'serial' });

const PRODUCT = SEED_PRODUCTS.adidas;

/**
 * Empties the authenticated user's server-side cart via the API (tidiness).
 * Best-effort: the live API occasionally drops the connection ("socket hang up"),
 * which must never fail an otherwise-passing test during cleanup.
 */
async function clearCart(api: ApiClient): Promise<void> {
  let products: Product[] = [];
  try {
    const body = (await (await api.getCartProducts()).json()) as { products?: Product[] };
    products = body.products ?? [];
  } catch {
    return;
  }
  for (const product of products) {
    await api.removeFromCart(product._id).catch(() => undefined);
  }
}

test.describe('Cart & checkout @ui @cart @orders', () => {
  let placedOrderId: string | null = null;

  test.afterEach(async ({ api }) => {
    await clearCart(api);
  });

  test.afterAll(async ({ api }) => {
    await clearCart(api);
    if (placedOrderId) await api.deleteOrder(placedOrderId).catch(() => undefined);
  });

  test('CD-CRT-01 adds a product from the catalog to the cart @smoke', async ({
    dashboardPage,
    cartPage,
  }) => {
    await dashboardPage.goto();
    await dashboardPage.addToCart(PRODUCT.name);

    await cartPage.goto();
    await expect(cartPage.item(PRODUCT.name)).toBeVisible();
  });

  test('CD-CRT-02 shows the item line price and a cart total', async ({
    dashboardPage,
    cartPage,
  }) => {
    await dashboardPage.goto();
    await dashboardPage.addToCart(PRODUCT.name);
    await cartPage.goto();

    await expect(cartPage.item(PRODUCT.name)).toContainText(String(PRODUCT.price));
    await expect(cartPage.subtotal()).toBeVisible();
    await expect(cartPage.total()).toBeVisible();
  });

  test('CD-CRT-03 proceeds to checkout', async ({ dashboardPage, cartPage, page }) => {
    await dashboardPage.goto();
    await dashboardPage.addToCart(PRODUCT.name);
    await cartPage.goto();

    await cartPage.checkout();
    await expect(page).toHaveURL(/#\/dashboard\/order/);
  });

  test('CD-CRT-04 removes the item from the cart', async ({ dashboardPage, cartPage }) => {
    await dashboardPage.goto();
    await dashboardPage.addToCart(PRODUCT.name);
    await cartPage.goto();
    await expect(cartPage.item(PRODUCT.name)).toBeVisible();

    await cartPage.removeItem(PRODUCT.name);

    await expect(cartPage.item(PRODUCT.name)).toBeHidden();
    await expect(cartPage.emptyMessage).toBeVisible();
  });

  test('CD-CHK-01 completes a full checkout and confirms the order @smoke', async ({
    dashboardPage,
    cartPage,
    orderPage,
    thanksPage,
    ordersPage,
  }) => {
    await dashboardPage.goto();
    await dashboardPage.addToCart(PRODUCT.name);

    await cartPage.goto();
    await expect(cartPage.item(PRODUCT.name)).toBeVisible();
    await cartPage.checkout();

    await orderPage.placeOrderFor(CHECKOUT_COUNTRY);

    // Confirmation.
    await expect(thanksPage.heading).toBeVisible();
    await thanksPage.expectToast(MESSAGES.orderPlacedSuccessfully);
    placedOrderId = thanksPage.orderIdFromUrl();
    expect(placedOrderId).toBeTruthy();

    // The placed order is listed in the order history.
    await ordersPage.goto();
    await expect(ordersPage.row(placedOrderId as string)).toBeVisible();
  });
});
