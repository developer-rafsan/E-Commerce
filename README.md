# SUMU SHOP

Bangladesh-focused, Bangla-first ecommerce storefront built with Next.js. The UI supports product discovery, categories and brands, favorites, a cart, and Cash on Delivery checkout. Customers can also contact the shop via Messenger or WhatsApp. Direct online payment is intentionally not included.

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS
- Swiper.js
- React Icons

## Run locally

```bash
npm install
npm run dev
```

The development and production servers use port `4001`. Open http://localhost:4001.

## Project files

- `AGENT.md` — project conventions, BEM/Tailwind, design, and security rules.
- `SUMU-SHOP-PLANNING/` — product plan, design brief, security plan, and Figma handoff.
- `app/` — routes and global layout.
- `components/` — shared storefront and interaction components.
- `data/` — illustrative catalog data.

## Pages

Home, shop listing, categories, brands, product details, favorites, cart, and COD checkout. Messenger/WhatsApp destinations and product catalog are sample configuration and must be replaced with real shop details.

## Orders, accounts, and security

Guests can place a Cash on Delivery order immediately. Checkout calculates prices on the server and saves the order and item quantities before attempting the confirmation email. Guests see their receipt even if the email provider rejects delivery. A verified login with the same email links eligible guest orders to the customer profile. Production order submissions and email sign-in requests are rate limited.

Local SQLite is configured at `prisma/sumu-shop.db`; run `npm run db:migrate` to create or update it. The Resend API key and sender live in `.env.local`. The current Resend onboarding sender can only deliver to an allowed/verified address; verify a shop domain in Resend before sending sign-in links to customers. SQLite is for this local development setup; select durable managed storage before deploying to an ephemeral/serverless host. Never commit OAuth, Resend, database credentials, customer personal data, or order details. Never collect card, wallet, PIN, or OTP information.

## Design reference

[SUMU SHOP desktop Figma](https://www.figma.com/design/WStrRjjmAntWT0LYxWUwmu)

## Typography

Self-hosted Manrope Variable (Latin) and Hind Siliguri (Bangla) fonts are bundled through Fontsource. The CSS font stack lets Bangla glyphs fall back to Hind Siliguri while Latin text uses Manrope.

## Quality checks and CI

```bash
npm ci
npm run lint
npm run build
npm run typecheck
npm run db:generate
npx playwright install chromium
npm run test:e2e
```

The browser suite starts the production build on port 4001 and covers responsive routes and shopping interactions. GitHub Actions runs the checks on pushes and pull requests to main and publishes the Playwright report. Hosting deployment can be configured once a deployment target is selected.

## Social login

Authentication uses Auth.js with encrypted JWT sessions. Customers can sign in with Google, Facebook, or a one-time email link after the database and Resend sender are configured. Google/Facebook supply the name and profile picture when available. Checkout supplies delivery details. The database persists accounts, verified email tokens, COD orders, and order item snapshots.

1. Copy `.env.example` to `.env.local` and generate a unique `AUTH_SECRET` (e.g. `npx auth secret`).
2. Set `AUTH_URL` to the storefront origin. Register Google OAuth credentials and add `http://localhost:4001/api/auth/callback/google` as a redirect URI for local testing.
3. Configure Facebook Login credentials and register the callback `https://YOUR-DOMAIN/api/auth/callback/facebook` on your HTTPS domain. For localhost testing use a dedicated Facebook development app, or an HTTPS development URL. Configure its privacy policy and applicable app settings.
4. For local email login, fill `AUTH_RESEND_KEY` and `AUTH_RESEND_FROM`. The local SQLite database is already configured. Fill `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_FACEBOOK_ID`, and `AUTH_FACEBOOK_SECRET` if those social providers are needed, then restart the app. Unconfigured providers are disabled.

Visit `/login`, enter an email address, and open its one-time verification link. Auth.js creates accounts on first verified login; existing accounts with the same verified address are signed in. Logout clears the application session. Never commit real OAuth credentials, Resend keys, database URLs, or the generated secret. Google and Facebook identities are kept separate until verified account linking is implemented.

- [Auth.js Google provider](https://authjs.dev/getting-started/providers/google)
- [Auth.js Facebook provider](https://authjs.dev/getting-started/providers/facebook)
