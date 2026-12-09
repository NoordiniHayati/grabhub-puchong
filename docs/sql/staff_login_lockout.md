# Activate Staff Portal auto-lock

Changes are prepared locally, not deployed to the existing external Supabase project.

1. Run `docs/sql/staff_login_lockout.sql` in that project's SQL Editor.
2. Deploy `staff-login-with-recaptcha` with its local `lockout.ts` file:
   `supabase functions deploy staff-login-with-recaptcha --project-ref YOUR_EXISTING_PROJECT_REF --no-verify-jwt`
   This is intentionally a public pre-login function; reCAPTCHA is validated inside it.
3. Keep existing function secrets configured: `RECAPTCHA_SECRET_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`. Never put the service-role key in browser code.
4. Test disposable Admin and IT Tech accounts: one/two wrong passwords do not lock, three lock, a subsequent correct password remains denied. Complete a fresh CAPTCHA each time.
5. Use Boss's existing Staff Account Management unlock action; confirm `account_locked=false`, `failed_login_count=0`, then test successful login, first-time password change if required, MFA and dashboard access.
6. Boss/Super Admin must not auto-lock. CAPTCHA errors, rate limits and email-confirmation errors must not count. Successful unlocked login clears the scoped account's count.

Existing RLS is not widened. A service-role-only atomic RPC counts failures and an update guard prevents self-unlock/count tampering, while resetting the counter on authorized unlock. Existing role storage is preserved.

Scope: consecutive incorrect-password submissions through Staff Portal, not direct calls to Supabase Auth's public API. This is not a global Auth ban and does not revoke all existing sessions; existing server authorization and RLS remain necessary. Auth's own rate limits continue to apply.

Rollback: website history does not restore deployed functions, SQL or account data. Restore the previous Edge Function separately and unlock affected test accounts via Boss; removing the new database functions/trigger is a separate SQL operation.