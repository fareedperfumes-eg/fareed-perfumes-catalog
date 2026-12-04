# FAREED 2.0 — audit, gap matrix and phased plan

Source of truth: the existing project. Upgrade in place, never rebuild. Hard gates: no fake data, no invented prices, WhatsApp is the order channel (orders flag OFF), Paymob OFF, nothing paid without owner approval.

## Phase 0 findings (competitors actually inspected)
Sites: sa.abdulsamadalqurashi.com, 3saf.com, gissah.com, lattafa.com, matchperfumes.com. Probes (fonts, animation, features) were run in a real browser. halimperfumes.com, elbokhary-list and any checkout behind login were not inspected: limitation.
Seen across them: arched product frames, trust strip under header, gift sections, hero slider with controls, multi-column footer with payment icons, quick view, quick add, reviews, blog/guides, coupons, bundles, free-shipping bars, countdowns.

## Existing in FAREED (kept as is)
Search by name and original name with suggestions; sort (newest/price); season, price, family filters; favorites and recently viewed; quick view; cart with bottle choice; WhatsApp order handoff; quiz and "اكتشف عطرك"; "اطلب على ذوقك" oil builder; tester ordering; splash; dark and light theme; AR/EN toggle; announcement bar; sticky nav; scroll-to-top; per-product static pages with JSON-LD; sitemap; policies; story page; admin (worker) with orders and reports.

## Done in this release line
Arched card images, trust strip, gifting section, hero slider controls, multi-column footer with real payment methods (InstaPay, Vodafone Cash, as text), fusha tone, EN translation of delivery/governorates/notes, tola sizing, Excess Rouge, 50% down payment wording.

## Missing-feature matrix
| Spec area | State | Action |
|---|---|---|
| Typography change (Alexandria/Plex/Cormorant) | Not changed | Keep current fonts (identity rule). Change only with a documented technical reason. |
| Gender / active filter chips | Partial | Add active filter chips (Phase 4) |
| Top/heart/base pyramid | Data has one flat notes list only | Blocked on verified owner data. Not shown. |
| Longevity, projection, ratings, best sellers | No real data | Not shown. |
| Images gallery / video / zoom | One image per product | Needs more real photos. Logged. |
| Fragrance Finder (3 results with reasons) | Quiz exists | Review in Phase 5 |
| Server-validated promotions | Not built | Needs worker deploy + migration (Phase 7), staged code, offers stay OFF until owner enables |
| Customer accounts, reviews | Not built | Needs worker + DB (Phases 8). Testimonials stay hidden. |
| Blog / guides | Not built | Needs owner-approved text (Phase 10 draft) |
| Newsletter, country/currency, store locator, app, authenticity code | Excluded by owner or no backend | Not built |
| Analytics events | Not built | Consent-gated, local-only until a real provider is approved |

## Technical risks
1. index.html is a single 700 KB file: edit by small, tested patches; every push runs smoke (243) and acceptance (18).
2. Worker changes (promotions, accounts, reviews, admin) need a separate Cloudflare deploy that the publish pipeline does not do. Code and migrations can be staged in `worker/`, but nothing is live until deployed and reviewed.
3. Seed slug for Excess Rouge is p103 but the DB slug is excess-rouge. Do not run the seed against the DB unreviewed.
4. GitHub Pages deploy flakes sometimes; fix is an empty commit.

## Rollback
Every publish is a commit on main and the branch fareed-3-tone, plus a zip in the Drive backup folder. Roll back with `git revert <sha>` and push, or restore the zip.

## Order
0 audit (this file) · 1 backup and data protection (done per push) · 2 design tokens and motion (existing, reduced-motion honored) · 3 home and navigation · 4 catalog and product page · 5 finder · 6 cart and checkout review · 7 promotions (staged) · 8 accounts and reviews (staged) · 9 admin additions (staged) · 10 SEO, accessibility, analytics · 11 regression and deploy.

## Staged backend (NOT deployed, NOT applied to any database)
- `worker/src/pricing.js`: pure helpers (bulk price plan, promotion eligibility and discount). Tests: `node tests/pricing.test.js` (17 pass).
- `worker/src/index.js`: new owner-only `POST /api/admin/products/bulk-price` (percent or fixed, round up to 5, optional gender/family/product filter). Default is a dry run that returns a count and a sample. It writes only when the body has `confirm:true`, and logs to the audit log. It changes `product_prices` in the database only; the static site prices come from the catalog snapshot, so the site does not change until a snapshot is regenerated.
- `worker/migrations/005_promotions.sql`: `promotions` table, created inactive by default. Not wired into orders yet: server-side promotion pricing in `/api/orders` is the next step and needs review.
- Already live in the worker before this work: server-validated coupons (dates, min subtotal, max uses), review moderation, loyalty rules, shipping fees, customers, reports, audit log.
Deploy order (morning, by the owner or with review): run migration 005, `wrangler deploy`, test the dry run from the admin, then decide whether to wire promotions into `/api/orders`.
