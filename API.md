# Routes and server actions

There is no public REST API for modifying products or orders. Customer Server Actions live in `user/app/` and Admin Server Actions in `admin/app/`; both validate inputs and enforce their own server-side identity/role checks. Auth.js owns each project's callback endpoints.

## Route handlers

### `GET /api/health`

Runs a minimal `SELECT 1` database readiness check. Returns `200 {"status":"ok"}` or generic `503 {"status":"unavailable"}` with `Cache-Control: no-store`. It does not reveal database/provider details and does not replace external monitoring.

### `GET /api/catalog?id=...`

Public read-only endpoint used to hydrate local cart/favorites. Accepts up to 100 product IDs (comma-separated or repeated query params), each at most 80 characters. Returns only currently active products with active primary category/brand. Invalid selection returns 400; database failure returns a generic 503. No price/order mutation is accepted here.

### `/api/auth/[...nextauth]`

Auth.js Route Handler for configured Google, Facebook, and Resend passwordless email providers. Provider credentials are server-only. Production callback URLs must be configured in the corresponding provider console and environment variables.

## Storefront routes

- `GET /shop`: server-side `q`, `category`, `brand`, `min`, `max`, `stock=1`, `sale=1`, `sort`, and `page` filters. Sort values: `featured`, `newest`, `price-asc`, `price-desc`, `name`; pagination is bounded and preserves query parameters.
- `GET /categories/[slug]`, `GET /brands/[name]`: active database category/brand and paginated products.
- `GET /product/[slug]`: active database product; dynamic metadata and Product JSON-LD use stored price, currency, image, and availability. No invented ratings are emitted.
- `GET /robots.txt`, `GET /sitemap.xml`: catalog approval controls indexing and sitemap entries. Profile/login/checkout/cart/favorites/auth endpoints are excluded from indexing.

## Server Actions

### `createCodOrder`

Guest or signed-in COD order. Production requires both `COD_ORDERS_ENABLED=true` and `CATALOG_APPROVED=true`. Validates a UUID v4 request key, 1–30 unique active product IDs, quantities 1–99, Bangladesh mobile format, email/name/address fields, and bounded amounts. The server reads prices, stock, and delivery rules from PostgreSQL/SQLite, recalculates all totals, decrements inventory conditionally inside a serializable transaction, writes order/item snapshots and initial status history, and returns the existing order for a matching idempotency-key retry. Email is attempted after commit; failure does not reverse the order.

### Customer profile actions

- `saveAddress`: creates or updates only an address owned by the current user, validates Bangladesh phone/address data, maintains the default-address invariant, and mirrors the selected address into the user's checkout defaults.
- `setDefaultAddress`: accepts an address ID only when it belongs to the session user; updates default flags and checkout defaults transactionally.
- `deleteAddress`: deletes only a session-owned address and selects a replacement default if necessary. Historical orders retain their own address snapshots.
- `retryOrderConfirmationEmail`: requires the current user ID, verified email match, and an order associated with that user.

### Admin actions

`admin/app/actions.ts` contains product create/update/archive, category and brand create/update/deactivate, inventory adjustment, delivery-rule changes, and validated order-status transitions. Each action calls the Admin app's `requireAdmin()` and re-checks the actor role in the shared database. Inventory changes, order history, and audit events are transactionally recorded where needed. The customer project in `user/` does not expose Admin actions.

## Error behavior

Public route handlers return generic error bodies and never return Prisma errors, credentials, stack traces, or customer records. Server Actions return validation/business errors to the initiating form; sensitive not-found/unauthorized admin requests are hidden with a 404. Server logs contain operation names/error classes rather than full customer payloads.
