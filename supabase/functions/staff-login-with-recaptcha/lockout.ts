export const LOCK_MESSAGE = "Account locked after 3 failed password attempts. Contact Boss for unlock.";
export const MAX_FAILED_ATTEMPTS = 3;
export function isLockoutRole(role: string | null | undefined): boolean {
  return role === "admin" || role === "it_tech";
}
export function failureOutcome(role: string, count: number) {
  const locked = isLockoutRole(role) && count >= MAX_FAILED_ATTEMPTS;
  return { locked, message: locked ? LOCK_MESSAGE : isLockoutRole(role)
    ? `Invalid credentials. ${Math.max(0, MAX_FAILED_ATTEMPTS - count)} attempt(s) remaining before your account is locked.`
    : "Invalid credentials. Please try again." };
}
export function isWrongPassword(error: { code?: string }): boolean {
  return error.code === "invalid_credentials";
}