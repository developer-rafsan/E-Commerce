# Deployment

No production host or database provider has been selected or verified. The repository contains a CI artifact job, not an automated production deploy.

## Required production configuration

Set environment values in the hosting secret manager, never in Git:

- `SITE_URL` — the real HTTPS canonical origin.
- `AUTH_SECRET` — a fresh, strong secret generated for production.
- `AUTH_URL` — the public HTTPS origin used for Auth.js callbacks.
- Google/Facebook OAuth IDs and secrets, after creating provider apps with exact production callback URLs.
- `AUTH_RESEND_KEY` and verified `AUTH_RESEND_FROM` for passwordless login.
- `RESEND_API_KEY` and a verified `RESEND_FROM` for order confirmations (they may use the same Resend account/key if desired).
- `DATABASE_URL` and `DIRECT_URL` for durable persistent production storage supported by the Prisma libSQL adapter.
- `CATALOG_APPROVED=true` and `COD_ORDERS_ENABLED=true` only after real catalog, stock handling, contact details, policy copy, and fulfillment procedures are approved.

Do not use the local `file:./prisma/sumu-shop.db` SQLite URL on an ephemeral/serverless filesystem. Choose a durable managed database, confirm connection limits and backup retention, then test restoration before launch.

## Release procedure

1. Back up the target database and verify the restore procedure.
2. Deploy code and run `npx prisma migrate deploy` against the intended environment. Review migrations before applying; the included customer columns and checkout key are additive.
3. Start the application with `npm run start` and verify `/api/health` returns 200 without exposing database diagnostics.
4. Check the deployed HTTPS headers and CSP in the target browser, then verify OAuth callback flows and Resend delivery using authorized test accounts.
5. Keep order flags disabled until catalog, inventory/fulfillment, privacy/returns terms, and support contacts are real and reviewed.
6. Only after operational approval, enable the two production order flags and confirm a small controlled COD order can be fulfilled and reconciled.

## Operational work still required

There is no production monitoring provider, structured application log sink, automated backup schedule, tested restore runbook, admin order workflow, inventory manager, or rollback automation in this repository. Select and configure those services as part of the hosting decision. The health endpoint checks only database connectivity; it is not a full monitoring system.
