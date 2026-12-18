# Architecture

## Application shape

SUMU SHOP uses the Next.js 16 App Router. Pages and layouts are Server Components by default. Interactive storefront state (cart, favorites, sliders, profile tabs, and checkout form state) lives in focused Client Components under `components/`. Route data is currently sourced from `data/products.ts`; the demo catalog is not database-backed.

`app/layout.tsx` owns the site shell, metadata defaults, and global providers. `proxy.ts` generates a fresh CSP nonce for document requests. The root layout reads request headers so Next.js can place that nonce on framework scripts. As a result, application pages are dynamically rendered instead of statically generated. This is the current tradeoff for the nonce CSP; review it before adding expensive server queries or high-volume traffic.

## Catalog and client state

`data/products.ts` exports products, categories, brands (derived from products), and BDT formatting. A module-load validator checks unique IDs/slugs, valid integer prices and sale prices, category references, required text, and local image paths. It does not validate inventory because no stock model exists.

`components/store-provider.tsx` stores cart/favorites in browser local storage. That data is only a UI convenience. `app/checkout/actions.ts` resolves submitted product IDs against the server-side catalog and calculates the order total from the current server price.

## Authentication and profile

`auth.ts` configures Auth.js with a Prisma adapter and JWT sessions. Providers become available only when their required settings and the database are configured. Profile routes require a server session. The customer detail action also requires the session user ID and updates only that user. OAuth email ownership rules are conservative: Google/email verification is recognized; Facebook email is not trusted as verified for attaching guest orders.

The `User` model stores optional delivery contact details. Checkout reads them only for the signed-in account and uses them as form defaults.

## Order flow

1. The checkout Server Action validates fields, a UUID v4 request key, unique product IDs, quantities, and the order total.
2. Product ID, name, slug, and unit price are snapshotted from the server catalog.
3. `Order` and nested `OrderItem` records are created atomically by Prisma. The unique nullable `checkoutKey` makes retries idempotent.
4. An order confirmation email is attempted after the database write. Email failure leaves the order committed and can be retried by an authenticated order owner.
5. An authenticated verified-email order belongs to that user. A guest order is associated only after a verified sign-in with the same email.

Delivery pricing, inventory reservation, fulfillment status administration, and customer order cancellation are not implemented.

## Data and migrations

Prisma 7 uses `prisma/schema.prisma`, `prisma.config.ts`, and the `@prisma/adapter-libsql` adapter. Local development defaults to `file:./prisma/sumu-shop.db`. `DIRECT_URL` is used for migration connections; `DATABASE_URL` is the runtime fallback. Production must use persistent managed storage with a tested backup/restore path, not an ephemeral local SQLite file.

Models currently cover Auth.js users/accounts/sessions, orders, immutable order items, and hashed email rate-limit attempts. There are no Product, Category, Brand, Inventory, AdminRole, Banner, or StoreSettings models.

## Operational routes

- `/api/auth/[...nextauth]` — Auth.js endpoints.
- `/api/health` — database readiness, with a generic 503 on failure.
- `/robots.txt` and `/sitemap.xml` — generated from the approved catalog flag and `SITE_URL`.
- Server Actions — guest COD order creation, account delivery-detail updates, and customer-owned email retry.
