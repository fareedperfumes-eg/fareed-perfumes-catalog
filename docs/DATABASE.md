# DATABASE.md — Stage 3 Database Design (PROPOSAL, not adopted)

Status: proposal. No external service is adopted until the owner picks the backend
(Neon + Cloudflare Workers vs Supabase). The schema below is plain PostgreSQL and
runs identically on Neon free tier and Supabase free tier (Postgres 15+).

Design rules
- Real data only. No seed rows, no demo products, no fake orders or reviews.
- Every table has a stable external id (uuid) for ERP sync, plus created_at/updated_at.
- Soft delete (deleted_at) on customer-facing entities so ERP never loses history.
- Money stored as integer EGP (no floats). Prices snapshot into order_items at order time.
- WhatsApp remains the order channel until order write-path is proven end to end.

## Tables

products
- id uuid pk default gen_random_uuid()
- slug text unique not null          -- stable public id, from catalog key
- name_ar text not null
- name_en text
- inspired_by text                   -- the "o" field today
- gender text check (gender in ('m32','w32','u30'))
- family text check (family in ('oud','rose','fresh','amber','green'))
- notes_ar text, notes_en text
- image text
- active boolean not null default true
- created_at timestamptz not null default now()
- updated_at timestamptz not null default now()
- deleted_at timestamptz

product_prices                       -- one row per product per size per bottle tier
- id uuid pk default gen_random_uuid()
- product_id uuid not null references products(id)
- size_ml int not null check (size_ml in (30,55,110))
- tier text not null check (tier in ('reg','lux'))
- price_egp int not null check (price_egp >= 0)
- unique (product_id, size_ml, tier)

customers
- id uuid pk default gen_random_uuid()
- phone text unique not null         -- E.164
- name text
- governorate text, city text, address text
- created_at timestamptz not null default now()
- deleted_at timestamptz

orders
- id uuid pk default gen_random_uuid()
- order_no text unique not null      -- human id, e.g. F-2026-0001
- customer_id uuid references customers(id)
- status text not null default 'new'
  check (status in ('new','confirmed','preparing','shipped','delivered','cancelled'))
- channel text not null default 'whatsapp'  -- whatsapp until web checkout is proven
- subtotal_egp int not null, discount_egp int not null default 0,
  delivery_egp int not null default 0, total_egp int not null
- coupon_id uuid references coupons(id)
- notes text
- created_at timestamptz not null default now()
- updated_at timestamptz not null default now()

order_items
- id uuid pk default gen_random_uuid()
- order_id uuid not null references orders(id)
- product_id uuid not null references products(id)
- size_ml int not null, tier text not null, qty int not null check (qty > 0)
- unit_price_egp int not null        -- snapshot at order time
- product_name_ar text not null      -- snapshot for invoices/ERP

coupons
- id uuid pk default gen_random_uuid()
- code text unique not null
- kind text not null check (kind in ('percent','fixed'))
- value int not null check (value > 0)
- min_subtotal_egp int not null default 0
- starts_at timestamptz, ends_at timestamptz
- max_uses int, used_count int not null default 0
- active boolean not null default true

coupon_redemptions
- id uuid pk default gen_random_uuid()
- coupon_id uuid not null references coupons(id)
- order_id uuid not null references orders(id)
- created_at timestamptz not null default now()

reviews                            -- real reviews only, moderated
- id uuid pk default gen_random_uuid()
- product_id uuid not null references products(id)
- order_id uuid references orders(id)   -- verified purchase when set
- rating int not null check (rating between 1 and 5)
- body text
- status text not null default 'pending' check (status in ('pending','approved','rejected'))
- created_at timestamptz not null default now()

analytics_events
- id bigint generated always as identity pk
- kind text not null                 -- page_view, product_view, add_to_cart, order_placed
- product_id uuid references products(id)
- order_id uuid references orders(id)
- meta jsonb not null default '{}'
- created_at timestamptz not null default now()

admin_users
- id uuid pk default gen_random_uuid()
- email citext unique not null
- password_hash text not null        -- argon2id, never stored in repo
- role text not null default 'owner' check (role in ('owner','staff'))
- created_at timestamptz not null default now()

Indexes: products(active,family), product_prices(product_id), orders(status, created_at desc),
orders(customer_id), order_items(order_id), reviews(product_id,status), analytics_events(kind,created_at desc).

ERP readiness: every row carries uuid + timestamps; read APIs are cursor-paginated;
a /export endpoint (API.md) streams full tables as CSV/JSON for the owner's ERP import.
