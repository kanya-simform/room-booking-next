import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ACCESS_TTL_SECONDS, signAccessToken, verifyAccessToken } from "./tokens";

const session = { userId: "user-1", role: "USER", sessionId: "session-1" } as const;

beforeAll(() => {
  vi.stubEnv("DATABASE_URL", "postgresql://u:p@localhost:5433/db");
  vi.stubEnv("JWT_SECRET", "x".repeat(32));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("access tokens", () => {
  it("round-trips a session", async () => {
    const token = await signAccessToken(session);
    await expect(verifyAccessToken(token)).resolves.toEqual(session);
  });

  it("rejects a tampered token", async () => {
    const [header, , signature] = (await signAccessToken(session)).split(".");
    const [, payload] = (await signAccessToken({ ...session, role: "ADMIN" })).split(".");

    await expect(verifyAccessToken(`${header}.${payload}.${signature}`)).resolves.toBeNull();
  });

  it("rejects an expired token", async () => {
    const token = await signAccessToken(session);
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + (ACCESS_TTL_SECONDS + 1) * 1000);

    await expect(verifyAccessToken(token)).resolves.toBeNull();
  });
});
