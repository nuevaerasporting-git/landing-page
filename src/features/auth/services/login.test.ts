import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthAccount, CreatedSession } from "@/features/auth/types/session";

vi.mock("server-only", () => ({}));
vi.mock("@/features/auth/repositories/auth", () => ({
  completeLoginAttempt: vi.fn(),
  createSession: vi.fn(),
  deleteSessionByTokenHash: vi.fn(),
  findAccountByEmail: vi.fn(),
  reserveLoginAttempt: vi.fn(),
}));
vi.mock("@/features/auth/services/passwords", () => ({
  verifyPassword: vi.fn(),
}));

import {
  completeLoginAttempt,
  createSession,
  findAccountByEmail,
  reserveLoginAttempt,
} from "@/features/auth/repositories/auth";
import { verifyPassword } from "@/features/auth/services/passwords";
import { authenticate } from "./login";

const account: AuthAccount = {
  id: "user-uuid",
  email: "admin@example.com",
  fullName: "Admin",
  passwordHash: "bcrypt-hash",
  role: "admin",
  isActive: true,
};

const session: CreatedSession = {
  token: "opaque-token",
  expiresAt: new Date("2026-12-01T15:00:00.000Z"),
};

describe("login flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("stops before account lookup when the rate limit is reached", async () => {
    vi.mocked(reserveLoginAttempt).mockResolvedValue(null);

    await expect(
      authenticate("admin@example.com", "valid-long-password", "203.0.113.8"),
    ).resolves.toBeNull();
    expect(findAccountByEmail).not.toHaveBeenCalled();
    expect(createSession).not.toHaveBeenCalled();
  });

  it("creates a session only after a valid active account is verified", async () => {
    vi.mocked(reserveLoginAttempt).mockResolvedValue("1");
    vi.mocked(findAccountByEmail).mockResolvedValue(account);
    vi.mocked(verifyPassword).mockResolvedValue(true);
    vi.mocked(createSession).mockResolvedValue(session);
    vi.mocked(completeLoginAttempt).mockResolvedValue();

    await expect(
      authenticate(" ADMIN@example.com ", "valid-long-password", "203.0.113.8"),
    ).resolves.toEqual(session);
    expect(findAccountByEmail).toHaveBeenCalledWith("admin@example.com");
    expect(createSession).toHaveBeenCalledWith("user-uuid");
    expect(completeLoginAttempt).toHaveBeenCalledWith("1");
  });

  it("does not create a session when password verification fails", async () => {
    vi.mocked(reserveLoginAttempt).mockResolvedValue("2");
    vi.mocked(findAccountByEmail).mockResolvedValue(account);
    vi.mocked(verifyPassword).mockResolvedValue(false);

    await expect(
      authenticate("admin@example.com", "incorrect-password", "203.0.113.8"),
    ).resolves.toBeNull();
    expect(createSession).not.toHaveBeenCalled();
    expect(completeLoginAttempt).not.toHaveBeenCalled();
  });
});
