# Client Dashboard — Test Case Specification

> End-to-end (UI) and API test coverage for the **Client Dashboard ("Let's Shop")**
> practice application.
> Application under test: <https://rahulshettyacademy.com/client>
> API under test: `https://rahulshettyacademy.com/api/ecom`
>
> This document is the **source of truth** for the automated suite. Every test in
> `tests/` maps back to a `CD-*` case ID below. Expected results reflect **observed**
> behavior from an exploratory pass of the live application with Playwright, not
> assumptions.

---

## 1. Application overview

"Let's Shop" is an e-commerce practice app: an **Angular hash-router SPA** mounted at
`/client/` over a REST API at `/api/ecom`. A registered account is a shopping
sandbox — browse products, add to a cart, check out, and manage an order history.

### 1.1 Authentication

- JWT-based. On login the API returns `{ token, userId, message }`; the app stores
  the **token** in `localStorage.token`. The `userId` is the token's `_id` claim.
- The token is sent on protected calls in a **raw `authorization` header** — there
  is **no `Bearer` prefix** (sending one returns `401`).
- "Sign Out" clears the token and returns to `/auth/login`. Protected routes
  redirect to `/auth/login` when no token is present.

### 1.2 Pages / routes

| Route                               | Auth      | Purpose                                       |
| ----------------------------------- | --------- | --------------------------------------------- |
| `#/auth/login`                      | Guest     | Sign in                                       |
| `#/auth/register`                   | Guest     | Create account                                |
| `#/dashboard/dash`                  | Protected | Product catalog + filter sidebar + pagination |
| `#/dashboard/product-details/{id}`  | Protected | Single product view                           |
| `#/dashboard/cart`                  | Protected | "My Cart"                                     |
| `#/dashboard/order?prop=[…]`        | Protected | Checkout (payment + country + Place Order)    |
| `#/dashboard/thanks?prop=[orderId]` | Protected | Order confirmation                            |
| `#/dashboard/myorders`              | Protected | Order history (view / delete)                 |
| `#/dashboard/order-details/{id}`    | Protected | Placed-order summary                          |

### 1.3 Reference data (long-lived "seed" products)

| Product         | Category / Sub        | Price   | id                         |
| --------------- | --------------------- | ------- | -------------------------- |
| ADIDAS ORIGINAL | electronics / mobiles | $11,500 | `6960eae1c941646b7a8b3ed3` |
| ZARA COAT 3     | electronics / mobiles | $11,500 | `6960eac0c941646b7a8b3e68` |
| iphone 13 pro   | electronics / mobiles | $55,000 | `6960ea76c941646b7a8b3dd5` |

The catalog can grow (products are admin-managed), so tests assert these seeds are
**present**, never that they are the **only** products.

- **Categories:** fashion · electronics · household
- **Sub-categories:** t-shirts · shirts · shoes · mobiles · laptops
- **Audience:** men · women
- The grid shows **max 9 products per page**; the order history keeps **max 7 orders**
  (oldest dropped, FIFO).

### 1.4 Behaviors the suite deliberately encodes

- **Raw token auth** — no `Bearer` prefix (see `ApiClient`).
- **Product search box does not filter** the grid; the **category/sub-category
  checkboxes do** (client-side). The suite tests the category filter, not search.
- **Server-side product filtering** is **case-sensitive** (`productName: "ADIDAS"`
  matches; `"adidas"` returns nothing).
- **Cart is in-memory** in the SPA — the cart view reflects products added via the UI
  in the **same page session**; a fresh page (or an API-only seed) shows an empty
  cart. UI cart tests therefore add through the UI before viewing the cart.
- **Checkout** removes ordered items from the cart and a placed order appears under
  `myorders`. Order **delete is immediate** (no confirmation modal).

---

## 2. Test strategy

| Layer        | Scope                                              | Tooling                              |
| ------------ | -------------------------------------------------- | ------------------------------------ |
| **UI / E2E** | User journeys through the browser                  | Playwright `page`, Page Object Model |
| **API**      | Contract, validation, status codes, data integrity | Playwright `APIRequestContext`       |

**Principles**

- Page Object Model — no raw selectors in specs.
- Web-first, auto-retrying assertions; never hard `waitForTimeout`.
- Role / label / placeholder locators preferred over brittle CSS.
- Authentication via a one-time **`setup` project** that saves `storageState`;
  protected specs reuse it. Guest specs (login / register / route guards) opt out.
- Shared-state flows (cart, orders) own their data and **clean up** after themselves;
  cart + checkout run **serially** in one spec since the cart is a single per-account
  resource. CI runs with a single worker for deterministic ordering.

### 2.1 Tag taxonomy

| Tag                                   | Meaning                                      |
| ------------------------------------- | -------------------------------------------- |
| `@smoke`                              | Critical happy path — must pass on every run |
| `@negative`                           | Invalid input / error handling               |
| `@auth` `@products` `@cart` `@orders` | Feature area                                 |
| `@api`                                | API-layer test                               |
| `@ui`                                 | Browser test                                 |

---

## 3. UI test cases

### 3.1 Login — `tests/ui/auth/login.spec.ts`

| ID        | Title                               | Type           | Expected                                                     |
| --------- | ----------------------------------- | -------------- | ------------------------------------------------------------ |
| CD-LOG-01 | Log in with valid credentials       | happy `@smoke` | Redirected to `#/dashboard`; "Sign Out" visible              |
| CD-LOG-02 | Reject wrong password               | `@negative`    | Toast "Incorrect email or password."; stays on `/auth/login` |
| CD-LOG-03 | Reject unknown email                | `@negative`    | Same toast; stays on `/auth/login`                           |
| CD-LOG-04 | Login form renders all controls     | happy          | Email, Password, Login, Register link, Forgot-password link  |
| CD-LOG-05 | Navigate to register via "Register" | happy          | Lands on `#/auth/register`                                   |

### 3.2 Register — `tests/ui/auth/register.spec.ts`

| ID        | Title                               | Type           | Expected                                                        |
| --------- | ----------------------------------- | -------------- | --------------------------------------------------------------- |
| CD-REG-01 | Register a new account              | happy `@smoke` | "Account Created Successfully" + "Login" button                 |
| CD-REG-02 | Form renders all controls           | happy          | Name, email, phone, occupation, gender, password fields, submit |
| CD-REG-03 | Reject already-registered email     | `@negative`    | Toast "User already exisits with this Email Id!"; no success    |
| CD-REG-04 | Flag mismatched passwords (UI rule) | `@negative`    | Inline "…must match with each other."; no success — cf. BUG-001 |
| CD-REG-05 | Reject invalid email format         | `@negative`    | Blocked (`type="email"`); no account; stays on `/auth/register` |
| CD-REG-06 | Navigate to login via "Login here"  | happy          | Lands on `#/auth/login`                                         |

### 3.3 Session, logout & route guards — `tests/ui/auth/session.spec.ts`

| ID        | Title                                 | Type           | Expected                                                  |
| --------- | ------------------------------------- | -------------- | --------------------------------------------------------- |
| CD-SES-01 | Logout returns to login               | happy `@smoke` | `#/auth/login`; `localStorage.token` cleared              |
| CD-SES-02 | Session persists across reload        | happy          | Still authenticated after `reload()`                      |
| CD-SES-\* | Guards — dashboard / my orders / cart | `@negative`    | Signed-out access to each protected route → `/auth/login` |

### 3.4 Products listing — `tests/ui/products/products-listing.spec.ts`

| ID        | Title                            | Type           | Expected                                                             |
| --------- | -------------------------------- | -------------- | -------------------------------------------------------------------- |
| CD-PRD-01 | Catalog renders                  | happy `@smoke` | ≥1 card; results count + pagination visible; seed card present       |
| CD-PRD-02 | Cards show details and actions   | happy          | Each seed card shows name, price, "View", "Add To Cart"              |
| CD-PRD-03 | Filter by category               | happy          | `fashion` empties the grid (seeds are electronics); uncheck restores |
| CD-PRD-04 | Card → product detail navigation | happy          | "View" lands on `#/dashboard/product-details/{id}`                   |

### 3.5 Product details — `tests/ui/products/product-details.spec.ts`

| ID        | Title                           | Type           | Expected                                             |
| --------- | ------------------------------- | -------------- | ---------------------------------------------------- |
| CD-PDP-01 | Detail renders title/price/info | happy `@smoke` | Title, price, "Add to Cart", "product details" shown |
| CD-PDP-02 | Continue Shopping → catalog     | happy          | Returns to `#/dashboard`                             |

### 3.6 Cart & checkout — `tests/ui/cart/cart-and-checkout.spec.ts` _(serial)_

| ID        | Title                         | Type           | Expected                                                              |
| --------- | ----------------------------- | -------------- | --------------------------------------------------------------------- |
| CD-CRT-01 | Add a product to the cart     | happy `@smoke` | Added product appears as a cart line item                             |
| CD-CRT-02 | Cart shows item price + total | happy          | Item line shows its price; Subtotal / Total visible                   |
| CD-CRT-03 | Proceed to checkout           | happy          | "Checkout" navigates to `#/dashboard/order`                           |
| CD-CRT-04 | Remove item empties the cart  | happy          | Item gone; "No Products in Your Cart !"                               |
| CD-CHK-01 | Full checkout places an order | happy `@smoke` | Country selected; "Thankyou for the order." + toast; order in history |

### 3.7 My orders — `tests/ui/orders/my-orders.spec.ts` _(serial)_

| ID        | Title                    | Type           | Expected                                                   |
| --------- | ------------------------ | -------------- | ---------------------------------------------------------- |
| CD-MYO-01 | Order appears in history | happy `@smoke` | Row for the seeded order, showing the product name         |
| CD-MYO-02 | View order details       | happy          | `#/dashboard/order-details/{id}`; order id + product shown |
| CD-MYO-03 | FIFO note shown          | happy          | "…more than 7 your last order will get deleted"            |
| CD-MYO-04 | Delete an order          | `@regression`  | Row removed from the history (delete is immediate)         |

---

## 4. API test cases

Base URL `https://rahulshettyacademy.com/api/ecom`. All `/product`, `/user` and
`/order` routes require a **raw** `authorization: <token>` header.

### 4.1 Auth API — `tests/api/auth.api.spec.ts`

| ID             | Title                       | Type           | Expected                                            |
| -------------- | --------------------------- | -------------- | --------------------------------------------------- |
| CD-API-AUTH-01 | Register new user           | happy `@smoke` | `200`; "Registered Successfully"                    |
| CD-API-AUTH-02 | Login valid                 | happy `@smoke` | `200`; `token` + `userId`; "Login Successfully"     |
| CD-API-AUTH-03 | Login wrong password        | `@negative`    | `400`; "Incorrect email or password."               |
| CD-API-AUTH-04 | Login unknown email         | `@negative`    | `400`; "Incorrect email or password."               |
| CD-API-AUTH-05 | Login missing password      | `@negative`    | `400`; "Password is required"                       |
| CD-API-AUTH-06 | Register duplicate email    | `@negative`    | `400`; "User already exisits with this Email Id!"   |
| CD-API-AUTH-07 | Register invalid email      | `@negative`    | `422`; "Enter Valid Email!"                         |
| CD-API-AUTH-08 | Register short password     | `@negative`    | `422`; "Password must be 8 Character Long!"         |
| CD-API-AUTH-09 | Register short mobile       | `@negative`    | `422`; "Phone Number must be 10 Digit long!"        |
| CD-API-AUTH-10 | Register missing first name | `@negative`    | `422`; "First Name is required!"                    |
| CD-API-AUTH-11 | Mismatched confirm password | `@negative`    | `200` (**BUG-001** — API ignores `confirmPassword`) |
| CD-API-AUTH-12 | 18+ consent ignored         | `@negative`    | `200` for `required:false` (**BUG-004**)            |

### 4.2 Products API — `tests/api/products.api.spec.ts`

| ID             | Title                        | Type           | Expected                                                           |
| -------------- | ---------------------------- | -------------- | ------------------------------------------------------------------ |
| CD-API-PROD-01 | List all products            | happy `@smoke` | `200`; `data[]`; "All Products fetched Successfully"; seed present |
| CD-API-PROD-02 | Filter by category           | happy          | `200`; every item `productCategory==="electronics"`                |
| CD-API-PROD-03 | Search by exact product name | happy          | `200`; results include the named seed product                      |
| CD-API-PROD-04 | Filter by price range        | happy          | `200`; all items within `[min,max]`                                |
| CD-API-PROD-05 | Non-matching filter          | edge           | `200`; empty `data`                                                |
| CD-API-PROD-06 | Unauthenticated request      | `@negative`    | `401`; "Access denied. No token provided."                         |
| CD-API-PROD-07 | Invalid token                | `@negative`    | `401`; "Session Timeout"                                           |

### 4.3 Cart API — `tests/api/cart.api.spec.ts` _(serial)_

| ID             | Title                    | Type           | Expected                                            |
| -------------- | ------------------------ | -------------- | --------------------------------------------------- |
| CD-API-CART-01 | Add product to cart      | happy `@smoke` | `200`; "Product Added To Cart"                      |
| CD-API-CART-02 | List cart products       | happy          | `200`; cart contains the product                    |
| CD-API-CART-03 | Cart count               | happy          | `200`; `count ≥ 1`; "Cart Data Found"               |
| CD-API-CART-04 | Remove product from cart | happy          | `200`; "Product Removed from cart"; gone afterwards |
| CD-API-CART-05 | Unauthenticated add      | `@negative`    | `401`; "Access denied. No token provided."          |

### 4.4 Orders API — `tests/api/orders.api.spec.ts` _(serial)_

| ID            | Title                         | Type           | Expected                                                   |
| ------------- | ----------------------------- | -------------- | ---------------------------------------------------------- |
| CD-API-ORD-01 | Create an order               | happy `@smoke` | `201`; "Order Placed Successfully"; returns order id       |
| CD-API-ORD-02 | List orders for customer      | happy          | `200`; the created order is present                        |
| CD-API-ORD-03 | Order details by id           | happy          | `200`; correct product, country, `productOrderedId`        |
| CD-API-ORD-04 | List mislabels the date       | `@negative`    | `orderDate` null; date in `productOrderedId` (**BUG-002**) |
| CD-API-ORD-05 | Delete an order               | happy          | `200`; "Orders Deleted Successfully"; details → `400`      |
| CD-API-ORD-06 | Order for nonexistent product | `@negative`    | `400`; "Wrong Product ID"                                  |
| CD-API-ORD-07 | Details for unknown order     | `@negative`    | `400`; "Order not found"                                   |
| CD-API-ORD-08 | Unauthenticated create        | `@negative`    | `401`; "Access denied. No token provided."                 |
| CD-API-ORD-09 | Empty order accepted          | `@negative`    | `201` for `orders:[]` (**BUG-003**)                        |

---

## 5. Traceability summary

| Module         |             UI cases | API cases |
| -------------- | -------------------: | --------: |
| Authentication | 16 (LOG / REG / SES) |        12 |
| Products       |        6 (PRD / PDP) |         7 |
| Cart           | _(within cart spec)_ |         5 |
| Cart & orders  |  9 (CRT / CHK / MYO) |         9 |
| **Total**      |               **31** |    **33** |

Plus 1 `setup` test → **65** executed tests.

---

## 6. Out of scope / notes

- The catalog is a shared sandbox; UI tests assert presence of **seed products** and
  their own generated data, not global counts.
- The product **search box** is non-functional (accepts input, does not filter), so
  it is not asserted; the working **category filter** is covered instead.
- Visual/pixel regression, load/performance, and a cross-browser matrix beyond
  Chromium are out of scope for this showcase (the architecture supports adding them).
- Behaviors that diverge from expectation are logged under [`/bugs`](../bugs/README.md).
