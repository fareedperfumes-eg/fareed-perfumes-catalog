# HANDOVER — Fareed Perfumes Catalog

Last updated: 2026-12-02

## What you own and where it lives

- Code: github.com/fareedperfumes-eg/fareed-perfumes-catalog (owner's GitHub account). Branches: `main` (live), `dev` (staging).
- Live site: https://fareedperfumes-eg.github.io/fareed-perfumes-catalog/ (GitHub Pages, free).
- Google Drive: folder "FAREED PERFUMES — MASTER PROJECT" with 8 numbered subfolders (01 SOURCE CODE … 08 FINAL HANDOVER). Important files are uploaded when created or approved; stable versions are kept dated and never deleted.
- Backups: an additional Drive folder "Fareed backup" holds the latest full HTML and a repo zip.
- Orders: arrive on the store's WhatsApp. Nothing else processes orders yet.

## Taking over as a new developer

1. Read README.md, ARCHITECTURE.md, OPERATIONS.md, DEPLOYMENT.md, TESTING.md (this order).
2. Clone the repo, run `node tests/smoke.js`.
3. Follow the publish flow in OPERATIONS.md exactly, including the token hygiene and the fresh-cache visual check.
4. Never touch: the owner's separate price app, the owner area, the encrypted payload, `catalog-prices.json`.

## Open items (as of this date)

- Sub-batch 3 (catalog cards, product detail, filters) in progress.
- Batch 4 (coupons, Fareed AI assistant, trust pages) — trust pages wait for the owner's real policy texts.
- Stage 3 (backend, admin panel, analytics, real reviews, order tracking, OWASP audit) — each external service needs an approved service-adoption report first. Free tiers only; nothing paid without the owner's explicit say.
