# DEPLOYMENT — Fareed Perfumes Catalog

Last updated: 2026-12-02

## Hosting

GitHub Pages, source = `main` branch root of `fareedperfumes-eg/fareed-perfumes-catalog`. Live URL: https://fareedperfumes-eg.github.io/fareed-perfumes-catalog/

## CI/CD

`.github/workflows/deploy.yml`:
- Trigger: push to `main` or `dev`.
- Job `test`: runs `node tests/smoke.js` on every push.
- Job `deploy`: `if: github.ref == 'refs/heads/main'`, publishes to Pages.
- Concurrency: `pages-${{ github.ref_name }}` — per-branch groups so a dev run never cancels the main deploy (a shared group caused a cancelled deploy on 2026-12-02; fixed in commit 5cf5ac8).

## Verifying a deploy

1. `curl` the live URL with a cache-buster (`?nc=$(date +%s)`) and byte-compare against the repo `index.html`.
2. Open the site in a real browser with the same cache-buster and screenshot the area that changed. Pages edge cache is ~600 s; without the cache-buster you can be shown a stale page.
3. Only then report the publish as live.

## Environments

Only production exists. `dev` is a CI-tested staging branch, not a deployed site.

> **worker source moved:** `fareed-store-api` lives in the private repo
> `fareedperfumes-eg/fareed-perfumes-calculator` under `worker/`. It is not in this repo
> because this repo is public and GitHub Pages publishes it.
