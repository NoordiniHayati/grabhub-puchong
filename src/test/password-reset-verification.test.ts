import { describe, expect, it } from "vitest";
import { isAuthenticatorCode, verifiedTotpFactorId } from "../../supabase/functions/request-password-reset/verification";
import { resetRequestBlocker } from "../../supabase/functions/boss-reset-staff-password/approval";

describe("staff password reset requires proof of identity", () => {
  it("accepts only a six-digit authenticator code", () => {
    expect(isAuthenticatorCode("123456")).toBe(true);
    for (const bad of ["", "12345", "1234567", "12a456", " 123456", undefined, 123456]) {
      expect(isAuthenticatorCode(bad)).toBe(false);
    }
  });
  it("uses only a fully enrolled authenticator", () => {
    expect(verifiedTotpFactorId([{ id: "a", factor_type: "totp", status: "unverified" }])).toBeNull();
    expect(verifiedTotpFactorId([{ id: "p", factor_type: "phone", status: "verified" }])).toBeNull();
    expect(verifiedTotpFactorId([])).toBeNull();
    expect(
      verifiedTotpFactorId([
        { id: "a", factor_type: "totp", status: "unverified" },
        { id: "b", factor_type: "totp", status: "verified" },
      ]),
    ).toBe("b");
  });
  it("lets Boss issue a password only for a pending, identity-verified request", () => {
    expect(resetRequestBlocker({ request_status: "pending", identity_verified_at: "2026-12-21T00:00:00Z" })).toBeNull();
    expect(resetRequestBlocker({ request_status: "pending", identity_verified_at: null })).not.toBeNull();
    expect(resetRequestBlocker({ request_status: "pending" })).not.toBeNull();
    expect(resetRequestBlocker({ request_status: "completed", identity_verified_at: "2026-12-21T00:00:00Z" })).not.toBeNull();
    expect(resetRequestBlocker({ request_status: "rejected", identity_verified_at: "2026-12-21T00:00:00Z" })).not.toBeNull();
  });
});
