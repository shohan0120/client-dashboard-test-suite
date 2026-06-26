import { test, expect } from '@fixtures/test-options';
import { MESSAGES, SEED_PRODUCTS } from '@data/constants';
import type { Product } from '@models/models';

test.describe('Products API @api @products', () => {
  test('CD-API-PROD-01 lists all products @smoke', async ({ api }) => {
    const res = await api.getAllProducts();
    const body = await res.json();

    expect(res.status()).toBe(200);
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.message).toBe('All Products fetched Successfully');
    // The long-lived seed product is always present.
    expect(body.data.some((p: Product) => p.productName === SEED_PRODUCTS.adidas.name)).toBe(true);
  });

  test('CD-API-PROD-02 filters by category', async ({ api }) => {
    const res = await api.getAllProducts({ productCategory: ['electronics'] });
    const body = await res.json();

    expect(res.status()).toBe(200);
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data.every((p: Product) => p.productCategory === 'electronics')).toBe(true);
  });

  test('CD-API-PROD-03 searches by exact product name', async ({ api }) => {
    const res = await api.getAllProducts({ productName: SEED_PRODUCTS.zara.name });
    const body = await res.json();

    expect(res.status()).toBe(200);
    expect(body.data.every((p: Product) => p.productName.includes(SEED_PRODUCTS.zara.name))).toBe(
      true,
    );
    expect(body.data.some((p: Product) => p.productName === SEED_PRODUCTS.zara.name)).toBe(true);
  });

  test('CD-API-PROD-04 filters by price range', async ({ api }) => {
    const res = await api.getAllProducts({ minPrice: 0, maxPrice: 20000 });
    const body = await res.json();

    expect(res.status()).toBe(200);
    expect(body.data.every((p: Product) => p.productPrice >= 0 && p.productPrice <= 20000)).toBe(
      true,
    );
  });

  test('CD-API-PROD-05 returns an empty set for a non-matching filter', async ({ api }) => {
    // Every seed product is `electronics`, so the `fashion` category is empty.
    const res = await api.getAllProducts({ productCategory: ['fashion'] });
    const body = await res.json();

    expect(res.status()).toBe(200);
    expect(body.data ?? []).toHaveLength(0);
  });

  test('CD-API-PROD-06 rejects an unauthenticated request @negative', async ({ api }) => {
    const res = await api.getAllProducts({}, { auth: false });
    const body = await res.json();

    expect(res.status()).toBe(401);
    expect(body.message).toBe(MESSAGES.noToken);
  });

  test('CD-API-PROD-07 rejects an invalid token @negative', async ({ api }) => {
    const res = await api.getAllProducts({}, { tokenOverride: 'not-a-real-token' });
    const body = await res.json();

    expect(res.status()).toBe(401);
    expect(body.message).toBe(MESSAGES.sessionTimeout);
  });
});
