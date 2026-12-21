# Architecture rules

- Staff Portal password submissions use `staff-login-with-recaptcha`; verify CAPTCHA once server-side and use the service-role-only atomic password-result RPC to avoid lost concurrent increments.
- Preserve the existing external Supabase connection; SQL and function deployment require explicit application there, not a replacement backend.
- Preserve existing staff role storage for compatibility; lockout authorization reads persisted roles server-side and never trusts a client-submitted role.- A staff password reset request is created only after `request-password-reset` verifies the requester's TOTP code server-side, and `boss-reset-staff-password` refuses requests without `identity_verified_at`; a public request alone must never lead to a credential change.
