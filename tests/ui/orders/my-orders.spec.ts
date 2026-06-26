import { test, expect } from '@fixtures/test-options';
import { OrderDetailsPage } from '@pages/order-details.page';
import { CHECKOUT_COUNTRY, SEED_PRODUCTS } from '@data/constants';

/**
 * The order history is shared per-account state, so these tests run serially. The
 * order under test is seeded via the API (fast, deterministic) and removed in
 * `afterAll`; every assertion targets that specific order id, so the suite is
 * robust even if other orders exist concurrently.
 */
test.describe.configure({ mode: 'serial' });

const PRODUCT = SEED_PRODUCTS.adidas;

test.describe('My orders @ui @orders', () => {
  let orderId: string;

  test.beforeAll(async ({ api }) => {
    const res = await api.createOrder([
      { country: CHECKOUT_COUNTRY, productOrderedId: PRODUCT.id },
    ]);
    orderId = (await res.json()).orders[0];
  });

  test.afterAll(async ({ api }) => {
    if (orderId) await api.deleteOrder(orderId).catch(() => undefined);
  });

  test('CD-MYO-01 lists the placed order @smoke', async ({ ordersPage }) => {
    await ordersPage.goto();

    await expect(ordersPage.heading).toBeVisible();
    await expect(ordersPage.row(orderId)).toBeVisible();
    await expect(ordersPage.row(orderId)).toContainText(PRODUCT.name);
  });

  test('CD-MYO-02 opens the order details', async ({ ordersPage, page }) => {
    await ordersPage.goto();
    await ordersPage.view(orderId);

    await expect(page).toHaveURL(new RegExp(`order-details/${orderId}`));
    const details = new OrderDetailsPage(page, orderId);
    await expect(details.orderIdValue).toBeVisible();
    await expect(details.product(PRODUCT.name)).toBeVisible();
  });

  test('CD-MYO-03 shows the 7-order FIFO note', async ({ ordersPage }) => {
    await ordersPage.goto();
    await expect(ordersPage.fifoNote).toBeVisible();
  });

  test('CD-MYO-04 deletes an order from the history', async ({ ordersPage }) => {
    await ordersPage.goto();
    await expect(ordersPage.row(orderId)).toBeVisible();

    await ordersPage.delete(orderId);

    await expect(ordersPage.row(orderId)).toBeHidden();
    orderId = ''; // consumed — afterAll need not delete it again
  });
});
