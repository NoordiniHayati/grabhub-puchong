import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

type Aal = "aal1" | "aal2" | null;

export interface MfaStatus {
  loading: boolean;
  currentLevel: Aal;
  nextLevel: Aal;
  hasVerifiedTotp: boolean;
  needsEnrollment: boolean;
  needsChallenge: boolean;
  hasSession: boolean;
  refresh: () => Promise<void>;
}

/**
 * Reads the Supabase MFA state for the signed-in user.
 * Any *unverified* TOTP factor (left behind by a refresh / back button during
 * setup) is automatically unenrolled so enrollment can start from scratch.
 */
export const useMfaStatus = (): MfaStatus => {
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [currentLevel, setCurrentLevel] = useState<Aal>(null);
  const [nextLevel, setNextLevel] = useState<Aal>(null);
  const [hasVerifiedTotp, setHasVerifiedTotp] = useState(false);

  const load = useCallback(async () => {
    if (!user) {
      setCurrentLevel(null);
      setNextLevel(null);
      setHasVerifiedTotp(false);
      setLoading(false);
      return;
    }

    setLoading(true);

    const { data: factors } = await supabase.auth.mfa.listFactors();
    const totp = factors?.totp ?? [];
    const verified = totp.filter((f) => (f.status as string) === "verified");
    const unverified = totp.filter((f) => (f.status as string) !== "verified");

    // Clean up abandoned setup attempts so the user can enroll again.
    for (const factor of unverified) {
      await supabase.auth.mfa.unenroll({ factorId: factor.id }).catch(() => undefined);
    }

    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    setCurrentLevel((aal?.currentLevel as Aal) ?? null);
    setNextLevel((aal?.nextLevel as Aal) ?? null);
    setHasVerifiedTotp(verified.length > 0);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    void load();
  }, [authLoading, load]);

  return {
    loading: authLoading || loading,
    currentLevel,
    nextLevel,
    hasVerifiedTotp,
    hasSession: !!user,
    needsEnrollment: !!user && !hasVerifiedTotp,
    needsChallenge: !!user && hasVerifiedTotp && currentLevel !== "aal2",
    refresh: load,
  };
};
