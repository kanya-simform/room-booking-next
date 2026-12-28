import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export const ROOMS_TAG = "rooms";

export async function getRooms() {
  "use cache";
  cacheTag(ROOMS_TAG);
  cacheLife("hours");

  return prisma.room.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, location: true, capacity: true, description: true },
  });
}

export type RoomSummary = Awaited<ReturnType<typeof getRooms>>[number];
