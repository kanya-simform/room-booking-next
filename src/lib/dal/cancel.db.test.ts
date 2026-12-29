import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { cancelMeeting, createMeeting, listBookings } from "./meetings";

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

const book = (startsAt: Date = at("15T10:00"), endsAt: Date = at("15T11:00")) =>
  createMeeting({ roomId, userId: ownerId, title: "Planning", startsAt, endsAt });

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

describe("cancelMeeting", () => {
  it("lets an admin cancel anyone's booking and frees the slot", async () => {
    const meeting = await book();
    await cancelMeeting(meeting.id, { id: otherId, role: "ADMIN" });

    expect(await listBookings(day)).toEqual([]);
    await expect(book()).resolves.toMatchObject({ status: "CONFIRMED" });
    expect(await prisma.meeting.findUnique({ where: { id: meeting.id } })).toMatchObject({
      status: "CANCELLED",
      cancelledById: otherId,
    });
  });

  it("refuses a user cancelling someone else's booking", async () => {
    const meeting = await book();

    await expect(cancelMeeting(meeting.id, { id: otherId, role: "USER" })).rejects.toThrow(
      "can no longer be cancelled",
    );
    expect(await listBookings(day)).toHaveLength(1);
  });

  it("lets a user cancel their own upcoming booking", async () => {
    const meeting = await book();
    await cancelMeeting(meeting.id, { id: ownerId, role: "USER" });

    expect(await listBookings(day, ownerId)).toEqual([]);
  });

  it("refuses a user cancelling a booking that has started", async () => {
    const meeting = await book(new Date("2020-01-15T10:00:00Z"), at("15T11:00"));

    await expect(cancelMeeting(meeting.id, { id: ownerId, role: "USER" })).rejects.toThrow(
      "can no longer be cancelled",
    );
  });

  it("refuses cancelling a booking that has ended", async () => {
    const meeting = await book(new Date("2020-01-15T10:00:00Z"), new Date("2020-01-15T11:00:00Z"));

    await expect(cancelMeeting(meeting.id, { id: otherId, role: "ADMIN" })).rejects.toThrow(
      "can no longer be cancelled",
    );
  });
});

describe("listBookings", () => {
  it("includes the room and the person who booked", async () => {
    await book();

    expect(await listBookings(day)).toMatchObject([
      { title: "Planning", roomName: "Alpha", bookedBy: "Owner" },
    ]);
  });

  it("returns only the owner's bookings when one is given", async () => {
    await book();

    expect(await listBookings(day, otherId)).toEqual([]);
    expect(await listBookings(day, ownerId)).toHaveLength(1);
  });
});
