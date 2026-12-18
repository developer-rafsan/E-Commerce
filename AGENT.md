# SUMU SHOP — Agent and project conventions

## Product goals
- Build a Bangladesh-focused ecommerce storefront for SUMU SHOP.
- Use Bangla-first, simple customer-facing copy and format prices in BDT (৳).
- Support browsing home, shop, category, brand, product detail, favorites, cart, and COD checkout.
- Order routes: Cash on Delivery checkout, Messenger contact, and WhatsApp contact. Do not add direct online payments.
- Sample catalog content is illustrative until the owner supplies the real catalog, prices, policies, and contact numbers.

## Stack
- Next.js App Router with TypeScript.
- Tailwind CSS for styling. Do not add standalone/raw CSS for component styling; use Tailwind utilities and Tailwind theme tokens. Global CSS is limited to Tailwind directives, base styles, and design tokens.
- Swiper.js for the home hero slider and horizontal carousels.
- React Icons for interface icons.
- Keep dependencies small and maintained.

## HTML and naming
- Use semantic HTML elements and accessible labels.
- Use BEM naming for component/block identifiers: `block`, `block__element`, `block--modifier`.
- With Tailwind, keep BEM identifiers as stable `data-component` values (or a semantic class only when needed) and apply visual styling with Tailwind utility classes. Do not create long custom CSS rules just to style BEM classes.
- React component names use PascalCase; files use kebab-case where practical; variables/functions use camelCase.

## Design direction
- Desktop-first storefront informed by the SUMU SHOP Figma, then make responsive down to small screens.
- Leaf green (#167A3C), warm white, light sage and restrained coral; readable Bangla font stack.
- Prioritize clear prices, product images/tiles, category/brand discovery, COD and contact actions.
- Do not copy reference shop branding or use invented reviews, delivery promises, stock guarantees, or promotions as factual claims.

## Security and privacy
- Never commit secrets, credentials, customer personal data, or real order details.
- Validate user input. Render customer content as text; do not use unsafe HTML injection.
- Do not collect card, wallet, PIN, or OTP data. No direct-payment gateway in the initial scope.
- Keep customer details out of URLs and logs. COD checkout stores validated server-priced order snapshots; guest orders remain inaccessible until the order email is verified and associated with that account. Keep rate limits, ownership checks, retention cleanup, and privacy notice requirements in place before launch. Protect any future order-management/admin routes with explicit authorization.
- Treat browser storage as convenience only; never trust cart totals, stock, or order state from the client. Recalculate and validate on a server when backend work is introduced.
- Use environment variables for future external service credentials; never expose server secrets through `NEXT_PUBLIC_*` variables.
- Use `rel="noopener noreferrer"` for external new-window links.

## Engineering rules
- Reuse shared components and typed product data.
- Keep server components by default; add `use client` only for interactive UI.
- Use stable, descriptive keys; avoid index keys when a stable product id exists.
- Handle empty, loading, invalid, and success states accessibly.
- Keep contact destinations centralized in configuration and visibly mark placeholders.
- Do not claim the frontend is production-ready until real catalog, policies, secure order API, and operational setup are supplied.

## Current production constraints
- `data/products.ts` is a validated illustrative catalog; stock, SKU/variants, product CRUD, and admin order management are not implemented.
- Production COD creation requires both `CATALOG_APPROVED=true` and `COD_ORDERS_ENABLED=true`. Keep both disabled until the owner has approved real catalog data, fulfillment, contact channels, and policies.
- Customer delivery details are persisted on the authenticated Prisma `User` record. Keep account/profile mutations session-bound and validate on the server.
- Checkout uses a per-page UUID request key and a unique Prisma index for idempotency. Do not remove the key or trust client prices, availability, delivery charges, or order totals.
- A nonce-based CSP is enforced in `proxy.ts`. The root layout reads request headers to allow Next.js to attach the nonce to scripts, which opts application routes into dynamic rendering. Check `SECURITY.md` before changing this behavior.
- Review `ARCHITECTURE.md`, `API.md`, `SECURITY.md`, `TESTING.md`, `DEPLOYMENT.md`, and `REVIEW.md` for implemented behavior and launch blockers.

