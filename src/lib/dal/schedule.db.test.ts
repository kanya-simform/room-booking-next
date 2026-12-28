import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { createMeeting, getSchedule } from "./meetings";

const at = (value: string) => new Date(`2030-01-${value}:00Z`);
const day = { from: at("15T00:00"), to: at("16T00:00") };

let roomId: string;
let ownerId: string;
let otherId: string;

async function clearTables() {
  await prisma.meeting.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();
}

const createUser = (name: string) =>
  prisma.user.create({
    data: { name, email: `${name.toLowerCase()}@example.com`, passwordHash: "unused" },
  });

const book = (start: string, end: string) =>
  createMeeting({
    roomId,
    userId: ownerId,
    title: "Salary review",
    startsAt: at(start),
    endsAt: at(end),
  });

beforeEach(async () => {
  await clearTables();
  ownerId = (await createUser("Owner")).id;
  otherId = (await createUser("Other")).id;
  const room = await prisma.room.create({
    data: { name: "Alpha", location: "Floor 8", capacity: 4 },
  });
  roomId = room.id;
});

afterAll(async () => {
  await clearTables();
  await prisma.$disconnect();
});

describe("getSchedule", () => {
  it("hides the title and owner from another user", async () => {
    await book("15T10:00", "15T11:00");
    const [slot] = await getSchedule(roomId, day, { id: otherId, role: "USER" });

    expect(slot).toMatchObject({ isMine: false, title: null, bookedBy: null });
  });

  it("shows the title to its owner", async () => {
    await book("15T10:00", "15T11:00");
    const [slot] = await getSchedule(roomId, day, { id: ownerId, role: "USER" });

    expect(slot).toMatchObject({ isMine: true, title: "Salary review" });
  });

  it("shows everything to an admin", async () => {
    await book("15T10:00", "15T11:00");
    const [slot] = await getSchedule(roomId, day, { id: otherId, role: "ADMIN" });

    expect(slot).toMatchObject({ title: "Salary review", bookedBy: "Owner" });
  });

  it("returns only meetings that touch the day", async () => {
    await book("14T23:00", "15T00:00");
    await book("15T23:30", "16T00:30");
    await book("16T09:00", "16T10:00");

    const slots = await getSchedule(roomId, day, { id: ownerId, role: "USER" });

    expect(slots.map((slot) => slot.startsAt)).toEqual([at("15T23:30")]);
  });

  it("refuses a booking for a deleted room", async () => {
    await prisma.room.update({ where: { id: roomId }, data: { isActive: false } });

    await expect(book("15T10:00", "15T11:00")).rejects.toThrow("no longer available");
  });
});
