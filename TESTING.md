# Testing and verification

## Local checks

```powershell
npm ci
npm run db:generate
npm run lint
npm run typecheck
npx prisma validate --schema prisma/schema.prisma
$env:PRISMA_PROVIDER = 'postgresql'
npx prisma validate --schema prisma/schema.postgresql.prisma
$env:PRISMA_PROVIDER = 'sqlite'
```

Use a disposable or explicitly selected non-production DB for the following data-changing checks:

```powershell
$env:DATABASE_URL = 'file:./prisma/review-preserve.db'
$env:DIRECT_URL = 'file:./prisma/review-preserve.db'
npx prisma migrate deploy
$env:ALLOW_DEMO_SEED = 'true'
npm run db:seed
npm run test:inventory
```

`test:inventory` temporarily sets one seeded item's quantity to 1, submits two concurrent conditional decrements, asserts exactly one reservation succeeds and stock is 0, then restores the original count in `finally`. Never run it against production.

## Playwright

```powershell
npm test
```

`npm run user:test` starts the storefront browser suite on port 4001. It covers 320, 375, 390, 430, 768, 1024, 1280, and 1440 pixel viewports; public/private routes, storefront `/admin` absence, overflow, browser errors, CSP/header/crawler behavior, health, sliders, search, favorites, cart, and a guest COD order with cart cleanup. `npm test` is a root shortcut for this suite.

Run `npm run admin:build` then `npm run admin:test` for the separate project in `admin/` on port 4002. Its browser suite checks standalone login/layout, anonymous workspace protection, health/robots, and responsive login at 320, 390, 768, 1024, and 1440 pixels. Authenticated Admin CRUD, CUSTOMER-role action denial, saved-address CRUD, OAuth callbacks, live email delivery, and full checkout race conditions still need staging coverage. Firefox/WebKit and screen-reader testing have not been run.

## CI

`.github/workflows/ci.yml` uses a disposable SQLite database and non-production credentials. It runs `npm ci` (including Prisma schema sync/client generation), migrations, demo seed, inventory concurrency check, lint, production build, typecheck, Chromium install, Playwright, and report upload. It does not run production deployment or consume production secrets.

## Latest verification record

On 2026-12-19, after moving each application into its own project folder:

- `npm ci --ignore-scripts --offline`, `npm run postinstall`, root `npm run lint`, and root `npm run typecheck`: passed. Root lint/typecheck cover both `user/` and `admin/` workspaces.
- SQLite and PostgreSQL Prisma schema validation: passed. PostgreSQL validation used a placeholder local URL and did not connect to a database.
- `npm run user:build` and `npm run admin:build`: passed with an isolated SQLite test database.
- Storefront Playwright: 13 passed, including responsive routes, checkout/cart cleanup, and the storefront `/admin` 404 check.
- Admin Playwright: 4 passed, including standalone login/layout, unauthenticated route protection, health/robots, and responsive widths.
- `npm run test:inventory`: passed; only one concurrent request reserved the seeded final item.
- Root `npm run db:seed` with the isolated SQLite URL: passed and seeded demo records through the moved `user/` data and Prisma modules.
- `npm audit --audit-level=moderate`: 0 known vulnerabilities at the time run.
- After workspace dependency cleanup, lint, typecheck, both production builds, SQLite/PostgreSQL Prisma validation, and dependency audit passed again. The isolated SQLite migration/seed and inventory concurrency check passed; Playwright passed 13/13 storefront tests and 4/4 Admin tests using the installed Chrome executable.
- Both dev apps returned HTTP 200 at their own health/login routes; storefront `/admin` returned 404. They both accessed the same isolated SQLite file via the root-relative URL mapping.
- Browser tests used installed Chrome through `PLAYWRIGHT_CHROMIUM_EXECUTABLE`; Firefox and WebKit were not run.
- A Knip unused-file scan could not run because Windows Application Control blocked its OXC native parser. ESLint/typecheck passed, and dependency-scan findings were checked against CSS/config use before removing only confirmed unused direct dependencies.
- Live PostgreSQL migration, authenticated Admin CRUD, OAuth callbacks, and real email delivery remain unverified.
