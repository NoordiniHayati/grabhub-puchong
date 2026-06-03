alter table public.customers
  add column if not exists marketing_consent boolean not null default false,
  add column if not exists terms_accepted_at timestamptz;
