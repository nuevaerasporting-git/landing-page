import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  createSessionToken,
  getClientIp,
  getSessionDurationSeconds,
  hashSessionToken,
  isPasswordLengthAllowed,
  isRoleAllowed,
  isSessionToken,
  isValidEmail,
  normalizeEmail,
  sanitizeNextPath,
} from "./auth-security";

describe("auth security helpers", () => {
  it("normalizes and validates login email addresses", () => {
    expect(normalizeEmail("  ADMIN@EXAMPLE.COM ")).toBe("admin@example.com");
    expect(isValidEmail("admin@example.com")).toBe(true);
    expect(isValidEmail("not-an-email")).toBe(false);
  });

  it("enforces bcrypt password character and byte limits", () => {
    expect(isPasswordLengthAllowed("long-enough-password")).toBe(true);
    expect(isPasswordLengthAllowed("short")).toBe(false);
    expect(isPasswordLengthAllowed("😀".repeat(19))).toBe(false);
  });

  it("creates a 32-byte opaque session token and stores only its digest", () => {
    const token = createSessionToken();
    const digest = hashSessionToken(token);

    expect(isSessionToken(token)).toBe(true);
    expect(Buffer.from(token, "base64url").byteLength).toBe(32);
    expect(digest).toMatch(/^[a-f0-9]{64}$/);
    expect(digest).not.toBe(token);
  });

  it("uses a 12-hour default and rejects invalid configured durations", () => {
    expect(getSessionDurationSeconds(undefined)).toBe(43_200);
    expect(getSessionDurationSeconds("1")).toBe(3_600);
    expect(getSessionDurationSeconds("24")).toBe(86_400);
    expect(() => getSessionDurationSeconds("25")).toThrow();
    expect(() => getSessionDurationSeconds("1.5")).toThrow();
  });

  it("allows only safe internal admin return paths", () => {
    expect(sanitizeNextPath("/admin/contenido/hero?tab=texto")).toBe(
      "/admin/contenido/hero?tab=texto",
    );
    expect(sanitizeNextPath("//example.com")).toBe("/admin");
    expect(sanitizeNextPath("/administer")).toBe("/admin");
    expect(sanitizeNextPath("https://example.com")).toBe("/admin");
  });

  it("uses the nearest forwarded address and checks roles", () => {
    const headers = new Headers({
      "x-forwarded-for": "198.51.100.10, 203.0.113.8",
    });

    expect(getClientIp(headers)).toBe("203.0.113.8");
    expect(isRoleAllowed("admin", ["admin", "editor"])).toBe(true);
    expect(isRoleAllowed("editor", ["admin"])).toBe(false);
  });
});
