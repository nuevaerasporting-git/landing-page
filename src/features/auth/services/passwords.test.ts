import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { hashPassword, verifyPassword } from "./passwords";

describe("password verification", () => {
  it("verifies the password against its bcrypt hash only", async () => {
    const password = "club-admin-password-2026";
    const passwordHash = await hashPassword(password);

    expect(passwordHash).not.toBe(password);
    expect(passwordHash.startsWith("$2")).toBe(true);
    await expect(verifyPassword(password, passwordHash)).resolves.toBe(true);
    await expect(
      verifyPassword("different-password", passwordHash),
    ).resolves.toBe(false);
  });
});
