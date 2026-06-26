import { test, expect } from '@fixtures/test-options';
import { MESSAGES, SEED_PRODUCTS } from '@data/constants';
import type { Product } from '@models/models';

/**
 * The cart is shared per-account state, so these tests run serially and clean up
 * after themselves. They operate on the iPhone seed product (the UI cart test
 * uses a different product) to minimise cross-suite contention.
 */
test.describe.configure({ mode: 'serial' });

test.describe('Cart API @api @cart', () => {
  let product: Product;

  test.beforeAll(async ({ api }) => {
    const res = await api.getAllProducts({ productName: SEED_PRODUCTS.iphone.name });
    product = (await res.json()).data[0];
    // Start from a clean slate in case a previous run left the item behind.
    await api.removeFromCart(product._id).catch(() => undefined);
  });

  test.afterAll(async ({ api }) => {
    if (product) await api.removeFromCart(product._id).catch(() => undefined);
  });

  test('CD-API-CART-01 adds a product to the cart @smoke', async ({ api }) => {
    const res = await api.addToCart(product);
    const body = await res.json();

    expect(res.status()).toBe(200);
    expect(body.message).toBe(MESSAGES.productAddedToCart);
  });

  test('CD-API-CART-02 lists the product in the cart', async ({ api }) => {
    const res = await api.getCartProducts();
    const body = await res.json();

    expect(res.status()).toBe(200);
    expect(body.message).toBe('Cart Data Found');
    expect(body.products.some((p: Product) => p._id === product._id)).toBe(true);
  });

  test('CD-API-CART-03 reports the cart count', async ({ api }) => {
    const res = await api.getCartCount();
    const body = await res.json();

    expect(res.status()).toBe(200);
    expect(body.count).toBeGreaterThanOrEqual(1);
    expect(body.message).toBe('Cart Data Found');
  });

  test('CD-API-CART-04 removes the product from the cart', async ({ api }) => {
    const res = await api.removeFromCart(product._id);
    const body = await res.json();

    expect(res.status()).toBe(200);
    expect(body.message).toBe(MESSAGES.productRemovedFromCart);

    const after = await api.getCartProducts();
    const afterBody = await after.json();
    expect((afterBody.products ?? []).some((p: Product) => p._id === product._id)).toBe(false);
  });

  test('CD-API-CART-05 rejects an unauthenticated add-to-cart @negative', async ({ api }) => {
    const res = await api.addToCart(product, { auth: false });
    const body = await res.json();

    expect(res.status()).toBe(401);
    expect(body.message).toBe(MESSAGES.noToken);
  });
});
