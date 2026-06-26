import { test, expect } from '@fixtures/test-options';
import { CHECKOUT_COUNTRY, MESSAGES, SEED_PRODUCTS } from '@data/constants';
import type { OrderSummary } from '@models/models';

/**
 * Orders are shared per-account state and the app keeps at most 7 (FIFO), so
 * these tests run serially and delete what they create. The happy-path order is
 * created once and reused by the read tests, then deleted.
 */
test.describe.configure({ mode: 'serial' });

test.describe('Orders API @api @orders', () => {
  let orderId: string;

  test.afterAll(async ({ api }) => {
    if (orderId) await api.deleteOrder(orderId).catch(() => undefined);
  });

  test('CD-API-ORD-01 creates an order @smoke', async ({ api }) => {
    const res = await api.createOrder([
      { country: CHECKOUT_COUNTRY, productOrderedId: SEED_PRODUCTS.adidas.id },
    ]);
    const body = await res.json();

    expect(res.status()).toBe(201);
    expect(body.message).toBe(MESSAGES.orderPlacedSuccessfully);
    expect(body.orders).toHaveLength(1);
    orderId = body.orders[0];
    expect(orderId).toBeTruthy();
  });

  test('CD-API-ORD-02 lists the order for the customer', async ({ api }) => {
    const res = await api.getOrdersForCustomer();
    const body = await res.json();

    expect(res.status()).toBe(200);
    expect(body.message).toBe('Orders fetched for customer Successfully');
    expect(body.data.some((o: OrderSummary) => o._id === orderId)).toBe(true);
  });

  test('CD-API-ORD-03 returns order details by id', async ({ api }) => {
    const res = await api.getOrderDetails(orderId);
    const body = await res.json();

    expect(res.status()).toBe(200);
    expect(body.data._id).toBe(orderId);
    expect(body.data.productName).toBe(SEED_PRODUCTS.adidas.name);
    expect(body.data.country).toBe(CHECKOUT_COUNTRY);
    expect(body.data.productOrderedId).toBe(SEED_PRODUCTS.adidas.id);
  });

  // BUG-002: in the *list* endpoint, `productOrderedId` carries the order date and
  // `orderDate` is null — though the *details* endpoint (above) returns them right.
  test('CD-API-ORD-04 [BUG-002] list response mislabels the order date', async ({ api }) => {
    const res = await api.getOrdersForCustomer();
    const body = await res.json();
    const row = body.data.find((o: OrderSummary) => o._id === orderId);

    expect(row).toBeTruthy();
    // Observed (buggy) behavior: the date lands in productOrderedId; orderDate is null.
    expect(row.orderDate).toBeNull();
    expect(row.productOrderedId).toMatch(/^[A-Z][a-z]{2}\s[A-Z][a-z]{2}\s\d{1,2}$/);
  });

  test('CD-API-ORD-05 deletes the order', async ({ api }) => {
    const res = await api.deleteOrder(orderId);
    const body = await res.json();

    expect(res.status()).toBe(200);
    expect(body.message).toBe(MESSAGES.ordersDeletedSuccessfully);

    const after = await api.getOrderDetails(orderId);
    expect(after.status()).toBe(400);
    orderId = ''; // consumed — afterAll need not delete it again
  });

  test('CD-API-ORD-06 rejects an order for a non-existent product @negative', async ({ api }) => {
    const res = await api.createOrder([
      { country: CHECKOUT_COUNTRY, productOrderedId: '000000000000000000000000' },
    ]);
    const body = await res.json();

    expect(res.status()).toBe(400);
    expect(body.message).toBe(MESSAGES.wrongProductId);
  });

  test('CD-API-ORD-07 returns 400 for unknown order details @negative', async ({ api }) => {
    const res = await api.getOrderDetails('000000000000000000000000');
    const body = await res.json();

    expect(res.status()).toBe(400);
    expect(body.message).toBe(MESSAGES.orderNotFound);
  });

  test('CD-API-ORD-08 rejects an unauthenticated create-order @negative', async ({ api }) => {
    const res = await api.createOrder(
      [{ country: CHECKOUT_COUNTRY, productOrderedId: SEED_PRODUCTS.adidas.id }],
      { auth: false },
    );
    const body = await res.json();

    expect(res.status()).toBe(401);
    expect(body.message).toBe(MESSAGES.noToken);
  });

  // BUG-003: posting an empty `orders` array still reports success (201).
  test('CD-API-ORD-09 [BUG-003] accepts an empty order @negative', async ({ api }) => {
    const res = await api.createOrder([]);
    const body = await res.json();

    // Observed (buggy) behavior: an empty checkout "succeeds".
    expect(res.status()).toBe(201);
    expect(body.message).toBe(MESSAGES.orderPlacedSuccessfully);
    expect(body.orders).toHaveLength(0);
  });
});
