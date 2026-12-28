import { randomUUID } from "node:crypto";
import type { Role } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  generateRefreshToken,
  hashToken,
  REFRESH_TTL_SECONDS,
  signAccessToken,
  type Session,
} from "./tokens";

export const ROTATION_GRACE_MS = 30_000;

export type IssuedTokens = {
  session: Session;
  accessToken: string;
  refreshToken?: string;
};

async function issueRefreshToken(userId: string, sessionId: string, now: Date) {
  const token = generateRefreshToken();
  await prisma.refreshToken.create({
    data: {
      userId,
      sessionId,
      tokenHash: hashToken(token),
      expiresAt: new Date(now.getTime() + REFRESH_TTL_SECONDS * 1000),
    },
  });
  return token;
}

async function endSession(sessionId: string) {
  await prisma.refreshToken.updateMany({
    where: { sessionId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function createSession(user: { id: string; role: Role }) {
  const now = new Date();
  const session: Session = { userId: user.id, role: user.role, sessionId: randomUUID() };

  await prisma.refreshToken.deleteMany({
    where: { userId: user.id, expiresAt: { lt: now } },
  });

  return {
    session,
    accessToken: await signAccessToken(session),
    refreshToken: await issueRefreshToken(user.id, session.sessionId, now),
  };
}

export async function refreshSession(
  refreshToken: string,
  now = new Date(),
): Promise<IssuedTokens | null> {
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(refreshToken) },
    include: { user: true },
  });

  if (!stored || stored.revokedAt || stored.expiresAt <= now || !stored.user.isActive) {
    return null;
  }

  if (stored.rotatedAt && now.getTime() - stored.rotatedAt.getTime() > ROTATION_GRACE_MS) {
    await endSession(stored.sessionId);
    return null;
  }

  const session: Session = {
    userId: stored.userId,
    role: stored.user.role,
    sessionId: stored.sessionId,
  };
  const issued: IssuedTokens = { session, accessToken: await signAccessToken(session) };

  if (!stored.rotatedAt) {
    const { count } = await prisma.refreshToken.updateMany({
      where: { id: stored.id, rotatedAt: null },
      data: { rotatedAt: now },
    });
    if (count === 1) {
      issued.refreshToken = await issueRefreshToken(stored.userId, stored.sessionId, now);
    }
  }

  return issued;
}

export async function revokeSession(refreshToken: string) {
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(refreshToken) },
  });
  if (stored) await endSession(stored.sessionId);
}
