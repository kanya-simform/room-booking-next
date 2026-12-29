import { BookingCalendar } from "@/components/booking-calendar";
import type { Role } from "@/generated/prisma/client";
import { CALENDAR_VIEWS, calendarRange } from "@/lib/calendar";
import { listBookings } from "@/lib/dal/meetings";
import { getRooms } from "@/lib/dal/room-list";
import { getEnv } from "@/lib/env";
import { dateIn, formatTime, toInstant } from "@/lib/time";
import { dateSchema } from "@/lib/validation/meetings";

type BookingsViewProps = {
  params: { [key: string]: string | string[] | undefined };
  viewer: { id: string; role: Role };
};

export async function BookingsView({ params, viewer }: BookingsViewProps) {
  const isAdmin = viewer.role === "ADMIN";
  const { APP_TIMEZONE } = getEnv();
  const now = new Date();
  const wallTime = (instant: Date) =>
    `${dateIn(APP_TIMEZONE, instant)}T${formatTime(instant, APP_TIMEZONE)}`;

  const parsedDate = dateSchema.safeParse(params.date);
  const date = parsedDate.success ? parsedDate.data : dateIn(APP_TIMEZONE, now);
  const view = CALENDAR_VIEWS.find((candidate) => candidate === params.view) ?? "month";
  const range = calendarRange(date, view);
  const bookings = await listBookings(
    {
      from: toInstant(range.from, "00:00", APP_TIMEZONE),
      to: toInstant(range.to, "00:00", APP_TIMEZONE),
    },
    isAdmin ? undefined : viewer.id,
  );
  const rooms = await getRooms();

  return (
    <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
      <BookingCalendar
        date={date}
        view={view}
        now={wallTime(now)}
        roomNames={rooms.map((room) => room.name)}
        bookings={bookings.map(({ startsAt, endsAt, ...booking }) => ({
          ...booking,
          start: wallTime(startsAt),
          end: wallTime(endsAt),
          canCancel: (isAdmin ? endsAt : startsAt) > now,
        }))}
      />
      <p className="text-xs text-muted-foreground">Times are in {APP_TIMEZONE}.</p>
    </section>
  );
}
