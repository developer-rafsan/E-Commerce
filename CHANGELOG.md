# Changelog

## 2026-12-19 — Production readiness audit

- Added production COD approval gates for the illustrative catalog and indexing controls tied to catalog approval.
- Made checkout retries idempotent with a unique request key and a database migration.
- Persisted customer delivery details and reused them to prefill checkout.
- Added per-request nonce CSP, response security headers, a database health endpoint, robots/sitemap, and dynamic product/category/brand metadata.
- Validated source catalog invariants at module load and expanded browser coverage to eight viewport widths.
- Added API, architecture, deployment, security, testing, review, and changelog documentation.

## Earlier project history

See `git log --oneline` for the implementation and storefront design history.
