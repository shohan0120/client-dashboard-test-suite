# BUG-002 — Orders-list response mislabels the order date (`productOrderedId` holds the date, `orderDate` is null)

|                 |                                                                         |
| --------------- | ----------------------------------------------------------------------- |
| **Severity**    | Medium                                                                  |
| **Priority**    | Medium                                                                  |
| **Area**        | API · `GET /api/ecom/order/get-orders-for-customer/{userId}`            |
| **Environment** | Production — <https://rahulshettyacademy.com/client> · API `…/api/ecom` |
| **Found**       | 2026-06-26                                                              |
| **Status**      | Open                                                                    |

## Summary

In the **orders list** endpoint, each order row carries the human-readable order
**date** in the `productOrderedId` field, while the dedicated `orderDate` field is
`null`. The actual product id is therefore unavailable from the list. The
**order-details** endpoint (`get-orders-details`) returns the same record
correctly, which makes the inconsistency easy to miss.

## Steps to reproduce (API)

1. Place an order (`POST /order/create-order`).
2. `GET /api/ecom/order/get-orders-for-customer/{userId}` and inspect a row.

## Expected

```jsonc
{
  "productOrderedId": "6960eae1c941646b7a8b3ed3", // the product id
  "orderDate": "Fri Jun 26 ...", // the order date
}
```

## Actual

```jsonc
{
  "productOrderedId": "Fri Jun 26", // the DATE landed here
  "orderDate": null, // and the real field is null
}
```

For comparison, `GET /order/get-orders-details?id={orderId}` returns the **correct**
`productOrderedId` (`6960eae1c941646b7a8b3ed3`) for the same order.

## Impact

- A client iterating the orders list cannot map a row back to its product (the id
  is gone), nor read the order date from the field named for it.
- The two endpoints disagree on the shape of the same record — integrations that
  trust the list endpoint get wrong data.

## Suggested fix

Return `productOrderedId` = the product id and `orderDate` = the order timestamp in
the list endpoint, matching `get-orders-details`.

## Coverage

Pinned by **CD-API-ORD-04**, which asserts the (buggy) observed shape — `orderDate`
is `null` and `productOrderedId` matches a `Day Mon DD` date — and **CD-API-ORD-03**,
which asserts the details endpoint returns the fields correctly.
