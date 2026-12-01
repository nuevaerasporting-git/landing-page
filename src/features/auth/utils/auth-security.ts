import "server-only";
import { Buffer } from "node:buffer";
import { createHash, randomBytes } from "node:crypto";
import { isIP } from "node:net";
import type { UserRole } from "@/features/auth/types/session";

export const SESSION_COOKIE_NAME = "silcom_session";
export const DEFAULT_SESSION_HOURS = 12;

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidEmail(value: string): boolean {
  return (
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  );
}

export function isPasswordLengthAllowed(value: string): boolean {
  return (
    Array.from(value).length >= 12 &&
    Buffer.byteLength(value, "utf8") <= 72
  );
}

export function createSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function isSessionToken(value: string): boolean {
  if (!/^[A-Za-z0-9_-]{43}$/.test(value)) return false;
  return Buffer.from(value, "base64url").byteLength === 32;
}

export function getSessionDurationSeconds(
  configuredHours = process.env.AUTH_SESSION_HOURS,
): number {
  if (configuredHours === undefined || configuredHours.trim() === "") {
    return DEFAULT_SESSION_HOURS * 60 * 60;
  }

  if (!/^\d+$/.test(configuredHours)) {
    throw new Error("AUTH_SESSION_HOURS must be an integer between 1 and 24.");
  }

  const hours = Number(configuredHours);
  if (!Number.isInteger(hours) || hours < 1 || hours > 24) {
    throw new Error("AUTH_SESSION_HOURS must be an integer between 1 and 24.");
  }

  return hours * 60 * 60;
}

export function sanitizeNextPath(value: unknown): string {
  if (
    typeof value !== "string" ||
    value.length > 2048 ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\")
  ) {
    return "/admin";
  }

  try {
    const url = new URL(value, "https://internal.invalid");
    if (
      url.origin !== "https://internal.invalid" ||
      (url.pathname !== "/admin" && !url.pathname.startsWith("/admin/"))
    ) {
      return "/admin";
    }

    return `${url.pathname}${url.search}`;
  } catch {
    return "/admin";
  }
}

export function getClientIp(headers: Pick<Headers, "get">): string | null {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const forwardedIp = forwardedFor.split(",").at(-1)?.trim();
    if (forwardedIp && isIP(forwardedIp)) return forwardedIp;
  }

  const realIp = headers.get("x-real-ip")?.trim();
  return realIp && isIP(realIp) ? realIp : null;
}

export function isRoleAllowed(
  role: UserRole,
  allowedRoles: readonly UserRole[],
): boolean {
  return allowedRoles.includes(role);
}
