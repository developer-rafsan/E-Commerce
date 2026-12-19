# SUMU SHOP production readiness review

Review date: 2026-12-19. This review records the current code, local SQLite state, validation performed, and production blockers. “Implemented” means source code exists; it does not imply real services/catalog content have been verified.

## Admin app separation update

The customer app now lives in `user/`; Admin lives in the separate `admin/` project folder and runs on port 4002 (`/login`). The storefront's previous `/admin` routes and server actions have been removed; `/admin` on port 4001 returns 404. Admin has an independent login page, Auth.js secret/cookie names, eight-hour sessions, role-gated layout/actions, CSP, and security headers. Both apps use the root Prisma database so catalog and order changes appear in the storefront. Admin production OAuth and deployment callbacks still require separate provider configuration.

### Admin separation validation (2026-12-19)

- **Implemented:** separate `user/` and `admin/` project folders with their own manifests, Next.js configs, dependencies, routes, components, and runners. Root workspace scripts build/test each independently; Admin uses port 4002, its own login/session/cookies and standalone layout. Both access the shared root Prisma database. CI builds and tests both apps. Admin mutations check the database role server-side; unauthenticated Admin requests go to `/login`.
- **Validation:** `npm ci --ignore-scripts --offline` and root `npm run postinstall` passed; root lint/typecheck passed for both workspaces; both production builds passed; SQLite and PostgreSQL Prisma schemas validated; isolated database seed and inventory concurrency check passed; storefront Chromium suite passed 13/13; Admin Chromium suite passed 4/4; dependency audit reported zero known vulnerabilities. Starting `npm run dev` inside each folder produced working 4001/4002 servers; both health routes and Admin login returned HTTP 200; storefront `/admin` returned 404.
- **Remaining:** live OAuth callbacks require the Admin URL registered separately with Google/Meta; authenticated Admin CRUD and CUSTOMER-role mutation denial need staging-account coverage. Production still requires hosted PostgreSQL and owner credentials. The two app folders are separate projects in one repository and share the database schema/client and data only.

## Critical

### Owner-approved live catalog is not present

- **Affected feature / root cause:** product listing, pricing, brand/category merchandising, stock, order fulfillment. The repository's 14 products, 10 categories, 5 brands, images, prices, and inventory are illustrative demo seed content; no owner-supplied production catalog was provided.
- **Implemented fix:** storefront reads products/categories/brands from Prisma. Admin can create/update/archive products, manage status, prices, sale price, unique optional SKU, categories, brand, one primary local image, and inventory. Server-side search, filters, sorting, pagination, active-state enforcement, and current-price metadata are implemented. Production checkout and indexing remain behind `COD_ORDERS_ENABLED` and `CATALOG_APPROVED`.
- **Validation:** seeded an isolated SQLite DB and local dev DB; catalog routes and product/shop checkout flow passed Chromium tests. Invalid/inactive products are excluded by server queries and checkout validation.
- **Status / remaining action:** partially fixed technically; real catalog data is blocked on owner. Replace demo records and approve content/prices/images/SKUs/stock before enabling either gate.

### No production PostgreSQL service or proven migration exists

- **Affected feature / root cause:** persistence, orders, accounts, inventory, admin. Production database host and credentials are not configured.
- **Implemented fix:** provider-specific Prisma schemas/configuration and a fresh PostgreSQL initial migration were added. Vercel runtime refuses SQLite. Local SQLite migrations are additive; local migration and a legacy-row fixture check completed without dropping user/order/item rows.
- **Validation:** SQLite and PostgreSQL schemas validate; all 8 SQLite migrations deployed locally and to an isolated test DB. PostgreSQL SQL was generated and schema-validated only.
- **Status / remaining action:** production blocked. Provision hosted PostgreSQL, review/apply migration against a clean staging database, plan any data import, verify connection limits, and rehearse backup/restore before launch.

### COD launch conditions are deliberately closed

- **Affected feature / root cause:** customer order submission. Real inventory, delivery rules, contacts, policies, and fulfillment have not been confirmed.
- **Implemented fix:** production `createCodOrder` rejects requests unless both `COD_ORDERS_ENABLED=true` and `CATALOG_APPROVED=true`. Crawler indexing/sitemap are gated. Defaults remain false. Demo seeding refuses production.
- **Validation:** production build and isolated checkout flow pass with test-only flags; default config remains disabled.
- **Status / remaining action:** correctly blocked. Do not open orders until the checklist in `DEPLOYMENT.md` is completed and owner-approved.

## High

### Production OAuth, passwordless login, and email delivery are unverified

- **Affected feature / root cause:** sign-in, account linking, order/status email. A local Google callback previously exposed an existing-account collision, which is now handled for Google-verified email. The latest local attempt then failed before callback because this machine could not resolve `accounts.google.com` or `oauth2.googleapis.com`. Production callback/domain settings and real Resend delivery remain unverified; Facebook credentials are not configured here.
- **Implemented fix:** Google/Facebook/Resend providers are environment-gated. Google account linking is enabled only after the sign-in callback verifies Google's `email_verified` assertion; Facebook linking remains conservative. The login page explains an existing-account collision. Email sign-in, order confirmation, order-status templates, idempotency keys, failure recording, profile confirmation retry, and generic user-facing failures exist. Email failure does not roll back committed orders.
- **Validation:** reproduced the local `OAuthAccountNotLinked` callback for an existing email; the verified-email linking guard typechecks. DNS lookup failed for both Google OAuth hosts. Targeted browser tests pass for the existing-account and provider-connection messages. Full external Google/Meta flows are not mocked by the E2E suite.
- **Status / remaining action:** local Google sign-in remains blocked until this machine can resolve and reach Google's OAuth endpoints. After network/DNS is restored, retest the Google callback and account linking. Production callback URLs and verified sender DNS still require setup; status-email retry UI is not implemented.

### Trusted proxy configuration is required for production rate limits

- **Affected feature / root cause:** passwordless requests, OAuth starts, and checkout abuse. A backend cannot safely derive a client IP from arbitrary forwarding headers.
- **Implemented fix:** rolling 10-minute HMAC limits are 3 per identity and 12 per IP; no raw email/IP is stored. Only validated `x-real-ip` is used when `TRUST_PROXY_IP_HEADERS=true`. Production fails closed if trusted IP context or required DB/secret is missing. Test bypass is limited to CI.
- **Validation:** implementation typechecks/lints; CI and browser flows use the isolated test bypass. No live-edge test was possible.
- **Status / remaining action:** set the flag only behind a proxy that overwrites `x-real-ip`; verify Vercel/proxy behavior in staging. For higher traffic, replace database attempt rows with shared edge/Redis rate limiting.

### Monitoring, alerts, and backup automation are not configured

- **Affected feature / root cause:** incident response and disaster recovery. No production provider/credentials were supplied.
- **Implemented fix:** JSON structured server logs for catalog/DB, checkout, email, admin mutations, profile address updates, and rate-limit failures; `/api/health` checks DB readiness without exposing details. A PostgreSQL backup and isolated-restore runbook is documented.
- **Validation:** health route returns expected response in browser tests; logs exclude common PII/secret context keys. No production monitoring or backup service was configured or restored.
- **Status / remaining action:** owner/hosting setup required. Select error monitoring/log sink, alerts, managed backup/PITR retention, and run a restore rehearsal before orders.

### Privacy retention and account deletion workflow is incomplete

- **Affected feature / root cause:** customer accounts, addresses, and historical orders. Address deletion exists, but no account deletion/export request workflow or approved retention schedule exists.
- **Implemented fix:** customers can add/edit/set-default/remove only their own saved addresses. Orders retain independent address/product snapshots for history; policy pages disclose this as a draft.
- **Validation:** server actions verify session user ID and address ownership; types/lint/build pass. Authenticated browser tests were not available.
- **Status / remaining action:** approve retention and deletion rules. Implement an owner-reviewed request/processing workflow without deleting required order/accounting records.

### Legal and fulfillment policy copy still needs owner approval

- **Affected feature / root cause:** Privacy, Terms, Delivery, Return/Refund pages and displayed commitments. Actual delivery coverage/timing/refund rules were not provided.
- **Implemented fix:** created structured Bangla draft sections with explicit owner-approval notice and no invented return periods, delivery promises, or refunds. Policy pages are noindex.
- **Validation:** policy routes passed the public route sweep.
- **Status / remaining action:** obtain and publish owner-approved business/legal text and contacts; only then decide indexing.

### Admin owner identity and real operational access are not verified

- **Affected feature / root cause:** admin data and operations. Production owner setup and authenticated production access have not been verified.
- **Implemented fix:** database role checks protect admin layout and each server action. Admin pages manage products, categories, brands, inventory, orders/status, customers, and delivery rules. Admin bootstrap requires a pre-existing verified user and records an audit event.
- **Validation:** a local verified account was promoted to ADMIN; build/typecheck/lint passed; browser tests cover unauthenticated redirects and same-origin login return paths. Authenticated admin access and CUSTOMER-role mutation denial are not browser-tested.
- **Status / remaining action:** production still needs its own verified owner account promotion and staging checks for CUSTOMER denial/admin access; keep `ADMIN_BOOTSTRAP_ENABLED` off outside a controlled one-time bootstrap.

## Medium

### PostgreSQL transaction behavior and full checkout races remain untested against PostgreSQL

- **Affected feature / root cause:** stock reservation, idempotency, concurrent requests. No PostgreSQL server was available.
- **Implemented fix:** serializable checkout transaction, conditional stock compare/decrement, unique order request key/order number, and transactionally recorded order/item/status rows. Cancellation restores inventory before shipment.
- **Validation:** isolated SQLite concurrency test issued two competing decrements against one item and exactly one succeeded; checkout E2E passed. PostgreSQL schema validates.
- **Status / remaining action:** run actual duplicate checkout, last-item stock, status transition, and rollback concurrency cases against staging PostgreSQL.

### Some product operations remain intentionally limited

- **Affected feature / root cause:** catalog content administration. No approved variant requirements or upload provider were supplied.
- **Implemented fix:** database supports product images and additional categories; Admin safely selects an existing primary image from `user/public/images/products`, validates regular/sale price, status, category/brand, SKU, and stock. Product variants and image upload/object storage are not added.
- **Validation:** product routes/admin pages compile and build; only public catalog/search and checkout paths are in E2E coverage.
- **Status / remaining action:** supply real image storage and variant requirements if the catalog needs galleries/color/size inventory. Admin currently edits a single primary image; product list pagination/date filters are not complete.

### Cart and favorites are local browser convenience data

- **Affected feature / root cause:** cross-device persistence. Cart/favorites are stored in local storage and are not synchronized to accounts.
- **Implemented fix:** API hydrates only active DB product IDs; checkout revalidates every ID, price, stock, and quantity. Purchased item IDs are removed after successful order.
- **Validation:** browser flow covers add/favorite/cart and verifies ordered product removal.
- **Status / remaining action:** decide whether cross-device server-side carts are a business requirement; current local-only behavior is documented.

### Store operations need staging/user-flow validation

- **Affected feature / root cause:** admin status, inventory, profile addresses, OAuth, and operational emails. Browser suite focuses on public storefront and guest COD flow.
- **Implemented fix:** admin actions are server-role-guarded and status/inventory operations use transactions; customer address actions scope by user ID.
- **Validation:** lint/typecheck/build and stock compare/decrement pass; authenticated admin/address E2E tests are absent.
- **Status / remaining action:** add staging E2E for authorization denial, product/category/brand CRUD, admin order transitions/cancel restoration, profile address CRUD, email retry, and duplicate submission.

### CSP nonce requires dynamic rendering

- **Affected feature / root cause:** route caching and potential server work at scale. Nonce propagation reads request headers in the root layout.
- **Implemented fix:** nonce CSP and security headers remain enforced; no caching tradeoff was weakened.
- **Validation:** browser tests verify nonce freshness/rendering, headers, and CSP console behavior; production build succeeds.
- **Status / remaining action:** measure Core Web Vitals and server costs on the chosen host; retain nonce security if changing render/cache boundaries.

## Low / improvement

### Variant model, reviews, payment gateway, and media hosting are out of scope

- **Affected feature:** product selection, reviews, online payment, image operations.
- **Root cause:** no business requirements or providers were supplied, and direct payments were explicitly excluded.
- **Implemented fix:** no fabricated reviews or ratings are emitted. Images use existing public files; checkout is COD only.
- **Validation:** Product JSON-LD is generated from stored name/image/description/price/currency/availability without review markup.
- **Remaining action:** scope these separately only if the owner requests them.

### Browser/accessibility coverage is limited to Chromium

- **Affected feature:** browser differences and assistive technology. Only Chromium is installed/run locally.
- **Implemented fix:** semantic controls, labels, focus styles, keyboard tab navigation, accessible route/dialog behavior, and responsive viewport checks exist.
- **Validation:** 10 Chromium Playwright tests passed at 320, 375, 390, 430, 768, 1024, 1280, and 1440 pixels.
- **Remaining action:** run Firefox/WebKit, screen-reader and keyboard-only audits on staging.

## Validation record

- `npm run lint` — passed after implementation.
- `npm run typecheck` — passed after implementation.
- `npx prisma validate --schema prisma/schema.prisma` — passed.
- `npx prisma validate --schema prisma/schema.postgresql.prisma` — passed.
- `npx prisma migrate deploy` — all SQLite migrations applied to isolated and local development DBs; additive migration fixture retained a pre-existing user, order, and item snapshot.
- `npm run db:seed` — completed on isolated and local development DBs; inserted illustrative demo content and preserved inventory/delivery rules.
- `npm run test:inventory` — passed; one of two concurrent requests reserved the seeded final item; original stock was restored.
- `npm run build -- --webpack` using isolated `.next-audit` output — passed after the final logger implementation. All app routes compiled.
- `npm run test:e2e` — 10/10 Chromium tests passed after the final logger implementation. A targeted shopping-flow rerun also passed after adding the anonymous `/admin` redirect assertion. Coverage includes eight viewport sizes, route/overflow/CSP checks, robots/sitemap/health, sliders/search/favorites/cart, guest COD checkout, and purchased cart-item removal. Resend was disabled in the test server.
- `npm audit --audit-level=moderate` — 0 known vulnerabilities when run against the current lockfile.
- PostgreSQL migration execution, real OAuth, real Resend inbox delivery, production DNS, production monitoring, production backup, and restore rehearsal — not verified; the required external services/credentials are not configured.

## Launch blockers

1. Owner-approved real product catalog, prices, images/SKUs, and inventory.
2. Hosted PostgreSQL, staging migration/integration tests, and backup plus restore proof.
3. Verified owner admin account and admin authorization/fulfillment exercises.
4. Final contact details, delivery rules, legal/business policy text, and privacy retention process.
5. Production Google/Meta/Resend configuration, trusted proxy IP verification, monitoring/alerts, and cross-browser staging tests.
6. Keep `COD_ORDERS_ENABLED` and `CATALOG_APPROVED` false until all applicable launch checklist conditions pass.
