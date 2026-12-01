import "server-only";
import {
  createSessionToken,
  hashSessionToken,
  isPasswordLengthAllowed,
  isSessionToken,
  isValidEmail,
  normalizeEmail,
} from "@/features/auth/utils/auth-security";
import {
  completePasswordReset,
  deletePasswordResetToken,
  findActiveUserByEmail,
  findPasswordResetToken,
  issuePasswordResetToken,
  reservePasswordResetAttempt,
} from "@/features/auth/repositories/auth";
import { hashPassword } from "@/features/auth/services/passwords";
import { sendPasswordResetEmail } from "@/features/auth/services/password-reset-email";
import type { PasswordResetRequestResult } from "@/features/auth/types/password-reset";

export async function requestPasswordReset(
  rawEmail: string,
  ip: string | null,
): Promise<PasswordResetRequestResult | "invalid_email"> {
  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email)) return "invalid_email";

  const allowed = await reservePasswordResetAttempt(email, ip);
  if (!allowed) return "rate_limited";

  const user = await findActiveUserByEmail(email);
  if (!user) return "account_not_found";

  const token = createSessionToken();
  const tokenHash = hashSessionToken(token);
  await issuePasswordResetToken(user.id, tokenHash);

  try {
    await sendPasswordResetEmail(user.email, token);
  } catch (error) {
    await deletePasswordResetToken(tokenHash);
    throw error;
  }

  return "sent";
}

export async function isPasswordResetTokenValid(token: string): Promise<boolean> {
  if (!isSessionToken(token)) return false;
  const tokenRecord = await findPasswordResetToken(hashSessionToken(token));
  return Boolean(
    tokenRecord &&
      tokenRecord.usedAt === null &&
      new Date(tokenRecord.expiresAt).getTime() > Date.now(),
  );
}

export async function resetPassword(
  token: string,
  password: string,
  passwordConfirmation: string,
): Promise<"updated" | "invalid_token" | "invalid_password" | "password_mismatch"> {
  if (!isSessionToken(token)) return "invalid_token";
  if (!(await isPasswordResetTokenValid(token))) return "invalid_token";
  if (!isPasswordLengthAllowed(password)) return "invalid_password";
  if (password !== passwordConfirmation) return "password_mismatch";

  const passwordHash = await hashPassword(password);
  const updated = await completePasswordReset(
    hashSessionToken(token),
    passwordHash,
  );
  return updated ? "updated" : "invalid_token";
}
