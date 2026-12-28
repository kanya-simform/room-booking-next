"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { clearSessionCookies, REFRESH_COOKIE, writeSessionCookies } from "@/lib/auth/cookies";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { loginLimiter } from "@/lib/auth/rate-limit";
import { homeFor } from "@/lib/auth/routes";
import { createSession, revokeSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation/auth";

export type LoginState = { error?: string; email?: string };

let dummyHash: Promise<string> | undefined;

export async function login(_state: LoginState, formData: FormData): Promise<LoginState> {
  const typedEmail = String(formData.get("email") ?? "");
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, email: typedEmail };
  }
  const { email, password } = parsed.data;

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const limitKey = `${ip}:${email}`;
  if (!loginLimiter.consume(limitKey)) {
    return { error: "Too many attempts. Try again in 15 minutes.", email };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  dummyHash ??= hashPassword("no-such-user");
  const passwordMatches = await verifyPassword(user?.passwordHash ?? (await dummyHash), password);
  if (!user || !user.isActive || !passwordMatches) {
    return { error: "Incorrect email or password", email };
  }

  loginLimiter.reset(limitKey);
  writeSessionCookies(await cookies(), await createSession(user));
  redirect(homeFor(user.role));
}

export async function logout() {
  const store = await cookies();
  const refreshToken = store.get(REFRESH_COOKIE)?.value;
  if (refreshToken) await revokeSession(refreshToken);
  clearSessionCookies(store);
  redirect("/login");
}
