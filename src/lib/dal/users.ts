import { Prisma } from "@/generated/prisma/client";
import { hashPassword } from "@/lib/auth/password";
import { prisma } from "@/lib/prisma";
import type { UserInput } from "@/lib/validation/users";

export class UserError extends Error {}

const DUPLICATE_EMAIL = "A user with this email already exists, possibly deactivated";
const NOT_FOUND = "This user is no longer available";

const isDuplicate = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";

const openSessions = (userId: string) => ({ where: { userId, revokedAt: null } });

export function listUsers() {
  return prisma.user.findMany({
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });
}

export type UserSummary = Awaited<ReturnType<typeof listUsers>>[number];

export async function createUser({ password, ...details }: UserInput) {
  const passwordHash = await hashPassword(password);
  try {
    await prisma.user.create({ data: { ...details, passwordHash } });
  } catch (error) {
    if (isDuplicate(error)) throw new UserError(DUPLICATE_EMAIL);
    throw error;
  }
}

export async function updateUser(id: string, input: UserInput, actorId: string) {
  const { password, ...details } = input;
  const isSelf = id === actorId;
  if (isSelf && details.role !== "ADMIN") {
    throw new UserError("You can't remove your own admin role");
  }

  const passwordHash = password ? await hashPassword(password) : undefined;

  try {
    await prisma.$transaction(async (tx) => {
      const current = await tx.user.findFirst({ where: { id, isActive: true } });
      if (!current) throw new UserError(NOT_FOUND);

      await tx.user.update({ where: { id }, data: { ...details, passwordHash } });

      if (!isSelf && (passwordHash || current.role !== details.role)) {
        await tx.refreshToken.updateMany({ ...openSessions(id), data: { revokedAt: new Date() } });
      }
    });
  } catch (error) {
    if (isDuplicate(error)) throw new UserError(DUPLICATE_EMAIL);
    throw error;
  }
}

export async function deactivateUser(id: string, actorId: string) {
  if (id === actorId) throw new UserError("You can't deactivate your own account");
  const now = new Date();

  await prisma.$transaction(async (tx) => {
    const { count } = await tx.user.updateMany({
      where: { id, isActive: true },
      data: { isActive: false },
    });
    if (count === 0) throw new UserError(NOT_FOUND);

    await tx.meeting.updateMany({
      where: { userId: id, status: "CONFIRMED", endsAt: { gt: now } },
      data: { status: "CANCELLED", cancelledAt: now, cancelledById: actorId },
    });
    await tx.refreshToken.updateMany({ ...openSessions(id), data: { revokedAt: now } });
  });
}

export async function reactivateUser(id: string) {
  const { count } = await prisma.user.updateMany({
    where: { id, isActive: false },
    data: { isActive: true },
  });
  if (count === 0) throw new UserError(NOT_FOUND);
}
