import { Link, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, ShieldCheck, Loader2 } from "lucide-react";
import ReCAPTCHA from "react-google-recaptcha";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Logo } from "@/components/site/Logo";
import { supabase, ROLE_TO_PATH, StaffRole } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

const StaffLogin = () => {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading, aal, hasVerifiedTotp } = useAuth();

  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string;

  useEffect(() => {
    if (authLoading) return;
    if (!user || !profile) return;
    if (profile.status !== "active" || profile.account_locked === true) return;

    if (profile.first_login_completed === false) {
      navigate("/first-time-password-change", { replace: true });
      return;
    }

    if (hasVerifiedTotp === true && aal !== "aal2") {
      navigate("/mfa-verify", { replace: true });
      return;
    }

    if (hasVerifiedTotp === false && aal !== "aal2") {
      navigate("/mfa-setup", { replace: true });
      return;
    }

    if (hasVerifiedTotp === null && aal !== "aal2") {
      navigate("/mfa-verify", { replace: true });
      return;
    }

    const path = ROLE_TO_PATH[profile.role as StaffRole];
    if (path) navigate(path, { replace: true });
  }, [authLoading, user, profile, aal, hasVerifiedTotp, navigate]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("locked") === "1") {
      setError("Access denied. Your account has been locked. Please contact IT Technician.");
    } else if (params.get("mfa_abandoned") === "1") {
      setError("MFA setup was not completed. Please login again.");
    }
  }, []);

  const resetCaptcha = () => {
    setCaptchaToken(null);
    recaptchaRef.current?.reset();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!recaptchaSiteKey) {
      setError("reCAPTCHA site key is missing.");
      return;
    }

    if (!captchaToken) {
      setError("Please complete the reCAPTCHA verification.");
      return;
    }

    setLoading(true);

    try {
      // 1. Verify reCAPTCHA using your deployed Edge Function
      const { data: captchaData, error: captchaError } = await supabase.functions.invoke("verify-recaptcha", {
        body: {
          token: captchaToken,
        },
      });

      if (captchaError) {
        console.error("Captcha Edge Function error:", captchaError);
        setError(captchaError.message || "Failed to verify reCAPTCHA.");
        resetCaptcha();
        setLoading(false);
        return;
      }

      if (!captchaData?.success) {
        console.error("Captcha verification failed:", captchaData);
        setError("reCAPTCHA verification failed. Please try again.");
        resetCaptcha();
        setLoading(false);
        return;
      }

      // 2. Login normally with Supabase Auth
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError || !signInData.user) {
        setError(signInError?.message || "Invalid credentials. Please try again.");
        resetCaptcha();
        setLoading(false);
        return;
      }

      // 3. Fetch staff profile
      const { data: prof, error: profErr } = await supabase
        .from("staff_profiles")
        .select("*")
        .eq("id", signInData.user.id)
        .maybeSingle();

      if (profErr || !prof) {
        await supabase.auth.signOut();
        setError("Access denied. No staff profile found for this account.");
        resetCaptcha();
        setLoading(false);
        return;
      }

      if (prof.status !== "active") {
        await supabase.auth.signOut();
        setError("Your account is inactive. Please contact your administrator.");
        resetCaptcha();
        setLoading(false);
        return;
      }

      if (prof.account_locked === true) {
        await supabase.auth.signOut();

        try {
          localStorage.clear();
          sessionStorage.clear();
        } catch {
          // ignore
        }

        setError("Access denied. Your account has been locked. Please contact IT Technician.");
        resetCaptcha();
        setLoading(false);
        return;
      }

      const path = ROLE_TO_PATH[prof.role as StaffRole];

      if (!path) {
        await supabase.auth.signOut();
        setError("Your account role is not recognized.");
        resetCaptcha();
        setLoading(false);
        return;
      }

      if (prof.first_login_completed === false) {
        navigate("/first-time-password-change", { replace: true });
        return;
      }

      // 4. MFA branching
      const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      const { data: factorsData } = await supabase.auth.mfa.listFactors();

      const userHasVerifiedTotp = !!factorsData?.totp?.find((f) => (f.status as string) === "verified");

      if (!userHasVerifiedTotp) {
        navigate("/mfa-setup", { replace: true });
        return;
      }

      if (aalData?.currentLevel !== "aal2") {
        navigate("/mfa-verify", { replace: true });
        return;
      }

      navigate(path, { replace: true });
    } catch (err) {
      console.error("Login error:", err);
      setError("Unable to sign in. Please try again.");
      resetCaptcha();
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero p-4 relative overflow-hidden">
      <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-brand/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full bg-brand-glow/15 blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 pointer-events-none opacity-[0.04] [background-image:linear-gradient(hsl(var(--foreground))_1px,transparent_1px),linear-gradient(90deg,hsl(var(--foreground))_1px,transparent_1px)] [background-size:48px_48px]" />

      <div className="w-full max-w-md relative animate-scale-in">
        <div className="flex justify-center mb-6">
          <Logo />
        </div>

        <Card className="glass-strong p-8 shadow-elev border-border/50">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-brand text-brand text-[11px] font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            Secure Staff Portal
          </div>

          <h1 className="text-2xl font-display font-bold text-foreground mt-4 tracking-tight">Welcome back</h1>

          <p className="text-sm text-muted-foreground mt-1">Authorized staff only. All sessions are encrypted.</p>

          {error && (
            <div className="mt-5 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
            <div>
              <Label className="text-foreground">Email</Label>
              <Input
                type="email"
                required
                className="mt-1.5 bg-background/50 border-border/70 focus-visible:border-brand"
                placeholder="you@grabhubpuchong.my"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div>
              <Label className="text-foreground">Password</Label>
              <div className="relative mt-1.5">
                <Input
                  type={show ? "text" : "password"}
                  required
                  className="bg-background/50 border-border/70 focus-visible:border-brand pr-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-brand transition-colors"
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <Label className="text-foreground">Verification</Label>

              <div className="mt-2 rounded-lg border border-border/70 bg-background/40 p-3 overflow-hidden">
                {recaptchaSiteKey ? (
                  <ReCAPTCHA
                    ref={recaptchaRef}
                    sitekey={recaptchaSiteKey}
                    onChange={(token) => {
                      console.log("reCAPTCHA token:", token);
                      setCaptchaToken(token);
                    }}
                    onExpired={() => {
                      setCaptchaToken(null);
                    }}
                    onErrored={() => {
                      setCaptchaToken(null);
                      setError("reCAPTCHA failed to load. Please refresh and try again.");
                    }}
                  />
                ) : (
                  <p className="text-sm text-destructive">Missing VITE_RECAPTCHA_SITE_KEY.</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer text-muted-foreground">
                <Checkbox />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                onClick={() => navigate("/forgot-password-request")}
                className="text-brand hover:text-brand-glow transition-colors"
              >
                Forgot password?
              </button>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="gradient-brand hover:opacity-95 shadow-brand w-full h-11 font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign in securely"
              )}
            </Button>
          </form>

          <p className="text-xs text-muted-foreground mt-5 text-center flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3 h-3 text-brand" />
            Access restricted. Unauthorized attempts are logged.
          </p>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-5">
          <Link to="/" className="hover:text-brand transition-colors">
            ← Back to homepage
          </Link>
        </p>
      </div>
    </div>
  );
};

export default StaffLogin;
