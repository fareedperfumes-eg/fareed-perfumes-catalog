# fareed-preview worker

Preview deployment of this repo at https://fareed-preview.engsalaheldinahmed.workers.dev

Build and deploy:

1. `node scripts/build_preview.mjs` — copies the site into `preview-worker/assets/`
   (git-ignored), adds the preview banner at the top of `index.html`, and points the
   page's API calls at the preview's own origin.
2. `cd preview-worker && npx wrangler deploy`

How it stays honest:

- The banner is visible at the top of every page: the data is the real store's, and
  nothing done here reaches the live store.
- `GET /api/*` is proxied to the real API through a service binding, so content and
  price steps are the real ones (the page shows the same prices as the live site).
- Every other method on `/api/*` returns 403, so no order can be placed from here.
