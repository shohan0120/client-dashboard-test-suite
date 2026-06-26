# Client Dashboard — Playwright E2E + API Automation Suite

[![Playwright](https://img.shields.io/badge/Playwright-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=githubactions&logoColor=white)](.github/workflows/playwright.yml)

A professional, production-style test automation suite for the **Client Dashboard
("Let's Shop")** practice application — covering both the **browser (E2E)** and the
**REST API** layers with [Playwright](https://playwright.dev/) and TypeScript.

> **App under test:** <https://rahulshettyacademy.com/client>
> **API under test:** `https://rahulshettyacademy.com/api/ecom`

It demonstrates the patterns I use on real projects: the Page Object Model, typed
fixtures, a typed API client, one-time authenticated session reuse, data-driven
negative testing, cross-layer state seeding, parallel-safe design, and CI.

---

## ✨ Highlights

- **Two layers, one suite** — UI journeys _and_ API contract/validation tests share types, data, and config.
- **Page Object Model** — every page is a class; specs read like English, with zero raw selectors.
- **Typed API client** — a small, fully-typed wrapper over Playwright's `APIRequestContext`, encoding this API's quirks: a **raw `authorization` token** (no `Bearer`) and `userId`-in-path endpoints.
- **Authenticate once** — a `setup` project logs in and saves `storageState`; all UI specs reuse it. Guest specs opt out explicitly.
- **Playwright best practices** — web-first auto-retrying assertions, role/label locators, **no hard waits**, traces/screenshots/video on failure.
- **Realistic test data** — `@faker-js/faker` generators; unique data per test for parallel safety.
- **Happy + negative + edge** coverage, traceable to a written [test-case spec](docs/TEST-CASES.md).
- **Bugs documented** — defects found during exploration are filed in [`/bugs`](bugs/README.md) as GitHub-issue-style reports.
- **CI-ready** — GitHub Actions runs the UI and API suites in parallel and publishes the HTML report + a job-summary table.

---

## 🗂️ Project structure

```
.
├── src/
│   ├── api/
│   │   ├── api-client.ts        # Typed REST client (auth, products, cart, orders)
│   │   └── endpoints.ts         # Centralised endpoint paths
│   ├── data/
│   │   ├── constants.ts         # Routes, seed products, taxonomy, messages, rules
│   │   └── test-data.ts         # Faker-based generators (registration, emails)
│   ├── fixtures/
│   │   └── test-options.ts      # Custom `test` — page objects + authenticated `api`
│   ├── pages/                   # Page Object Model
│   │   ├── base.page.ts
│   │   ├── components/navbar.component.ts
│   │   ├── login.page.ts  · register.page.ts
│   │   ├── dashboard.page.ts · product-details.page.ts
│   │   ├── cart.page.ts · order.page.ts · thanks.page.ts
│   │   └── orders.page.ts · order-details.page.ts
│   ├── reporters/github-summary-reporter.ts
│   ├── types/models.ts          # Domain types mirroring the API contract
│   └── utils/env.ts             # Typed, validated environment loader
├── tests/
│   ├── setup/auth.setup.ts      # Logs in once, saves storageState
│   ├── ui/                      # Browser specs (auth · products · cart · orders)
│   └── api/                     # API specs (auth · products · cart · orders)
├── docs/TEST-CASES.md           # The written test-case specification (source of truth)
├── bugs/                        # Defect reports found while testing
├── playwright.config.ts         # Projects: setup → ui-chromium · api
└── .github/workflows/playwright.yml
```

---

## 🚀 Getting started

### Prerequisites

- Node.js ≥ 18 (`.nvmrc` pins 20)
- npm

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Install the Chromium browser Playwright drives
npm run prepare:browsers

# 3. Configure credentials
cp .env.example .env
#   then edit .env — set USER_EMAIL / USER_PASSWORD
#   (registration is instant; create an account at #/auth/register if needed)
```

> `.env` is git-ignored. The suite needs one known account for the login/checkout
> happy paths; registration and most negative tests generate their own data.

### Run

```bash
npm test                # full suite (setup → UI + API)
npm run test:ui         # browser tests only
npm run test:api        # API tests only
npm run test:smoke      # @smoke critical paths
npm run test:negative   # @negative error-handling tests
npm run test:headed     # watch the browser
npm run test:watch      # Playwright UI mode
npm run report          # open the last HTML report
```

Filter by tag at any time:

```bash
npx playwright test --grep "@orders"
npx playwright test --grep "@api|@smoke"
```

---

## 🧱 How it works

### Projects & the test graph

```
setup ──▶ ui-chromium      # browser tests, reuse saved storageState
api                        # API tests, authenticate per-worker
```

The **`setup`** project (`tests/setup/auth.setup.ts`) signs in through the UI and
saves the `token` to `.auth/user.json`. The **`ui-chromium`** project depends on it
and loads that state, so we log in **once per run**. The **`api`** project is
independent and gets an authenticated client per worker.

### The API client's two quirks

This API does **not** use the `Bearer` scheme — the JWT is sent **raw** in the
`authorization` header (a `Bearer` prefix yields `401`). And cart/order endpoints
take the `userId` (the token's `_id` claim) **in the URL path**. The `ApiClient`
captures both at login so tests never deal with either detail.

### Fixtures

`src/fixtures/test-options.ts` extends Playwright's `test` with:

- **Page-object fixtures** (`loginPage`, `dashboardPage`, `cartPage`, …) so specs never write `new SomePage(page)`.
- **`api`** — an `ApiClient` authenticated **once per worker**, used both for API tests and to _seed/clean state fast_ (e.g. empty the cart between cart tests). Pass `{ auth: false }` to a call to exercise the unauthenticated `401` path.

### Parallel safety

All specs share one sandbox account, so they assert on **uniquely generated data**
and **seed products**, not global counts. The cart is a single per-account resource,
so **cart + checkout run serially** in one spec and clean up after themselves; order
specs assert on **their own** order id and delete it. CI runs with a single worker
for fully deterministic ordering.

---

## 🧪 Coverage

| Area                                                      | UI  | API |
| --------------------------------------------------------- | :-: | :-: |
| Authentication (register · login · logout · route guards) | ✅  | ✅  |
| Product catalog (listing · filters · detail)              | ✅  | ✅  |
| Cart (add · line totals · remove)                         | ✅  | ✅  |
| Checkout & orders (place · history · view · delete)       | ✅  | ✅  |

Every test maps to a `CD-*` case in **[docs/TEST-CASES.md](docs/TEST-CASES.md)** —
the written spec authored from an exploratory pass of the live app. **65 tests**
(1 setup · 31 UI · 33 API).

---

## 🐞 Bugs found

Exploratory testing surfaced several issues, filed in **[`/bugs`](bugs/README.md)**:
the registration API ignoring the password-confirmation and the 18+ consent (both
enforced only in the UI), the orders-list endpoint mislabeling the order date, and an
empty checkout reporting success. Each is pinned by a test that asserts the
**observed** behavior, so a future fix turns the test red.

---

## 🔧 Tooling

- **TypeScript** in `strict` mode, with path aliases (`@pages`, `@api`, `@fixtures`, …)
- **ESLint** (flat config) + `eslint-plugin-playwright`
- **Prettier**
- **GitHub Actions** — UI + API matrix, HTML report uploaded as an artifact, results table in the job summary

```bash
npm run type-check   # tsc --noEmit
npm run lint         # eslint
npm run format       # prettier --write
```

---

## 📄 License

MIT — for educational / portfolio use. The Client Dashboard ("Let's Shop") is a
practice app by [Rahul Shetty Academy](https://rahulshettyacademy.com).
