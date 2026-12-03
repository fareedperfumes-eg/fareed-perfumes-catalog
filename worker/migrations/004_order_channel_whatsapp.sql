-- 004_order_channel_whatsapp.sql — M2: WhatsApp checkout also creates an order record.
-- Widens the channel constraint so channel can be 'site' or 'whatsapp'.
-- Idempotent: safe to run twice. The worker already falls back to 'site' if an old
-- constraint still rejects 'whatsapp', so this migration can be applied any time.
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_channel_check;
ALTER TABLE orders ADD CONSTRAINT orders_channel_check CHECK (channel IN ('site', 'whatsapp'));
