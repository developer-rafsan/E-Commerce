# Changelog

## 2026-12-19 — Workspace cleanup and Vercel preparation

- Removed unused direct workspace dependencies and the obsolete CI artifact that repackaged build output instead of deploying it. CI now retains reports from both app folders.
- Documented the two-project Vercel setup, including shared PostgreSQL configuration and the required source access outside each app root. Deployment credentials and project links are still pending.

## 2026-12-19 — Split Admin into its own app

- Moved the Admin dashboard, product/category/brand management, inventory, orders, customers, and delivery settings into the separate `admin/` project folder. The storefront project in `user/` no longer ships `/admin` routes or an Admin layout.
- Added independent Admin login on port 4002 with its own Auth.js secret, cookie namespace, eight-hour session, provider callback URL, database role checks, rate-limit scope, CSP, security headers, health, and robots routes.
- Both apps use the same database so catalog and order data stay synchronized. Added dedicated Admin build, lint, typecheck, promotion, and browser-test commands.
- Moved the storefront and all its routes, components, assets, scripts, tests, and Next.js configuration into `user/`. The repository root now orchestrates both projects and owns the shared Prisma schema, migrations, generated client, and workspace lockfile.

## 2026-12-19 — Verified Google account linking

- Fixed the `OAuthAccountNotLinked` loop when a Google verified email matched an existing account. Only Google profiles asserting a verified email can link automatically; other providers retain Auth.js's safe default. Added a clear login error message and browser regression coverage.
- Distinguished unavailable OAuth configuration/network errors in the login UI. Google OAuth still needs local DNS/network access to Google's endpoints for the complete flow.
- Preserved validated same-origin login callback destinations for customer sign-in; Admin uses its own callback flow.

## 2026-12-19 — Database-backed commerce implementation

- Added parallel SQLite/PostgreSQL Prisma schemas and provider-specific migration configuration; added additive catalog, inventory, order workflow, snapshot, and rate-limit migrations.
- Moved storefront category/brand/product reads to Prisma, with server-side search, filters, sorting, pagination, active-state checks, product metadata, Product JSON-LD, and sitemap data.
- Added guarded demo seeding, database-backed product/category/brand CRUD, SKU/price/image validation, inventory adjustments, delivery rules, role-protected admin pages/actions, and audit events.
- Reworked COD order creation to calculate server-side pricing/delivery, validate stock and active status, reserve stock transactionally, save immutable item snapshots/status history, and retain checkout idempotency.
- Added saved customer addresses with ownership-scoped edit/default/delete actions; added transactional order cancellation stock restoration and status email notifications.
- Added hashed identity/IP request limits, trusted proxy configuration, Vercel PostgreSQL enforcement, email delivery records, policy draft pages, and updated architecture/security/deployment/testing documentation.
- Kept catalog/checkout production gates disabled. Demo seed data is not owner-approved real catalog data.
- Validation included lint, typecheck, SQLite/PostgreSQL schema validation, build, inventory concurrency test, Chromium E2E, and dependency audit; see `REVIEW.md` for exact results and remaining verification.

## Earlier project history

See `git log --oneline` for the storefront design and earlier checkout/authentication changes.
