# Storefront API integration

The storefront uses `https://ecommerce-backend-dgqt.onrender.com` by default.
Set `NEXT_PUBLIC_API_BASE_URL` to override it.

## Integrated endpoints

| Page/feature | Method and path | Authentication | Request |
| --- | --- | --- | --- |
| Signup | `POST /api/v1/user/signUp` | None | `{ "name": string, "email": string, "password": string }` |
| Verify email | `POST /api/v1/user/verify-otp` | None | `{ "email": string, "otp": string }` |
| Resend verification code | `POST /api/v1/user/resend-otp` | None | `{ "email": string }` |
| Login | `POST /api/v1/user/login` | None | `{ "email": string, "password": string }` |
| Restore/display profile | `GET /api/v1/user/profile` | Bearer JWT | No body |
| Product catalog | `GET /api/v1/product` | None | Optional `search` and `categoryId` query parameters |
| Categories | `GET /api/v1/category` | None | No body |
| Read cart | `GET /api/v1/cart/` | Bearer JWT | No body |
| Add cart item | `POST /api/v1/cart/items` | Bearer JWT | `{ "productId": string, "quantity": number }` |
| Update cart quantity | `PUT /api/v1/cart/items/{productId}` | Bearer JWT | `{ "quantity": number }` |
| Remove cart item | `DELETE /api/v1/cart/items/{productId}` | Bearer JWT | No body |
| Clear cart | `DELETE /api/v1/cart/` | Bearer JWT | No body |
| Place order | `POST /api/v1/order` | Bearer JWT | `{ "fullName": string, "phone": string, "address": string, "state": string, "lga": string, "paymentMethod": "CARD" \| "BANK_TRANSFER" \| "CASH_ON_DELIVERY" }`; order is created from the current cart |

The Swagger document does not declare authentication for the cart routes, but
a read-only request to `GET /api/v1/cart/` without a token returned HTTP 401.
The storefront therefore sends the login Bearer token on every cart request.
The Swagger document does not define response schemas for login, profile, cart,
or order operations. Login token extraction accepts `token`, `accessToken`,
`access_token`, or `jwt` at the response root or under `data`, `result`, or
`auth`. Cart parsing accepts common nested item-list keys and expects each
entry to include `productId` (or `product.id`) and an integer `quantity`.

Product prices are whole numbers in kobo, so the storefront divides them by
100 when displaying Naira. Product search and category filtering are performed
against the loaded catalog in the browser.

The checkout sends the required shipping details and selected payment method
alongside the authenticated user's current cart to the place-order endpoint.
The payment method is recorded with the order; payment credentials are not
collected or processed by this storefront. The success screen shows the
submitted cart snapshot and does not invent an order reference, payment
confirmation, or delivery estimate.

## Not available in the documented API

There are no documented endpoints for wishlist, promo codes, payment, delivery
pricing, or order history in the current storefront UI. The UI does not claim
payment or delivery completion when an order is created.
