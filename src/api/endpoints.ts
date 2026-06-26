/**
 * API endpoint paths (relative to API_BASE_URL = `…/api/ecom`). Centralising
 * these keeps URL strings out of the tests and makes contract changes a one-line
 * edit. Several endpoints embed the `userId` (the JWT `_id` claim) in the path.
 */
export const API = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
  },
  product: {
    getAll: '/product/get-all-products',
  },
  user: {
    cartCount: (userId: string) => `/user/get-cart-count/${userId}`,
    cartProducts: (userId: string) => `/user/get-cart-products/${userId}`,
    addToCart: '/user/add-to-cart',
    removeFromCart: (userId: string, productId: string) =>
      `/user/remove-from-cart/${userId}/${productId}`,
  },
  order: {
    create: '/order/create-order',
    forCustomer: (userId: string) => `/order/get-orders-for-customer/${userId}`,
    details: (orderId: string) => `/order/get-orders-details?id=${orderId}`,
    delete: (orderId: string) => `/order/delete-order/${orderId}`,
  },
} as const;
