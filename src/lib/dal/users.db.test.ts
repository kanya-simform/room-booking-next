import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { createUser, deactivateUser, updateUser } from "./users";

const details = { name: "Sam", email: "sam@example.com", role: "USER" as const };

let adminId: string;
let userId: string;
let roomId: string;

async function clearTables() {
  await prisma.meeting.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();
}

const addSession = () =>
  prisma.refreshToken.create({
    data: {
      userId,
      sessionId: crypto.randomUUID(),
      tokenHash: crypto.randomUUID(),
      expiresAt: new Date("2030-01-01T00:00:00Z"),
    },
  });

const openSessions = () => prisma.refreshToken.count({ where: { userId, revokedAt: null } });

const addMeeting = (start: string, end: string) =>
  prisma.meeting.create({
    data: {
      roomId,
      userId,
      title: "Planning",
      startsAt: new Date(start),
      endsAt: new Date(end),
    },
  });

const statusOf = async (id: string) =>
  (await prisma.meeting.findUniqueOrThrow({ where: { id } })).status;

beforeEach(async () => {
  await clearTables();
  const admin = await prisma.user.create({
    data: { name: "Admin", email: "admin@example.com", passwordHash: "unused", role: "ADMIN" },
  });
  adminId = admin.id;
  const user = await prisma.user.create({ data: { ...details, passwordHash: "unused" } });
  userId = user.id;
  const room = await prisma.room.create({
    data: { name: "Alpha", location: "Floor 8", capacity: 4 },
  });
  roomId = room.id;
});

afterAll(async () => {
  await clearTables();
  await prisma.$disconnect();
});

describe("createUser", () => {
  it("refuses an email that is already taken", async () => {
    await expect(createUser({ ...details, password: "password123" })).rejects.toThrow(
      "already exists",
    );
  });
});

describe("deactivateUser", () => {
  it("cancels upcoming bookings, keeps past ones and ends sessions", async () => {
    const past = await addMeeting("2020-01-15T10:00:00Z", "2020-01-15T11:00:00Z");
    const upcoming = await addMeeting("2030-01-15T10:00:00Z", "2030-01-15T11:00:00Z");
    await addSession();

    await deactivateUser(userId, adminId);

    expect(await statusOf(past.id)).toBe("CONFIRMED");
    expect(await statusOf(upcoming.id)).toBe("CANCELLED");
    expect(await openSessions()).toBe(0);
  });

  it("refuses deactivating yourself", async () => {
    await expect(deactivateUser(adminId, adminId)).rejects.toThrow("your own account");
  });
});

describe("updateUser", () => {
  it("refuses removing your own admin role", async () => {
    await expect(
      updateUser(adminId, { ...details, role: "USER", password: "" }, adminId),
    ).rejects.toThrow("your own admin role");
  });

  it("keeps sessions when only the name changes", async () => {
    await addSession();
    await updateUser(userId, { ...details, name: "Samuel", password: "" }, adminId);

    expect(await openSessions()).toBe(1);
  });

  it("ends sessions when the role changes", async () => {
    await addSession();
    await updateUser(userId, { ...details, role: "ADMIN", password: "" }, adminId);

    expect(await openSessions()).toBe(0);
  });
});
