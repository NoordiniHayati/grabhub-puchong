import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useMfaStatus } from "@/hooks/useMfaStatus";

const SETUP_PATH = "/mfa-setup";
const CHALLENGE_PATH = "/mfa-challenge";

export const MfaGate = ({ children }: { children: React.ReactNode }) => {
  const { loading, hasSession, needsEnrollment, needsChallenge } = useMfaStatus();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-brand" />
      </div>
    );
  }

  if (!hasSession) {
    return <Navigate to="/staff-login" state={{ from: location }} replace />;
  }

  if (needsEnrollment && location.pathname !== SETUP_PATH) {
    return <Navigate to={SETUP_PATH} replace />;
  }

  if (needsChallenge && location.pathname !== CHALLENGE_PATH) {
    return <Navigate to={CHALLENGE_PATH} replace />;
  }

  return <>{children}</>;
};
