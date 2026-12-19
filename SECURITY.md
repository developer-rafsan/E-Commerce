# Security and privacy

## Implemented controls

- **Server-priced orders:** checkout accepts only product IDs and bounded quantities. It reads active product regular/sale price, inventory, and delivery rules from Prisma; recalculates subtotal, delivery, and total; and rejects inactive, invalid, and out-of-stock products.
- **Inventory integrity:** order creation and inventory decrement are in a serializable transaction with conditional `quantity >= requested` updates. A checkout UUID and unique database field make retries idempotent. Order-item rows keep immutable display and price snapshots.
- **Customer isolation:** profile queries are scoped by session user ID. Address create/edit/default/delete actions verify address ownership in the same transaction. Email retries require both order ownership and a verified session email. Guest order data is not exposed through a public lookup.
- **Admin authorization:** Admin is a separate Next.js app on port 4002 with its own login and Auth.js instance. `requireAdmin()` queries the shared database role. The Admin layout and each sensitive server action enforce roles independently; CUSTOMER cannot call Admin mutations directly. Admin changes create audit events. The storefront has no Admin pages or actions.
- **Input and output safety:** Server Actions validate types, lengths, formats, numeric bounds, status transitions, IDs, image paths, and product/category/brand relationships. React renders customer/catalog content as text; confirmation email values are HTML-escaped. Prisma parameterizes queries. No user uploads or raw HTML content are supported.
- **Rate limiting:** in production email, checkout, and OAuth initiation are limited to 3 per HMAC identity and 12 per HMAC IP in a rolling 10-minute window. Raw email/IP are not stored in the attempt table. Expired rows are removed. Missing HMAC secret, database, or trusted IP fails closed. The IP is read only from `x-real-ip` when `TRUST_PROXY_IP_HEADERS=true`; set that only behind a proxy that overwrites the header.
- **Headers/CSP:** `proxy.ts` creates per-request nonce CSP with `strict-dynamic`, restrictive default/object/frame/form policies, and narrow OAuth avatar image hosts. Responses add MIME, frame, referrer, permissions, cross-domain, and production HSTS headers. `style-src-attr 'unsafe-inline'` is retained for Swiper runtime transforms. Browser tests check nonce freshness, rendered nonce, headers, and CSP errors.
- **Authentication:** The storefront and Admin use distinct Auth.js JWT secrets and cookie namespaces. Storefront sessions last seven days; Admin sessions last eight hours. Provider credentials stay server-side. Admin sign-in checks an allowed database role. Admin promotion requires a verified account and an explicit CLI action.
- **OAuth account linking:** Google may link to an existing same-email account only when the Google profile explicitly asserts `email_verified: true`. Automatic linking is not enabled for Facebook or arbitrary providers; unresolved collisions are shown with guidance to use the original sign-in method.
- **Secret/data hygiene:** `.env*`, SQLite files, generated Prisma client, browser traces, and planning folder are ignored by Git. Error responses are generic. Email logs record provider error code/status, not message body, tokens, addresses, or credentials.
- **Vercel database protection:** Vercel runtime refuses SQLite and requires PostgreSQL because SQLite files are not durable across serverless instances.

## Customer data currently held

Order fulfillment requires name, email, phone, district, area, full address, optional order notes, selected products/quantities/prices, and status history. Auth.js stores provider/account identifiers and sessions. Profile address rows are removable; orders keep snapshots so removing an address does not alter historical orders. HMAC attempt records support abuse limits. No payment card details are collected.

The owner must approve the legal retention period and account deletion process. There is no automated account deletion/export request workflow yet. Do not delete order history without an owner-approved accounting/retention policy. The policy pages are explicitly drafts and stay noindex.

## Production assumptions

- `TRUST_PROXY_IP_HEADERS=true` is safe only where the trusted edge overwrites `x-real-ip`; arbitrary `x-forwarded-for` values are not read.
- Use HTTPS and the actual host for each Auth.js app. Keep storefront `AUTH_SECRET` and Admin `ADMIN_AUTH_SECRET` separate; configure each app's own `AUTH_URL`, provider callback, OAuth, and Resend credentials in the hosting secret manager.
- Use a hosted PostgreSQL provider with TLS and a connection pool suitable for Vercel; set a small `PG_POOL_MAX` (default 1) per serverless instance.
- Production flags remain off until owner-approved catalog/delivery/policy data and real operational services are verified.

## Remaining security work / external verification

- Production OAuth callbacks, secure cookie behavior behind the final domain/proxy, live passwordless login, and email delivery require real Google/Meta/Resend credentials and are not locally verified.
- PostgreSQL schema/migrations validate but were not run against a live PostgreSQL instance; no production database has been provisioned.
- No WAF/edge rate-limit service, error-monitoring provider, external structured log sink, automated backup schedule, restore exercise, vulnerability scanning service, or alerting credentials are configured.
- Rate-limit persistence uses a database attempt table and removes expired rows per reservation; a shared Redis/edge limiter is preferable for higher public traffic.
- Product images are selected from existing repo assets; file uploads/object storage and malware scanning are not supported.
- Admin roles are string values and currently share the same capabilities. Fine-grained admin permissions and admin MFA have not been added.
- Cross-browser, screen-reader, and production-load tests remain pending.

## Incident hygiene

Never log passwords, tokens, full customer addresses, raw request bodies, API keys, or payment details. Rotate credentials after any unauthorized exposure. Restore database backups to a separate database first and verify records before replacing production data.
