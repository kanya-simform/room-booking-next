"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/current-user";
import { BookingError, cancelMeeting, createMeeting } from "@/lib/dal/meetings";
import { getEnv } from "@/lib/env";
import { toInstant } from "@/lib/time";
import { bookingSchema } from "@/lib/validation/meetings";
import { roomIdSchema } from "@/lib/validation/rooms";

export type BookingFormState = { ok?: boolean; error?: string };

export async function bookRoom(
  _state: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const user = await requireUser();

  const roomId = roomIdSchema.safeParse(formData.get("roomId"));
  if (!roomId.success) return { error: "This room is no longer available" };

  const parsed = bookingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { title, description, date, startTime, endTime } = parsed.data;
  const { APP_TIMEZONE } = getEnv();
  const startsAt = toInstant(date, startTime, APP_TIMEZONE);
  if (startsAt <= new Date()) return { error: "Choose a start time in the future" };

  try {
    await createMeeting({
      roomId: roomId.data,
      userId: user.id,
      title,
      description: description || undefined,
      startsAt,
      endsAt: toInstant(date, endTime, APP_TIMEZONE),
    });
  } catch (error) {
    if (!(error instanceof BookingError)) throw error;
    refresh();
    return { error: error.message };
  }

  refresh();
  return { ok: true };
}

export async function cancelBooking(
  _state: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const user = await requireUser();

  const meetingId = z.uuid().safeParse(formData.get("meetingId"));
  if (!meetingId.success) return { error: "This booking can no longer be cancelled" };

  try {
    await cancelMeeting(meetingId.data, user);
  } catch (error) {
    if (!(error instanceof BookingError)) throw error;
    refresh();
    return { error: error.message };
  }

  refresh();
  return { ok: true };
}
