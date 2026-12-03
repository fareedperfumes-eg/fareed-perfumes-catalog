# FAREED PERFUMES 2.0 — Milestone 1: Audit, Architecture, Schema, Plan
Date: 2026-12-03 · Branch: fareed-v2 · Baseline: main @ 3303ebb (v12.25, live)
Prepared per owner's v2 briefs (relayed via Main, 2026-12-03 02:33–02:38). Backend decision: Supabase (owner brief decision 6).

## 1. Current-state audit (verified from code, not assumed)

### 1.1 Repository & deployment
- Repo: github.com/fareedperfumes-eg/fareed-perfumes-catalog (public). Live: fareedperfumes-eg.github.io/fareed-perfumes-catalog/
- Single-page static storefront: `index.html` (536 KB, HTML+CSS+JS inline, no framework, no build step). Deploys via `.github/workflows/deploy.yml` ("Test and deploy catalog": runs `tests/smoke.js`, then GitHub Pages). Every push to main goes live.
- Tests: `tests/smoke.js`, 143 assertions (structure, data sanity, pricing rules, imagery, no-placeholder checks). No browser/E2E tests.
- Assets: `assets/img/` 221 files (17 MB total), incl. `assets/img/his/` 159 owner photos; all webp. No external image URLs (test-enforced).
- SEO: robots.txt, sitemap.xml, canonical, OG tags, JSON-LD subset.
- Private calculator: `calc/` (separate PWA, encrypted payload `payload.bin`/`wrap.bin`, service worker `sw.js`). Owner-only; out of v2 storefront scope; DO NOT touch in v2 phases except keeping it working.
- Backend prior art (NEVER ADOPTED, no live data): `docs/DATABASE.md` + `docs/API.md` (PostgreSQL schema + REST API proposal), `worker/` (Cloudflare Worker scaffold "fareed-store-api", 48 KB src, Hyperdrive binding to a Neon instance, migrations 002_admin_orders + 003_loyalty). Treated as reference material only per Main's settlement 2026-12-03.
- Docs: ARCHITECTURE.md, DESIGN_SYSTEM.md, OPERATIONS.md, HANDOVER.md, SECRETS_INVENTORY.md, SECURITY.md, TESTING.md, CHANGELOG.md, DEPLOYMENT.md.

### 1.2 Catalog data (D array, 102 products, verified)
- Keys per product: `n` (AR name), `o` (inspired-by), `g` gender m/w/u (37/34/31), `t`, `p` prices `{sizeKey:[عادي,فخم]}` with sizeKeys `30`,`50`,`100` displayed as 30/55/110 ml via SZL, `f` family (oud 37, rose 28, fresh 23, amber 8, green 6), `im` image, `gl` gallery (15 products), `s` EN+AR search string, `no` notes (AR), `wh` persona, `wn` when/season text, `pe` personality, `v` 14-dim scent-profile vector.
- `v` legend (decoded from quiz code K array): [sweet, fresh, woody, floral, bold, soft, formal, fun, night, day, summer, winter, spring, all-season]. Season filter uses v[10..13] + wn text; 75 products carry a real season claim, 27 carry none (honestly excluded from season filtering).
- Prices: integer EGP, 30ml عادي range 100–320. Discounts encoded as ranges "X–Y". Coupons: client-side engine (code CP, cpOff), FREE_SHIP threshold.
- WhatsApp number in code: PH="201121025926" (matches owner's prompt; test-enforced).

### 1.3 Feature inventory (all client-side, localStorage-backed)
1. Catalog grid: cards with image, gender tag, "جديد" badge (last 6), inspired-by, family+personality, notes chips, from-price, size+bottle-tier pickers (30/55/110 × عادي/فخم), shape picker (4 bottle shapes w/ surcharges SHP, عادي-فخم flows), diff explainer.
2. Search: Arabic folding (أإآ→ا, ة→ه, ى→ي, diacritics/tatweel, AR digits) + lowercase; token-AND + compact match; v12.25 added typo tolerance (edit distance 1 for ≥5 chars, 2 for ≥8, first-char anchor); suggestions dropdown.
3. Filters: gender chips; season (صيفي/شتوي/خريفي/ربيعي); scent family; price bands (≤120 / 121–160 / >160, from real data); favorites/recently-viewed views; clear-all.
4. Sorting: default, newest (array order), price low/high (عادي 30ml basis).
5. Favorites (fp_fv) + share via WhatsApp; recently viewed (fp_rv, 12 max).
6. "اكتشف عطرك" quiz: 6 questions, scores products on v-vector, gender gating, top-3 with reasons ("بناءً على إجاباتك"), persisted (fp_qz).
7. Assistant "مساعد فريد": rule-based (price/size/bottle/order/shipping/tester/concentration answers, product lookup, family recs, WhatsApp handoff). Honestly rule-based, no AI claims.
8. Cart (C, fp_* keys): qty, size/tier/shape per line, coupon, review step (showRev), shipping form (name, 2 phones, governorate, city, street, building, floor, apt, landmark, notes), WhatsApp order message. Disclaimer "فتح واتساب مش معناه إن الطلب اتأكد" present. NOTE: order message not yet in his verbatim template (phase B was held for v2).
9. Reviews: localStorage-backed, honest empty state ("لسه مفيش تقييمات").
10. i18n: AR default, EN toggle via translation dict; RTL/LTR switch. Theme: dark default + light. Reduced-motion respected (13 sites).
11. Hero rotator (8 slides), shape heroes, oils/تولات section, latest arrivals, family/gender browsing rows, soundscape (quran/rain mode), social links.

### 1.4 User journeys (mapped)
- Browse → filter/search → card → size/tier/shape → add to cart → cart → review → shipping form → WhatsApp message (order NOT stored anywhere today).
- Discover: quiz → top-3 → add to cart. Assistant Q&A → WhatsApp handoff. Favorites → share. Returning visitor: fp_* localStorage restores cart/favs/recent/lang/theme.

### 1.5 Technical limitations (why v2 needs a backend)
- Orders are not persisted: no record exists after WhatsApp opens; no order_no, no status tracking, no customer history, no duplicate protection.
- Catalog edits require a code push; no admin UI; prices live in source.
- No inventory; "best sellers"/popularity impossible honestly (no sales data); analytics zero.
- Coupons validated client-side only (bypassable); totals client-computed.
- Reviews are per-device localStorage (invisible to store and other visitors).
- 536 KB single file + baked catalog: fine today, caps growth (per-product pages, server rendering, sitemap depth).

## 2. Target architecture (Supabase per owner decision)

```mermaid
flowchart LR
  subgraph GH[GitHub Pages — storefront, static]
    UI[ivory/gold shopping UI\n+ cinematic black sections]
    ADM[admin/ dashboard\nstatic app, Supabase Auth]
  end
  subgraph SB[Supabase project — free tier]
    DB[(Postgres: products, prices,\norders, customers, coupons,\nreviews, settings, analytics)]
    AUTH[Supabase Auth\nadmin login, RLS identity]
    STOR[Storage: product imagery]
    EDGE[Edge Functions:\ncreate-order, coupon-validate,\nadmin writes, whatsapp-link]
  end
  WA[WhatsApp 201121025926\norder channel — unchanged]
  UI -->|anon key, read published catalog| DB
  UI -->|POST create-order| EDGE
  EDGE -->|validated write| DB
  EDGE -->|order_no + deep link| WA
  ADM -->|Auth session| AUTH
  ADM -->|CRUD via RLS-gated client| DB
  ADM -->|upload images| STOR
  UI -->|signed/public URLs| STOR
```

Key decisions:
- Storefront STAYS static on GitHub Pages (owner decision 5). It reads the catalog from Supabase (anon key, RLS: SELECT on published rows only) with a build-time fallback: a generated `catalog.json` snapshot committed to the repo so the site never hard-depends on Supabase uptime (also the rollback anchor).
- Privileged writes (order creation, coupon validation, price snapshotting) go through Edge Functions with the service key server-side. No service keys in frontend, ever.
- Admin dashboard is a second static app (`/admin/`, same repo) using Supabase Auth (email+password, owner role). RLS enforces admin-only writes; the dashboard holds no secrets.
- Imagery migrates to Supabase Storage with public read; repo keeps the current assets as fallback during migration.

## 3. Supabase schema proposal (builds on docs/DATABASE.md, corrected)

Corrections to the prior proposal: gender check becomes `('m','w','u')` (real codes); size_ml becomes `(30,50,100)` matching data keys, with display labels 30/55/110 in a settings map; tier codes `('reg','lux')` = عادي/فخم. Money integer EGP. Arabic stored as-is.

Tables (all: uuid pk, created_at/updated_at; soft delete on products/customers):
- products(slug unique, name_ar, name_en, inspired_by, gender, family, notes_ar, persona_ar, when_ar, personality_ar, scent_vector smallint[14], image_path, gallery jsonb, shape_ids int[], active, sort_order)
- product_prices(product_id fk, size_ml, tier, price_egp, range_max_egp null, unique(product_id,size_ml,tier))
- shapes(id, name_ar, images jsonb, surcharges jsonb {size_ml:egp}) — the 4 bottle shapes + SHP
- customers(phone unique e164, name, governorate, city, address jsonb)
- orders(order_no unique 'F-YYYY-NNNN', customer_id fk, status new→confirmed→preparing→shipped→delivered/cancelled, channel 'whatsapp', subtotal/discount/delivery/total int, coupon_id, shipping jsonb, notes, payment_method/status per migration 002)
- order_items(order_id fk, product_id fk, size_ml, tier, shape_id, qty, unit_price_egp snapshot, product_name_ar snapshot)
- coupons(code unique, kind percent/fixed, value, min_subtotal, window, max_uses, used_count, active) + coupon_redemptions
- reviews(product_id, order_id null = verified purchase, rating 1-5, body, status pending/approved/rejected) — real only, moderated
- settings(key pk, value jsonb) — WhatsApp number, FREE_SHIP, shipping fees per governorate, display labels, feature flags (orders flag stays OFF until proven; Paymob OFF)
- analytics_events(kind, product_id, order_id, meta jsonb) — page/product/cart/order events
- inventory(product_id, size_ml, tier, on_hand int, updated_at) — EMPTY until he supplies real stock; storefront shows stock only if rows exist (no fake stock)
- admin audit via analytics_events kind='admin_audit'

RLS (every table): anon role = SELECT where active/published on products, product_prices, shapes, settings(public keys), approved reviews; INSERT only via Edge Function (service role), no direct anon inserts on orders/customers. Authenticated admin role (claim role='owner'|'staff' mapped from Supabase Auth user metadata) = full CRUD. Storage: public read bucket `catalog-images`, write = admin only.

Indexes: as prior proposal + products(family,gender,active), orders(status,created_at desc), analytics(kind,created_at desc).

Migrations: 001_core.sql (above), 002_rls.sql (policies), 003_seed_from_catalog.sql (generated from the D array by a script, mapping 30/50/100 keys, m/w/u, v vector, shapes/SHP; idempotent upsert by slug). Rollback: catalog.json snapshot + git revert; Supabase project can be dropped without touching the live site (fallback file keeps it up).

## 4. Security & privacy
- Anon key in frontend (safe by design with RLS); service key only in Edge Function secrets.
- Admin auth: Supabase Auth email+password; optional MFA later; sessions handled by supabase-js; RLS is the enforcement layer, not the UI.
- Customer PII (phones, addresses) never readable by anon; only via Edge Function order flow + admin role.
- OWASP checklist from docs/API.md carries over (parameterized access via PostgREST, rate limits on Edge Functions, CSP headers, audit log).

## 5. Risks
1. Free-tier limits: Supabase free = 500 MB DB, 1 GB storage, 2 GB bandwidth, project pauses after 7 days inactivity. 17 MB of imagery fits; bandwidth is the watch item. Mitigation: keep images in repo/Pages (free CDN) and use Storage only for admin-uploaded new images.
2. Static storefront + live DB = hydration complexity. Mitigation: catalog.json fallback snapshot regenerated on each admin change (Edge Function webhook → GitHub Action) — needs a fine-grained repo token stored as a repo secret (his OK required, standing token hygiene applies).
3. His catalog data quality: 27 products without season claims, 212 VIP gender pending, known mapping conflicts — schema stores what exists, no invention.
4. Dual-write window during migration: mitigate with feature flag (settings.orders_enabled) default OFF; WhatsApp flow stays until create-order is proven end-to-end with his template.
5. WhatsApp template change (his verbatim) lands WITH the v2 order flow, not before, to avoid double churn on the live cart.
6. Lovable store: rejected by him; nothing imported from it.

## 6. Implementation plan (on fareed-v2; production swap only with his explicit approval)
- M2 — Foundation: Supabase project + migrations 001-003, seed script from D array, catalog.json snapshot generator, RLS verification tests. Storefront reads DB with fallback (no visual change).
- M3 — Order write-path: Edge Function create-order (server price validation, coupon, order_no, his verbatim WhatsApp template), feature-flagged; admin orders list minimal. He tests end-to-end before flag ON.
- M4 — Admin dashboard: Auth + products/prices CRUD, orders status flow, coupons, reviews moderation, settings, image upload. MAHALL/NOIR direction, Arabic RTL.
- M5 — Storefront v2 design system + hybrid ivory/gold + cinematic black sections, per his briefs phases 2-9 (design system, homepage, product experience, discovery, motion, SEO/a11y/perf). Previews to him before any swap.
- M6 — QA per his phase H + delivery docs (setup, env, rollback, testing report with real results).

## 7. What Supabase setup needs from him (least-effort path)
Recommended path (least from him):
1. He (or Main on his behalf) goes to supabase.com → "Start your project" → "Sign in with GitHub" using the fareedperfumes-eg GitHub account → one tap authorize (free).
2. Create project: name `fareed-store`, region closest to Egypt, free tier, database password auto-generated (Supabase stores it; nothing for him to remember).
3. He tells Main only the project URL + anon public key from Settings → API (both safe to share; they are publishable). The service key NEVER leaves Supabase; Edge Functions read it from their own env.
Alternative if he prefers zero involvement: nothing is possible without his Supabase/GitHub login — account creation needs his OAuth. Everything after step 3 is ours.
