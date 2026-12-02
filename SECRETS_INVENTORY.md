# SECRETS INVENTORY — names and locations only. NEVER values.

Last updated: 2026-12-02

| Secret | Where it lives | Notes |
| --- | --- | --- |
| Owner GitHub account password | Owner's vault | Account owns the repo and Pages. |
| Temporary GitHub push tokens | Nowhere persistent | Created per session (classic, 7-day, repo+workflow), deleted right after use; zero exist between sessions. |
| Owner-area recovery code | Single local file, destined for encrypted Drive upload | Never printed, never sent in chat. |
| Owner-area unlock code | Owner's vault | Never printed, never sent in chat. |
| Future backend keys (Supabase/Neon/Workers) | CI secrets + owner's vault | Do not exist yet; will be added at Stage 3 after approved service-adoption reports. |

Rules: no secret in the repo, the frontend, chat, screenshots or Drive in plain text. This file lists existence and location only.
