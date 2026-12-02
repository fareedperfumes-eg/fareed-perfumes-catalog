-- Stage 3: phone-based returning-customer loyalty rules
CREATE TABLE IF NOT EXISTS loyalty_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  min_orders int NOT NULL CHECK (min_orders >= 1),
  kind text NOT NULL CHECK (kind IN ('percent','fixed')),
  value int NOT NULL CHECK (value > 0),
  active boolean NOT NULL DEFAULT true,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS loyalty_rule_id uuid REFERENCES loyalty_rules(id),
  ADD COLUMN IF NOT EXISTS loyalty_discount_egp int NOT NULL DEFAULT 0;
