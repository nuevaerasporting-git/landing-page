import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/features/auth/repositories/auth", () => ({
  completePasswordReset: vi.fn(),
  deletePasswordResetToken: vi.fn(),
  findActiveUserByEmail: vi.fn(),
  findPasswordResetToken: vi.fn(),
  issuePasswordResetToken: vi.fn(),
  reservePasswordResetAttempt: vi.fn(),
}));
vi.mock("@/features/auth/services/passwords", () => ({
  hashPassword: vi.fn(),
}));
vi.mock("@/features/auth/services/password-reset-email", () => ({
  sendPasswordResetEmail: vi.fn(),
}));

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
import {
  requestPasswordReset,
  resetPassword,
} from "./password-recovery";
import { hashSessionToken } from "@/features/auth/utils/auth-security";

describe("password recovery", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("stops when the reset rate limit is reached", async () => {
    vi.mocked(reservePasswordResetAttempt).mockResolvedValue(false);

    await expect(
      requestPasswordReset("admin@example.com", "203.0.113.8"),
    ).resolves.toBe("rate_limited");
    expect(findActiveUserByEmail).not.toHaveBeenCalled();
    expect(sendPasswordResetEmail).not.toHaveBeenCalled();
  });

  it("reports an unregistered address without sending email", async () => {
    vi.mocked(reservePasswordResetAttempt).mockResolvedValue(true);
    vi.mocked(findActiveUserByEmail).mockResolvedValue(null);

    await expect(
      requestPasswordReset("unknown@example.com", null),
    ).resolves.toBe("account_not_found");
    expect(sendPasswordResetEmail).not.toHaveBeenCalled();
  });

  it("stores only a token hash before sending the recovery email", async () => {
    vi.mocked(reservePasswordResetAttempt).mockResolvedValue(true);
    vi.mocked(findActiveUserByEmail).mockResolvedValue({
      id: "user-uuid",
      email: "admin@example.com",
    });
    vi.mocked(issuePasswordResetToken).mockResolvedValue();
    vi.mocked(sendPasswordResetEmail).mockResolvedValue();

    await expect(
      requestPasswordReset(" ADMIN@example.com ", "203.0.113.8"),
    ).resolves.toBe("sent");

    const [userId, tokenHash] = vi.mocked(issuePasswordResetToken).mock.calls[0];
    const [, emailedToken] = vi.mocked(sendPasswordResetEmail).mock.calls[0];
    expect(userId).toBe("user-uuid");
    expect(tokenHash).toBe(hashSessionToken(emailedToken));
    expect(tokenHash).not.toBe(emailedToken);
  });

  it("removes the reset token if email delivery fails", async () => {
    vi.mocked(reservePasswordResetAttempt).mockResolvedValue(true);
    vi.mocked(findActiveUserByEmail).mockResolvedValue({
      id: "user-uuid",
      email: "admin@example.com",
    });
    vi.mocked(issuePasswordResetToken).mockResolvedValue();
    vi.mocked(sendPasswordResetEmail).mockRejectedValue(new Error("delivery"));
    vi.mocked(deletePasswordResetToken).mockResolvedValue();

    await expect(
      requestPasswordReset("admin@example.com", null),
    ).rejects.toThrow("delivery");
    expect(deletePasswordResetToken).toHaveBeenCalledWith(
      vi.mocked(issuePasswordResetToken).mock.calls[0][1],
    );
  });

  it("rejects mismatched passwords without updating the account", async () => {
    vi.mocked(findPasswordResetToken).mockResolvedValue({
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      usedAt: null,
    });

    await expect(
      resetPassword("A".repeat(43), "valid-password-123", "different-password"),
    ).resolves.toBe("password_mismatch");
    expect(hashPassword).not.toHaveBeenCalled();
    expect(completePasswordReset).not.toHaveBeenCalled();
  });

  it("rejects an expired token before hashing the new password", async () => {
    vi.mocked(findPasswordResetToken).mockResolvedValue({
      expiresAt: new Date(Date.now() - 60_000).toISOString(),
      usedAt: null,
    });

    await expect(
      resetPassword("A".repeat(43), "valid-password-123", "valid-password-123"),
    ).resolves.toBe("invalid_token");
    expect(hashPassword).not.toHaveBeenCalled();
    expect(completePasswordReset).not.toHaveBeenCalled();
  });

  it("updates the password through the atomic reset operation", async () => {
    vi.mocked(hashPassword).mockResolvedValue("bcrypt-hash");
    vi.mocked(completePasswordReset).mockResolvedValue(true);
    vi.mocked(findPasswordResetToken).mockResolvedValue({
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      usedAt: null,
    });
    const token = "A".repeat(43);

    await expect(
      resetPassword(token, "valid-password-123", "valid-password-123"),
    ).resolves.toBe("updated");
    expect(completePasswordReset).toHaveBeenCalledWith(
      hashSessionToken(token),
      "bcrypt-hash",
    );
  });
});
