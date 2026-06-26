import type {
  Occupation,
  ProductAudience,
  ProductCategory,
  ProductSubCategory,
} from '@models/models';

/**
 * Frontend routes as hash fragments (relative to BASE_URL, which ends in `/`).
 * The app is an Angular hash-router SPA, so a route like `#/auth/login` resolves
 * to `https://rahulshettyacademy.com/client/#/auth/login`.
 */
export const ROUTES = {
  login: '#/auth/login',
  register: '#/auth/register',
  forgotPassword: '#/auth/password-new',
  dashboard: '#/dashboard/dash',
  cart: '#/dashboard/cart',
  myOrders: '#/dashboard/myorders',
  orderDetails: (id: string) => `#/dashboard/order-details/${id}`,
  productDetails: (id: string) => `#/dashboard/product-details/${id}`,
} as const;

/**
 * Long-lived "seed" products added by `admin`, always present in the shared
 * sandbox. Used as stable anchors for UI/API assertions. The catalog can grow,
 * so tests assert these are *present*, never that they are the *only* products.
 */
export const SEED_PRODUCTS = {
  adidas: { id: '6960eae1c941646b7a8b3ed3', name: 'ADIDAS ORIGINAL', price: 11500 },
  zara: { id: '6960eac0c941646b7a8b3e68', name: 'ZARA COAT 3', price: 11500 },
  iphone: { id: '6960ea76c941646b7a8b3dd5', name: 'iphone 13 pro', price: 55000 },
} as const;

export const CATEGORIES: ProductCategory[] = ['fashion', 'electronics', 'household'];

export const SUB_CATEGORIES: ProductSubCategory[] = [
  't-shirts',
  'shirts',
  'shoes',
  'mobiles',
  'laptops',
];

export const AUDIENCES: ProductAudience[] = ['men', 'women'];

export const OCCUPATIONS: Occupation[] = ['Doctor', 'Student', 'Engineer', 'Scientist'];

/** A country offered by the checkout's (client-side) country autocomplete. */
export const CHECKOUT_COUNTRY = 'India';

/** User-facing messages and API messages observed in the live app — asserted by tests. */
export const MESSAGES = {
  // Auth
  registeredSuccessfully: 'Registered Successfully',
  accountCreated: 'Account Created Successfully',
  loginSuccessfully: 'Login Successfully',
  incorrectCredentials: 'Incorrect email or password.',
  passwordRequired: 'Password is required',
  // Note: the API genuinely returns "exisits" (typo) — see bugs/.
  emailAlreadyExists: 'User already exisits with this Email Id!',
  // Cart
  productAddedToCart: 'Product Added To Cart',
  productRemovedFromCart: 'Product Removed from cart',
  cartEmpty: 'No Products in Your Cart !',
  // Orders
  orderPlacedSuccessfully: 'Order Placed Successfully',
  ordersDeletedSuccessfully: 'Orders Deleted Successfully',
  thankYou: 'Thankyou for the order.',
  ordersEmpty: 'You have No Orders to show at this time.',
  wrongProductId: 'Wrong Product ID',
  orderNotFound: 'Order not found',
  // Authorization
  noToken: 'Access denied. No token provided.',
  sessionTimeout: 'Session Timeout',
  // Register field validation (422 { success:false, error })
  validation: {
    invalidEmail: 'Enter Valid Email!',
    shortPassword: 'Password must be 8 Character Long!',
    mobileLength: 'Phone Number must be 10 Digit long!',
    mobileRequired: 'Phone Number is required!',
    firstNameLength: 'First Name must be 3 to 20 characters long!',
    firstNameRequired: 'First Name is required!',
  },
} as const;

/** Business rules encoded in the app — referenced by tests so the "why" is explicit. */
export const RULES = {
  maxProductsPerPage: 9,
  maxOrdersBeforeFifo: 7,
  passwordApiMinLength: 8,
  mobileDigits: 10,
  firstNameMin: 3,
  firstNameMax: 20,
} as const;
