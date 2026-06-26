import { APIRequestContext, APIResponse } from '@playwright/test';
import { API } from '@api/endpoints';
import type { OrderLineInput, Product, ProductFilter, RegisterInput } from '@models/models';

interface CallOptions {
  /** Send the `authorization` header (when a token is held). Default true. */
  auth?: boolean;
  /** Override the user id embedded in the path (defaults to the logged-in user). */
  userId?: string;
  /** Override the token sent — e.g. an invalid token to exercise the 401 path. */
  tokenOverride?: string;
}

/**
 * Thin, typed wrapper around Playwright's {@link APIRequestContext} for the
 * Client Dashboard ("Let's Shop") REST API. It holds a JWT (set via
 * {@link authenticate}) plus the `userId` the login returns, and attaches the
 * token to protected calls.
 *
 * Two contract details this client encodes deliberately:
 *  1. The token is sent **raw** in the `authorization` header — the API does
 *     *not* use the `Bearer` scheme. Sending `Bearer <token>` yields 401.
 *  2. Cart and order endpoints take the `userId` in the URL path. That id is the
 *     JWT `_id` claim, returned by `/auth/login`; it is never stored in
 *     `localStorage` by the app. {@link authenticate} captures it so tests can
 *     hit those endpoints without decoding the token themselves.
 *
 * Every method returns the raw {@link APIResponse} so tests can assert on status
 * code *and* body — the client never hides a failure behind a thrown error
 * (except {@link authenticate}, where a failed login is a setup error).
 *
 * URLs are built by prefixing `baseUrl` directly rather than relying on the
 * request context's `baseURL`, because a leading-slash path would otherwise
 * resolve against the origin and drop the `/api/ecom` segment.
 */
export class ApiClient {
  private token: string | null = null;
  private userId: string | null = null;

  constructor(
    private readonly request: APIRequestContext,
    private readonly baseUrl: string,
  ) {}

  /** Logs in and stores the JWT + userId for subsequent protected calls. */
  async authenticate(email: string, password: string): Promise<string> {
    const res = await this.login(email, password);
    const body = (await res.json()) as { token?: string; userId?: string };
    if (!res.ok() || !body.token || !body.userId) {
      throw new Error(`API authentication failed for ${email} (HTTP ${res.status()}).`);
    }
    this.token = body.token;
    this.userId = body.userId;
    return this.token;
  }

  setToken(token: string | null): this {
    this.token = token;
    return this;
  }

  get authToken(): string | null {
    return this.token;
  }

  /** The authenticated user's id (JWT `_id` claim), captured at login. */
  get currentUserId(): string {
    if (!this.userId) {
      throw new Error('No userId held — call authenticate() before using user/order endpoints.');
    }
    return this.userId;
  }

  // ── Auth ──────────────────────────────────────────────────────────────────
  register(payload: RegisterInput | Record<string, unknown>): Promise<APIResponse> {
    return this.request.post(this.url(API.auth.register), {
      headers: this.headers(false),
      data: payload,
    });
  }

  login(email: string, password: string): Promise<APIResponse> {
    return this.loginWith({ userEmail: email, userPassword: password });
  }

  /** Posts an arbitrary login body — for malformed-payload negative tests. */
  loginWith(payload: Record<string, unknown>): Promise<APIResponse> {
    return this.request.post(this.url(API.auth.login), {
      headers: this.headers(false),
      data: payload,
    });
  }

  // ── Products ────────────────────────────────────────────────────────────────
  getAllProducts(filter: Partial<ProductFilter> = {}, opts?: CallOptions): Promise<APIResponse> {
    const body: ProductFilter = {
      productName: '',
      minPrice: null,
      maxPrice: null,
      productCategory: [],
      productSubCategory: [],
      productFor: [],
      ...filter,
    };
    return this.request.post(this.url(API.product.getAll), {
      headers: this.authHeaders(opts),
      data: body,
    });
  }

  // ── Cart ──────────────────────────────────────────────────────────────────
  getCartCount(opts?: CallOptions): Promise<APIResponse> {
    return this.request.get(this.url(API.user.cartCount(this.uid(opts))), {
      headers: this.authHeaders(opts),
    });
  }

  getCartProducts(opts?: CallOptions): Promise<APIResponse> {
    return this.request.get(this.url(API.user.cartProducts(this.uid(opts))), {
      headers: this.authHeaders(opts),
    });
  }

  addToCart(product: Product, opts?: CallOptions): Promise<APIResponse> {
    return this.request.post(this.url(API.user.addToCart), {
      headers: this.authHeaders(opts),
      data: { _id: this.uid(opts), product },
    });
  }

  removeFromCart(productId: string, opts?: CallOptions): Promise<APIResponse> {
    return this.request.delete(this.url(API.user.removeFromCart(this.uid(opts), productId)), {
      headers: this.authHeaders(opts),
    });
  }

  // ── Orders ────────────────────────────────────────────────────────────────
  createOrder(orders: OrderLineInput[], opts?: CallOptions): Promise<APIResponse> {
    return this.request.post(this.url(API.order.create), {
      headers: this.authHeaders(opts),
      data: { orders },
    });
  }

  getOrdersForCustomer(opts?: CallOptions): Promise<APIResponse> {
    return this.request.get(this.url(API.order.forCustomer(this.uid(opts))), {
      headers: this.authHeaders(opts),
    });
  }

  getOrderDetails(orderId: string, opts?: CallOptions): Promise<APIResponse> {
    return this.request.get(this.url(API.order.details(orderId)), {
      headers: this.authHeaders(opts),
    });
  }

  deleteOrder(orderId: string, opts?: CallOptions): Promise<APIResponse> {
    return this.request.delete(this.url(API.order.delete(orderId)), {
      headers: this.authHeaders(opts),
    });
  }

  // ── internals ──────────────────────────────────────────────────────────────
  private url(path: string): string {
    return `${this.baseUrl}${path}`;
  }

  private uid(opts?: CallOptions): string {
    return opts?.userId ?? this.currentUserId;
  }

  /**
   * Headers for a protected call. Honours `opts.auth` (default true) and
   * `opts.tokenOverride`. When auth is on and a token is available, it is
   * attached **raw** (no `Bearer` prefix) — this is what the API expects.
   */
  private authHeaders(opts?: CallOptions): Record<string, string> {
    const auth = opts?.auth ?? true;
    const token = opts?.tokenOverride ?? this.token;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (auth && token) {
      headers['authorization'] = token;
    }
    return headers;
  }

  /** Headers for an unauthenticated call (register / login). */
  private headers(auth: boolean): Record<string, string> {
    return this.authHeaders({ auth });
  }
}
