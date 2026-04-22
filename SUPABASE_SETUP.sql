-- ============================================================
-- SMARTMARKET — COMPLETE SUPABASE SQL SETUP
-- Run these in order inside Supabase SQL Editor
-- ============================================================


-- ============================================================
-- STEP 1: TABLES
-- ============================================================

-- 1a. Profiles (linked to Supabase Auth)
create table if not exists profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  name       text not null,
  role       text not null default 'buyer' check (role in ('buyer', 'seller', 'admin')),
  avatar_url text,
  created_at timestamptz default now()
);

-- 1b. Products
create table if not exists products (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  price       numeric(10, 2) not null check (price >= 0),
  image_url   text,
  category    text,
  seller_id   uuid not null references profiles(id) on delete cascade,
  created_at  timestamptz default now()
);

-- 1c. Cart
create table if not exists cart (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  quantity   int not null default 1 check (quantity > 0),
  created_at timestamptz default now(),
  unique(user_id, product_id)
);

-- 1d. Orders
create table if not exists orders (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references profiles(id) on delete cascade,
  total_amount numeric(10, 2) not null,
  status       text not null default 'pending' check (status in ('pending','shipped','delivered','cancelled')),
  created_at   timestamptz default now()
);

-- 1e. Order Items
create table if not exists order_items (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  quantity   int not null check (quantity > 0),
  price      numeric(10, 2) not null,
  created_at timestamptz default now()
);

-- 1f. Reviews
create table if not exists reviews (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  user_id    uuid not null references profiles(id) on delete cascade,
  rating     int not null check (rating between 1 and 5),
  comment    text,
  created_at timestamptz default now(),
  unique(product_id, user_id)  -- one review per buyer per product
);


-- ============================================================
-- STEP 2: ROW LEVEL SECURITY (RLS)
-- ============================================================

alter table profiles    enable row level security;
alter table products    enable row level security;
alter table cart        enable row level security;
alter table orders      enable row level security;
alter table order_items enable row level security;
alter table reviews     enable row level security;


-- ---- PROFILES ----
-- Anyone can read profiles (needed for seller names, etc.)
create policy "Profiles are publicly readable"
  on profiles for select using (true);

-- Users can insert/update their own profile
create policy "Users can insert own profile"
  on profiles for insert with check (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);


-- ---- PRODUCTS ----
-- Anyone can read products
create policy "Products are publicly readable"
  on products for select using (true);

-- Only sellers can create products
create policy "Sellers can create products"
  on products for insert
  with check (
    auth.uid() = seller_id
    and exists (
      select 1 from profiles where id = auth.uid() and role = 'seller'
    )
  );

-- Sellers can update/delete their own products
create policy "Sellers can update own products"
  on products for update using (auth.uid() = seller_id);

create policy "Sellers can delete own products"
  on products for delete using (auth.uid() = seller_id);

-- Admins can manage all products
create policy "Admins can manage all products"
  on products for all
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));


-- ---- CART ----
-- Users can only see and manage their own cart
create policy "Users manage own cart"
  on cart for all using (auth.uid() = user_id);


-- ---- ORDERS ----
-- Buyers see their own orders
create policy "Buyers see own orders"
  on orders for select using (auth.uid() = user_id);

-- Buyers can create orders
create policy "Buyers can create orders"
  on orders for insert with check (auth.uid() = user_id);

-- Admins see all orders
create policy "Admins see all orders"
  on orders for select
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- Admins can update order status
create policy "Admins can update orders"
  on orders for update
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- Sellers can see order_items for their products (via join)
create policy "Sellers see relevant orders"
  on orders for select
  using (
    exists (
      select 1 from profiles where id = auth.uid() and role = 'seller'
    )
  );


-- ---- ORDER ITEMS ----
create policy "Users see own order items"
  on order_items for select
  using (
    exists (
      select 1 from orders where id = order_items.order_id and user_id = auth.uid()
    )
  );

create policy "Users can insert order items"
  on order_items for insert
  with check (
    exists (
      select 1 from orders where id = order_items.order_id and user_id = auth.uid()
    )
  );

-- Admins and sellers can see all order items
create policy "Admins see all order items"
  on order_items for select
  using (exists (select 1 from profiles where id = auth.uid() and role in ('admin','seller')));


-- ---- REVIEWS ----
-- Anyone can read reviews
create policy "Reviews are publicly readable"
  on reviews for select using (true);

-- Authenticated buyers can create reviews
create policy "Buyers can create reviews"
  on reviews for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from profiles where id = auth.uid() and role = 'buyer'
    )
  );

-- Users can update/delete their own reviews
create policy "Users can manage own reviews"
  on reviews for update using (auth.uid() = user_id);

create policy "Users can delete own reviews"
  on reviews for delete using (auth.uid() = user_id);


-- ============================================================
-- STEP 3: AUTO-CREATE PROFILE ON SIGNUP (Trigger)
-- ============================================================

create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'buyer')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();


-- ============================================================
-- STEP 4: STORAGE BUCKET SETUP
-- Run this in SQL editor after creating the bucket in UI
-- ============================================================

-- Create the storage bucket via Supabase Dashboard:
-- Storage → New Bucket → Name: "product-images" → Public: ON

-- Then run these storage policies:
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Allow authenticated sellers to upload
create policy "Sellers can upload product images"
  on storage.objects for insert
  with check (
    bucket_id = 'product-images'
    and auth.role() = 'authenticated'
  );

-- Allow public read
create policy "Product images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'product-images');

-- Allow owners to delete their images
create policy "Users can delete own images"
  on storage.objects for delete
  using (
    bucket_id = 'product-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );


-- ============================================================
-- STEP 5: USEFUL INDEXES (for performance)
-- ============================================================

create index if not exists idx_products_seller    on products(seller_id);
create index if not exists idx_products_category  on products(category);
create index if not exists idx_cart_user          on cart(user_id);
create index if not exists idx_orders_user        on orders(user_id);
create index if not exists idx_orders_status      on orders(status);
create index if not exists idx_order_items_order  on order_items(order_id);
create index if not exists idx_reviews_product    on reviews(product_id);


-- ============================================================
-- STEP 6: ENABLE REALTIME (for order status updates)
-- ============================================================

-- Run in SQL editor:
alter publication supabase_realtime add table orders;
alter publication supabase_realtime add table order_items;


-- ============================================================
-- STEP 7: SEED DATA (Optional - for testing)
-- ============================================================

-- Create a test admin user via Supabase Auth UI first,
-- then run this to make them admin:
-- UPDATE profiles SET role = 'admin' WHERE id = 'paste-user-uuid-here';


-- Sample products (replace seller_id with an actual seller UUID):
/*
insert into products (title, description, price, category, seller_id, image_url) values
  ('iPhone 15 Pro', 'Latest Apple flagship smartphone with A17 Pro chip', 134999, 'Electronics', 'SELLER_UUID', 'https://images.unsplash.com/photo-1696446702183-8e8f3b5d3f0f?w=400'),
  ('Sony WH-1000XM5', 'Industry-leading noise cancelling headphones', 24990, 'Electronics', 'SELLER_UUID', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'),
  ('The Alchemist', 'Paulo Coelho bestselling novel', 299, 'Books', 'SELLER_UUID', 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
  ('Nike Air Max 270', 'Comfortable running shoes with Air unit cushioning', 12995, 'Clothing', 'SELLER_UUID', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400');
*/


-- ============================================================
-- VERIFY SETUP
-- ============================================================

-- Run this to check everything is set up correctly:
select
  table_name,
  (select count(*) from information_schema.table_constraints 
   where constraint_type = 'ROW SECURITY' and table_name = t.table_name) as rls_enabled
from information_schema.tables t
where table_schema = 'public'
order by table_name;
