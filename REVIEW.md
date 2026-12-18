# SUMU SHOP storefront review

## Changes

- Guest checkout places a COD order and returns a receipt. Order history links guest purchases only after email ownership is verified. The profile query returns only the fields used in the order list.
- Checkout deducts the ordered quantities from the cart. Opening an email login link no longer clears the cart. Both the cart and the server accept up to 99 units per product.
- Removed an invalid browser phone pattern. The server checks Bangladesh mobile numbers and reports field errors.
- Disabled the fullscreen preloader when browser scripting is disabled.
- Updated the checkout browser test and CI database setup. Documented guest checkout in the README.

## Local verification

- Production build, TypeScript and ESLint passed.
- Five Chromium browser tests passed against the production build using a separate SQLite database. Viewports covered 320, 390, 768 and 1440 pixels. The shopping flow covered sliders, search, favorites, cart drawer, profile login redirect and guest COD checkout with confirmation email disabled.
- Checked 30 valid URLs and 3 invalid URLs for the expected HTTP status.
- npm audit reported zero known vulnerabilities in production dependencies.

## Before launch

Configure and exercise the real OAuth providers and verified email sender. Confirm the WhatsApp number, replace the sample catalog and policy placeholders, and provision persistent database storage with backups. Inbox delivery, real provider login and backups were outside the local browser run.
