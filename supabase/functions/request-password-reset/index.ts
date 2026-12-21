import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { isAuthenticatorCode, verifiedTotpFactorId } from "./verification.ts";

const UNIFORM_MESSAGE =
  "If your email and authenticator code are correct, your reset request has been submitted.";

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
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return json({ error: "INVALID_BODY", message: "Invalid request body" }, 400);
    }

    const { email, code } = body as { email?: string; code?: unknown };
    if (!email || typeof email !== "string" || !email.trim()) {
      return json({ error: "INVALID_EMAIL", message: "Email is required" }, 400);
    }

    if (!isAuthenticatorCode(code)) {
      return json(
        { error: "INVALID_CODE", message: "Enter the 6-digit code from your authenticator app." },
        400,
      );
    }

    const trimmed = email.trim().toLowerCase();

    // Uniform response — never reveal whether email exists.
    const uniform = json(
      { success: true, message: UNIFORM_MESSAGE },
      200,
    );

    const { data: profile, error: profErr } = await admin
      .from("staff_profiles")
      .select("id, email, status, full_name")
      .ilike("email", trimmed)
      .maybeSingle();

    if (profErr) {
      console.error("[request-password-reset] lookup failed:", profErr.message);
      return uniform;
    }

    if (!profile) {
      return uniform;
    }

    // Per-email rate limit: max 3 requests per hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { data: recent, error: rateErr } = await admin
      .from("staff_password_reset_requests")
      .select("id, created_at, request_status")
      .eq("staff_id", profile.id)
      .gte("created_at", oneHourAgo);

    if (rateErr) {
      console.error("[request-password-reset] rate check failed:", rateErr.message);
      return uniform;
    }

    if (recent && recent.length >= 3) {
      console.warn("[request-password-reset] rate limit hit for staff", profile.id);
      return uniform;
    }

    const { data: existing, error: dupErr } = await admin
      .from("staff_password_reset_requests")
      .select("id")
      .eq("staff_id", profile.id)
      .eq("request_status", "pending")
      .limit(1);

    if (dupErr) {
      console.error("[request-password-reset] dup check failed:", dupErr.message);
      return uniform;
    }

    if (existing && existing.length > 0) {
      return uniform;
    }

    // Proof of identity: the requester must hold this account's authenticator.
    // A short-lived session is opened server-side only to check the code against
    // the staff member's verified TOTP factor, then closed. Nothing is returned
    // to the caller, and no request is created unless the code is correct.
    const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const { data: authUser, error: authUserErr } = await admin.auth.admin.getUserById(profile.id);
    const accountEmail = authUser?.user?.email;
    if (authUserErr || !accountEmail) {
      console.error("[request-password-reset] account lookup failed");
      return uniform;
    }

    const { data: link, error: linkErr } = await admin.auth.admin.generateLink({
      type: "magiclink",
      email: accountEmail,
    });
    const tokenHash = link?.properties?.hashed_token;
    if (linkErr || !tokenHash) {
      console.error("[request-password-reset] could not start identity check");
      return uniform;
    }

    const checker = createClient(SUPABASE_URL, ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    let identityVerified = false;
    try {
      const { data: opened, error: openErr } = await checker.auth.verifyOtp({
        token_hash: tokenHash,
        type: "magiclink",
      });
      if (!openErr && opened?.user?.id === profile.id) {
        const { data: factors } = await checker.auth.mfa.listFactors();
        const factorId = verifiedTotpFactorId(factors?.all);
        if (factorId) {
          const { error: codeErr } = await checker.auth.mfa.challengeAndVerify({ factorId, code });
          identityVerified = !codeErr;
        }
      }
    } finally {
      await checker.auth.signOut({ scope: "local" }).catch(() => undefined);
    }

    if (!identityVerified) {
      console.warn("[request-password-reset] identity check failed for staff", profile.id);
      return uniform;
    }

    const { error: insertErr } = await admin
      .from("staff_password_reset_requests")
      .insert({
        staff_id: profile.id,
        email: profile.email ?? trimmed,
        request_status: "pending",
        requested_by_staff: true,
        identity_verified_at: new Date().toISOString(),
      });

    if (insertErr) {
      console.error("[request-password-reset] insert failed:", insertErr.message);
      return uniform;
    }

    return uniform;
  } catch (e) {
    console.error("[request-password-reset] unexpected:", (e as Error).message);
    return json(
      { success: true, message: UNIFORM_MESSAGE },
      200,
    );
  }
});
