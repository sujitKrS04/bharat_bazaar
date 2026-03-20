-- 005: Fix infinite-recursion in RLS policies
--
-- Root cause: policies on `profiles` contained sub-queries like
--   exists(select 1 from profiles where id = auth.uid() and role = 'admin')
-- PostgreSQL evaluates that sub-query under the same policy, causing
-- infinite recursion → Supabase REST API returns 500 on every profiles SELECT.
--
-- Fix: introduce a SECURITY DEFINER helper function `get_my_role()` that reads
-- the current user's role bypassing RLS, then replace every inline
-- `exists(select 1 from profiles …)` admin-check with `get_my_role() = 'admin'`.

-- ─── Helper ────────────────────────────────────────────────────────────────
create or replace function public.get_my_role()
returns text language sql security definer stable set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

-- ─── profiles ──────────────────────────────────────────────────────────────
drop policy if exists "profiles_select" on profiles;
create policy "profiles_select" on profiles for select
  using (auth.uid() = id or get_my_role() = 'admin');

drop policy if exists "profiles_update" on profiles;
create policy "profiles_update" on profiles for update
  using (auth.uid() = id or get_my_role() = 'admin');

drop policy if exists "profiles_delete" on profiles;
create policy "profiles_delete" on profiles for delete
  using (get_my_role() = 'admin');

-- ─── stores ────────────────────────────────────────────────────────────────
drop policy if exists "stores_select" on stores;
create policy "stores_select" on stores for select
  using (is_approved = true or seller_id = auth.uid() or get_my_role() = 'admin');

drop policy if exists "stores_update" on stores;
create policy "stores_update" on stores for update
  using (seller_id = auth.uid() or get_my_role() = 'admin');

drop policy if exists "stores_delete" on stores;
create policy "stores_delete" on stores for delete
  using (seller_id = auth.uid() or get_my_role() = 'admin');

-- ─── products ──────────────────────────────────────────────────────────────
drop policy if exists "products_select" on products;
create policy "products_select" on products for select
  using (is_active = true or seller_id = auth.uid() or get_my_role() = 'admin');

drop policy if exists "products_update" on products;
create policy "products_update" on products for update
  using (seller_id = auth.uid() or get_my_role() = 'admin');

drop policy if exists "products_delete" on products;
create policy "products_delete" on products for delete
  using (seller_id = auth.uid() or get_my_role() = 'admin');

-- ─── orders ────────────────────────────────────────────────────────────────
drop policy if exists "orders_select" on orders;
create policy "orders_select" on orders for select
  using (buyer_id = auth.uid() or seller_id = auth.uid() or get_my_role() = 'admin');

drop policy if exists "orders_update" on orders;
create policy "orders_update" on orders for update
  using (seller_id = auth.uid() or get_my_role() = 'admin');

drop policy if exists "orders_delete" on orders;
create policy "orders_delete" on orders for delete
  using (get_my_role() = 'admin');

-- ─── order_items ───────────────────────────────────────────────────────────
drop policy if exists "order_items_select" on order_items;
create policy "order_items_select" on order_items for select
  using (
    exists(
      select 1 from orders where id = order_id
      and (buyer_id = auth.uid() or seller_id = auth.uid() or get_my_role() = 'admin')
    )
  );

drop policy if exists "order_items_insert" on order_items;
create policy "order_items_insert" on order_items for insert
  with check (
    exists(select 1 from orders where id = order_id and buyer_id = auth.uid())
    or get_my_role() = 'admin'
  );

drop policy if exists "order_items_delete" on order_items;
create policy "order_items_delete" on order_items for delete
  using (get_my_role() = 'admin');

-- ─── categories ────────────────────────────────────────────────────────────
drop policy if exists "categories_insert" on categories;
create policy "categories_insert" on categories for insert
  with check (get_my_role() = 'admin');

drop policy if exists "categories_update" on categories;
create policy "categories_update" on categories for update
  using (get_my_role() = 'admin');

drop policy if exists "categories_delete" on categories;
create policy "categories_delete" on categories for delete
  using (get_my_role() = 'admin');

-- ─── reviews ───────────────────────────────────────────────────────────────
drop policy if exists "reviews_delete" on reviews;
create policy "reviews_delete" on reviews for delete
  using (buyer_id = auth.uid() or get_my_role() = 'admin');
