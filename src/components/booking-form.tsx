"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, CircleCheck } from "lucide-react";
import { startTransition, useActionState, useState } from "react";
import { useForm } from "react-hook-form";
import { bookRoom, type BookingFormState } from "@/actions/meetings";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { bookingSchema, type BookingInput } from "@/lib/validation/meetings";

const inputClass =
  "w-full rounded-lg border border-input bg-card px-3 py-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive";

const initialState: BookingFormState = {};

export function BookingForm({ roomId, date }: { roomId: string; date: string }) {
  "use no memo";

  const [dismissed, setDismissed] = useState<BookingFormState>();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { title: "", description: "", date, startTime: "", endTime: "" },
  });
  const [state, formAction, isPending] = useActionState(
    async (previous: BookingFormState, formData: FormData) => {
      const result = await bookRoom(previous, formData);
      if (result.ok) reset();
      return result;
    },
    initialState,
  );
  const result = dismissed === state ? undefined : state;

  const submit = handleSubmit((values) => {
    const formData = new FormData();
    formData.set("roomId", roomId);
    for (const [key, value] of Object.entries(values)) {
      formData.set(key, value);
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
      <input type="hidden" {...register("date")} />
      <FormField label="Meeting title" name="title" error={errors.title?.message}>
        {(field) => <input {...field} {...register("title")} className={inputClass} />}
      </FormField>
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Starts" name="startTime" error={errors.startTime?.message}>
          {(field) => (
            <input
              {...field}
              {...register("startTime", { deps: ["endTime"] })}
              className={inputClass}
              type="time"
            />
          )}
        </FormField>
        <FormField label="Ends" name="endTime" error={errors.endTime?.message}>
          {(field) => (
            <input {...field} {...register("endTime")} className={inputClass} type="time" />
          )}
        </FormField>
      </div>
      <FormField label="Notes (optional)" name="description" error={errors.description?.message}>
        {(field) => (
          <textarea {...field} {...register("description")} className={inputClass} rows={2} />
        )}
      </FormField>
      {result?.error && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          <CircleAlert className="size-4 shrink-0" />
          {result.error}
        </p>
      )}
      {result?.ok && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg bg-free/10 px-3 py-2 text-sm"
        >
          <CircleCheck className="size-4 shrink-0 text-free" />
          Room booked
        </p>
      )}
      <Button type="submit" className="h-11 text-base" disabled={isPending}>
        {isPending ? "Booking…" : "Book room"}
      </Button>
    </form>
  );
}
