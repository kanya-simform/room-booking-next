import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { ACCESS_COOKIE } from "./cookies";
import { homeFor } from "./routes";
import { verifyAccessToken } from "./tokens";

export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  const session = token ? await verifyAccessToken(token) : null;
  if (!session) return null;

  return prisma.user.findFirst({
    where: {
      id: session.userId,
      isActive: true,
      refreshTokens: { some: { sessionId: session.sessionId, revokedAt: null } },
    },
    select: { id: true, name: true, email: true, role: true },
  });
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect(homeFor(user.role));
  return user;
}
