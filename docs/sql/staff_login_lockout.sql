-- Run in the EXISTING external Supabase project's SQL Editor.
begin;
alter table public.staff_profiles
  add column if not exists failed_login_count integer not null default 0,
  add column if not exists account_locked boolean not null default false;

create or replace function public.record_staff_password_result(p_staff_id uuid, p_success boolean)
returns table(failed_login_count integer, account_locked boolean)
language plpgsql security definer set search_path = '' as $$
declare staff public.staff_profiles%rowtype;
begin
  select * into staff from public.staff_profiles where id = p_staff_id for update;
  if not found then raise exception 'Staff profile not found'; end if;
  if staff.role::text in ('admin', 'it_tech') and not coalesce(staff.account_locked, false) then
    if p_success then
      update public.staff_profiles set failed_login_count = 0 where id = p_staff_id;
    else
      update public.staff_profiles
      set failed_login_count = coalesce(staff.failed_login_count, 0) + 1,
          account_locked = coalesce(staff.failed_login_count, 0) + 1 >= 3
      where id = p_staff_id;
    end if;
  end if;
  return query select coalesce(s.failed_login_count, 0), coalesce(s.account_locked, false)
    from public.staff_profiles s where s.id = p_staff_id;
end;
$$;
revoke all on function public.record_staff_password_result(uuid, boolean) from public, anon, authenticated;
grant execute on function public.record_staff_password_result(uuid, boolean) to service_role;

-- Keep existing RLS, prevent self-unlock/count tampering, reset count on authorized unlock.
create or replace function public.guard_staff_lockout_fields()
returns trigger language plpgsql security definer set search_path = '' as $$
declare caller_role text;
begin
  if new.account_locked is distinct from old.account_locked
     or new.failed_login_count is distinct from old.failed_login_count then
    if coalesce(auth.role(), '') <> 'service_role' and session_user not in ('postgres', 'supabase_admin') then
      select s.role::text into caller_role from public.staff_profiles s where s.id = auth.uid();
      if auth.uid() is null or auth.uid() = old.id or not coalesce((
        caller_role = 'super_admin'
        or (caller_role = 'boss' and old.role::text <> 'super_admin')
        or (caller_role = 'it_tech' and old.role::text = 'admin')
      ), false) then
        raise exception 'Not authorized to change staff lockout fields' using errcode = '42501';
      end if;
    end if;
  end if;
  if coalesce(old.account_locked, false) and new.account_locked = false then
    new.failed_login_count := 0;
  end if;
  return new;
end;
$$;
revoke all on function public.guard_staff_lockout_fields() from public, anon, authenticated;
drop trigger if exists guard_staff_lockout_fields on public.staff_profiles;
create trigger guard_staff_lockout_fields before update on public.staff_profiles
for each row execute function public.guard_staff_lockout_fields();
commit;