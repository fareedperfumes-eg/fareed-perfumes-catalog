# fareed-preview worker

Preview deployment of this repo at https://fareed-preview.engsalaheldinahmed.workers.dev

Redeploy from a fresh clone:
1. `mkdir -p preview-worker/assets && rsync -a --exclude .git --exclude preview-worker --exclude node_modules ./ preview-worker/assets/`
2. `cd preview-worker && npx wrangler deploy`

Note: the API worker's CORS allowlist includes the preview origin (intentional).
