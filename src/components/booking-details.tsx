"use client";

import { useActionState, useState } from "react";
import { cancelBooking } from "@/actions/meetings";
import type { CalendarBooking } from "@/components/booking-calendar";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/time";

type BookingDetailsProps = {
  booking: CalendarBooking;
  onClose: () => void;
};

export function BookingDetails({ booking, onClose }: BookingDetailsProps) {
  const [state, formAction, isPending] = useActionState(cancelBooking, {});
  const [isConfirming, setIsConfirming] = useState(false);
  const date = booking.start.slice(0, 10);
  const time = `${booking.start.slice(11)} to ${booking.end.slice(11)}`;

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted-foreground">When</dt>
        <dd>
          {formatDate(date)}, {time}
        </dd>
        <dt className="text-muted-foreground">Room</dt>
        <dd>{booking.roomName}</dd>
        <dt className="text-muted-foreground">Booked by</dt>
        <dd>{booking.bookedBy}</dd>
        {booking.description && (
          <>
            <dt className="text-muted-foreground">Details</dt>
            <dd className="break-words">{booking.description}</dd>
          </>
        )}
      </dl>

      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
        {booking.canCancel &&
          (isConfirming ? (
            <form action={formAction}>
              <input type="hidden" name="meetingId" value={booking.id} />
              <Button type="submit" variant="destructive" disabled={isPending}>
                {isPending ? "Cancelling…" : "Yes, cancel this booking"}
              </Button>
            </form>
          ) : (
            <Button variant="destructive" onClick={() => setIsConfirming(true)}>
              Cancel booking
            </Button>
          ))}
      </div>
    </div>
  );
}
