# SUMU SHOP Admin

This folder is the separate Admin Next.js project. It runs on port `4002` and has its own login, Auth.js secret/cookies, dashboard, product and inventory tools, order operations, styles, and routes. It has no connection to the storefront UI and reads/writes the shared root Prisma database.

From the repository root, run `npm run admin:dev`; from this folder, run `npm run dev`. The login page is `/login`. Only accounts with the `ADMIN`, `SUPER_ADMIN`, or `MANAGER` database role can enter the workspace. Both commands load the ignored repository-root `.env.local`.

Build and verify with `npm run admin:build`, `npm run admin:lint`, `npm run admin:typecheck`, and `npm run admin:test` from the repository root.
