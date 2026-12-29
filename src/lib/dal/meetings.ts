import type { Role } from "@/generated/prisma/client";
import { isMeetingOverlapError } from "@/lib/db-errors";
import { prisma } from "@/lib/prisma";

export class BookingError extends Error {}

export class RoomAlreadyBookedError extends BookingError {
  constructor() {
    super("Room already booked for this time");
    this.name = "RoomAlreadyBookedError";
  }
}

export type NewMeeting = {
  roomId: string;
  userId: string;
  title: string;
  description?: string;
  startsAt: Date;
  endsAt: Date;
};

export async function createMeeting(meeting: NewMeeting) {
  const room = await prisma.room.findFirst({
    where: { id: meeting.roomId, isActive: true },
    select: { id: true },
  });
  if (!room) throw new BookingError("This room is no longer available");

  try {
    return await prisma.meeting.create({ data: meeting });
  } catch (error) {
    if (isMeetingOverlapError(error)) throw new RoomAlreadyBookedError();
    throw error;
  }
}

export async function getSchedule(
  roomId: string,
  range: { from: Date; to: Date },
  viewer: { id: string; role: Role },
) {
  const meetings = await prisma.meeting.findMany({
    where: {
      roomId,
      status: "CONFIRMED",
      startsAt: { lt: range.to },
      endsAt: { gt: range.from },
    },
    orderBy: { startsAt: "asc" },
    include: { user: { select: { name: true } } },
  });

  return meetings.map((meeting) => {
    const isMine = meeting.userId === viewer.id;
    const isAdmin = viewer.role === "ADMIN";

    return {
      id: meeting.id,
      startsAt: meeting.startsAt,
      endsAt: meeting.endsAt,
      isMine,
      title: isMine || isAdmin ? meeting.title : null,
      bookedBy: isAdmin ? meeting.user.name : null,
    };
  });
}

export type ScheduleSlot = Awaited<ReturnType<typeof getSchedule>>[number];

export async function listBookings(range: { from: Date; to: Date }, ownerId?: string) {
  const meetings = await prisma.meeting.findMany({
    where: {
      userId: ownerId,
      status: "CONFIRMED",
      startsAt: { lt: range.to },
      endsAt: { gt: range.from },
    },
    orderBy: { startsAt: "asc" },
    include: {
      room: { select: { name: true } },
      user: { select: { name: true } },
    },
  });

  return meetings.map((meeting) => ({
    id: meeting.id,
    title: meeting.title,
    description: meeting.description,
    startsAt: meeting.startsAt,
    endsAt: meeting.endsAt,
    roomName: meeting.room.name,
    bookedBy: meeting.user.name,
  }));
}

export async function cancelMeeting(id: string, actor: { id: string; role: Role }) {
  const now = new Date();
  const allowed =
    actor.role === "ADMIN" ? { endsAt: { gt: now } } : { userId: actor.id, startsAt: { gt: now } };

  const { count } = await prisma.meeting.updateMany({
    where: { id, status: "CONFIRMED", ...allowed },
    data: { status: "CANCELLED", cancelledAt: now, cancelledById: actor.id },
  });
  if (count === 0) throw new BookingError("This booking can no longer be cancelled");
}
