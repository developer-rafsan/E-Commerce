# Testing

## Commands

```bash
npm run db:generate
npm run lint
npm run typecheck
npm test
npm run build
npm audit --omit=dev
```

`npm test` and `npm run test:e2e` run the Playwright suite. It needs Chromium; set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` if the managed Playwright browser is unavailable. By default Playwright starts the production build on port 4001. Set `PLAYWRIGHT_BASE_URL` to test a separately started server.

## Browser coverage

The route sweep checks 14 public/account routes at 320, 375, 390, 430, 768, 1024, 1280, and 1440 pixel viewport widths. It checks HTTP status, main content visibility, JavaScript errors, CSP console violations, and horizontal overflow. Separate checks cover fresh CSP nonces, security headers, robots/sitemap, the database health route, sliders, search, favorites, cart drawer behavior, the protected profile redirect, and guest COD checkout.

The checkout test uses a reserved `.invalid` email and a test database. Keep `RESEND_API_KEY`, `RESEND_FROM`, `AUTH_RESEND_KEY`, and `AUTH_RESEND_FROM` unset in test environments so no external email is sent.

## CI

`.github/workflows/ci.yml` runs `npm ci`, applies migrations to an isolated SQLite file, runs lint/build/typecheck, installs Chromium, and runs the E2E suite. The workflow uses non-production values and a reserved `.example` site URL.

## Current gaps

There are no unit tests for catalog validation/rate-limit concurrency, no authenticated profile-save browser flow, no OAuth provider integration tests, no real Resend inbox test, and no admin/inventory APIs to test. Browser coverage is Chromium-only; other browser engines and screen-reader testing remain launch validation tasks.
