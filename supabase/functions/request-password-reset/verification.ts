// A reset request is accepted only with proof that the requester holds the
// account's authenticator app: a six-digit code checked against the staff
// member's verified TOTP factor.
export const isAuthenticatorCode = (value: unknown): value is string =>
  typeof value === "string" && /^\d{6}$/.test(value);

export type Factor = { id: string; factor_type?: string; status?: string };

// Only a factor the staff member finished enrolling can prove identity.
export const verifiedTotpFactorId = (factors: Factor[] | null | undefined): string | null =>
  (factors ?? []).find((f) => f.factor_type === "totp" && f.status === "verified")?.id ?? null;
