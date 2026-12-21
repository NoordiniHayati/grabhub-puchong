-- Run in the EXISTING external Supabase project's SQL Editor, BEFORE deploying
-- the updated request-password-reset and boss-reset-staff-password functions.
-- Adds one column; no rows are deleted. Requests created before this change
-- stay unverified and can no longer be used to change a password.
alter table public.staff_password_reset_requests
  add column if not exists identity_verified_at timestamptz;
