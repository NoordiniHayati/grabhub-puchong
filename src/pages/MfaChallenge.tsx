import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, ShieldCheck, Smartphone, LifeBuoy } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Logo } from "@/components/site/Logo";
import { supabase, ROLE_TO_PATH, StaffRole } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

const MfaChallenge = () => {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading, refreshAal } = useAuth();
  const [factorId, setFactorId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);

  const [resetOpen, setResetOpen] = useState(false);
  const [resetSending, setResetSending] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/staff-login", { replace: true });
      return;
    }
    (async () => {
      const { data: list, error: listErr } = await supabase.auth.mfa.listFactors();
      if (listErr) {
        setError(listErr.message);
        setLoading(false);
        return;
      }
      const verified = list?.totp?.find((f) => (f.status as string) === "verified");
      if (!verified) {
        navigate("/mfa-setup", { replace: true });
        return;
      }
      setFactorId(verified.id);
      setLoading(false);
    })();
  }, [authLoading, user, navigate]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!factorId) return;
    setError(null);
    setVerifying(true);

    const { data: challenge, error: chErr } = await supabase.auth.mfa.challenge({ factorId });
    if (chErr || !challenge) {
      setError(chErr?.message || "Could not start verification. Please try again.");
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
      setCode("");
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

  const handleResetRequest = async () => {
    if (!user) return;
    setResetError(null);
    setResetSending(true);

    const { error: insertErr } = await supabase.from("mfa_reset_requests").insert({
      user_id: user.id,
      email: user.email ?? profile?.email ?? null,
      status: "pending",
    });

    setResetSending(false);
    if (insertErr) {
      setResetError(insertErr.message);
      return;
    }
    setResetDone(true);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/staff-login", { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero p-4 relative overflow-hidden">
      <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-brand/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full bg-brand-glow/15 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative animate-scale-in">
        <div className="flex justify-center mb-6"><Logo /></div>
        <Card className="glass-strong p-8 shadow-elev border-border/50">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-brand text-brand text-[11px] font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" /> Two-Factor Verification
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground mt-4 tracking-tight">
            Enter your authenticator code
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Open your authenticator app and enter the 6-digit code for your account.
          </p>

          {error && (
            <div className="mt-5 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">{error}</div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-brand" />
            </div>
          ) : (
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
                {verifying ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying…</> : "Verify"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => { setResetOpen(true); setResetDone(false); setResetError(null); }}
                className="w-full"
              >
                <LifeBuoy className="w-4 h-4 mr-2" /> Lost your authenticator?
              </Button>
              <Button type="button" variant="ghost" onClick={handleSignOut} className="text-muted-foreground">
                Sign out
              </Button>
            </form>
          )}
        </Card>
      </div>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request authenticator reset</DialogTitle>
            <DialogDescription>
              {resetDone
                ? "Request sent to boss. You will be able to set up a new authenticator once it is approved."
                : "We will send a reset request to the boss for approval. After approval, sign in again to scan a new QR code."}
            </DialogDescription>
          </DialogHeader>

          {resetError && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">{resetError}</div>
          )}

          <DialogFooter>
            {resetDone ? (
              <Button onClick={() => setResetOpen(false)}>Close</Button>
            ) : (
              <>
                <Button variant="ghost" onClick={() => setResetOpen(false)}>Cancel</Button>
                <Button onClick={handleResetRequest} disabled={resetSending} className="gradient-brand">
                  {resetSending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending…</> : "Send request"}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MfaChallenge;
