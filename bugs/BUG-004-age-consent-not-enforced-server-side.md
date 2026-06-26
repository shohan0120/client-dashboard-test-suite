# BUG-004 — "18 or older" consent is not enforced server-side

|                 |                                                                         |
| --------------- | ----------------------------------------------------------------------- |
| **Severity**    | Low                                                                     |
| **Priority**    | Low                                                                     |
| **Area**        | API · `POST /api/ecom/auth/register` vs. the Register UI                |
| **Environment** | Production — <https://rahulshettyacademy.com/client> · API `…/api/ecom` |
| **Found**       | 2026-06-26                                                              |
| **Status**      | Open                                                                    |

## Summary

The Register form requires the **"I am 18 year or Older"** checkbox (it blocks
submit with _"Please check above checkbox"_), and sends it as `required: true`.
The API, however, accepts `required: false` and still creates the account — the
age-consent gate exists only in the browser.

## Steps to reproduce (API)

```http
POST /api/ecom/auth/register
Content-Type: application/json

{ "firstName": "Tester", "lastName": "Account",
  "userEmail": "no18.demo@clientdash-tests.dev", "userRole": "customer",
  "occupation": "Student", "gender": "Male", "userMobile": "9876543210",
  "userPassword": "Passw0rd@123", "confirmPassword": "Passw0rd@123",
  "required": false }
```

## Expected

`422`/`400` rejecting the registration when consent (`required`) is not `true`.

## Actual

```json
HTTP 200
{ "message": "Registered Successfully" }
```

## Impact

- A compliance control (age gate) that is enforced only client-side provides no
  real assurance — any non-browser path creates accounts without consent.
- Same class of defect as [BUG-001](BUG-001-register-ignores-password-confirmation.md):
  a required field validated in the UI but ignored by the API.

## Suggested fix

Validate `required === true` server-side and reject the registration otherwise.

## Coverage

Encoded as **CD-API-AUTH-12**, which asserts the observed `200` for `required:false`.
