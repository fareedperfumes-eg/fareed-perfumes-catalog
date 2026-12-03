-- 002_rls.sql — Row Level Security. Model:
--   anon (storefront visitors): SELECT published catalog data only. No inserts/updates anywhere.
--   service_role (Edge Functions): bypasses RLS by definition — order writes live there.
--   authenticated admin: role claim in raw_user_meta_data->>'role' in ('owner','staff') → full CRUD.
-- Customer PII (customers, orders, order_items, coupon_redemptions) is NEVER anon-readable.

create or replace function is_admin() returns boolean language sql stable as $$
  select coalesce((auth.jwt() -> 'user_metadata' ->> 'role') in ('owner','staff'), false)
$$;

alter table products enable row level security;
alter table product_prices enable row level security;
alter table shapes enable row level security;
alter table customers enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table coupons enable row level security;
alter table coupon_redemptions enable row level security;
alter table reviews enable row level security;
alter table settings enable row level security;
alter table analytics_events enable row level security;
alter table inventory enable row level security;

-- Catalog reads (anon + authenticated)
create policy products_public_read on products for select
  using (active and deleted_at is null);
create policy prices_public_read on product_prices for select
  using (exists (select 1 from products p where p.id = product_id and p.active and p.deleted_at is null));
create policy shapes_public_read on shapes for select using (active);
create policy settings_public_read on settings for select using (public);
create policy reviews_public_read on reviews for select using (status = 'approved');
create policy inventory_public_read on inventory for select
  using (exists (select 1 from products p where p.id = product_id and p.active and p.deleted_at is null));

-- Review submission goes through the Edge Function (validation + pending status); no direct anon insert.
-- Analytics ingest goes through the Edge Function (kind allowlist, 1kb meta cap); no direct anon insert.

-- Admin full access (authenticated users whose user_metadata.role is owner/staff)
create policy products_admin on products for all to authenticated using (is_admin()) with check (is_admin());
create policy prices_admin on product_prices for all to authenticated using (is_admin()) with check (is_admin());
create policy shapes_admin on shapes for all to authenticated using (is_admin()) with check (is_admin());
create policy customers_admin on customers for all to authenticated using (is_admin()) with check (is_admin());
create policy orders_admin on orders for all to authenticated using (is_admin()) with check (is_admin());
create policy order_items_admin on order_items for all to authenticated using (is_admin()) with check (is_admin());
create policy coupons_admin on coupons for all to authenticated using (is_admin()) with check (is_admin());
create policy redemptions_admin on coupon_redemptions for all to authenticated using (is_admin()) with check (is_admin());
create policy reviews_admin on reviews for all to authenticated using (is_admin()) with check (is_admin());
create policy settings_admin on settings for all to authenticated using (is_admin()) with check (is_admin());
create policy analytics_admin on analytics_events for all to authenticated using (is_admin()) with check (is_admin());
create policy inventory_admin on inventory for all to authenticated using (is_admin()) with check (is_admin());

-- Note: there are intentionally NO anon insert policies. Order creation, coupon validation,
-- review submission and analytics ingest are Edge-Function-only so they are validated server-side.
