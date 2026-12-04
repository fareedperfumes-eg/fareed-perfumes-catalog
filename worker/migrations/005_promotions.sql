-- 005_promotions.sql — STAGED, NOT APPLIED. Review before running on the real database.
-- Promotions are created INACTIVE (active default false). Nothing is shown to customers
-- until the owner switches one on in the admin. Idempotent.
CREATE TABLE IF NOT EXISTS promotions (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar          text NOT NULL,
  kind             text NOT NULL CHECK (kind IN ('percent', 'fixed')),
  value            numeric NOT NULL CHECK (value > 0),
  min_subtotal_egp numeric NOT NULL DEFAULT 0,
  product_ids      uuid[],
  starts_at        timestamptz,
  ends_at          timestamptz,
  max_uses         integer,
  used_count       integer NOT NULL DEFAULT 0,
  stackable        boolean NOT NULL DEFAULT false,
  active           boolean NOT NULL DEFAULT false,
  created_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS promotions_active_idx ON promotions (active, starts_at, ends_at);
