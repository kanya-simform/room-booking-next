"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth/current-user";
import { createUser, deactivateUser, reactivateUser, updateUser, UserError } from "@/lib/dal/users";
import { createUserSchema, updateUserSchema, userIdSchema } from "@/lib/validation/users";

export type UserFormState = { ok?: boolean; error?: string };

const NOT_FOUND = "This user is no longer available";

async function run(mutation: () => Promise<unknown>): Promise<UserFormState> {
  try {
    await mutation();
  } catch (error) {
    if (error instanceof UserError) return { error: error.message };
    throw error;
  }
  refresh();
  return { ok: true };
}

export async function saveUser(_state: UserFormState, formData: FormData): Promise<UserFormState> {
  const admin = await requireAdmin();

  const id = formData.get("id");
  const schema = id === null ? createUserSchema : updateUserSchema;
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  if (id === null) return run(() => createUser(parsed.data));

  const userId = userIdSchema.safeParse(id);
  if (!userId.success) return { error: NOT_FOUND };
  return run(() => updateUser(userId.data, parsed.data, admin.id));
}

export async function setUserActive(
  _state: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  const admin = await requireAdmin();

  const id = userIdSchema.safeParse(formData.get("id"));
  if (!id.success) return { error: NOT_FOUND };

  const activate = formData.get("active") === "true";
  return run(() => (activate ? reactivateUser(id.data) : deactivateUser(id.data, admin.id)));
}
