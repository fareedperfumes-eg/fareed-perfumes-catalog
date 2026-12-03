-- 001_core.sql — FAREED PERFUMES 2.0 core schema (Supabase / Postgres 15+)
-- Builds on docs/DATABASE.md with corrections: gender codes m/w/u (not m32/w32/u30),
-- size keys 30/50/100 (data keys; display labels 30/55/110 live in settings).
-- Money: integer EGP. Arabic stored as-is. No seed rows here (see supabase/seed/).
-- Admin identity comes from Supabase Auth (auth.users + raw_user_meta_data->>'role'),
-- so no admin_users table is created.

create extension if not exists pgcrypto;  -- gen_random_uuid()

create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create table products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,              -- stable public id: p1..p102 (array order is append-only; never renumber)
  legacy_index int unique not null,       -- original D-array index, for migration traceability
  name_ar text not null,
  name_en text,
  inspired_by text,                       -- the "o" field today
  gender text not null check (gender in ('m','w','u')),
  family text not null check (family in ('oud','rose','fresh','amber','green')),
  notes_ar text,                          -- "no"
  persona_ar text,                        -- "wh"
  when_ar text,                           -- "wn" (season/occasion text)
  personality_ar text,                    -- "pe"
  search_text text,                       -- "s" (EN+AR search string)
  scent_vector smallint[] not null default '{}',  -- 14 dims: sweet,fresh,woody,floral,bold,soft,formal,fun,night,day,summer,winter,spring,all
  image_path text not null,               -- "im" (repo path today, Storage path after image migration)
  gallery jsonb not null default '[]',    -- "gl"
  active boolean not null default true,
  sort_order int not null,                -- = legacy_index (newest = highest)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create trigger trg_products_updated before update on products for each row execute function set_updated_at();

create table product_prices (             -- one row per product per size per bottle tier
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  size_ml int not null check (size_ml in (30,50,100)),   -- data keys; display 30/55/110
  tier text not null check (tier in ('reg','lux')),      -- عادي / فخم
  price_egp int not null check (price_egp >= 0),
  range_max_egp int check (range_max_egp is null or range_max_egp >= price_egp),  -- "X–Y" discount ranges
  unique (product_id, size_ml, tier)
);

create table shapes (                     -- the 4 bottle shapes (AS.shapes) + surcharges (SHP)
  id int primary key,                     -- 0..3, matches frontend h index
  name_ar text not null,
  images jsonb not null default '[]',
  surcharge jsonb not null default '{}',  -- {size_ml: egp} e.g. {"50":10,"100":18}; shape 0 (الأساسي) has none
  active boolean not null default true
);

create table customers (
  id uuid primary key default gen_random_uuid(),
  phone text unique not null,             -- E.164
  name text,
  governorate text,
  city text,
  address jsonb not null default '{}',    -- street/building/floor/apt/landmark/notes
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create trigger trg_customers_updated before update on customers for each row execute function set_updated_at();

create sequence order_no_seq start 1;

create table orders (
  id uuid primary key default gen_random_uuid(),
  order_no text unique not null default ('F-' || to_char(now(),'YYYY') || '-' || lpad(nextval('order_no_seq')::text,4,'0')),
  customer_id uuid references customers(id),
  status text not null default 'new'
    check (status in ('new','confirmed','preparing','shipped','delivered','cancelled')),
  channel text not null default 'whatsapp' check (channel in ('whatsapp')),
  subtotal_egp int not null check (subtotal_egp >= 0),
  discount_egp int not null default 0 check (discount_egp >= 0),
  delivery_egp int not null default 0 check (delivery_egp >= 0),
  total_egp int not null check (total_egp >= 0),
  coupon_id uuid,                         -- fk added after coupons table
  shipping jsonb not null default '{}',   -- name/phones/governorate/city/address snapshot at order time
  payment_method text check (payment_method in ('full_transfer','deposit','cod','instapay','vodafone_cash','paymob')),
  -- instapay / vodafone_cash = manual transfer to the owner's wallets (display-only, no gateway). paymob stays OFF.
  payment_status text not null default 'unpaid'
    -- awaiting_confirmation: customer says they transferred; the OWNER confirms receipt manually. Never auto-confirm.
    check (payment_status in ('unpaid','awaiting_confirmation','deposit_paid','paid','refunded')),
  payment_ref text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_orders_updated before update on orders for each row execute function set_updated_at();

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id),
  size_ml int not null,
  tier text not null,
  shape_id int references shapes(id),
  qty int not null check (qty > 0),
  unit_price_egp int not null,            -- snapshot at order time (server-validated)
  product_name_ar text not null           -- snapshot for invoices/ERP
);

create table coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  kind text not null check (kind in ('percent','fixed')),
  value int not null check (value > 0),
  min_subtotal_egp int not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  max_uses int,
  used_count int not null default 0,
  active boolean not null default true
);
alter table orders add constraint orders_coupon_fk foreign key (coupon_id) references coupons(id);

create table coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references coupons(id),
  order_id uuid not null references orders(id),
  created_at timestamptz not null default now()
);

create table reviews (                    -- real reviews only, moderated
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id),
  order_id uuid references orders(id),    -- verified purchase when set
  rating int not null check (rating between 1 and 5),
  body text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table settings (                   -- store config; public keys readable by anon (see 002_rls)
  key text primary key,
  value jsonb not null,
  public boolean not null default false   -- public=true rows are anon-readable
);

create table analytics_events (
  id bigint generated always as identity primary key,
  kind text not null,                     -- page_view, product_view, add_to_cart, order_placed, admin_audit
  product_id uuid references products(id),
  order_id uuid references orders(id),
  meta jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table inventory (                  -- NO ROWS until the owner supplies real stock.
  id uuid primary key default gen_random_uuid(),  -- storefront shows stock only for existing rows (no fake stock)
  product_id uuid not null references products(id) on delete cascade,
  size_ml int not null,
  tier text not null,
  on_hand int not null check (on_hand >= 0),
  updated_at timestamptz not null default now(),
  unique (product_id, size_ml, tier)
);
create trigger trg_inventory_updated before update on inventory for each row execute function set_updated_at();

-- Indexes
create index idx_products_active_family on products(active, family);
create index idx_products_gender on products(gender) where active;
create index idx_product_prices_product on product_prices(product_id);
create index idx_orders_status_created on orders(status, created_at desc);
create index idx_orders_customer on orders(customer_id);
create index idx_order_items_order on order_items(order_id);
create index idx_reviews_product_status on reviews(product_id, status);
create index idx_analytics_kind_created on analytics_events(kind, created_at desc);
