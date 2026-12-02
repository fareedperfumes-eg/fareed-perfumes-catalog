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
| Future Cloudflare Worker secrets | Cloudflare Worker secrets + owner's vault | Do not exist yet; added when the Worker is deployed. |

Rules: no secret in the repo, the frontend, chat, screenshots or Drive in plain text. This file lists existence and location only.
