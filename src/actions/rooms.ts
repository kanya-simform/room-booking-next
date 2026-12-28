"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/current-user";
import { ROOMS_TAG } from "@/lib/dal/room-list";
import { createRoom, deleteRoom, RoomError, updateRoom } from "@/lib/dal/rooms";
import { roomIdSchema, roomSchema } from "@/lib/validation/rooms";

export type RoomFormState = { ok?: boolean; error?: string };

async function run(mutation: () => Promise<unknown>): Promise<RoomFormState> {
  try {
    await mutation();
  } catch (error) {
    if (error instanceof RoomError) return { error: error.message };
    throw error;
  }
  updateTag(ROOMS_TAG);
  return { ok: true };
}

export async function saveRoom(_state: RoomFormState, formData: FormData): Promise<RoomFormState> {
  await requireAdmin();

  const parsed = roomSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const id = formData.get("id");
  if (id !== null && !roomIdSchema.safeParse(id).success) {
    return { error: "This room no longer exists" };
  }

  return run(() => (id === null ? createRoom(parsed.data) : updateRoom(String(id), parsed.data)));
}

export async function removeRoom(
  _state: RoomFormState,
  formData: FormData,
): Promise<RoomFormState> {
  await requireAdmin();

  const id = roomIdSchema.safeParse(formData.get("id"));
  if (!id.success) return { error: "This room no longer exists" };

  return run(() => deleteRoom(id.data));
}
