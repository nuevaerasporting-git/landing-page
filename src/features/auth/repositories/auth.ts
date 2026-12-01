import "server-only";
import { getAdminClient } from "@/shared/supabase/admin";
import {
  createSessionToken,
  getSessionDurationSeconds,
  hashSessionToken,
} from "@/features/auth/utils/auth-security";
import type {
  AuthAccount,
  AuthenticatedUser,
  CreatedSession,
} from "@/features/auth/types/session";
import { AuthStorageError } from "@/features/auth/types/auth-storage-error";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function storageFailure(operation: string): never {
  console.error(`[auth] ${operation} failed.`);
  throw new AuthStorageError();
}

function readAuthAccount(value: unknown): AuthAccount | null {
  if (value === null) return null;
  if (!isRecord(value)) return storageFailure("Read account");

  const role = value.role;
  if (role !== "admin" && role !== "editor") {
    return storageFailure("Read account");
  }
  if (
    typeof value.id !== "string" ||
    typeof value.email !== "string" ||
    typeof value.password_hash !== "string" ||
    typeof value.is_active !== "boolean" ||
    (value.full_name !== null && typeof value.full_name !== "string")
  ) {
    return storageFailure("Read account");
  }

  return {
    id: value.id,
    email: value.email,
    passwordHash: value.password_hash,
    fullName: value.full_name,
    role,
    isActive: value.is_active,
  };
}

function readAuthenticatedUser(value: unknown): AuthenticatedUser | null {
  if (value === null) return null;
  if (!isRecord(value)) return storageFailure("Read session user");

  const role = value.role;
  if (role !== "admin" && role !== "editor") {
    return storageFailure("Read session user");
  }
  if (
    typeof value.id !== "string" ||
    typeof value.email !== "string" ||
    (value.full_name !== null && typeof value.full_name !== "string")
  ) {
    return storageFailure("Read session user");
  }

  return {
    id: value.id,
    email: value.email,
    fullName: value.full_name,
    role,
  };
}

export async function findAccountByEmail(
  email: string,
): Promise<AuthAccount | null> {
  const { data, error } = await getAdminClient()
    .from("users")
    .select("id, email, password_hash, full_name, role, is_active")
    .eq("email", email)
    .maybeSingle();

  if (error) return storageFailure("Find account");
  return readAuthAccount(data);
}

export async function createSession(
  userId: string,
): Promise<CreatedSession> {
  const token = createSessionToken();
  const expiresAt = new Date(
    Date.now() + getSessionDurationSeconds() * 1000,
  );
  const { error } = await getAdminClient().from("sessions").insert({
    user_id: userId,
    token_hash: hashSessionToken(token),
    expires_at: expiresAt.toISOString(),
  });

  if (error) return storageFailure("Create session");
  return { token, expiresAt };
}

export async function findActiveSession(
  tokenHash: string,
): Promise<AuthenticatedUser | null> {
  const { data: sessionData, error: sessionError } = await getAdminClient()
    .from("sessions")
    .select("user_id, expires_at")
    .eq("token_hash", tokenHash)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();

  if (sessionError) return storageFailure("Read session");
  if (sessionData === null) return null;
  if (
    !isRecord(sessionData) ||
    typeof sessionData.user_id !== "string" ||
    typeof sessionData.expires_at !== "string"
  ) {
    return storageFailure("Read session");
  }

  const { data: userData, error: userError } = await getAdminClient()
    .from("users")
    .select("id, email, full_name, role")
    .eq("id", sessionData.user_id)
    .eq("is_active", true)
    .maybeSingle();

  if (userError) return storageFailure("Read session user");
  return readAuthenticatedUser(userData);
}

export async function deleteSessionByTokenHash(
  tokenHash: string,
): Promise<void> {
  const { error } = await getAdminClient()
    .from("sessions")
    .delete()
    .eq("token_hash", tokenHash);
  if (error) storageFailure("Delete session");
}

export async function reserveLoginAttempt(
  email: string,
  ip: string | null,
): Promise<string | null> {
  const { data, error } = await getAdminClient().rpc("reserve_login_attempt", {
    p_email: email,
    p_ip: ip,
  });

  if (error) return storageFailure("Reserve login attempt");
  if (data === null) return null;

  const id = String(data);
  if (!/^\d+$/.test(id)) return storageFailure("Reserve login attempt");
  return id;
}

export async function completeLoginAttempt(
  attemptId: string,
): Promise<void> {
  const { error } = await getAdminClient().rpc("complete_login_attempt", {
    p_attempt_id: attemptId,
  });
  if (error) storageFailure("Complete login attempt");
}

export async function findActiveUserByEmail(
  email: string,
): Promise<{ id: string; email: string } | null> {
  const { data, error } = await getAdminClient()
    .from("users")
    .select("id, email")
    .eq("email", email)
    .eq("is_active", true)
    .maybeSingle();

  if (error) return storageFailure("Find password reset account");
  if (data === null) return null;
  if (!isRecord(data) || typeof data.id !== "string" || typeof data.email !== "string") {
    return storageFailure("Find password reset account");
  }
  return { id: data.id, email: data.email };
}

export async function reservePasswordResetAttempt(
  email: string,
  ip: string | null,
): Promise<boolean> {
  const { data, error } = await getAdminClient().rpc(
    "reserve_password_reset_attempt",
    { p_email: email, p_ip: ip },
  );
  if (error || typeof data !== "boolean") {
    return storageFailure("Reserve password reset attempt");
  }
  return data;
}

export async function issuePasswordResetToken(
  userId: string,
  tokenHash: string,
): Promise<void> {
  const { error } = await getAdminClient().rpc("issue_password_reset_token", {
    p_user_id: userId,
    p_token_hash: tokenHash,
  });
  if (error) storageFailure("Create password reset token");
}

export async function deletePasswordResetToken(
  tokenHash: string,
): Promise<void> {
  const { error } = await getAdminClient()
    .from("password_reset_tokens")
    .delete()
    .eq("token_hash", tokenHash);
  if (error) storageFailure("Delete password reset token");
}

export async function findPasswordResetToken(
  tokenHash: string,
): Promise<{ expiresAt: string; usedAt: string | null } | null> {
  const { data, error } = await getAdminClient()
    .from("password_reset_tokens")
    .select("expires_at, used_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (error) return storageFailure("Read password reset token");
  if (data === null) return null;
  if (
    !isRecord(data) ||
    typeof data.expires_at !== "string" ||
    (data.used_at !== null && typeof data.used_at !== "string")
  ) {
    return storageFailure("Read password reset token");
  }
  return { expiresAt: data.expires_at, usedAt: data.used_at };
}

export async function completePasswordReset(
  tokenHash: string,
  passwordHash: string,
): Promise<boolean> {
  const { data, error } = await getAdminClient().rpc("complete_password_reset", {
    p_token_hash: tokenHash,
    p_password_hash: passwordHash,
  });
  if (error || typeof data !== "boolean") {
    return storageFailure("Complete password reset");
  }
  return data;
}
