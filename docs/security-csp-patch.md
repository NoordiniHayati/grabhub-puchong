# Safe CSP patch and remaining checks

## Applied

- Removed `unsafe-eval` and blanket `unsafe-inline` from script sources.
- Allowed the exact SHA-256 hash of the badge script observed on the published site. If the hosting-injected script changes, verify its new content before updating the hash; do not restore blanket inline-script access automatically.
- Removed ignored header-only meta tags (X-Frame-Options, Permissions-Policy, X-Content-Type-Options) and the ignored meta `frame-ancestors` directive.
- Used the supported `name="referrer"` meta format.
- Aligned the existing alternative Vercel header policy with the script changes. This file is not evidence that Lovable hosting sends those headers.

## Deliberately retained for compatibility

- `style-src 'unsafe-inline'`: the app uses dynamic inline styles; tightening this is outside the safe first patch.
- (Resolved, see below.) `img-src` no longer allows every HTTPS origin.

## Hosting limitation

Lovable documentation does not document a custom HTTP security-header configuration for this classic hosted app. Do not assume `vercel.json` or a `_headers` file is honored there. Removing ignored HTML directives does not fix clickjacking. Real CSP `frame-ancestors`, X-Frame-Options, Permissions-Policy and nosniff need a confirmed hosting-level mechanism. A frame policy must also account for the editor's embedded preview.

## Verification before declaring production secure

Local checks passed: 13 tests, homepage images, Services navigation, staff login page, all six registration steps, final CAPTCHA frame and retained values after Back. No browser CSP violations were observed on the checked pages. The CAPTCHA reports the pre-existing localhost domain restriction; real verification was not completed. A follow-up fix removed the registration logo's duplicate nested link; local checks no longer emitted that warning.

Live-domain follow-up: the existing published site on `grabhub-puchong.lovable.app` displayed the real staff CAPTCHA checkbox and registration reached Step 6 without submission. It still served commit `938b794`, not the security patch. Response headers included HSTS, nosniff and Referrer-Policy, but no CSP or X-Frame-Options was observed. No CAPTCHA challenge was solved, no staff password/MFA authentication was completed, and no registration was submitted. These remain owner-assisted checks after publication.

1. Confirm home images, navigation, staff login and all six registration steps still render under the patched policy.
2. Complete real CAPTCHA on an approved domain. Localhost is not allowed by the current site key, so local widget rendering cannot prove successful verification, login or final submission.
3. With a test staff account, verify password login, MFA setup/challenge and dashboard access. No accounts or customer records should be created just to check CSP without owner approval.
4. After publishing, check actual response headers and browser CSP errors, including the hosting-injected badge, then rerun ZAP. Do not claim a particular finding count before measuring it.

No database, Edge Function, authentication or route changes are part of this patch.
Published follow-up (21 Dec 2026): the patch was published. The live site then served the tightened policy; homepage images loaded, the real CAPTCHA checkbox rendered on Staff Login and at registration Step 6, and no policy violations were recorded. Response headers were unchanged (HSTS, nosniff, Referrer-Policy; no CSP or X-Frame-Options header). Human CAPTCHA completion, staff password login, MFA and a real submission were still not performed.

Image-source follow-up (21 Dec 2026): `img-src` is limited to the site itself, `data:`, `blob:`, the project's storage origin and the two CAPTCHA origins. Consequence: a staff profile photo saved as a link to any other website (the manual "Profile photo URL" field in Biodata Settings) no longer displays; photos uploaded through the app are unaffected. Saved external links were not inventoried, because the database is not reachable from the code workspace.
