# SUMU SHOP

Bangladesh-focused, Bangla-first ecommerce storefront built with Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Swiper, Auth.js, and Prisma 7. The initial fulfillment method is Cash on Delivery; direct online payments are not implemented.

## Current readiness

Catalog, inventory, checkout, customer accounts, admin operations, and order-status history are database-backed. Local development uses SQLite; production is designed for hosted PostgreSQL. The database is seeded with illustrative demo products only. `CATALOG_APPROVED` and `COD_ORDERS_ENABLED` remain disabled by default, so production orders and catalog indexing are gated until the owner approves real product data, support details, delivery rules, policies, and operations. Production OAuth, email delivery, PostgreSQL migrations, monitoring, and backup restoration have not been verified with live services.

## Local setup (PowerShell)

```powershell
npm ci
Copy-Item .env.example .env.local
npx auth secret
```

Put the generated value in the ignored `.env.local`, keep SQLite selected, then run:

```powershell
npm run db:migrate
$env:ALLOW_DEMO_SEED = 'true'
npm run db:seed
npm run dev
```

The storefront uses port `4001`: <http://localhost:4001>. The seed command is allowed only outside production, and its sample products and generic 70 BDT delivery rule are demo content. It preserves existing inventory and delivery rules. Do not treat seeded values as real store data.

## Storefront and operations

- Storefront routes: `/`, `/shop`, `/categories`, `/categories/[slug]`, `/brands`, `/brands/[name]`, `/product/[slug]`, `/cart`, `/favorites`, `/checkout`.
- Customer routes: `/login`, `/profile`; profile access is server-protected and profile mutations are scoped to the session user.
- Admin routes: `/admin` with product, category, brand, inventory, order, customer, and delivery-rule management. Actions check database roles on the server.
- Health and catalog endpoints: `/api/health`, `/api/catalog`.
- Policies: `/privacy`, `/terms`, `/delivery-returns`. These are structured drafts and require owner review before publication.
- Robots and sitemap: `/robots.txt`, `/sitemap.xml`. Indexing depends on catalog approval.

## Catalog and order behavior

Products, categories, brands, images, current prices, inventory, delivery rules, orders, order items, status history, audit events, and order-email delivery records live in Prisma. The admin UI supports optional unique SKU, one primary image from the existing public product image directory, one primary category plus additional categories, and DRAFT/ACTIVE/INACTIVE/ARCHIVED states. Product variants and remote image uploads are not supported because the current business requirements do not define them.

Shop search, category/brand/price/stock/sale filters, sorting, and pagination execute on the server. The browser cart/favorites are convenience state in local storage; checkout re-reads active product prices and stock from the database, calculates delivery from active rules, and atomically creates order snapshots while decrementing stock. A request key prevents a retry from creating a second order. Successful checkout removes purchased product IDs from local cart state. COD is the only order payment method.

Order lifecycle: `PLACED → CONFIRMED → PROCESSING → SHIPPED → DELIVERED`, with allowed cancellation/return transitions enforced by server actions. Status changes and stock restoration on pre-shipment cancellation are transactional. Email failure does not roll back a saved order.

## Database commands

```powershell
npm run db:generate
npm run db:migrate
npm run db:seed       # demo data only; requires ALLOW_DEMO_SEED=true
npm run test:inventory # use only an isolated non-production database
```

Local SQLite migrations are in `prisma/migrations/`. Fresh PostgreSQL installations use `prisma/migrations-postgresql/`; set `PRISMA_PROVIDER=postgresql` before Prisma generation/build/migration and configure both runtime `DATABASE_URL` and direct migration `DIRECT_URL`. `scripts/sync-prisma-schemas.mjs` keeps the provider-specific Prisma schemas aligned. The PostgreSQL SQL has been generated and validated, but not run against a live PostgreSQL service.

## Validation

```powershell
npm run lint
npm run typecheck
npx prisma validate --schema prisma/schema.prisma
$env:PRISMA_PROVIDER = 'postgresql'
npx prisma validate --schema prisma/schema.postgresql.prisma
$env:PRISMA_PROVIDER = 'sqlite'
npm run test:inventory
npm test
npm run build -- --webpack
npm audit --audit-level=moderate
```

Playwright tests run a production build on port 4001 and use CI-only rate-limit bypass with external email delivery disabled. Chromium is required. If its managed executable is unavailable, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to a compatible Chrome executable. Firefox, WebKit, real OAuth callbacks, and live email delivery are not covered by the local suite.

## Environment and deployment

See `.env.example` for variable names and `DEPLOYMENT.md` for production setup. A Vercel runtime rejects SQLite and requires PostgreSQL. Never commit `.env.local`, production secrets, customer databases, or order data. Do not set the production gates until every launch condition in `DEPLOYMENT.md` is complete.

## Project documentation

- `AGENT.md` — coding and store conventions
- `AGENTS.md` — repository instructions and installed Next.js requirements
- `ARCHITECTURE.md` — application and data model
- `API.md` — route handlers and server actions
- `SECURITY.md` — implemented controls and assumptions
- `TESTING.md` — local and CI verification
- `DEPLOYMENT.md` — database, Vercel, backup, and launch checklist
- `CHANGELOG.md` — implementation history
- `REVIEW.md` — findings, fixes, verification, and blockers
- `SUMU-SHOP-PLANNING/` — local design artifacts; intentionally excluded from Git
