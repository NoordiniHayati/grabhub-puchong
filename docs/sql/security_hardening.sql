-- Run in the EXISTING external Supabase project's SQL Editor.
-- Replaces one function and adds one trigger; no rows are changed or deleted.
begin;

-- 1. A locked staff account can no longer edit homepage content or images.
create or replace function public.can_edit_homepage(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.staff_profiles
    where id = _user_id
      and status = 'active'
      and coalesce(account_locked, false) = false
      and role::text in ('boss', 'it_tech', 'it_technician', 'super_admin')
  );
$$;

-- 2. A public registration cannot give itself queue priority. Priority set at
--    registration is kept only when an active, unlocked staff member is signed
--    in on the device (or a server function sets it); otherwise it is "normal".
create or replace function public.enforce_public_registration_priority()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.role()) = 'service_role' then
    return new;
  end if;
  if not exists (
    select 1 from public.staff_profiles s
    where s.id = (select auth.uid())
      and s.status = 'active'
      and coalesce(s.account_locked, false) = false
  ) then
    new.priority_status := 'normal';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_public_registration_priority on public.customers;
create trigger trg_enforce_public_registration_priority
before insert on public.customers
for each row execute function public.enforce_public_registration_priority();

commit;
