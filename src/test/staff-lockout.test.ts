import { describe, expect, it } from "vitest";
import { failureOutcome, isLockoutRole, isWrongPassword } from "../../supabase/functions/staff-login-with-recaptcha/lockout";
describe("staff password lockout", () => {
  it.each(["admin", "it_tech"])("locks %s on the third failure, not the first two", (role) => {
    expect(failureOutcome(role, 1).locked).toBe(false);
    expect(failureOutcome(role, 2).locked).toBe(false);
    expect(failureOutcome(role, 3).locked).toBe(true);
    expect(failureOutcome(role, 4).locked).toBe(true);
  });
  it.each(["boss", "super_admin", "customer", "it_technician"])("does not auto-lock %s", (role) => {
    expect(isLockoutRole(role)).toBe(false);
    expect(failureOutcome(role, 3).locked).toBe(false);
  });
  it("counts wrong passwords, not confirmation or rate-limit failures", () => {
    expect(isWrongPassword({ code: "invalid_credentials" })).toBe(true);
    expect(isWrongPassword({ code: "email_not_confirmed" })).toBe(false);
    expect(isWrongPassword({ code: "over_request_rate_limit" })).toBe(false);
    expect(isWrongPassword({})).toBe(false);
  });
});