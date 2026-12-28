import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("password hashing", () => {
  it("verifies the right password and rejects a wrong one", async () => {
    const hash = await hashPassword("correct-horse");

    expect(hash).not.toContain("correct-horse");
    await expect(verifyPassword(hash, "correct-horse")).resolves.toBe(true);
    await expect(verifyPassword(hash, "wrong-horse")).resolves.toBe(false);
  });

  it("refuses passwords bcrypt would silently truncate", async () => {
    const hash = await hashPassword("a".repeat(72));

    await expect(hashPassword("a".repeat(73))).rejects.toThrow("72 bytes");
    await expect(verifyPassword(hash, "a".repeat(73))).resolves.toBe(false);
  });
});
