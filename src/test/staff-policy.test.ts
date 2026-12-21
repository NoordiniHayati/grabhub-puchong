import { describe, expect, it } from "vitest";
import * as forUpdate from "../../supabase/functions/update-staff/staff-policy";
import * as forCreate from "../../supabase/functions/create-staff-account/staff-policy";
import { priorityFor } from "../../supabase/functions/register-customer/priority";
import { escapeCsvCell } from "@/lib/exportCsv";

const tech = { id: "t1", role: "it_tech", status: "active", account_locked: false };
const boss = { id: "b1", role: "boss", status: "active", account_locked: false };
const admin = { id: "a1", role: "admin", status: "active", account_locked: false };
const superAdmin = { id: "s1", role: "super_admin", status: "active", account_locked: false };

describe.each([["update-staff", forUpdate], ["create-staff-account", forCreate]])("staff policy in %s", (_n, p) => {
  it("lets an IT technician create Admin accounts only", () => {
    expect(p.createBlocker(tech, "admin")).toBeNull();
    for (const role of ["boss", "it_tech", "super_admin", "owner"]) {
      expect(p.createBlocker(tech, role)).not.toBeNull();
    }
  });
  it("lets Boss create any role except super admin", () => {
    for (const role of ["admin", "it_tech", "boss"]) expect(p.createBlocker(boss, role)).toBeNull();
    expect(p.createBlocker(boss, "super_admin")).not.toBeNull();
    expect(p.createBlocker(superAdmin, "super_admin")).toBeNull();
  });
  it("refuses locked, inactive and non-managing callers", () => {
    expect(p.createBlocker({ ...boss, account_locked: true }, "admin")).not.toBeNull();
    expect(p.createBlocker({ ...boss, status: "suspended" }, "admin")).not.toBeNull();
    expect(p.createBlocker(admin, "admin")).not.toBeNull();
    expect(p.createBlocker(null, "admin")).not.toBeNull();
    expect(p.updateBlocker({ ...tech, account_locked: true }, { id: "a1", role: "admin" }, undefined)).not.toBeNull();
  });
  it("stops an IT technician promoting themselves or anyone else", () => {
    expect(p.updateBlocker(tech, { id: "t1", role: "it_tech" }, "boss")).not.toBeNull();
    expect(p.updateBlocker(tech, { id: "t1", role: "it_tech" }, undefined)).not.toBeNull();
    expect(p.updateBlocker(tech, { id: "a1", role: "admin" }, "boss")).not.toBeNull();
    expect(p.updateBlocker(tech, { id: "b1", role: "boss" }, undefined)).not.toBeNull();
    expect(p.updateBlocker(tech, { id: "t2", role: "it_tech" }, undefined)).not.toBeNull();
    expect(p.updateBlocker(tech, { id: "a1", role: "admin" }, "admin")).toBeNull();
    expect(p.updateBlocker(tech, { id: "a1", role: "admin" }, undefined)).toBeNull();
  });
  it("stops anyone changing their own role, and Boss touching super admin", () => {
    expect(p.updateBlocker(boss, { id: "b1", role: "boss" }, "super_admin")).not.toBeNull();
    expect(p.updateBlocker(superAdmin, { id: "s1", role: "super_admin" }, "boss")).not.toBeNull();
    expect(p.updateBlocker(boss, { id: "b1", role: "boss" }, "boss")).toBeNull();
    expect(p.updateBlocker(boss, { id: "s1", role: "super_admin" }, undefined)).not.toBeNull();
    expect(p.updateBlocker(boss, { id: "a1", role: "admin" }, "super_admin")).not.toBeNull();
    expect(p.updateBlocker(boss, { id: "a1", role: "admin" }, "it_tech")).toBeNull();
  });
});

describe("walk-in priority", () => {
  it("is granted only when active staff submitted the walk-in", () => {
    expect(priorityFor(true, true)).toBe("walk_in_priority");
    expect(priorityFor(true, false)).toBe("normal");
    expect(priorityFor(false, true)).toBe("normal");
  });
});

describe("spreadsheet export", () => {
  it("turns formula-like text into plain text", () => {
    expect(escapeCsvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(escapeCsvCell("+1")).toBe("'+1");
    expect(escapeCsvCell("-1")).toBe("'-1");
    expect(escapeCsvCell("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(escapeCsvCell('=A1,"x"')).toBe(`"'=A1,""x"""`);
  });
  it("leaves ordinary text and real numbers alone", () => {
    expect(escapeCsvCell("Sick leave")).toBe("Sick leave");
    expect(escapeCsvCell(-5)).toBe("-5");
    expect(escapeCsvCell(null)).toBe("");
  });
});
