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

Open http://localhost:3000.

## Project files

- `AGENT.md` — project conventions, BEM/Tailwind, design, and security rules.
- `SUMU-SHOP-PLANNING/` — product plan, design brief, security plan, and Figma handoff.
- `app/` — routes and global layout.
- `components/` — shared storefront and interaction components.
- `data/` — illustrative catalog data.

## Pages

Home, shop listing, categories, brands, product details, favorites, cart, and COD checkout. Messenger/WhatsApp destinations and product catalog are sample configuration and must be replaced with real shop details.

## Order and security notes

The checkout currently demonstrates client-side COD form behavior only; it does not save or submit real orders. Add a secure server-side order endpoint, validation, rate limiting, privacy/retention handling, and operational order management before accepting real customer data. Never collect payment card, wallet, PIN, or OTP information in this version.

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
npx playwright install chromium
npm run test:e2e
```

The browser suite starts the production build on port 3100 and covers responsive routes and shopping interactions. GitHub Actions runs the checks on pushes and pull requests to main and publishes the Playwright report. Hosting deployment can be configured once a deployment target is selected.
