import { describe, expect, it } from "vitest";
import { createUserSchema, updateUserSchema } from "./users";

const input = { name: "Sam", email: " Sam@Example.com ", role: "USER", password: "" };

describe("user schemas", () => {
  it("requires a password for a new user", () => {
    expect(createUserSchema.safeParse(input).success).toBe(false);
  });

  it("allows a blank password when editing and lowercases the email", () => {
    expect(updateUserSchema.parse(input).email).toBe("sam@example.com");
  });

  it.each([
    ["too short", "Ab1!xyz"],
    ["no lowercase letter", "PASSWORD1!"],
    ["no capital letter", "password1!"],
    ["no number", "Password!"],
    ["no special character", "Password1"],
    ["too long", `Aa1!${"é".repeat(40)}`],
  ])("rejects a password that is %s", (_reason, password) => {
    expect(updateUserSchema.safeParse({ ...input, password }).success).toBe(false);
  });

  it("accepts a password that meets every rule", () => {
    expect(createUserSchema.safeParse({ ...input, password: "Password1!" }).success).toBe(true);
  });
});
