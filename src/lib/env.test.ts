import { describe, expect, it } from "vitest";
import { parseEnv } from "./env";

const valid = {
  DATABASE_URL: "postgresql://u:p@localhost:5433/db",
  JWT_SECRET: "x".repeat(32),
};

describe("parseEnv", () => {
  it("accepts a valid environment and defaults the time zone", () => {
    expect(parseEnv(valid).APP_TIMEZONE).toBe("Asia/Kolkata");
  });

  it.each([
    ["DATABASE_URL", "mysql://u:p@localhost/db"],
    ["JWT_SECRET", "too-short"],
    ["APP_TIMEZONE", "Mars/Olympus"],
  ])("rejects an invalid %s", (key, value) => {
    expect(() => parseEnv({ ...valid, [key]: value })).toThrow(key);
  });
});
