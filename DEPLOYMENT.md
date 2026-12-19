# Deployment and production launch

No production host/database, domain, DNS, OAuth app, mail sender, monitoring service, or backup schedule is currently verified. GitHub Actions runs CI and uploads a build artifact; it does not deploy production.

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

1. Import the Git repository and use the repository's default `npm run build` command. The runner selects webpack on Windows; Vercel uses its supported Linux build runtime.
2. Add PostgreSQL and all server-only Auth.js/Resend secrets for Preview and Production separately. Set `PRISMA_PROVIDER=postgresql`, `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `AUTH_URL`, `SITE_URL`, and `TRUST_PROXY_IP_HEADERS=true` for the trusted Vercel proxy.
3. Add the approved public support phone, WhatsApp number, support email, Messenger URL, and Facebook page URL as `NEXT_PUBLIC_*` variables. These values are public storefront content, not secrets.
4. Apply migrations with `npx prisma migrate deploy` against the intended DB using a controlled release job/runner. Do not use the local SQLite database on Vercel.
5. Assign the final domain, configure HTTPS/DNS, then register provider callback URLs: `https://<domain>/api/auth/callback/google` and `https://<domain>/api/auth/callback/facebook`.
6. Verify CSP, OAuth, profile, email, checkout, and database readiness against the deployed domain using test accounts and approved test products.
7. Promote a verified owner account with `npm run admin:promote -- owner@example.com` from a controlled runner. For production, temporarily set `ADMIN_BOOTSTRAP_ENABLED=true`, execute once, verify the admin audit row and access, then disable it.
8. Add external error monitoring, structured logs/alerts, provider-managed backup/PITR, and a restore rehearsal. None is configured by this repository.

## Email and OAuth setup

- Google console callback: `https://<domain>/api/auth/callback/google`.
- Meta developer callback: `https://<domain>/api/auth/callback/facebook`; verify app mode, approved permissions, and business requirements with Meta.
- Passwordless Auth.js mail uses `AUTH_RESEND_KEY` and `AUTH_RESEND_FROM`.
- Order/status messages use `RESEND_API_KEY` and `RESEND_FROM` (they may share a Resend account/key). Verify the sender domain and SPF/DKIM/DMARC at Resend before delivery to real customers.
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

Configure local values in the ignored `.env.local`. The application uses `PRISMA_PROVIDER`, `DATABASE_URL` (pooled runtime connection), and `DIRECT_URL` (direct migration connection), plus Auth.js/OAuth, Resend, production gates, trusted proxy IP, admin bootstrap, pool sizing, `SITE_URL`, and public support variables. Configure production values in the hosting provider's secret environment settings; do not copy `.env.local` into source control. Never commit secret values or paste them into issue logs.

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
