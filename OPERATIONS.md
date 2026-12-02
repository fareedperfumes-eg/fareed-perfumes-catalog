# OPERATIONS — Fareed Perfumes Catalog

Last updated: 2026-12-02

## Publish flow (dev → CI → main)

1. Work on branch `dev` in a local clone.
2. `node tests/smoke.js` must pass (30 checks).
3. Commit, push `dev` (CI runs tests only), then merge to `main` and push `main` (CI runs tests, then the deploy job publishes to Pages). The workflow uses per-branch concurrency (`pages-<branch>`) so a dev push can never cancel the main deploy.
4. Verify the deploy: compare the live URL bytes against the local `index.html`, then open the site with a cache-busting query (`?nc=<timestamp>`) and screenshot-check the changed area. GitHub Pages caches for ~600 s; a byte-identical curl can still leave browsers showing the old page, and a cached page once made a shipped fix look broken. Never call a publish done without the fresh-cache visual check.
5. Delete any temporary push token immediately after the push session and confirm zero remain (GitHub → Settings → Developer settings → Tokens).

## Updating catalog content

Prices, items and badges are hand-set by the owner in the `D` array inside `index.html`. The owner's separate price app owns cost math; this storefront never exposes costs, supplier data or internal stock. "Latest additions" is array order — newly added items go at the end of `D`.

## Rollback

`git revert` the bad commit on `main` and push, or re-deploy the previous stable tag. Stable versions are kept as dated copies in Drive (`06 — RELEASES`); never delete an older stable when adding a newer one.

## Incidents

- 2026-12-02 v12.2.1: hero/nav refactor (v12.1) referenced the removed `.hd` logo element and froze the intro splash for all visitors. Found by live screenshot, fixed within ~15 min, smoke test added so JS referencing removed markup fails CI. Lesson logged in tests/smoke.js and step 4 above.
