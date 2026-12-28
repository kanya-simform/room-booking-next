import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { createRoom, deleteRoom, updateRoom } from "./rooms";

const input = { name: "Alpha", location: "Floor 8", capacity: 4, description: "" };

async function clearTables() {
  await prisma.meeting.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();
}

const findRoom = (name = input.name) => prisma.room.findUniqueOrThrow({ where: { name } });

async function bookRoom(roomId: string, day: string, status: "CONFIRMED" | "CANCELLED") {
  const user = await prisma.user.create({
    data: { name: "Test", email: "rooms@example.com", passwordHash: "unused" },
  });
  await prisma.meeting.create({
    data: {
      roomId,
      userId: user.id,
      title: "Sync",
      status,
      startsAt: new Date(`${day}T10:00:00Z`),
      endsAt: new Date(`${day}T11:00:00Z`),
    },
  });
}

beforeEach(clearTables);

afterAll(async () => {
  await clearTables();
  await prisma.$disconnect();
});

describe("rooms", () => {
  it("rejects a duplicate name", async () => {
    await createRoom(input);

    await expect(createRoom(input)).rejects.toThrow("already exists");
  });

  it("rejects renaming a room to a name in use", async () => {
    await createRoom(input);
    await createRoom({ ...input, name: "Beta" });
    const beta = await findRoom("Beta");

    await expect(updateRoom(beta.id, input)).rejects.toThrow("already exists");
  });

  it("keeps a deleted room's record and lets its name be used again", async () => {
    await createRoom(input);
    const { id } = await findRoom();

    await deleteRoom(id);
    await expect(findRoom()).resolves.toMatchObject({ isActive: false });

    await createRoom({ ...input, capacity: 8 });
    await expect(findRoom()).resolves.toMatchObject({ id, isActive: true, capacity: 8 });
  });

  it("refuses to delete a room with an upcoming booking", async () => {
    await createRoom(input);
    const { id } = await findRoom();
    await bookRoom(id, "2030-01-15", "CONFIRMED");

    await expect(deleteRoom(id)).rejects.toThrow("upcoming bookings");
  });

  it.each([
    ["past", "2020-01-15", "CONFIRMED"],
    ["cancelled", "2030-01-15", "CANCELLED"],
  ] as const)("deletes a room with only a %s booking", async (_label, day, status) => {
    await createRoom(input);
    const { id } = await findRoom();
    await bookRoom(id, day, status);

    await expect(deleteRoom(id)).resolves.toBeUndefined();
  });
});
