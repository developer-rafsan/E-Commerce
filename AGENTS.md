# SUMU SHOP repository notes

- Read `AGENT.md` for the product, design, and code conventions before changing application code.
- The catalog is illustrative. Do not claim stock, delivery coverage, promotions, or policy terms that have not been supplied by the owner.
- Preserve both production order gates; do not enable real COD orders or indexing without owner approval of the real catalog and operating policies.
- Keep customer/order mutations in authenticated server code, validate every submitted field, and verify order ownership in the database query.
- Apply additive Prisma migrations and document operational effects. Never commit `.env.local`, credentials, customer records, SQLite databases, generated clients, or planning artifacts.
- Keep the nonce CSP propagation and its browser coverage in place. Read the installed Next.js docs in `node_modules/next/dist/docs/` before changing Next.js APIs.
- The active catalog, inventory, delivery rules, orders, addresses, status history, and admin audit events are stored in root Prisma; `user/data/catalog-seed.ts` contains demo-only seed values.
- Local development uses SQLite. Vercel production requires hosted PostgreSQL, with provider-specific migrations and schemas documented in `DEPLOYMENT.md`.
- Admin access is checked against the database role in each protected server action. Keep customer, order, and inventory mutations server-authorized.
- Product variants and uploaded image storage are intentionally unsupported until the store owner supplies those requirements.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
