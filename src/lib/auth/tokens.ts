import { createHash, randomBytes } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import type { Role } from "@/generated/prisma/client";
import { getEnv } from "@/lib/env";

export const ACCESS_TTL_SECONDS = 15 * 60;
export const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;

export type Session = { userId: string; role: Role; sessionId: string };

const secret = () => new TextEncoder().encode(getEnv().JWT_SECRET);

export function signAccessToken({ userId, role, sessionId }: Session): Promise<string> {
  return new SignJWT({ role, sid: sessionId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TTL_SECONDS}s`)
    .sign(secret());
}

export async function verifyAccessToken(token: string): Promise<Session | null> {
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    const { sub, role, sid } = payload;
    if (!sub || typeof sid !== "string" || (role !== "ADMIN" && role !== "USER")) {
      return null;
    }
    return { userId: sub, role, sessionId: sid };
  } catch {
    return null;
  }
}

export const generateRefreshToken = () => randomBytes(32).toString("base64url");

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
