# SUMU SHOP

Bangladesh-focused storefront built with Next.js App Router, TypeScript, Tailwind CSS, Swiper, Auth.js, Prisma, and SQLite/libSQL. Customers can browse the illustrative catalog, save favorites, use a cart, and place Cash on Delivery orders. Online payments are not implemented.

## Local setup

```powershell
npm ci
Copy-Item .env.example .env.local
npx auth secret
npm run db:migrate
npm run dev
```

The development and production server scripts use port `4001`: <http://localhost:4001>. Keep `.env.local` private. The checked-in `.env.example` contains placeholders only.

## Main routes

- `/` — home and product discovery
- `/shop`, `/categories`, `/categories/[slug]`, `/brands`, `/brands/[name]` — catalog browsing
- `/product/[slug]` — product detail and contact links
- `/cart`, `/favorites`, `/checkout` — local cart and guest COD checkout
- `/login`, `/profile` — OAuth/email sign-in and customer account
- `/api/auth/[...nextauth]` — Auth.js endpoints
- `/api/health` — minimal database readiness check
- `/robots.txt`, `/sitemap.xml` — crawler metadata

## Current data and business behavior

`data/products.ts` is a validated, illustrative 14-item catalog. Categories and brands also live in source code. The database stores Auth.js users/accounts, saved customer delivery details, rate-limit attempts, COD orders, and immutable order-item snapshots. Order prices are recalculated from the server catalog; browser totals are not trusted. A unique checkout request key prevents retries from creating duplicate orders. Order confirmation email failure does not remove a committed order.

Guests can order without signing in. An authenticated customer can see orders placed under their verified email. Customer delivery details are saved to the account and prefilled at checkout. Cart and favorites are browser-local convenience data and are not synchronized between devices.

The live catalog, stock counts, SKU/variants, product administration, order administration, delivery charge rules, and admin roles are not implemented. The privacy, delivery/returns, and terms pages are placeholders. Do not treat this repository as ready to accept real customer orders until those operational requirements and the real product data are implemented and approved.

## Production safety gates

`CATALOG_APPROVED` and `COD_ORDERS_ENABLED` default to `false` in `.env.example`. In production, order submission is rejected unless both are explicitly set to `true`. The root metadata is non-indexable while the catalog is unapproved; `robots.txt` disallows crawling and the sitemap is empty. Set these flags only after the real catalog, price/stock process, contact details, customer policies, and order-handling process have been confirmed.

The configured WhatsApp number in `lib/site-config.ts` is still a placeholder, so WhatsApp links remain hidden. Replace it with the shop's verified number before launch. The Messenger and Facebook page URLs use the supplied page ID.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `AUTH_SECRET` | Auth.js session and email-rate-limit HMAC secret |
| `AUTH_URL` | Public application origin used by Auth.js |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Optional Google OAuth provider |
| `AUTH_FACEBOOK_ID`, `AUTH_FACEBOOK_SECRET` | Optional Facebook OAuth provider |
| `AUTH_RESEND_KEY`, `AUTH_RESEND_FROM` | Passwordless email sign-in delivery |
| `RESEND_API_KEY`, `RESEND_FROM` | Order confirmation email delivery; falls back to the Auth.js Resend settings |
| `DATABASE_URL` | Prisma runtime database URL; local default is SQLite |
| `DIRECT_URL` | Prisma migration connection URL |
| `SITE_URL` | Absolute canonical site origin used by metadata and sitemap |
| `CATALOG_APPROVED` | Owner confirmation that live catalog content is approved |
| `COD_ORDERS_ENABLED` | Owner-controlled production switch for COD order submission |

Configure a verified sender domain in Resend before sending to real customers. Google/Facebook callback URLs must use the deployed HTTPS domain. Facebook profile email is not treated as verified by this app; guest orders are linked to an account only after the app has verified the email.

## Quality checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm audit --omit=dev
```

`npm test` runs the Playwright browser suite. It covers eight viewport widths (320, 375, 390, 430, 768, 1024, 1280, and 1440 pixels), route loading, horizontal overflow, CSP/security headers, crawler routes, sliders, search, favorites, cart, guest checkout, and order receipt. Browser tests need Chromium; set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` if Playwright's managed browser is unavailable.

## Documentation

- `AGENT.md` — project conventions
- `AGENTS.md` — repository agent notes and generated Next.js rules
- `ARCHITECTURE.md` — application and data-flow overview
- `API.md` — route handlers and Server Actions
- `SECURITY.md` — controls, assumptions, and remaining security work
- `TESTING.md` — local and CI validation
- `DEPLOYMENT.md` — production setup and launch gates
- `CHANGELOG.md` — project changes
- `REVIEW.md` — severity-ranked audit, implemented fixes, validation, and remaining actions
- `SUMU-SHOP-PLANNING/` — local design/planning artifacts; intentionally excluded from Git
