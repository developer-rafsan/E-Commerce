# SUMU SHOP project conventions

## Product goals

- Bangladesh-focused, Bangla-first ecommerce; format customer prices in BDT.
- Support product discovery, categories, brands, favorites, local cart, customer profiles, COD checkout, and admin operations.
- Online payments are out of scope until a provider and requirements are approved.
- The seeded catalog is illustrative. Never describe demo prices, inventory, policies, promotions, reviews, or delivery coverage as real.

## Stack and conventions

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Swiper, React Icons, Auth.js, Prisma 7.
- Keep Server Components by default. Every Server Action must re-check session/role, validate inputs, and scope records by authenticated user or authorized role.
- Use Tailwind utilities and stable BEM-like `data-component` identifiers. Avoid unrelated CSS or component rewrites.
- Use semantic HTML, accessible labels, keyboard focus, and Bangla-friendly text and font rendering.
- Read the installed Next.js guide in `node_modules/next/dist/docs/` before using unfamiliar or changed Next.js APIs.

## Security and data integrity

- Never trust browser prices, discounts, stock, delivery fees, totals, order status, or identity claims. Recalculate on the server.
- Use Prisma transactions for checkout, inventory reservations, address defaults, and status changes. Preserve immutable order-item snapshots.
- The storefront and Admin are separate projects in `user/` and `admin/`, running on ports 4001 and 4002. They share the database contract only; Admin has a separate login, session secret, cookies, and layout. Keep Admin routes out of `user/`.
- Protect Admin pages and mutations using server-side database role checks. Frontend visibility is not authorization.
- Keep environment secrets server-only. Never print or commit secrets, session tokens, customer data, SQLite files, or planning artifacts.
- Keep `CATALOG_APPROVED` and `COD_ORDERS_ENABLED` false until the owner approves actual products, prices, fulfillment, contact channels, delivery rules, and policy text.
- Production rate limiting requires a trusted proxy that overwrites `x-real-ip`; never trust a client-supplied forwarding header without proxy configuration.

## Database and product behavior

- Local development uses SQLite. Production on Vercel requires hosted PostgreSQL. Keep `prisma/schema.prisma` and `prisma/schema.postgresql.prisma` aligned using `npm run db:sync-schemas`.
- Use additive migrations and verify data preservation before changing existing records. SQLite migrations live in `prisma/migrations`; PostgreSQL migrations live in `prisma/migrations-postgresql`.
- `npm run db:seed` creates demo content only and must never be allowed in production.
- Product variants and image uploads are not implemented. Product images in the Admin editor must reference existing safe files under `user/public/images/products`.

## Useful checks

```powershell
npm run lint
npm run typecheck
npm run user:build
npx prisma validate --schema prisma/schema.prisma
npm run test:inventory
npm test
npm run admin:lint
npm run admin:typecheck
npm run admin:build
npm run admin:test
```

Review `ARCHITECTURE.md`, `API.md`, `SECURITY.md`, `TESTING.md`, `DEPLOYMENT.md`, and `REVIEW.md` for current behavior and launch blockers. Do not claim production readiness without live-provider verification and owner approval.
