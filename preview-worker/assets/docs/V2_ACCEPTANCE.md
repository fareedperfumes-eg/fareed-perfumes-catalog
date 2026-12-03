# FAREED 2.0 — Acceptance Test Report (M8)

Date: 2026-12-03. Branch: fareed-v2 (local only). Production branch main untouched.

## How to run the gate

    node tests/smoke.js

This runs the structural suite (243 checks) and then the functional suite
(tests/acceptance.js, 18 checks). Both must be green before any push.

## What is actually executed (not just asserted)

Functional (tests/acceptance.js):
- Catalog preservation: every product on production `main` still exists on
  fareed-v2 with byte-identical prices (102 vs 102, 0 missing, 0 changed).
- Real pricing functions extracted from index.html and executed:
  - tP(مسك بودر, بلية 3.5) = 75 ج — matches the owner-verified figure.
  - tP(مسك رمان, بلية 3.5) = 90 ج — matches the on-screen M12 value.
  - tP(مسك بودر, تولة فخمة 12 جم) = 250 ج.
  - kP(كارت 20 مل, 5850) = 320 ج.
  - All pricing rounds UP to the next 5 (c5o).
  - فيال فاخر مربع (tsP10f) prices above the regular 10 مل tester.
- Cart math with the real lp/tot: unit × quantity, shape surcharge (SHP),
  and custom tola lines all sum correctly (worked example 635 ج).
- WhatsApp ordering: verified store number 201121025926, message carries
  reference, items, total, payment method; deposit copy never asks the
  customer to transfer before the shipping fee is confirmed on WhatsApp
  (server also rejects deposit orders without a recorded fee).
- Admin/auth shape: HttpOnly+Secure+SameSite 12h session cookie, login
  rate-limited (10 fails/15 min/IP), server-side pricing (client prices
  never trusted), orders kill switch, no customer data in public catalog.

Structural (tests/smoke.js, 243 checks): catalog sanity, all referenced
images exist, WhatsApp number, M3/M4/M5/M6/M7/M12 feature checks, worker
endpoint and role-enforcement checks, JSON-LD matches the live catalog,
version file matches SITE_V, no inventory module, no secrets.

Live backend verification (2026-12-03, worker Version 7abbac57):
- GET /api/store/content → 200, empty defaults (no invented content).
- All new admin endpoints (customers, audit-log, users, reports, export)
  → 401 without a session.
- /api/bestsellers and /api/catalog unchanged (no regression).
- /admin serves the new sections.

## Known limitations

- Admin UI inner tabs verified from served markup and API status codes;
  a logged-in visual pass needs the owner's admin credentials.
- Migration 004 (order channel whatsapp) is written but not applied to
  Neon; the worker retry-fallback covers both schemas. Non-blocking.
- Headless preview harness freezes IntersectionObserver timers; scrolled
  previews under-report reveal states. Verified with forced reveal state.
- The catalog count on the DB (94) differs from the site (102) — the site
  is the authoritative storefront catalog; DB products feed /api/catalog
  and bestsellers only.
- Stock/inventory module intentionally absent (owner rule: order-on-demand).

## Rollback

- Site: fareed-v2 is local-only; production (main / GitHub Pages) is
  untouched, so nothing to roll back. If a future v2 deploy misbehaves:
  `git revert` the offending commit on the release branch and re-push, or
  re-push main's previous tag. Assets are content-hashed, so old pages keep
  working with old assets.
- Worker: `npx wrangler rollback` (or redeploy the previous Version ID from
  the Cloudflare dashboard). M5's deploy is additive; rolling back to
  Version 301109ee restores the pre-M5 API and admin UI.
- Database: no M5-M8 migration was applied, so no DB rollback needed.
