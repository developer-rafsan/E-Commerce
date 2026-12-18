# Security

## Implemented controls

- Server Components and Server Actions keep catalog pricing and order creation on the server. Checkout validates field lengths, email, Bangladesh mobile format, product IDs, duplicate line IDs, quantity `1..99`, maximum 30 lines, and a maximum subtotal of BDT 5,000,000.
- Checkout accepts only a UUID v4 request key. A unique database index makes repeat submissions idempotent. The order and its item snapshots are created in one nested Prisma write.
- Guest order data is not exposed by a public order lookup. Profile queries filter by the authenticated user ID. Guest orders are linked only when the session has a verified matching email. Email retry checks both user ID and order ID.
- Order/login email attempt limits are keyed by an HMAC of the normalized email, allow up to three requests in ten minutes in production, and fail closed if the database/secret is unavailable. Old attempts are pruned using an indexed timestamp. Limits are deliberately disabled in development.
- Customer values are rendered as text; order email HTML escapes text fields. Prisma parameterizes database access.
- Production responses include `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Permitted-Cross-Domain-Policies`, and HSTS. The CSP uses a per-request nonce, `strict-dynamic`, restrictive default/object/frame/form directives, and narrow OAuth avatar image hosts. The `style-src-attr 'unsafe-inline'` exception is required by Swiper's runtime transforms.
- Production COD submission requires both `CATALOG_APPROVED=true` and `COD_ORDERS_ENABLED=true`. Until the owner sets both flags, catalog pages are non-indexable, `robots.txt` disallows crawling, and the sitemap is empty.
- Environment examples contain placeholders; local env files, database files, generated clients, and test output are ignored by Git.

## Authentication details

Auth.js uses JWT sessions with a seven-day maximum age. Provider credentials are server-only. The application does not implement passwords. Google profile email verification is recognized; email sign-in is verified by Auth.js. Facebook does not provide an email-verification signal used by this app, so Facebook sign-in alone does not attach guest orders to the account.

Next.js Server Actions retain their built-in same-origin Origin/Host validation. No additional proxy origins are configured. Deploy behind a proxy that preserves the public host or explicitly configure a narrowly scoped trusted origin if the host is rewritten.

## Remaining security work before launch

- There is no admin dashboard or role model. Do not expose order/customer data or add admin mutations until server-side admin authorization is designed and tested.
- Email throttling is per email, not per source IP or device. Add shared IP-based throttling/WAF controls at the deployment edge before public launch; do not trust arbitrary forwarded-IP headers from the internet.
- Customer and order PII has no automated retention, export, or deletion workflow. Approve a retention policy and implement it before accepting real customer data.
- The catalog has no stock model, inventory reservation, or product deactivation state. Do not enable COD until the owner has a reliable fulfillment/stock process.
- Google/Facebook OAuth, production Resend inbox delivery, secure cookie behavior behind the selected proxy, and production CSP reporting have not been verified against real production credentials/domains.
- The CSP forces dynamic rendering through the root layout. Preserve that behavior if keeping nonce enforcement; do not remove the request-time header read without replacing nonce propagation and its browser tests.

## Incident hygiene

Never log authentication tokens, full customer addresses, phone numbers, email payloads, or API keys. The order email code logs provider error codes only. Rotate any credential that was exposed outside its secret manager and remove it from deployment history where appropriate.
