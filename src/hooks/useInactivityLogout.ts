import { useEffect, useRef } from "react";
import { isInactivityExpired, markActivity, readLastActivity } from "@/lib/inactivity";

const ACTIVITY_EVENTS = ["mousemove", "mousedown", "keydown", "scroll", "wheel", "touchstart", "click"] as const;
const CHECK_EVERY_MS = 15_000;
const WRITE_EVERY_MS = 5_000;

/**
 * Signs a staff member out once they have been idle for the inactivity limit.
 * The last-activity time lives in localStorage, so it is shared between tabs
 * and survives a sleeping laptop or a closed browser.
 */
export const useInactivityLogout = (userId: string | null, onTimeout: () => void) => {
  const onTimeoutRef = useRef(onTimeout);
  onTimeoutRef.current = onTimeout;

  useEffect(() => {
    if (!userId) return;

    let fired = false;
    let lastWrite = 0;

    // Returns true when the session has timed out.
    const check = () => {
      if (fired) return true;
      if (isInactivityExpired(readLastActivity(), Date.now())) {
        fired = true;
        onTimeoutRef.current();
        return true;
      }
      return false;
    };

    // A session with no recorded activity starts its 15 minutes now.
    if (readLastActivity() === null) markActivity();
    if (check()) return;

    const onActivity = () => {
      // Coming back after the limit must sign out, not restart the clock.
      if (check()) return;
      const now = Date.now();
      if (now - lastWrite < WRITE_EVERY_MS) return;
      lastWrite = now;
      markActivity(now);
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };

    const timer = window.setInterval(check, CHECK_EVERY_MS);
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, onActivity, { passive: true }));
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", check);

    return () => {
      window.clearInterval(timer);
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, onActivity));
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", check);
    };
  }, [userId]);
};
