-- Auto-create a profile row whenever a new user registers in auth.users.
-- Runs with SECURITY DEFINER so it bypasses RLS.
-- Extra fields (role, name, etc.) are passed via raw_user_meta_data from the client.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    role,
    full_name,
    company_name,
    phone,
    city,
    gst_number,
    is_approved
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'role', 'buyer'),
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'company_name',
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'city',
    nullif(new.raw_user_meta_data->>'gst_number', ''),
    (new.raw_user_meta_data->>'role') = 'buyer'
  );
  return new;
end;
$$;

-- Drop if it already exists, then recreate
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute procedure public.handle_new_user();
