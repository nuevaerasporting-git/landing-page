import "server-only";
import {
  completeLoginAttempt,
  createSession,
  deleteSessionByTokenHash,
  findAccountByEmail,
  reserveLoginAttempt,
} from "@/features/auth/repositories/auth";
import type { CreatedSession } from "@/features/auth/types/session";
import { verifyPassword } from "@/features/auth/services/passwords";
import {
  hashSessionToken,
  isPasswordLengthAllowed,
  isValidEmail,
  normalizeEmail,
} from "@/features/auth/utils/auth-security";

const DUMMY_PASSWORD_HASH =
  "$2b$12$nATbLShR5EdyieTTlEBnk.BWyYhJCIhAXeKkmr8hHfhtUejDrkXZ2";
const DUMMY_PASSWORD = "invalid-login-password";

export async function authenticate(
  rawEmail: string,
  rawPassword: string,
  ip: string | null,
): Promise<CreatedSession | null> {
  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email)) {
    await verifyPassword(DUMMY_PASSWORD, DUMMY_PASSWORD_HASH);
    return null;
  }

  const attemptId = await reserveLoginAttempt(email, ip);
  if (!attemptId) return null;

  const account = await findAccountByEmail(email);
  const passwordLengthAllowed = isPasswordLengthAllowed(rawPassword);
  const candidate = passwordLengthAllowed ? rawPassword : DUMMY_PASSWORD;
  const passwordHash =
    account?.isActive && passwordLengthAllowed
      ? account.passwordHash
      : DUMMY_PASSWORD_HASH;
  const passwordMatches = await verifyPassword(candidate, passwordHash);

  if (!account?.isActive || !passwordLengthAllowed || !passwordMatches) {
    return null;
  }

  const session = await createSession(account.id);
  try {
    await completeLoginAttempt(attemptId);
  } catch (error) {
    await deleteSessionByTokenHash(hashSessionToken(session.token));
    throw error;
  }

  return session;
}
