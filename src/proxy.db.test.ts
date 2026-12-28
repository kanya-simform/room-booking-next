import { NextRequest } from "next/server";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth/cookies";
import {
  createSession,
  refreshSession,
  revokeSession,
  ROTATION_GRACE_MS,
} from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { proxy } from "./proxy";

const email = "session@example.com";
let user: { id: string; role: "USER" };

const request = (path: string, cookies: Record<string, string> = {}) =>
  new NextRequest(new URL(path, "http://localhost:3000"), {
    headers: {
      cookie: Object.entries(cookies)
        .map(([name, value]) => `${name}=${value}`)
        .join("; "),
    },
  });

const removeUser = () => prisma.user.deleteMany({ where: { email } });

beforeEach(async () => {
  await removeUser();
  const created = await prisma.user.create({
    data: { name: "Session", email, passwordHash: "unused" },
  });
  user = { id: created.id, role: "USER" };
});

afterAll(async () => {
  await removeUser();
  await prisma.$disconnect();
});

describe("refresh token rotation", () => {
  it("replaces the refresh token", async () => {
    const first = await createSession(user);
    const next = await refreshSession(first.refreshToken);

    expect(next?.refreshToken).toBeDefined();
    expect(next?.refreshToken).not.toBe(first.refreshToken);
  });

  it("gives only an access token to a repeat within the grace period", async () => {
    const first = await createSession(user);
    await refreshSession(first.refreshToken);
    const repeat = await refreshSession(first.refreshToken);

    expect(repeat?.accessToken).toBeDefined();
    expect(repeat?.refreshToken).toBeUndefined();
  });

  it("revokes every token when an old one is reused later", async () => {
    const first = await createSession(user);
    const next = await refreshSession(first.refreshToken);
    const later = new Date(Date.now() + ROTATION_GRACE_MS + 1000);

    await expect(refreshSession(first.refreshToken, later)).resolves.toBeNull();
    await expect(refreshSession(next!.refreshToken!)).resolves.toBeNull();
  });

  it("stops working after logout", async () => {
    const first = await createSession(user);
    await revokeSession(first.refreshToken);

    await expect(refreshSession(first.refreshToken)).resolves.toBeNull();
  });

  it("stops working for a deactivated user", async () => {
    const first = await createSession(user);
    await prisma.user.update({ where: { id: user.id }, data: { isActive: false } });

    await expect(refreshSession(first.refreshToken)).resolves.toBeNull();
  });
});

describe("proxy", () => {
  it("sends a visitor without a session to the login page", async () => {
    const response = await proxy(request("/rooms"));

    expect(response.headers.get("location")).toBe("http://localhost:3000/login");
  });

  it("keeps a user out of admin pages", async () => {
    const { accessToken } = await createSession(user);
    const response = await proxy(request("/admin/rooms", { [ACCESS_COOKIE]: accessToken }));

    expect(response.headers.get("location")).toBe("http://localhost:3000/rooms");
  });

  it("renews an expired access token from the refresh token", async () => {
    const { refreshToken } = await createSession(user);
    const response = await proxy(request("/rooms", { [REFRESH_COOKIE]: refreshToken }));

    expect(response.headers.get("location")).toBeNull();
    expect(response.cookies.get(ACCESS_COOKIE)?.value).toBeTruthy();
    expect(response.cookies.get(REFRESH_COOKIE)?.value).not.toBe(refreshToken);
  });
});
