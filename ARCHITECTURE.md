# Architecture

## Runtime

SUMU SHOP uses Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Swiper, Auth.js, Prisma 7, and Resend. Server Components load public catalog and account data. Client Components are reserved for interactive UI such as local cart/favorites, sliders, tabs, and checkout feedback. `proxy.ts` creates per-request CSP nonces; the root layout reads request headers to attach the nonce, so app routes render dynamically rather than being statically cached.

`scripts/next-runner.mjs` binds the local dev/start server to port 4001. It uses the installed WebAssembly compiler on Windows to avoid a blocked native SWC binary. Production build uses webpack.

## Database providers and migrations

Prisma models are kept in `prisma/schema.prisma` for SQLite and `prisma/schema.postgresql.prisma` for PostgreSQL. `scripts/sync-prisma-schemas.mjs` derives the PostgreSQL schema from the SQLite schema. `prisma.config.ts` chooses the provider-specific schema/migration directory from `PRISMA_PROVIDER` or the connection URL. `lib/prisma.ts` selects the libSQL or PostgreSQL adapter; Vercel refuses SQLite because serverless SQLite files are not durable/shared.

- Local SQLite migrations: `prisma/migrations/`.
- Fresh PostgreSQL migrations: `prisma/migrations-postgresql/`, currently an initial schema migration generated from empty.
- Migrations are additive for the existing SQLite database. The production PostgreSQL migration has been validated but not applied to a live PostgreSQL service.
- Local seed: `prisma/seed.ts`, guarded by `ALLOW_DEMO_SEED=true` and production refusal. It creates illustrative categories, brands, products, image references, starting demo stock, and a clearly named local fallback delivery rule. Existing inventory and delivery rules are not overwritten.

## Domain model

- `User`, `Account`, `Session`, and `VerificationToken` support the Auth.js adapter. User roles are `CUSTOMER`, `ADMIN`, `SUPER_ADMIN`, and `MANAGER` strings; the current admin guard grants admin pages/actions to the last three roles.
- `Address` belongs to one user. Each address can be edited, removed, or selected as the default through ownership-scoped server actions. Legacy scalar delivery fields on `User` mirror the default address for existing profile/checkout behavior.
- `Category`, `Brand`, `Product`, `ProductCategory`, `ProductImage`, and `Inventory` form the database-backed catalog. A product has one required primary category and optional additional categories, one brand, and an optional unique SKU. Product states are DRAFT, ACTIVE, INACTIVE, and ARCHIVED.
- Sale price, regular price, current display price, BDT currency, and status are validated in admin actions. Checkout ignores browser prices and recalculates from database price/sale-price fields.
- Variants are not implemented because no size/color/variant inventory model has been approved. Admin image selection is restricted to existing files under `public/images/products`; remote upload/storage is not implemented.
- `DeliveryRule` supports optional district/area match, charge, free-over threshold, priority, and active state. Most-specific matching active rule is applied on the server. No match blocks the order.
- `Order` snapshots checkout values and has a unique request key/order number. `OrderItem` keeps immutable product name, slug, image, unit price, and quantity without a product foreign key so historical rows survive catalog changes.
- `Inventory` rows are authoritative. Checkout uses a serializable transaction plus conditional compare/decrement; canceled pre-shipment orders restore quantities transactionally.
- `OrderStatusHistory` tracks transitions and actor/note; `AuditLog` records admin/account operations; `EmailDelivery` records order email attempts. `OrderAttempt` stores HMAC identity/IP values for rate limiting, never raw email/IP.

## Storefront data flow

1. `lib/catalog.ts` queries only active products with active primary category and brand. Shop search, categories, brands, price/stock/sale filters, sorting, and bounded pagination are translated to Prisma queries.
2. Product detail, category/brand pages, homepage rails, shop listing, and sitemap query the database. The demo catalog is separate in `data/catalog-seed.ts`; `data/products.ts` only supplies shared types and BDT formatting.
3. Cart and favorites are local-storage convenience state. Storefront components fetch the selected IDs through `/api/catalog`; catalog totals/stock in the browser are presentation-only.
4. Checkout validates submitted customer fields and cart IDs/quantities, checks a UUID idempotency key, reads current active products and inventory, recalculates prices, resolves delivery rules, reserves stock, writes order snapshots/status history, then attempts the confirmation email.
5. Email failure does not undo a saved order. Confirmation/status email attempts are recorded and provider calls use idempotency keys. Auth.js passwordless login uses its configured Resend provider separately. `lib/logger.ts` emits structured JSON error events with safe metadata filters.

## Authentication and authorization

Auth.js uses JWT sessions with a seven-day maximum age. Google, Facebook, and email providers are enabled only when their credentials/configuration exist. Google/email verified email can associate matching guest orders; Facebook email is not assumed verified. Customer pages redirect to login, and database order queries include the session user ID. Admin layouts and every admin server action independently load and check the database role.

Admin bootstrap is an explicit CLI operation: `npm run admin:promote -- verified-account@example.com`. It requires an existing email-verified user; production also requires temporarily enabling `ADMIN_BOOTSTRAP_ENABLED`. The command writes an audit row. Do not expose this as a public route.

## Rate limits and deployment assumptions

In production, passwordless email, checkout, and OAuth initiation use a rolling ten-minute limit of three per HMAC identity and twelve per trusted IP. IP is taken only from `x-real-ip` when `TRUST_PROXY_IP_HEADERS=true`, intended for a proxy that overwrites that header (for example Vercel). Missing trust configuration fails closed in production. Playwright and local development bypass only in the test/development configuration.

## Known tradeoffs and unsupported systems

- Nonce CSP requires request-time rendering. Preserve nonce propagation or replace it with an equally tested security design before changing caching.
- Cart/favorites do not synchronize across devices or merge into a server-side account cart.
- Product variants, image uploads/object storage, real product data, category/brand SEO text, reviews, online payment, automated privacy-request processing, monitoring integration, and production backup automation are not implemented.
- Production PostgreSQL/OAuth/Resend/DNS/backup services have not been provisioned or verified.
