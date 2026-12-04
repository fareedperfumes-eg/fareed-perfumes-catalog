# ARCHITECTURE — Fareed Perfumes Catalog

Last updated: 2026-12-02 (v12.2.2)

## Shape

A single-file storefront: `index.html` holds markup, CSS and JS (474 KB, no build step, no frameworks, only Google Fonts externally). Hosted on GitHub Pages from the `main` branch. An untouched companion app (the owner's price app) lives outside this repo's scope and publishes `catalog-prices.json` from a different repo path.

## Runtime pieces inside index.html

- `D` — the catalog array (94 items). Item fields: `n` name, `o` inspired-by, `g` gender group (m32/w32/u30), `t` type, `p` prices `{30,50,100} x [clear bottle, luxury bottle+box]`, `f` family (oud37/rose27/fresh19/amber6/green5), `im` image, plus badge flags `s,no,wh,wn,pe,v`. There is no date field; "latest additions" means the last 8 items in array order (the owner's add order).
- i18n dictionary + `tr()`; AR default, EN toggle; `tr(document.body)` applies on load.
- Theme (dark/gold default, light toggle) and sound toggle.
- Sticky nav `#nv`, drawer `#ndraw`, hero rotator `#hero2` (full-bleed, first section after nav), homepage sections: foryou (quiz → favorites fallback → hidden), latest, fam, gen, why (trust), faqsec, ctaf, footer `#contact`.
- Cart with bottle-shape choice at cart step; checkout builds a WhatsApp order message to the store number. WhatsApp is the only order channel until backend orders are proven end to end.
- localStorage keys: `fp_cart`, `fp_fv` (favorites), `fp_rv` (recently viewed), `fp_qz` (quiz answers), `fp_lang`, `fp_theme`, `fp_snd`.

## Data feeds

- Live store: everything baked into `index.html` (works offline after first load).
- `https://fareedperfumes-eg.github.io/fc-app/catalog-prices.json` — the owner's daily price feed (different repo, untouched).
- `catalog-update.json` on this repo's Pages site is an empty object `{}` (inert, so the console has no 404): a dormant feed that activates only from the owner's real app export. Never seed it with fake data.

## Boundaries (hard)

- No backend yet. Stage 3 will add Supabase/Neon + Cloudflare Workers (free tiers only), an admin panel and an ERP-ready API; each external service requires a written service-adoption report (name, tiers, limits, portability, outage impact) approved before adoption.
- Owner area and the encrypted payload elsewhere in the owner's ecosystem are out of scope and untouched.
- No secrets in this repo. Ever.
- Trust/policy pages publish only with the owner's real policy texts.
- Nothing paid without the owner's explicit approval (domain, subscriptions, payment providers).
