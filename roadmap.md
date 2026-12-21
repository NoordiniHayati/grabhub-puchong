# Staff auto-lock

- [x] Prepare scoped server-side lockout and atomic SQL.
- [x] Route Staff Portal login through the protected function.
- [x] Seven targeted policy tests passed; simulated locked response displays the warning, clears CAPTCHA and keeps the user on login without runtime errors.
- [ ] Apply SQL and deploy the function to the existing external Supabase project (requires owner deployment access).
- [ ] Verify three failures, blocked correct password, Boss unlock and successful login against that project (requires deployment and test accounts).

# Safe CSP patch

- [x] Apply compatible script restrictions and remove ignored security meta tags.
- [x] All 13 tests passed; homepage images, Services navigation, six registration steps and retained Back values checked without CSP violations.
- [ ] Complete real CAPTCHA, staff login/MFA and final registration on an approved domain (requires owner testing).
- [ ] Rerun ZAP on the published site (requires owner scan); published responses still carry no clickjacking header, which Lovable hosting does not let the app set.
- [ ] Restrict external image origins after inventorying saved profile-photo URLs (requires trusted-domain list).

# Live-domain verification

- [x] Checked existing published homepage navigation, staff CAPTCHA checkbox and registration through Step 6 without submitting data.
- [x] Published the security patch with owner approval; the updated live site showed all homepage images, the real CAPTCHA checkbox on Staff Login and registration through Step 6 with no blocked content.
- [x] Removed duplicate logo link; six-step browser check passed without the nested-link warning, all 13 tests passed and build OK.
- [ ] Complete human CAPTCHA, staff password login and MFA on the updated live site (requires owner participation).
- [ ] Submit and confirm a test registration in the staff list (requires owner-completed CAPTCHA).- [x] Fixed the scan findings on staff role changes and staff creation in code (see Security scan fixes).

# Verified password reset requests

- [x] Reset requests now need the staff member's authenticator code; Boss can issue a password only for a verified pending request.
- [ ] Run docs/sql/password_reset_verification.sql, then redeploy request-password-reset and boss-reset-staff-password on the existing external Supabase project (requires owner deployment access).
- [ ] Verify on the live project: wrong code creates no request, correct code creates one, Boss can issue a password (requires deployment and a test staff account).

# Security scan fixes

- [x] Staff role rules, locked-caller checks, walk-in priority, login messages, spreadsheet export and session re-checks fixed in code; 29 tests pass.
- [ ] Run docs/sql/security_hardening.sql and redeploy update-staff, create-staff-account (each with staff-policy.ts), boss-reset-staff-password, register-customer (with priority.ts) and staff-login-with-recaptcha on the existing external Supabase project (requires owner deployment access).
- [ ] Verify on the live project that an IT technician cannot create or promote a Boss and a locked account loses access (requires deployment and test accounts).
