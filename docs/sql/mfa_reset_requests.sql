-- Run this once in your Supabase SQL editor.
-- MFA reset requests (lost authenticator) ------------------------------------

create table if not exists public.mfa_reset_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

grant select, insert, update on public.mfa_reset_requests to authenticated;
grant all on public.mfa_reset_requests to service_role;

alter table public.mfa_reset_requests enable row level security;

-- Users may raise and read their own request
create policy "own requests insert"
  on public.mfa_reset_requests for insert to authenticated
  with check (auth.uid() = user_id);

create policy "own requests select"
  on public.mfa_reset_requests for select to authenticated
  using (auth.uid() = user_id);

-- Boss / super admin / IT can see and approve all requests
create policy "staff manage requests select"
  on public.mfa_reset_requests for select to authenticated
  using (exists (
    select 1 from public.staff_profiles p
    where p.id = auth.uid() and p.role in ('boss', 'super_admin', 'it_tech')
  ));

create policy "staff manage requests update"
  on public.mfa_reset_requests for update to authenticated
  using (exists (
    select 1 from public.staff_profiles p
    where p.id = auth.uid() and p.role in ('boss', 'super_admin', 'it_tech')
  ));

-- Boss-approved deletion of another user's authenticator factors -------------

create or replace function public.boss_delete_mfa_factor(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not exists (
    select 1 from public.staff_profiles p
    where p.id = auth.uid() and p.role in ('boss', 'super_admin', 'it_tech')
  ) then
    raise exception 'Not authorised to reset authenticators';
  end if;

  delete from auth.mfa_factors where user_id = target_user_id;
end;
$$;

revoke all on function public.boss_delete_mfa_factor(uuid) from public;
grant execute on function public.boss_delete_mfa_factor(uuid) to authenticated;
