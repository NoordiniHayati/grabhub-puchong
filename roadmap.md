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
- [ ] Verify published HTTP headers and rerun ZAP (requires publishing and scan results).
- [ ] Restrict external image origins after inventorying saved profile-photo URLs (requires trusted-domain list).