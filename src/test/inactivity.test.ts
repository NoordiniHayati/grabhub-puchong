import { describe, expect, it } from "vitest";
import { INACTIVITY_LIMIT_MS, isInactivityExpired } from "@/lib/inactivity";

describe("staff inactivity logout", () => {
  const start = 1_800_000_000_000;
  const minutes = (n: number) => n * 60 * 1000;

  it("uses a 15 minute limit", () => {
    expect(INACTIVITY_LIMIT_MS).toBe(minutes(15));
  });
  it("keeps staff signed in before 15 minutes of inactivity", () => {
    expect(isInactivityExpired(start, start + minutes(14) + 59_000)).toBe(false);
  });
  it("signs staff out at 15 minutes of inactivity", () => {
    expect(isInactivityExpired(start, start + minutes(15))).toBe(true);
    expect(isInactivityExpired(start, start + minutes(60))).toBe(true);
  });
  it("does not sign out a session with no recorded activity yet", () => {
    expect(isInactivityExpired(null, start)).toBe(false);
  });
});
