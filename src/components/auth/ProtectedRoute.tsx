import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { ROLE_TO_PATH, StaffRole } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

interface Props {
  role: StaffRole;
  children: React.ReactNode;
}

export const ProtectedRoute = ({ role, children }: Props) => {
  const { user, profile, loading, recheckProfile } = useAuth();
  const location = useLocation();

  // Re-read status, lock and role each time a staff page is opened.
  useEffect(() => {
    if (user?.id) recheckProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, user?.id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-brand" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/staff-login" state={{ from: location }} replace />;
  }

  if (!profile || profile.status !== "active") {
    return <Navigate to="/staff-login" replace />;
  }

  if (profile.account_locked === true) {
    return <Navigate to="/staff-login?locked=1" replace />;
  }

  if (profile.first_login_completed === false) {
    return <Navigate to="/first-time-password-change" replace />;
  }

  // MFA enforcement is handled by <MfaGate>

  if (profile.role !== role) {
    return <Navigate to={ROLE_TO_PATH[profile.role]} replace />;
  }

  return <>{children}</>;
};
