# BUG-001 — Registration accepts a mismatched "Confirm Password" (API skips the check)

|                 |                                                                         |
| --------------- | ----------------------------------------------------------------------- |
| **Severity**    | Medium                                                                  |
| **Priority**    | Medium                                                                  |
| **Area**        | API · `POST /api/ecom/auth/register` vs. the Register UI                |
| **Environment** | Production — <https://rahulshettyacademy.com/client> · API `…/api/ecom` |
| **Found**       | 2026-06-26                                                              |
| **Status**      | Open                                                                    |

## Summary

The registration API never compares `userPassword` against `confirmPassword`. A
request whose two password fields differ is accepted and the account is created
with `userPassword`. The **UI does enforce** the match (it shows _"Password and
Confirm Password must match with each other."_ and blocks submit), so the rule is
implemented on the client only — any direct API call, or a client bug, bypasses it.

## Steps to reproduce (API)

```http
POST /api/ecom/auth/register
Content-Type: application/json

{ "firstName": "Tester", "lastName": "Account",
  "userEmail": "mismatch.demo@clientdash-tests.dev", "userRole": "customer",
  "occupation": "Student", "gender": "Male", "userMobile": "9876543210",
  "userPassword": "Passw0rd@123", "confirmPassword": "Totally@Different9",
  "required": true }
```

## Expected

`422`/`400` with a validation error such as _"Passwords do not match"_, and **no
account created** — matching what the UI enforces.

## Actual

```json
HTTP 200
{ "message": "Registered Successfully" }
```

The account is created; the user can then log in with `userPassword`
(`Passw0rd@123`). `confirmPassword` is silently ignored.

## Impact

- The confirm-password safeguard is illusory at the contract level — it exists
  only in the browser.
- A front-end regression that drops the client-side check would let users register
  with a password they did not intend (typo in the first field).
- Inconsistent client/server validation is a classic source of "works in the UI,
  breaks via API/integration" defects.

## Suggested fix

Validate `userPassword === confirmPassword` server-side and return a `422` with a
clear field error when they differ. Keep the client-side check as a UX nicety.

## Coverage

Encoded as **CD-API-AUTH-11** (asserts the observed 200) and contrasted with the UI
rule in **CD-REG-04** (asserts the inline mismatch error).
