# Architecture rules

- Staff Portal password submissions use `staff-login-with-recaptcha`; verify CAPTCHA once server-side and use the service-role-only atomic password-result RPC to avoid lost concurrent increments.
- Preserve the existing external Supabase connection; SQL and function deployment require explicit application there, not a replacement backend.
- Preserve existing staff role storage for compatibility; lockout authorization reads persisted roles server-side and never trusts a client-submitted role.- A staff password reset request is created only after `request-password-reset` verifies the requester's TOTP code server-side, and `boss-reset-staff-password` refuses requests without `identity_verified_at`; a public request alone must never lead to a credential change.
- Staff create/update authorization lives in `staff-policy.ts`, kept identical in `update-staff` and `create-staff-account` so each function deploys standalone; every staff-management function also refuses a locked or inactive caller.
- Database-side hardening for the external project is kept as runnable scripts in `docs/sql/`; a public `customers` insert never sets its own priority (trigger in `security_hardening.sql`).
