# Supabase setup (M2)

Free tier only. Do not enter any card.

## One-time project creation (owner, ~2 minutes)
1. supabase.com → "Start your project" → "Sign in with GitHub" (fareedperfumes-eg account) → authorize.
2. New project: name `fareed-store`, region closest to Egypt, free tier. Database password: let Supabase generate it (it is stored in the dashboard; nothing to remember).
3. From Project Settings → API, copy TWO publishable values and send them over: **Project URL** and **anon public key**. Both are safe to share — the anon key only reads published catalog data under RLS. The **service_role key never leaves Supabase** and is never pasted anywhere; Edge Functions read it from their own environment.

## Apply schema (agent, once URL + anon key arrive)
```
psql "$SUPABASE_DB_URL" -f supabase/migrations/001_core.sql
psql "$SUPABASE_DB_URL" -f supabase/migrations/002_rls.sql
psql "$SUPABASE_DB_URL" -f supabase/seed/003_seed_from_catalog.sql   # generated, idempotent
node scripts/verify-rls.mjs   # SUPABASE_URL + SUPABASE_ANON_KEY env; must be all-PASS
```
($SUPABASE_DB_URL is the session-mode connection string from Settings → Database; used only from the operator shell, never committed.)

## Regenerate the fallback snapshot (after any admin catalog change)
```
SUPABASE_URL=... SUPABASE_ANON_KEY=... node scripts/snapshot-catalog.mjs   # writes catalog.json
```
Commit + push catalog.json so GitHub Pages keeps serving a working catalog even if Supabase is unreachable. Automation of this step (repository-dispatch Action) is parked pending the owner's OK of a repo-secret token.

## Environment variables
- Frontend (committed, safe): SUPABASE_URL, SUPABASE_ANON_KEY — publishable by design.
- Edge Functions (Supabase dashboard → Edge Functions → Secrets): SUPABASE_SERVICE_ROLE_KEY (stays inside Supabase), plus nothing else.
- Never in the repo: service_role key, DB connection string, owner passwords. See SECRETS_INVENTORY.md policy.

## Rollback
catalog.json + git revert keep the storefront fully functional without Supabase. Dropping the Supabase project loses orders/customers only — export first (`scripts/export` TBD at M3) if any exist.
