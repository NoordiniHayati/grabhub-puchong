import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, ShieldCheck, Smartphone } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";
import { toast } from "@/hooks/use-toast";
import { supabase, ROLE_TO_PATH, StaffRole } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

const MfaSetup = () => {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading, refreshAal } = useAuth();

  const [factorId, setFactorId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [guardActive, setGuardActive] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const startedRef = useRef(false);
  const factorIdRef = useRef<string | null>(null);
  const setupVerifiedRef = useRef(false);
  const exitingRef = useRef(false);

  const getErrorMessage = (error: unknown, fallback: string) =>
    error instanceof Error ? error.message : fallback;

  useEffect(() => {
    factorIdRef.current = factorId;
  }, [factorId]);

  const cleanExistingFactors = useCallback(async () => {
    const { data: list, error: listErr } = await supabase.auth.mfa.listFactors();
    if (listErr) throw listErr;

    const verified = list?.totp?.find((f) => (f.status as string) === "verified");
    if (verified) {
      setGuardActive(false);
      toast({
        title: "MFA already set up",
        description: "Please verify your code.",
      });
      navigate("/mfa-challenge", { replace: true });
      return false;
    }

    const unverified = list?.totp?.filter((f) => (f.status as string) !== "verified") ?? [];
    for (const f of unverified) {
      const { error: unenrollErr } = await supabase.auth.mfa.unenroll({ factorId: f.id });
      if (unenrollErr) throw unenrollErr;
    }

    if (unverified.length > 0) {
      setNotice("Previous incomplete MFA setup was cleared. Generate a fresh QR code to continue.");
    }

    setFactorId(null);
    setQr(null);
    setSecret(null);
    setCode("");
    return true;
  }, [navigate]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/staff-login", { replace: true });
      return;
    }
    if (startedRef.current) return;
    startedRef.current = true;

    setGuardActive(true);

    let cancelled = false;
    (async () => {
      try {
        const canGenerate = await cleanExistingFactors();
        if (cancelled) return;
        if (canGenerate) setChecking(false);
      } catch (e: unknown) {
        if (cancelled) return;
        setError(getErrorMessage(e, "Could not prepare MFA setup."));
        setChecking(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user, navigate, cleanExistingFactors]);

  const abandonSetup = useCallback(async () => {
    if (exitingRef.current || setupVerifiedRef.current) return;
    exitingRef.current = true;
    setGuardActive(false);

    const activeFactorId = factorIdRef.current;
    if (activeFactorId) {
      await supabase.auth.mfa.unenroll({ factorId: activeFactorId }).catch(() => undefined);
    }

    await supabase.auth.signOut();
    navigate("/staff-login?mfa_abandoned=1", { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (!guardActive) return;

    window.history.pushState({ mfaSetupGuard: true }, "", window.location.href);

    const handlePopState = () => {
      void abandonSetup();
    };

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      event.preventDefault();
      event.stopPropagation();
      void abandonSetup();
    };

    window.addEventListener("popstate", handlePopState);
    document.addEventListener("click", handleClick, true);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      document.removeEventListener("click", handleClick, true);
    };
  }, [guardActive, abandonSetup]);

  useEffect(() => {
    if (!factorId || setupVerifiedRef.current) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "Do not leave this page until MFA setup is complete.";
    };

    const handlePageHide = () => {
      const activeFactorId = factorIdRef.current;
      if (!activeFactorId || setupVerifiedRef.current) return;
      void supabase.auth.mfa.unenroll({ factorId: activeFactorId });
      void supabase.auth.signOut();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [factorId]);

  const handleGenerateQr = async () => {
    setError(null);
    setNotice(null);
    setEnrolling(true);

    try {
      const canGenerate = await cleanExistingFactors();
      if (!canGenerate) return;

      const friendlyName = `Grab Hub Staff Authenticator - ${Date.now()}`;
      const { data, error: enrollErr } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName,
      });

      if (enrollErr || !data) {
        const message = enrollErr?.message || "Could not generate MFA QR code.";
        if (message.toLowerCase().includes("maximum number") || message.toLowerCase().includes("unenroll")) {
          const canRetry = await cleanExistingFactors();
          if (canRetry) {
            setNotice("Existing MFA factors were refreshed. Generate a new QR code to continue.");
          }
          return;
        }
        setError(message);
        return;
      }

      setFactorId(data.id);
      setQr(data.totp.qr_code);
      setSecret(data.totp.secret);
      setNotice(null);
    } catch (e: unknown) {
      setError(getErrorMessage(e, "Could not generate MFA QR code."));
    } finally {
      setEnrolling(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!factorId) return;
    setError(null);
    setVerifying(true);

    const { data: challenge, error: chErr } = await supabase.auth.mfa.challenge({ factorId });
    if (chErr || !challenge) {
      setError(chErr?.message || "Could not create MFA challenge.");
      setVerifying(false);
      return;
    }

    const { error: vErr } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.id,
      code: code.trim(),
    });

    if (vErr) {
      setError(vErr.message || "Invalid code. Please try again.");
      setVerifying(false);
      return;
    }

    const { data: assurance, error: assuranceErr } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (assuranceErr || assurance?.currentLevel !== "aal2") {
      setError("MFA was enabled, but this session was not fully verified. Please try again.");
      setVerifying(false);
      return;
    }

    setupVerifiedRef.current = true;
    setGuardActive(false);
    await refreshAal();

    const path =
      profile && ROLE_TO_PATH[profile.role as StaffRole]
        ? ROLE_TO_PATH[profile.role as StaffRole]
        : "/staff-login";
    navigate(path, { replace: true });
  };

  const handleCancel = () => {
    void abandonSetup();
  };

  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero p-4 relative overflow-hidden">
      <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-brand/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full bg-brand-glow/15 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative animate-scale-in">
        <div className="flex justify-center mb-6"><Logo disabled /></div>
        <Card className="glass-strong p-8 shadow-elev border-border/50">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-brand text-brand text-[11px] font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" /> Set Up Two-Factor Auth
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground mt-4 tracking-tight">
            Secure your account
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Scan the QR code with Microsoft Authenticator (or any TOTP app), then enter the 6-digit code.
          </p>

          {error && (
            <div className="mt-5 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">{error}</div>
          )}

          {notice && (
            <div className="mt-5 p-3 rounded-lg bg-brand/10 border border-brand/30 text-brand text-sm">{notice}</div>
          )}

          {checking || enrolling ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-brand" />
            </div>
          ) : qr ? (
            <>
              <div className="mt-5 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm font-medium">
                Do not leave this page until setup is complete.
              </div>

              <div className="mt-6 flex flex-col items-center gap-3">
                <div className="bg-white p-3 rounded-xl">
                  <img src={qr} alt="MFA QR Code" className="w-48 h-48" />
                </div>
                {secret && (
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Or enter this secret manually:</p>
                    <code className="text-xs font-mono text-foreground break-all select-all">{secret}</code>
                  </div>
                )}
              </div>

              <form onSubmit={handleVerify} className="mt-6 grid gap-4">
                <div>
                  <Label className="text-foreground flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5" /> 6-digit code
                  </Label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    required
                    className="mt-1.5 bg-background/50 border-border/70 focus-visible:border-brand tracking-[0.5em] text-center text-lg font-mono"
                    placeholder="000000"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    autoFocus
                  />
                </div>
                <Button type="submit" disabled={verifying || code.length !== 6} className="gradient-brand hover:opacity-95 shadow-brand w-full h-11 font-semibold">
                  {verifying ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying…</> : "Verify & enable"}
                </Button>
                <Button type="button" variant="ghost" onClick={handleCancel} className="text-muted-foreground">
                  Cancel and sign out
                </Button>
              </form>
            </>
          ) : (
            <div className="mt-6 grid gap-4">
              <div className="rounded-lg border border-border/70 bg-background/40 p-4 text-sm text-muted-foreground">
                Generate a new QR code only when you are ready to scan it with Microsoft Authenticator.
              </div>
              <Button type="button" onClick={handleGenerateQr} className="gradient-brand hover:opacity-95 shadow-brand w-full h-11 font-semibold">
                Generate MFA QR Code
              </Button>
              <Button type="button" variant="ghost" onClick={handleCancel} className="text-muted-foreground">
                Cancel and sign out
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default MfaSetup;
