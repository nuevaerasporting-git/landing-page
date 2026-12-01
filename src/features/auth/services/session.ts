import "server-only";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import {
  findActiveSession,
} from "@/features/auth/repositories/auth";
import type {
  AuthenticatedUser,
  UserRole,
} from "@/features/auth/types/session";
import {
  hashSessionToken,
  isRoleAllowed,
  isSessionToken,
  sanitizeNextPath,
  SESSION_COOKIE_NAME,
} from "@/features/auth/utils/auth-security";

export async function getCurrentSession(): Promise<AuthenticatedUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token || !isSessionToken(token)) return null;
  return findActiveSession(hashSessionToken(token));
}

export async function requireSession(
  nextPath = "/admin",
): Promise<AuthenticatedUser> {
  const user = await getCurrentSession();
  if (user) return user;

  const query = new URLSearchParams({
    next: sanitizeNextPath(nextPath),
  });
  redirect(`/admin/login?${query.toString()}`);
}

export async function requireRole(
  allowedRoles: readonly UserRole[],
): Promise<AuthenticatedUser> {
  const user = await requireSession();
  if (!isRoleAllowed(user.role, allowedRoles)) notFound();
  return user;
}
