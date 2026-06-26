# 🐞 Bug Reports — Client Dashboard

Defects and inconsistencies found while building the automated suite, captured in
GitHub-issue format. Each was reproduced against the **live** application/API on the
date noted. Severity uses a standard QA scale: **Critical → High → Medium → Low**.

| ID                                                           | Title                                                                                | Area                 | Severity | Status |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------ | -------------------- | -------- | ------ |
| [BUG-001](BUG-001-register-ignores-password-confirmation.md) | Registration accepts a mismatched "Confirm Password" (API skips the check)           | Auth / Validation    | Medium   | Open   |
| [BUG-002](BUG-002-orders-list-mislabels-order-date.md)       | Orders-list mislabels the order date (`productOrderedId` holds it, `orderDate` null) | API / Data integrity | Medium   | Open   |
| [BUG-003](BUG-003-empty-order-checkout-succeeds.md)          | Placing an empty order returns "Order Placed Successfully" (201)                     | API / Validation     | Low      | Open   |
| [BUG-004](BUG-004-age-consent-not-enforced-server-side.md)   | "18 or older" consent is not enforced server-side                                    | Auth / Compliance    | Low      | Open   |

> These were filed by the test-suite author as part of exploratory testing. They do
> not block the automation — the suite asserts the **observed** behavior and
> references the relevant bug where the behavior is questionable, so a future fix
> turns the pinned test red and surfaces the change.

### Theme: client-side validation the API doesn't enforce

BUG-001 and BUG-004 are the same shape — a rule the Register UI enforces
(password match, age consent) that the `/auth/register` endpoint ignores. The suite
deliberately covers **both sides**: the UI rule (`CD-REG-04`) and the API gap
(`CD-API-AUTH-11`, `CD-API-AUTH-12`).
