import { useEffect, useRef, useState } from "react";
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
  const [enrolling, setEnrolling] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/staff-login", { replace: true });
      return;
    }
    if (startedRef.current) return;
    startedRef.current = true;

    let cancelled = false;
    (async () => {
      try {
        const { data: list, error: listErr } = await supabase.auth.mfa.listFactors();
        if (listErr) throw listErr;

        const verified = list?.totp?.find((f) => f.status === "verified");
        if (verified) {
          toast({
            title: "MFA already set up",
            description: "Please verify your code.",
          });
          navigate("/mfa-verify", { replace: true });
          return;
        }

        const unverified = list?.totp?.filter((f) => (f.status as string) !== "verified") ?? [];
        for (const f of unverified) {
          await supabase.auth.mfa.unenroll({ factorId: f.id });
        }

        if (cancelled) return;

        const friendlyName = `Grab Hub Staff Authenticator - ${Date.now()}`;
        const { data, error: enrollErr } = await supabase.auth.mfa.enroll({
          factorType: "totp",
          friendlyName,
        });
        if (cancelled) return;
        if (enrollErr || !data) {
          setError(enrollErr?.message || "Could not start MFA enrollment.");
          setEnrolling(false);
          return;
        }
        setFactorId(data.id);
        setQr(data.totp.qr_code);
        setSecret(data.totp.secret);
        setEnrolling(false);
      } catch (e: any) {
        if (cancelled) return;
        setError(e?.message || "Could not start MFA enrollment.");
        setEnrolling(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user, navigate]);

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

    await refreshAal();

    const path =
      profile && ROLE_TO_PATH[profile.role as StaffRole]
        ? ROLE_TO_PATH[profile.role as StaffRole]
        : "/staff-login";
    navigate(path, { replace: true });
  };

  const handleCancel = async () => {
    if (factorId) {
      await supabase.auth.mfa.unenroll({ factorId });
    }
    await supabase.auth.signOut();
    navigate("/staff-login", { replace: true });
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

          {enrolling ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-brand" />
            </div>
          ) : qr ? (
            <>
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
          ) : null}
        </Card>
      </div>
    </div>
  );
};

export default MfaSetup;
