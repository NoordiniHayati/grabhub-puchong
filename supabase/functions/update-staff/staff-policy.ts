// Who may manage which staff accounts. Decided from roles stored in the
// database, never from anything the browser sends about the caller.
// Keep this file identical in update-staff and create-staff-account.
export const STAFF_ROLES = ["admin", "boss", "it_tech", "super_admin"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export type Caller = {
  id: string;
  role?: string | null;
  status?: string | null;
  account_locked?: boolean | null;
};

// Roles a caller may create, edit or assign.
export const manageableRoles = (callerRole: string | null | undefined): StaffRole[] => {
  if (callerRole === "super_admin") return [...STAFF_ROLES];
  if (callerRole === "boss") return ["admin", "it_tech", "boss"];
  if (callerRole === "it_tech") return ["admin"];
  return [];
};

// Why this caller may not manage staff at all, or null when they may.
export const callerBlocker = (caller: Caller | null | undefined): string | null => {
  if (!caller) return "Staff profile not found";
  if (caller.status !== "active") return "Account not active";
  if (caller.account_locked === true) return "Account is locked";
  if (manageableRoles(caller.role).length === 0) return "You are not allowed to manage staff accounts";
  return null;
};

export const createBlocker = (caller: Caller | null | undefined, newRole: unknown): string | null => {
  const blocked = callerBlocker(caller);
  if (blocked) return blocked;
  if (!STAFF_ROLES.includes(newRole as StaffRole)) return "Invalid role";
  if (!manageableRoles(caller!.role).includes(newRole as StaffRole)) {
    return "You are not allowed to create an account with this role";
  }
  return null;
};

export const updateBlocker = (
  caller: Caller | null | undefined,
  target: { id: string; role?: string | null },
  newRole: unknown,
): string | null => {
  const blocked = callerBlocker(caller);
  if (blocked) return blocked;
  const allowed = manageableRoles(caller!.role);
  if (!allowed.includes(target.role as StaffRole)) return "You are not allowed to update this account";
  const isSelf = target.id === caller!.id;
  if (isSelf && caller!.role === "it_tech") return "You are not allowed to update this account";
  if (newRole !== undefined && newRole !== null && newRole !== target.role) {
    if (!STAFF_ROLES.includes(newRole as StaffRole)) return "Invalid role";
    if (isSelf) return "You cannot change your own role";
    if (!allowed.includes(newRole as StaffRole)) return "You are not allowed to assign this role";
  }
  return null;
};
