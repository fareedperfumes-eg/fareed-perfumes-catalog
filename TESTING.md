# TESTING — Fareed Perfumes Catalog

Last updated: 2026-12-02

## What exists

`tests/smoke.js` — 30 checks, run with `node tests/smoke.js`, no dependencies. It parses `index.html` and verifies, among others:

- catalog data integrity (94 items, required fields, price tiers present);
- i18n dictionary coverage for keys used in markup;
- presence and wiring of nav, drawer, hero, homepage sections, cart and WhatsApp checkout;
- no JS reference to markup that no longer exists (regression guard for the v12.2.1 intro-freeze incident);
- no secrets-shaped strings in the repo.

CI runs the same file on every push to `dev` and `main`; a failing test blocks deploy.

## Live verification protocol (part of every publish)

Byte-compare the live URL against the repo file, then a cache-busted (`?nc=<ts>`) browser screenshot of the changed area. A deploy is not "live" until both pass.

## Gaps (honest list)

- No cross-device visual regression suite yet; phone-layout checks are manual screenshots.
- Quiz/recommendation logic is covered only by smoke-level assertions.
- Backend stage will add API contract tests and an OWASP pass.
