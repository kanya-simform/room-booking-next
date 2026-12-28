"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { startTransition, useActionState, useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { removeRoom, saveRoom, type RoomFormState } from "@/actions/rooms";
import { FormField } from "@/components/form-field";
import { Modal } from "@/components/modal";
import { Button } from "@/components/ui/button";
import type { RoomSummary } from "@/lib/dal/room-list";
import { roomSchema, type RoomInput } from "@/lib/validation/rooms";

const inputClass =
  "w-full rounded-lg border border-input bg-card px-3 py-2 text-base font-normal outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive";

const initialState: RoomFormState = {};

function useRoomAction(action: typeof saveRoom, onDone: () => void) {
  return useActionState(async (state: RoomFormState, formData: FormData) => {
    const result = await action(state, formData);
    if (result.ok) onDone();
    return result;
  }, initialState);
}

function ErrorMessage({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {message}
    </p>
  );
}

function RoomForm({ room, close }: { room?: RoomSummary; close: () => void }) {
  "use no memo";

  const [state, formAction, isPending] = useRoomAction(saveRoom, close);
  const [dismissed, setDismissed] = useState<RoomFormState>();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof roomSchema>, unknown, RoomInput>({
    resolver: zodResolver(roomSchema),
    defaultValues: {
      name: room?.name ?? "",
      location: room?.location ?? "",
      capacity: room ? String(room.capacity) : "",
      description: room?.description ?? "",
    },
  });

  const submit = handleSubmit((values) => {
    const formData = new FormData();
    if (room) formData.set("id", room.id);
    for (const [key, value] of Object.entries(values)) {
      formData.set(key, String(value));
    }
    setDismissed(undefined);
    startTransition(() => formAction(formData));
  });

  return (
    <form
      method="post"
      noValidate
      onSubmit={submit}
      onChange={() => setDismissed(state)}
      className="flex flex-col gap-4"
    >
      <FormField label="Room name" name="name" error={errors.name?.message}>
        {(field) => <input {...field} {...register("name")} className={inputClass} />}
      </FormField>
      <FormField label="Location" name="location" error={errors.location?.message}>
        {(field) => <input {...field} {...register("location")} className={inputClass} />}
      </FormField>
      <FormField label="Capacity" name="capacity" error={errors.capacity?.message}>
        {(field) => (
          <input
            {...field}
            {...register("capacity")}
            className={inputClass}
            type="number"
            min={1}
            max={50}
          />
        )}
      </FormField>
      <FormField
        label="Description (optional)"
        name="description"
        error={errors.description?.message}
      >
        {(field) => (
          <textarea {...field} {...register("description")} className={inputClass} rows={3} />
        )}
      </FormField>
      <ErrorMessage message={dismissed === state ? undefined : state.error} />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={close}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : room ? "Save changes" : "Add room"}
        </Button>
      </div>
    </form>
  );
}

function DeleteForm({ room, close }: { room: RoomSummary; close: () => void }) {
  const [state, formAction, isPending] = useRoomAction(removeRoom, close);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={room.id} />
      <p className="text-sm text-muted-foreground">
        People will no longer be able to book it. Past bookings are kept.
      </p>
      <ErrorMessage message={state.error} />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={close}>
          Keep room
        </Button>
        <Button type="submit" variant="destructive" disabled={isPending}>
          {isPending ? "Deleting…" : "Delete room"}
        </Button>
      </div>
    </form>
  );
}

export function AddRoomButton() {
  return (
    <Modal
      title="Add room"
      trigger={
        <>
          <Plus />
          Add room
        </>
      }
    >
      {(close) => <RoomForm close={close} />}
    </Modal>
  );
}

export function RoomActions({ room }: { room: RoomSummary }) {
  return (
    <>
      <Modal
        title={`Edit ${room.name}`}
        triggerLabel={`Edit ${room.name}`}
        triggerVariant="ghost"
        trigger={<Pencil />}
      >
        {(close) => <RoomForm room={room} close={close} />}
      </Modal>
      <Modal
        title={`Delete ${room.name}?`}
        triggerLabel={`Delete ${room.name}`}
        triggerVariant="ghost"
        trigger={<Trash2 />}
      >
        {(close) => <DeleteForm room={room} close={close} />}
      </Modal>
    </>
  );
}
