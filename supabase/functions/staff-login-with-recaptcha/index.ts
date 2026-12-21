import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { z } from "https://esm.sh/zod@3.25.76";
import { failureOutcome, isLockoutRole, isWrongPassword, LOCK_MESSAGE } from "./lockout.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const parsed = z.object({
      email: z.string().trim().email().max(254),
      password: z.string().min(1).max(1024),
      recaptchaToken: z.string().min(1).max(8192),
    }).safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: "Valid email, password and reCAPTCHA are required." }, 400);
    const { email, password, recaptchaToken } = parsed.data;

    const SECRET = Deno.env.get("RECAPTCHA_SECRET_KEY");
    if (!SECRET) return json({ error: "reCAPTCHA secret not configured" }, 500);

    // Verify recaptcha
    const verifyRes = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: SECRET, response: recaptchaToken }),
    });
    const verifyData = await verifyRes.json();
    if (!verifyData.success) {
      return json({ error: "reCAPTCHA verification failed" }, 400);
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
    const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!SUPABASE_URL || !ANON_KEY || !SERVICE_ROLE_KEY) {
      return json({ error: "Staff login is not configured. Please contact your administrator." }, 503);
    }

    const options = { auth: { persistSession: false, autoRefreshToken: false } };
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, options);
    // The role/lock comes from the database, never from the browser.
    const { data: initialProfile, error: lookupError } = await admin
      .from("staff_profiles")
      .select("id, role, account_locked")
      .ilike("email", email.replace(/[\\%_]/g, "\\$&"))
      .maybeSingle();
    if (lookupError) return json({ error: "Unable to check staff account. Please try again." }, 503);
    const GENERIC = "Invalid credentials. Please try again.";
    if (!initialProfile) return json({ error: GENERIC }, 401);
    // Whether the account is locked is revealed only after the correct password,
    // so the login form cannot be used to look up an account's state.
    const alreadyLocked = initialProfile.account_locked === true;

    // Sign in to obtain session tokens
    const authClient = createClient(SUPABASE_URL, ANON_KEY, options);
    const { data: signInData, error: signInError } = await authClient.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError || !signInData.session || !signInData.user) {
      if (alreadyLocked) return json({ error: GENERIC }, 401);
      if (signInError && isWrongPassword(signInError) && isLockoutRole(initialProfile.role)) {
        const { data: result, error: countError } = await admin.rpc("record_staff_password_result", {
          p_staff_id: initialProfile.id, p_success: false,
        });
        const state = result?.[0];
        if (countError || !state) return json({ error: "Unable to update login attempts. Please contact Boss." }, 503);
        const outcome = failureOutcome(initialProfile.role, state.failed_login_count);
        return json({ error: state.account_locked ? LOCK_MESSAGE : outcome.message, locked: state.account_locked }, 401);
      }
      return json({ error: GENERIC }, 401);
    }

    const denySession = async (message: string, status = 403) => {
      await authClient.auth.signOut({ scope: "local" });
      return json({ error: message }, status);
    };
    if (alreadyLocked) return await denySession(LOCK_MESSAGE);
    if (signInData.user.id !== initialProfile.id) {
      return await denySession("Access denied. Staff profile does not match this account.");
    }
    // Recheck/reset under a database row lock, so a concurrent third failure wins.
    if (isLockoutRole(initialProfile.role)) {
      const { data: result, error: resetError } = await admin.rpc("record_staff_password_result", {
        p_staff_id: signInData.user.id, p_success: true,
      });
      const state = result?.[0];
      if (resetError || !state) return await denySession("Unable to validate login attempts. Please contact Boss.", 503);
      if (state.account_locked) return await denySession(LOCK_MESSAGE);
    }

    // Fetch staff profile with service role
    const { data: profile, error: profErr } = await admin
      .from("staff_profiles")
      .select("*")
      .eq("id", signInData.user.id)
      .maybeSingle();

    if (profErr || !profile) {
      return await denySession("Access denied. No staff profile found for this account.");
    }

    if (profile.account_locked === true) return await denySession(LOCK_MESSAGE);
    if (profile.status !== "active") {
      return await denySession("Your account is inactive. Please contact your administrator.");
    }

    return json({
      session: signInData.session,
      user: signInData.user,
      profile,
    });
  } catch {
    return json({ error: "Unable to sign in. Please try again." }, 500);
  }
});
