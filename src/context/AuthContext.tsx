import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase, StaffProfile } from "@/lib/supabase";

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: StaffProfile | null;
  loading: boolean;
  aal: "aal1" | "aal2" | null;
  nextAal: "aal1" | "aal2" | null;
  refreshProfile: () => Promise<StaffProfile | null>;
  refreshAal: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StaffProfile | null>(null);
  const [aal, setAal] = useState<"aal1" | "aal2" | null>(null);
  const [nextAal, setNextAal] = useState<"aal1" | "aal2" | null>(null);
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
    const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (error || !data) {
      setAal(null);
      setNextAal(null);
      return;
    }
    setAal((data.currentLevel as "aal1" | "aal2" | null) ?? null);
    setNextAal((data.nextLevel as "aal1" | "aal2" | null) ?? null);
  };

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
      if (!newSession?.user) {
        setProfile(null);
        setAal(null);
        setNextAal(null);
      } else {
        setTimeout(async () => {
          const p = await fetchProfile(newSession.user.id);
          if (p?.account_locked === true) {
            await supabase.auth.signOut();
            setProfile(null);
            setSession(null);
            setUser(null);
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

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setAal(null);
    setNextAal(null);
  };

  return (
    <AuthContext.Provider value={{ session, user, profile, loading, aal, nextAal, refreshProfile, refreshAal, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
