-- 004: Admin privileges + missing columns fix
-- Run this in Supabase SQL Editor or via `supabase db push`

-- ─── 0. Helper function (idempotent — also created in 005) ────────────────
-- Must be defined before the policies below reference it.
create or replace function public.get_my_role()
returns text language sql security definer stable set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

-- ─── 1. Add missing columns to stores ────────────────────────────────────
alter table stores
  add column if not exists gst_number text,
  add column if not exists contact_email text,
  add column if not exists contact_phone text,
  add column if not exists bank_details jsonb;

-- ─── 2. Add missing columns to orders (tracking) ──────────────────────────
alter table orders
  add column if not exists tracking_number text,
  add column if not exists courier_name text;

-- ─── 3. Admin delete on profiles ──────────────────────────────────────────
drop policy if exists "profiles_delete" on profiles;
create policy "profiles_delete" on profiles for delete
  using (get_my_role() = 'admin');

-- ─── 4. Admin delete on stores ────────────────────────────────────────────
drop policy if exists "stores_delete" on stores;
create policy "stores_delete" on stores for delete
  using (seller_id = auth.uid() or get_my_role() = 'admin');

-- ─── 5. Admin access to order_items (for dashboard analytics) ─────────────
drop policy if exists "order_items_select" on order_items;
create policy "order_items_select" on order_items for select
  using (
    exists(
      select 1 from orders
      where id = order_id and (
        buyer_id = auth.uid()
        or seller_id = auth.uid()
        or get_my_role() = 'admin'
      )
    )
  );

-- ─── 6. Admin delete on order_items ───────────────────────────────────────
drop policy if exists "order_items_delete" on order_items;
create policy "order_items_delete" on order_items for delete
  using (get_my_role() = 'admin');

-- ─── 7. Admin insert on order_items (via cascade delete repair) ───────────
drop policy if exists "order_items_insert" on order_items;
create policy "order_items_insert" on order_items for insert
  with check (
    exists(select 1 from orders where id = order_id and buyer_id = auth.uid())
    or get_my_role() = 'admin'
  );

-- ─── 8. Admin delete on orders ────────────────────────────────────────────
drop policy if exists "orders_delete" on orders;
create policy "orders_delete" on orders for delete
  using (get_my_role() = 'admin');

-- ─── 9. Categories: public read, admin insert/update/delete ───────────────
alter table categories enable row level security;

drop policy if exists "categories_select" on categories;
create policy "categories_select" on categories for select using (true);

drop policy if exists "categories_insert" on categories;
create policy "categories_insert" on categories for insert
  with check (get_my_role() = 'admin');

drop policy if exists "categories_update" on categories;
create policy "categories_update" on categories for update
  using (get_my_role() = 'admin');

drop policy if exists "categories_delete" on categories;
create policy "categories_delete" on categories for delete
  using (get_my_role() = 'admin');

-- ─── 10. Reviews: admin delete ────────────────────────────────────────────
drop policy if exists "reviews_delete" on reviews;
create policy "reviews_delete" on reviews for delete
  using (buyer_id = auth.uid() or get_my_role() = 'admin');
