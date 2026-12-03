# SECRETS INVENTORY — names and locations only. NEVER values.

Last updated: 2026-12-02

| Secret | Where it lives | Notes |
| --- | --- | --- |
| Owner GitHub account password | Owner's vault | Account owns the repo and Pages. |
| Temporary GitHub push tokens | Nowhere persistent | Created per session (classic, 7-day, repo+workflow), deleted right after use; zero exist between sessions. |
| Owner-area recovery code | Single local file, destined for encrypted Drive upload | Never printed, never sent in chat. |
| Owner-area unlock code | Owner's vault | Never printed, never sent in chat. |
| Neon DB owner password (project fareed-store, role neondb_owner) | Owner's vault: "Neon fareed-store DB owner password" | Host ep-square-surf-bh79i9wp-pooler.c-10.eu-central-1.aws.neon.tech, db neondb, branch br-fragrant-violet-bh5cohar. Used only server-side (Worker secret), never in repo or frontend. |
| Neon API key (fareed-store-admin) | Owner's vault: "Neon API key (fareed-store-admin)" | Management API only; not needed by the app. |
| Cloudflare Workers OAuth refresh token | Owner's vault: "Cloudflare Workers OAuth refresh token (fareed-store)" | Mints short-lived access tokens for wrangler deploys of fareed-store-api (account b39270f6403731f7f5d3c37d696da284). |
| Neon connection inside Cloudflare | Cloudflare Hyperdrive config fareed-store-neon (ceacb1c87c54405eb25dac0190f93d54) | The DB password lives inside the Hyperdrive config; the same password is the vault entry above. Bound to the worker as HYPERDRIVE. |

Rules: no secret in the repo, the frontend, chat, screenshots or Drive in plain text. This file lists existence and location only.
