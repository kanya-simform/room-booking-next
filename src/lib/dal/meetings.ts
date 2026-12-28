import { isMeetingOverlapError } from "@/lib/db-errors";
import { prisma } from "@/lib/prisma";

export class RoomAlreadyBookedError extends Error {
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
  try {
    return await prisma.meeting.create({ data: meeting });
  } catch (error) {
    if (isMeetingOverlapError(error)) throw new RoomAlreadyBookedError();
    throw error;
  }
}
