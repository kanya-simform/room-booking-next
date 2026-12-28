import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { createMeeting, RoomAlreadyBookedError } from "./meetings";

const at = (time: string) => new Date(`2030-01-15T${time}:00Z`);

let userId: string;
let roomId: string;

const book = (start: string, end: string, room = roomId) =>
  createMeeting({ roomId: room, userId, title: "Sync", startsAt: at(start), endsAt: at(end) });

async function clearTables() {
  await prisma.meeting.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();
}

const createRoom = (name: string) =>
  prisma.room.create({ data: { name, location: "Floor 1", capacity: 4 } });

beforeEach(async () => {
  await clearTables();
  const user = await prisma.user.create({
    data: { name: "Test", email: "test@example.com", passwordHash: "unused" },
  });
  userId = user.id;
  roomId = (await createRoom("Alpha")).id;
});

afterAll(async () => {
  await clearTables();
  await prisma.$disconnect();
});

describe("createMeeting", () => {
  it.each([
    ["the same slot", "10:00", "11:00"],
    ["an overlapping start", "09:30", "10:30"],
    ["an overlapping end", "10:30", "11:30"],
    ["a slot inside", "10:15", "10:45"],
    ["a slot around", "09:00", "12:00"],
  ])("rejects %s", async (_label, start, end) => {
    await book("10:00", "11:00");
    await expect(book(start, end)).rejects.toThrow(RoomAlreadyBookedError);
  });

  it("allows back-to-back meetings", async () => {
    await book("10:00", "11:00");
    await expect(book("09:00", "10:00")).resolves.toBeDefined();
    await expect(book("11:00", "12:00")).resolves.toBeDefined();
  });

  it("allows the same time in another room", async () => {
    await book("10:00", "11:00");
    const other = await createRoom("Beta");
    await expect(book("10:00", "11:00", other.id)).resolves.toBeDefined();
  });

  it("frees the slot when a meeting is cancelled", async () => {
    const meeting = await book("10:00", "11:00");
    await prisma.meeting.update({
      where: { id: meeting.id },
      data: { status: "CANCELLED", cancelledAt: new Date() },
    });
    await expect(book("10:00", "11:00")).resolves.toBeDefined();
  });

  it("lets exactly one of many simultaneous requests win", async () => {
    const results = await Promise.allSettled(
      Array.from({ length: 10 }, () => book("10:00", "11:00")),
    );

    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    for (const result of results) {
      if (result.status === "rejected") {
        expect(result.reason).toBeInstanceOf(RoomAlreadyBookedError);
      }
    }
  });

  it("rejects a meeting that ends before it starts", async () => {
    await expect(book("11:00", "10:00")).rejects.toThrow();
  });
});
