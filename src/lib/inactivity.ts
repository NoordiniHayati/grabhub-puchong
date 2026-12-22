// Signed-in staff are signed out after this long without touching the portal.
export const INACTIVITY_LIMIT_MS = 15 * 60 * 1000;

// Shared by every open tab, so working in one tab keeps the others signed in.
export const LAST_ACTIVITY_KEY = "ghp:last-activity";

export const isInactivityExpired = (
  lastActivity: number | null,
  now: number,
  limit: number = INACTIVITY_LIMIT_MS,
): boolean => lastActivity !== null && now - lastActivity >= limit;

export const readLastActivity = (): number | null => {
  try {
    const raw = localStorage.getItem(LAST_ACTIVITY_KEY);
    if (!raw) return null;
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
};

export const markActivity = (now: number = Date.now()) => {
  try {
    localStorage.setItem(LAST_ACTIVITY_KEY, String(now));
  } catch {
    /* storage unavailable */
  }
};

export const clearLastActivity = () => {
  try {
    localStorage.removeItem(LAST_ACTIVITY_KEY);
  } catch {
    /* storage unavailable */
  }
};
