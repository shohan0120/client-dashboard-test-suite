# BUG-003 — Placing an empty order returns "Order Placed Successfully" (201)

|                 |                                                                         |
| --------------- | ----------------------------------------------------------------------- |
| **Severity**    | Low                                                                     |
| **Priority**    | Low                                                                     |
| **Area**        | API · `POST /api/ecom/order/create-order`                               |
| **Environment** | Production — <https://rahulshettyacademy.com/client> · API `…/api/ecom` |
| **Found**       | 2026-06-26                                                              |
| **Status**      | Open                                                                    |

## Summary

`POST /order/create-order` with an empty `orders` array is accepted with `201` and
the message _"Order Placed Successfully"_, even though nothing was ordered. A
"successful" order with no line items is a contradiction the API should reject.

## Steps to reproduce (API)

```http
POST /api/ecom/order/create-order
authorization: <token>
Content-Type: application/json

{ "orders": [] }
```

## Expected

`400` with a validation error such as _"At least one product is required"_.

## Actual

```json
HTTP 201
{ "orders": [], "productOrderId": [], "message": "Order Placed Successfully" }
```

## Impact

- The API reports success for a no-op, which can mislead clients and analytics into
  counting empty "orders".
- Pairs with the invalid-product-id path, which _is_ validated (`400 "Wrong Product
ID"`) — so the empty-array case is an inconsistent gap rather than intended
  leniency.

## Suggested fix

Reject an empty `orders` array (and a missing `orders` key) with `400` before
attempting to create anything.

## Coverage

Encoded as **CD-API-ORD-09**, which asserts the observed `201` so a future fix
(switching to `400`) surfaces immediately as a failing, documented expectation.
