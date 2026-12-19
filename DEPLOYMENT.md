# Deployment and production launch

The intended production setup uses two Vercel projects connected to this repository: `user/` for the storefront and `admin/` for the operations app. They will have separate deployment URLs and share one hosted PostgreSQL database. Vercel project connections, production database credentials, custom domains, OAuth callbacks, mail sender, monitoring, and backup schedule are not yet configured or verified.

## Database

Local development uses SQLite (`PRISMA_PROVIDER=sqlite`). Vercel sets `VERCEL=1`; the runtime intentionally throws unless `PRISMA_PROVIDER=postgresql`, because a local SQLite file is not durable/shared across serverless instances.

Production requires a hosted PostgreSQL database with TLS and a serverless-compatible connection pool. Configure:

- `PRISMA_PROVIDER=postgresql`
- `DATABASE_URL` — pooled runtime connection, if the provider offers one.
- `DIRECT_URL` — direct migration connection (or provider-approved non-pooled connection).
- `PG_POOL_MAX` — keep low for serverless instances; default is 1.

Before the first release:

1. Provision a new PostgreSQL database and retain its provider's credentials in Vercel/CI secrets.
2. Set `PRISMA_PROVIDER=postgresql` before `npm ci`/Prisma generation and build. The `postinstall` script syncs the PostgreSQL schema and generates the client from the selected schema.
3. Review `prisma/migrations-postgresql/20261219130000_init/migration.sql`. It creates the current schema from empty and is intended for a new database; it is not a data-conversion migration from SQLite.
4. From a trusted release runner with production migration variables, run `npx prisma migrate deploy`. Do not run `prisma migrate dev` in production.
5. Confirm migration status and `/api/health`; run a controlled admin/catalog read before enabling customer order gates.
6. Never copy the local demo seed into production. `prisma/seed.ts` deliberately rejects production.

SQLite migrations in `prisma/migrations/` are additive and were applied locally without dropping existing users/orders. A legacy fixture verified a pre-change user, order, and item snapshot survived. PostgreSQL SQL validates but has not been applied to a live server.

## Vercel setup

Deploy the storefront and Admin as two Vercel projects from the same Git repository, using separate project roots:

1. Import the repository twice in Vercel. Set the storefront project's Root Directory to `user/`; build with `npm run build` and assign the customer-facing domain.
2. Set the Admin project's Root Directory to `admin/`; build with `npm run build` and assign a separate operations domain. The storefront has no Admin routes.
3. In both projects, enable **Include source files outside of the Root Directory in the Build Step** so the app can read the root Prisma schema/client, shared scripts, and npm workspace lockfile. Keep one root `package-lock.json` and workspace install; do not create per-app lockfiles.
4. Configure both projects with the same hosted PostgreSQL `DATABASE_URL` and `DIRECT_URL`. Apply the database migration once from a controlled release job, not once per app build.
5. Set the storefront's own `AUTH_SECRET` and storefront-domain `AUTH_URL`. Set Admin's separate `ADMIN_AUTH_SECRET` and Admin-domain `ADMIN_AUTH_URL` (or set Admin's app-specific `AUTH_URL` to that same Admin domain). Do not reuse the storefront secret or URL for Admin. Keep OAuth/Resend variables server-only.
6. Set `TRUST_PROXY_IP_HEADERS=true` only when the platform overwrites `x-real-ip`. Configure support/contact variables on the storefront project.
7. Register provider callback URLs separately for each app and verify CSP, login, order/profile behavior, and database readiness on both deployed hosts.
8. Promote a verified owner account with `npm run admin:promote -- owner@example.com` from a controlled runner. Production requires temporarily setting `ADMIN_BOOTSTRAP_ENABLED=true`; disable it immediately after the audited one-time operation.
9. Add monitoring, managed PostgreSQL backup/PITR, alerts, and a restore rehearsal. None is configured by this repository.

## Email and OAuth setup

- Storefront callbacks: `https://<storefront-domain>/api/auth/callback/google` and `/api/auth/callback/facebook`.
- Admin callbacks: `https://<admin-domain>/api/auth/callback/google` and `/api/auth/callback/facebook`.
- Passwordless Auth.js mail uses `AUTH_RESEND_KEY` and `AUTH_RESEND_FROM`.
- Order/status messages use `RESEND_API_KEY` and `RESEND_FROM`; Admin can override with `ADMIN_RESEND_API_KEY` and `ADMIN_RESEND_FROM`. Verify the sender domain and SPF/DKIM/DMARC at Resend before delivery to real customers.
- Verify login links, order confirmation, each status email, spam placement, and a failing provider response. Credentials are not available in local verification.

## Backups and restore

No production backup is active. Enable the chosen PostgreSQL provider's automated backups/PITR and document a retention interval before accepting orders. Periodically create a portable dump from a trusted environment, keeping the file encrypted and outside Git:

```bash
pg_dump --format=custom --no-owner --file=sumu-shop-backup.dump "$DATABASE_URL"
```

Restore only into a separate temporary database first:

```bash
pg_restore --clean --if-exists --no-owner --dbname="$RESTORE_DATABASE_URL" sumu-shop-backup.dump
```

Verify migration state, core table counts, a test login, catalog reads, an order snapshot, and `/api/health` on the restored instance. Do not point `RESTORE_DATABASE_URL` at the live database for a rehearsal. This is a runbook only; backup schedule and restore success remain unconfigured.

## Environment variable names

Configure local values in the ignored root `.env.local`. The workspace uses `PRISMA_PROVIDER`, `DATABASE_URL`, `DIRECT_URL`, `PG_POOL_MAX`, storefront `AUTH_SECRET`/`AUTH_URL`, and a separate `ADMIN_AUTH_SECRET`/`ADMIN_AUTH_URL`. Admin may use `ADMIN_AUTH_GOOGLE_ID`, `ADMIN_AUTH_GOOGLE_SECRET`, `ADMIN_AUTH_FACEBOOK_ID`, `ADMIN_AUTH_FACEBOOK_SECRET`, `ADMIN_AUTH_RESEND_KEY`, `ADMIN_AUTH_RESEND_FROM`, `ADMIN_RESEND_API_KEY`, and `ADMIN_RESEND_FROM`; if omitted, it can use the shared provider variables configured for the Admin deployment. Storefront contact variables remain `NEXT_PUBLIC_*`. Also configure `COD_ORDERS_ENABLED`, `CATALOG_APPROVED`, `ADMIN_BOOTSTRAP_ENABLED`, `TRUST_PROXY_IP_HEADERS`, and `SITE_URL` as needed. Configure production values in each Vercel project's secret environment settings; do not copy `.env.local` into source control. Never commit or print secret values.

## Launch checklist and gates

Keep `CATALOG_APPROVED=false` and `COD_ORDERS_ENABLED=false` until all relevant items are complete:

- [ ] Owner supplies real product names, descriptions, images, SKU/variant requirements, approved prices, and starting inventory.
- [ ] Admin role is assigned to verified owner; admin product, inventory, delivery, and order workflows are exercised.
- [ ] Hosted PostgreSQL is provisioned, PostgreSQL migration applied, and an SQLite-to-production data plan is unnecessary or separately reviewed.
- [ ] Backup schedule, retention, restore rehearsal, monitoring, and alerts are verified.
- [ ] Real phone/WhatsApp/email/Messenger contacts and delivery charges/coverage are confirmed.
- [ ] Owner-approved Privacy, Terms, Delivery, Return/Refund, retention, cancellation, and support content is published.
- [ ] Production domain/DNS/HTTPS and OAuth callbacks work; passwordless email and order/status emails arrive from the verified sender.
- [ ] Trusted proxy IP configuration works without accepting spoofed forwarding headers.
- [ ] Checkout, stock conflict, duplicate submission, admin authorization, and responsive browser checks pass against staging PostgreSQL.
- [ ] Catalog owner approves indexing; no fake reviews or ratings are published.

Only then consider setting both production order/catalog flags to `true`. Do not enable online payments without a separate approved payment and reconciliation design.
