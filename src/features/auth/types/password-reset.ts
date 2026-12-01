export interface PasswordResetState {
  error: string | null;
  success: string | null;
}

export type PasswordResetRequestResult =
  | "sent"
  | "account_not_found"
  | "rate_limited";
