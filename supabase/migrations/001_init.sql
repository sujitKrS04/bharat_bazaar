-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles (extends auth.users)
create table profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  role text not null check (role in ('admin','seller','buyer')),
  full_name text,
  company_name text,
  phone text,
  city text,
  state text,
  gst_number text,
  avatar_url text,
  is_approved boolean default false,
  created_at timestamptz default now()
);

-- Categories
create table categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  icon text,
  image_url text,
  created_at timestamptz default now()
);

-- Stores (one per seller)
create table stores (
  id uuid primary key default uuid_generate_v4(),
  seller_id uuid references profiles(id) on delete cascade unique,
  name text not null,
  description text,
  logo_url text,
  city text,
  state text,
  is_approved boolean default false,
  rating numeric(3,2) default 0,
  total_orders int default 0,
  created_at timestamptz default now()
);

-- Products
create table products (
  id uuid primary key default uuid_generate_v4(),
  store_id uuid references stores(id) on delete cascade,
  seller_id uuid references profiles(id) on delete cascade,
  category_id uuid references categories(id),
  name text not null,
  description text,
  price numeric(10,2) not null,
  mrp numeric(10,2),
  moq int not null default 1,
  unit text default 'piece',
  stock int not null default 0,
  images text[] default '{}',
  tags text[] default '{}',
  is_active boolean default true,
  created_at timestamptz default now()
);

-- Orders
create table orders (
  id uuid primary key default uuid_generate_v4(),
  buyer_id uuid references profiles(id),
  seller_id uuid references profiles(id),
  store_id uuid references stores(id),
  status text default 'pending' check (status in ('pending','confirmed','processing','shipped','delivered','cancelled','rejected')),
  total_amount numeric(10,2) not null,
  shipping_address jsonb,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Order Items
create table order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id),
  quantity int not null,
  unit_price numeric(10,2) not null,
  total_price numeric(10,2) not null
);

-- Reviews
create table reviews (
  id uuid primary key default uuid_generate_v4(),
  buyer_id uuid references profiles(id),
  seller_id uuid references profiles(id),
  product_id uuid references products(id),
  order_id uuid references orders(id),
  rating int check (rating between 1 and 5),
  body text,
  created_at timestamptz default now()
);

-- RLS Policies
alter table profiles enable row level security;
alter table stores enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table reviews enable row level security;

-- profiles: users see own, admin sees all
create policy "profiles_select" on profiles for select using (auth.uid() = id or exists(select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "profiles_insert" on profiles for insert with check (auth.uid() = id);
create policy "profiles_update" on profiles for update using (auth.uid() = id or exists(select 1 from profiles where id = auth.uid() and role = 'admin'));

-- stores: public read approved, sellers manage own, admin all
create policy "stores_select" on stores for select using (is_approved = true or seller_id = auth.uid() or exists(select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "stores_insert" on stores for insert with check (seller_id = auth.uid());
create policy "stores_update" on stores for update using (seller_id = auth.uid() or exists(select 1 from profiles where id = auth.uid() and role = 'admin'));

-- products: public read active, sellers manage own
create policy "products_select" on products for select using (is_active = true or seller_id = auth.uid() or exists(select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "products_insert" on products for insert with check (seller_id = auth.uid());
create policy "products_update" on products for update using (seller_id = auth.uid() or exists(select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "products_delete" on products for delete using (seller_id = auth.uid() or exists(select 1 from profiles where id = auth.uid() and role = 'admin'));

-- orders: buyers see own, sellers see their store orders, admin sees all
create policy "orders_select" on orders for select using (buyer_id = auth.uid() or seller_id = auth.uid() or exists(select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "orders_insert" on orders for insert with check (buyer_id = auth.uid());
create policy "orders_update" on orders for update using (seller_id = auth.uid() or exists(select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "order_items_select" on order_items for select using (exists(select 1 from orders where id = order_id and (buyer_id = auth.uid() or seller_id = auth.uid())));
create policy "order_items_insert" on order_items for insert with check (exists(select 1 from orders where id = order_id and buyer_id = auth.uid()));

create policy "reviews_select" on reviews for select using (true);
create policy "reviews_insert" on reviews for insert with check (buyer_id = auth.uid());

-- Seed categories
insert into categories (name, slug, icon) values
  ('Apparel & Textiles', 'apparel', '👕'),
  ('Electronics', 'electronics', '📱'),
  ('FMCG & Groceries', 'fmcg', '🛒'),
  ('Spices & Agro', 'spices', '🌶️'),
  ('Home & Furniture', 'home-furniture', '🪑'),
  ('Industrial Goods', 'industrial', '⚙️'),
  ('Stationery & Office', 'stationery', '📦'),
  ('Beauty & Personal Care', 'beauty', '💄');
