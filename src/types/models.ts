/**
 * Domain types mirroring the Client Dashboard ("Let's Shop") API contract,
 * captured from the live `…/api/ecom` endpoints during exploratory testing.
 *
 * Notable contract quirks encoded here:
 *  - The auth token is sent as a **raw** `authorization` header (no `Bearer` prefix).
 *  - `userId` is not persisted client-side; it is the JWT `_id` claim and is
 *    returned alongside the token on login.
 *  - Product prices are **numbers**, but order prices come back as **strings**.
 */

export type ProductCategory = 'fashion' | 'electronics' | 'household';

export type ProductSubCategory = 't-shirts' | 'shirts' | 'shoes' | 'mobiles' | 'laptops';

export type ProductAudience = 'men' | 'women';

export type Gender = 'Male' | 'Female';

export type Occupation = 'Doctor' | 'Student' | 'Engineer' | 'Scientist';

/** Registration payload — exactly the shape `POST /auth/register` expects. */
export interface RegisterInput {
  firstName: string;
  lastName: string;
  userEmail: string;
  userRole: 'customer';
  occupation: Occupation;
  gender: Gender;
  userMobile: string;
  userPassword: string;
  confirmPassword: string;
  /** The "I am 18 year or Older" consent flag. */
  required: boolean;
}

export interface LoginResponse {
  token: string;
  userId: string;
  message: string;
}

export interface Product {
  _id: string;
  productName: string;
  productCategory: string;
  productSubCategory: string;
  productPrice: number;
  productDescription: string;
  productImage: string;
  productRating: string;
  productTotalOrders: string;
  productStatus: boolean;
  productFor: string;
  productAddedBy: string;
  __v?: number;
}

/** Filter body for `POST /product/get-all-products` (empty arrays = no filter). */
export interface ProductFilter {
  productName: string;
  minPrice: number | null;
  maxPrice: number | null;
  productCategory: string[];
  productSubCategory: string[];
  productFor: string[];
}

export interface ProductsResponse {
  data: Product[];
  count: number;
  message: string;
}

export interface CartResponse {
  products: Product[];
  count: number;
  message: string;
}

export interface CartCountResponse {
  count: number;
  message: string;
}

/** A single line item in a `POST /order/create-order` request. */
export interface OrderLineInput {
  country: string;
  productOrderedId: string;
}

export interface CreateOrderResponse {
  orders: string[];
  productOrderId: string[];
  message: string;
}

/** Order row as returned by `GET /order/get-orders-for-customer/{userId}`. */
export interface OrderSummary {
  _id: string;
  orderById: string;
  orderBy: string;
  productOrderedId: string;
  productName: string;
  country: string;
  productDescription: string;
  productImage: string;
  /** Observed `null` in the list endpoint — see BUG-002. */
  orderDate: string | null;
  orderPrice: string;
  __v?: number;
}

export interface OrdersResponse {
  data: OrderSummary[];
  count: number;
  message: string;
}

export interface OrderDetailsResponse {
  data: OrderSummary;
  message: string;
}

/** Standard error envelope. Auth/login errors use `{ message }`; field
 *  validation on register uses `{ success: false, error }`. */
export interface ApiMessage {
  message: string;
}

export interface ApiValidationError {
  success: false;
  error: string;
}

export interface ApiAuthError {
  type: string;
  message: string;
}
