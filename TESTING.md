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

Playwright starts a production build on port 4001 unless `PLAYWRIGHT_BASE_URL` points to an external test server. The test server sets a CI-only rate-limit bypass and blanks Resend configuration so it cannot send external emails. It uses Chromium; if needed set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to a compatible installed Chrome executable. The suite covers 320, 375, 390, 430, 768, 1024, 1280, and 1440 pixel viewports; public/private route status, anonymous admin redirect, overflow, browser errors, CSP/header/crawler behavior, health, sliders, search, favorites, cart, and a guest COD order with cart cleanup.

Current local browser coverage verifies that anonymous access to `/admin` redirects to login, but does not exercise authenticated admin access, CUSTOMER-role action denial, saved-address CRUD, Google/Facebook callbacks, real mailbox delivery, or full checkout race conditions. Firefox/WebKit and screen-reader testing have not been run.

## CI

`.github/workflows/ci.yml` uses a disposable SQLite database and non-production credentials. It runs `npm ci` (including Prisma schema sync/client generation), migrations, demo seed, inventory concurrency check, lint, production build, typecheck, Chromium install, Playwright, and report upload. It does not run production deployment or consume production secrets.

## Latest verification record

Record the command output in `REVIEW.md` after implementation changes. Most recent local results during this implementation:

- `npm run lint` and `npm run typecheck`: passed.
- SQLite and PostgreSQL Prisma schema validation: passed.
- SQLite migrations and guarded seed on isolated and local development databases: passed; a legacy fixture test confirmed the existing user, order, and item snapshot remained present after additive migrations.
- `npm run test:inventory`: passed; only one concurrent request reserved the seeded final item and stock was restored.
- Production build using the isolated `.next-audit` directory: passed.
- Playwright Chromium: 10 passed at the listed breakpoints; the final checkout assertion verifies purchased cart entries are removed.
- `npm audit --audit-level=moderate`: 0 known vulnerabilities at the time run.
- PostgreSQL was schema-validated only; no live service was available for migration execution.
