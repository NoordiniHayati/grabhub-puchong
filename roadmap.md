# Staff auto-lock

- [x] Prepare scoped server-side lockout and atomic SQL.
- [x] Route Staff Portal login through the protected function.
- [x] Seven targeted policy tests passed; simulated locked response displays the warning, clears CAPTCHA and keeps the user on login without runtime errors.
- [ ] Apply SQL and deploy the function to the existing external Supabase project (requires owner deployment access).
- [ ] Verify three failures, blocked correct password, Boss unlock and successful login against that project (requires deployment and test accounts).