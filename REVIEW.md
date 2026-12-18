# SUMU SHOP full project audit

Audit date: 2026-12-19. Scope: source tree, Next.js 16 App Router, client/server boundaries, checkout and authentication, Prisma schema/migrations, catalog, customer profile, email, metadata/crawlers, CI, environment examples, dependencies, and responsive browser flows.

## Critical

### The catalog is illustrative and has no inventory authority

- **Affected area:** product listing, pricing, checkout, fulfillment, admin.
- **Finding:** `data/products.ts` contains 14 sample items, prices, categories, and brands. There is no database Product/Category/Brand model, SKU, stock, variant, archive/visibility, inventory reservation, or admin dashboard. Orders can therefore reflect demo data and cannot prevent overselling from an authoritative stock count.
- **Implemented safeguard:** production orders now require both `CATALOG_APPROVED=true` and `COD_ORDERS_ENABLED=true`. While catalog approval is off, metadata is noindex, `robots.txt` disallows crawling, and the sitemap is empty. Static data is checked for duplicate IDs/slugs, invalid prices/discounts, missing content, unknown categories, and non-local image paths.
- **Validation:** production browser checkout passed against the isolated demo database with the gates enabled for test only. The default production configuration remains blocked.
- **Remaining production action:** implement persistent catalog and inventory with stock reservation/transactions, archive behavior, admin authorization and UI; replace all sample data; test concurrent last-item checkout. Do not enable orders until then.

### Admin operations do not exist

- **Affected area:** product and inventory management, order status, customer support, store settings.
- **Finding:** there is no `/admin` route, admin role, management action, or server authorization model. Customer accounts must never be granted order/customer administration by a frontend-only check.
- **Implemented fix:** none; no unsafe admin surface was introduced over the static catalog.
- **Validation:** source tree and route list inspected; no admin route or role model exists.
- **Remaining production action:** implement server-side roles/authorization first, then product/category/brand/inventory/order/banner/settings operations with audit logs and tests.

## High

### Checkout replay could create duplicate orders

- **Affected area:** COD order creation and email delivery.
- **Finding:** repeated Server Action submissions had no stable request identity.
- **Fix:** added a UUID v4 `requestKey`, unique nullable `Order.checkoutKey`, matching-snapshot checks, and retry handling that returns the existing order instead of creating another. Replay responses use the persisted subtotal, so an open checkout cannot show a newer catalog price for an already committed order.
- **Validation:** Prisma migration applied to an isolated SQLite database; guest COD browser flow passed. A direct high-concurrency duplicate-submit test remains to be added.

### The app had no application security headers/CSP

- **Affected area:** every rendered page and browser-loaded asset.
- **Fix:** added nonce CSP via Next.js 16 `proxy.ts`, request-time header access in the root layout, HSTS in production, MIME/frame/referrer/permissions headers, and CSP console assertions.
- **Validation:** browser test verified each response has a distinct nonce, nonce appears in rendered HTML, expected headers are present, and no CSP violations occur across the route sweep.
- **Tradeoff:** nonce propagation requires dynamic rendering. All application pages now render per request rather than being prerendered. Measure this against production hosting traffic and preserve nonce correctness if optimizing caching.

### Customer address fields were temporary browser state

- **Affected area:** profile and checkout.
- **Fix:** added nullable User fields for phone/district/area/address, authenticated server-side validation and persistence, profile form status/error states, checkout prefill, and an additive migration.
- **Validation:** migration applied to isolated SQLite; lint/typecheck/build passed. An authenticated browser save flow was not available because OAuth was not configured for this local audit.

### Rate limiting had no source-IP protection and expired rows could accumulate

- **Affected area:** email login and order attempts.
- **Fix:** expired email-HMAC rate-limit rows are now pruned globally and indexed by creation time; production fails closed when rate-limit storage or the HMAC secret is missing.
- **Validation:** schema validates and the cleanup index migration is applied in isolated database verification.
- **Remaining production action:** add trusted edge/IP abuse controls. The current app limit is keyed by email and is disabled in development.

### Customer policies and contact data are not launch-ready

- **Affected area:** privacy, terms, delivery/returns, customer support.
- **Finding:** policy routes are placeholders and the WhatsApp number is a placeholder (`8801XXXXXXXXX`, which hides its link). Retention/export/deletion processes are absent.
- **Implemented safeguard:** production catalog/order gates remain disabled by default; incomplete policy routes are marked noindex.
- **Validation:** route behavior and `.env.example` reviewed.
- **Remaining production action:** publish owner-approved policy text, verify contact channels and delivery charges/coverage, and implement approved customer data retention and deletion procedures.

## Medium

### Product metadata and crawler controls were incomplete

- **Affected area:** search previews and catalog indexing.
- **Fix:** added dynamic titles/descriptions/canonical links for products, categories, and brands, root Open Graph/Twitter defaults, `/robots.txt`, and `/sitemap.xml`. Account, cart, login, and checkout pages are noindex.
- **Validation:** browser test checks robots and sitemap responses; build generated both metadata routes.
- **Remaining production action:** set `SITE_URL` to the real HTTPS domain and replace demo data before enabling indexing. Product JSON-LD and approved real product availability are not implemented.

### No production readiness endpoint

- **Affected area:** host health/readiness checks.
- **Fix:** added `/api/health`, which checks database connectivity and returns a generic 503 without database details on failure.
- **Validation:** Playwright test returned 200 with `Cache-Control: no-store` against the isolated database.
- **Remaining production action:** add real monitoring, logs, alerts, and backup/restore operations; this endpoint covers database readiness only.

### Product browsing has limited scale features

- **Affected area:** shop filters and catalog management.
- **Finding:** text search and offer/category navigation exist, but brand/price filters, sort controls, pagination, SKU, and variants do not. This is acceptable only for the small illustrative catalog.
- **Implemented fix:** catalog invariants are checked centrally; no unsupported filters or stock claims were added.
- **Remaining production action:** add server-side query/filter/pagination after the catalog moves to persistent storage.

## Low / Improvements

- Added a standard `npm test` alias for Playwright and expanded responsive coverage from four to eight widths.
- CI runs install, Prisma migrations, lint, production build, typecheck, Chromium tests, and report upload. It is CI only; no production deploy is configured.
- Production dependency audit reported zero known vulnerabilities on 2026-12-19. Re-run before release because advisory data changes.
- Browser testing used Chromium only. Firefox/WebKit, screen readers, real OAuth providers, real Resend inbox delivery, production DNS, production database backups, and load/concurrency testing are not verified.

## Validation record

### Completed during this audit

- `npm run lint` — passed after implementation.
- `npm run typecheck` — passed after implementation.
- `npx prisma validate` — passed.
- `npx prisma migrate deploy` — all four migrations applied to a fresh isolated SQLite test database. The two additive latest migrations were also applied to the verified workspace-local development database; no records were read or printed.
- `npm run build` — passed using isolated `.next-audit` output and test-only approval flags. The final build reports all application routes as dynamic because nonce propagation reads request headers in the root layout.
- Final production build passed; its TypeScript phase completed in 14.6 seconds. Standalone `npm run typecheck` also passed.
- `npm run lint` — passed after excluding generated `.next-audit` build output. The first lint attempt incorrectly scanned generated bundles and was fixed by adding that folder to ESLint's global ignores.
- `npm audit --audit-level=moderate` — 0 known vulnerabilities across production and development dependencies on 2026-12-19.
- Playwright Chromium suite — 10 passed at 320, 375, 390, 430, 768, 1024, 1280, and 1440 pixels. Coverage includes route status/overflow/JS/CSP checks, security headers/nonces, crawler routes, database health, sliders, search, favorites, cart behavior, guest COD checkout, and order receipt. Run time was 4.1 minutes against an isolated production build/database with external email disabled.
- Local development server — `http://localhost:4001/api/health` returned HTTP 200 `{"status":"ok"}` after applying the additive migration.

## Production tasks that remain

1. Replace the demo catalog with owner-approved products, images, SKUs/variants, actual prices, and inventory; implement a server-side admin and fulfillment workflow.
2. Configure production domain, OAuth apps/callbacks, verified Resend sender/DNS, WhatsApp number, and `SITE_URL`.
3. Select durable production database storage, apply reviewed migrations, and prove backup restoration.
4. Publish privacy/terms/delivery/returns policies and approve retention/deletion rules.
5. Add trusted IP abuse controls, monitoring, structured logs, error alerting, and load/concurrency tests.
6. Verify production CSP/OAuth/email flows and perform accessible multi-browser tests.
7. Keep production COD and indexing flags disabled until all applicable launch requirements are complete.
