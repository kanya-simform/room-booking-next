import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { RoomInput } from "@/lib/validation/rooms";

export class RoomError extends Error {}

const DUPLICATE_NAME = "A room with this name already exists";
const NOT_FOUND = "This room no longer exists";

const isDuplicate = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";

const toData = (input: RoomInput) => ({ ...input, description: input.description || null });

export async function createRoom(input: RoomInput) {
  try {
    await prisma.room.create({ data: toData(input) });
  } catch (error) {
    if (!isDuplicate(error)) throw error;

    const { count } = await prisma.room.updateMany({
      where: { name: input.name, isActive: false },
      data: { ...toData(input), isActive: true },
    });
    if (count === 0) throw new RoomError(DUPLICATE_NAME);
  }
}

export async function updateRoom(id: string, input: RoomInput) {
  try {
    const { count } = await prisma.room.updateMany({
      where: { id, isActive: true },
      data: toData(input),
    });
    if (count === 0) throw new RoomError(NOT_FOUND);
  } catch (error) {
    if (isDuplicate(error)) throw new RoomError(DUPLICATE_NAME);
    throw error;
  }
}

export async function deleteRoom(id: string, now = new Date()) {
  const { count } = await prisma.room.updateMany({
    where: {
      id,
      isActive: true,
      meetings: { none: { status: "CONFIRMED", endsAt: { gt: now } } },
    },
    data: { isActive: false },
  });
  if (count > 0) return;

  const room = await prisma.room.findFirst({ where: { id, isActive: true } });
  throw new RoomError(room ? "Cancel this room's upcoming bookings before deleting it" : NOT_FOUND);
}
