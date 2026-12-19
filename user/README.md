# SUMU SHOP Customer Storefront

This folder is the customer-facing Next.js project. It runs on port `4001` and owns the storefront routes, cart, checkout, customer login/profile, and public assets.

From the repository root, run `npm run user:dev`; from this folder, run `npm run dev`. Both commands load the ignored repository-root `.env.local`. The root Prisma schema, migrations, generated client, and database are shared with the separate Admin project.

Build and verify with `npm run user:build`, `npm run user:lint`, `npm run user:typecheck`, and `npm run user:test` from the repository root.
