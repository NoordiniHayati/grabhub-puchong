export type ResetRequestRow = {
  request_status?: string | null;
  identity_verified_at?: string | null;
};

// Returns why a reset request must not change a password, or null when it may.
// A password is issued only for a pending request whose requester proved, with
// their authenticator code, that the account is theirs.
export const resetRequestBlocker = (row: ResetRequestRow): string | null => {
  if (row.request_status !== "pending") return "Request is no longer pending";
  if (!row.identity_verified_at) {
    return "This request was not confirmed with the staff member's authenticator code. Ask them to submit a new request.";
  }
  return null;
};
