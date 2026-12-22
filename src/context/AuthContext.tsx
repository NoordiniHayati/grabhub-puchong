import type React from "react";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase, StaffProfile } from "@/lib/supabase";
import { useInactivityLogout } from "@/hooks/useInactivityLogout";
import { clearLastActivity } from "@/lib/inactivity";

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: StaffProfile | null;
  loading: boolean;
  aal: "aal1" | "aal2" | null;
  nextAal: "aal1" | "aal2" | null;
  hasVerifiedTotp: boolean | null;
  refreshProfile: () => Promise<StaffProfile | null>;
  refreshAal: () => Promise<void>;
  recheckProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

// Kept on globalThis so a live code update of this file reuses the context the
// mounted AuthProvider already provides, instead of creating a second one.
const contextStore = globalThis as typeof globalThis & {
  __ghpAuthContext?: React.Context<AuthContextValue | undefined>;
};
const AuthContext = (contextStore.__ghpAuthContext ??= createContext<AuthContextValue | undefined>(undefined));

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StaffProfile | null>(null);
  const [aal, setAal] = useState<"aal1" | "aal2" | null>(null);
  const [nextAal, setNextAal] = useState<"aal1" | "aal2" | null>(null);
  const [hasVerifiedTotp, setHasVerifiedTotp] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (uid: string): Promise<StaffProfile | null> => {
    const { data, error } = await supabase
      .from("staff_profiles")
      .select("*")
      .eq("id", uid)
      .maybeSingle();
    if (error || !data) return null;
    return data as StaffProfile;
  };

  const refreshProfile = async () => {
    if (!user) return null;
    const p = await fetchProfile(user.id);
    setProfile(p);
    return p;
  };

  const refreshAal = async () => {
    const [{ data, error }, { data: factors, error: factorsError }] = await Promise.all([
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      supabase.auth.mfa.listFactors(),
    ]);
    if (error || !data) {
      setAal(null);
      setNextAal(null);
    } else {
      setAal((data.currentLevel as "aal1" | "aal2" | null) ?? null);
      setNextAal((data.nextLevel as "aal1" | "aal2" | null) ?? null);
    }

    setHasVerifiedTotp(
      factorsError ? null : !!factors?.totp?.some((factor) => (factor.status as string) === "verified")
    );
  };

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
      if (!newSession?.user) {
        setProfile(null);
        setAal(null);
        setNextAal(null);
        setHasVerifiedTotp(null);
      } else {
        setTimeout(async () => {
          const p = await fetchProfile(newSession.user.id);
          if (p?.account_locked === true) {
            await supabase.auth.signOut();
            setProfile(null);
            setSession(null);
            setUser(null);
            setHasVerifiedTotp(null);
            try {
              localStorage.clear();
              sessionStorage.clear();
            } catch {
              /* noop */
            }
            if (typeof window !== "undefined" && window.location.pathname !== "/staff-login") {
              window.location.replace("/staff-login?locked=1");
            }
            return;
          }
          setProfile(p);
          await refreshAal();
        }, 0);
      }
    });

    supabase.auth.getSession().then(async ({ data: { session: existing } }) => {
      setSession(existing);
      setUser(existing?.user ?? null);
      if (existing?.user) {
        const p = await fetchProfile(existing.user.id);
        if (p?.account_locked === true) {
          await supabase.auth.signOut();
          setProfile(null);
          setSession(null);
          setUser(null);
          setHasVerifiedTotp(null);
          try {
            localStorage.clear();
            sessionStorage.clear();
          } catch {
            /* noop */
          }
          if (typeof window !== "undefined" && window.location.pathname !== "/staff-login") {
            window.location.replace("/staff-login?locked=1");
          }
        } else {
          setProfile(p);
          await refreshAal();
        }
      }
      setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  // Access can be withdrawn while someone is signed in (locked, suspended,
  // role changed). Re-read the profile regularly so the dashboards stop
  // showing; a failed read is ignored rather than signing the person out.
  const recheckProfile = async () => {
    const { data: { session: current } } = await supabase.auth.getSession();
    const uid = current?.user?.id;
    if (!uid) return;
    const { data, error } = await supabase
      .from("staff_profiles")
      .select("*")
      .eq("id", uid)
      .maybeSingle();
    if (error) return;
    const fresh = (data as StaffProfile | null) ?? null;
    if (!fresh || fresh.account_locked === true || fresh.status !== "active") {
      await supabase.auth.signOut();
      setProfile(null);
      setSession(null);
      setUser(null);
      setAal(null);
      setNextAal(null);
      setHasVerifiedTotp(null);
      if (typeof window !== "undefined" && window.location.pathname !== "/staff-login") {
        window.location.replace(fresh?.account_locked === true ? "/staff-login?locked=1" : "/staff-login");
      }
      return;
    }
    setProfile(fresh);
  };

  useEffect(() => {
    if (!user?.id) return;
    const timer = window.setInterval(recheckProfile, 60_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") recheckProfile();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [user?.id]);

  // Every signed-in staff role is signed out after 15 minutes without activity.
  useInactivityLogout(user?.id ?? null, async () => {
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      /* still leave the portal below */
    }
    clearLastActivity();
    setProfile(null);
    setSession(null);
    setUser(null);
    setAal(null);
    setNextAal(null);
    setHasVerifiedTotp(null);
    window.location.replace("/staff-login?reason=timeout");
  });

  useEffect(() => {
    if (!loading && !user) clearLastActivity();
  }, [loading, user]);

  const signOut = async () => {
    await supabase.auth.signOut();
    clearLastActivity();
    setProfile(null);
    setAal(null);
    setNextAal(null);
    setHasVerifiedTotp(null);
  };

  return (
    <AuthContext.Provider value={{ session, user, profile, loading, aal, nextAal, hasVerifiedTotp, refreshProfile, refreshAal, recheckProfile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
