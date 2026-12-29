import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingCalendar } from "@/components/booking-calendar";
import { PageHeading } from "@/components/page-heading";
import { requireAdmin } from "@/lib/auth/current-user";
import { CALENDAR_VIEWS, calendarRange } from "@/lib/calendar";
import { listBookings } from "@/lib/dal/meetings";
import { getRooms } from "@/lib/dal/room-list";
import { getEnv } from "@/lib/env";
import { dateIn, formatTime, toInstant } from "@/lib/time";
import { dateSchema } from "@/lib/validation/meetings";

export const metadata: Metadata = { title: "Bookings" };

async function Content({ searchParams }: Pick<PageProps<"/admin/bookings">, "searchParams">) {
  await requireAdmin();
  const params = await searchParams;

  const { APP_TIMEZONE } = getEnv();
  const now = new Date();
  const wallTime = (instant: Date) =>
    `${dateIn(APP_TIMEZONE, instant)}T${formatTime(instant, APP_TIMEZONE)}`;

  const parsedDate = dateSchema.safeParse(params.date);
  const date = parsedDate.success ? parsedDate.data : dateIn(APP_TIMEZONE, now);
  const view = CALENDAR_VIEWS.find((candidate) => candidate === params.view) ?? "month";
  const range = calendarRange(date, view);
  const bookings = await listBookings({
    from: toInstant(range.from, "00:00", APP_TIMEZONE),
    to: toInstant(range.to, "00:00", APP_TIMEZONE),
  });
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
          canCancel: endsAt > now,
        }))}
      />
      <p className="text-xs text-muted-foreground">Times are in {APP_TIMEZONE}.</p>
    </section>
  );
}

export default function AdminBookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeading title="Bookings" description="Every booked meeting across all rooms." />
      <Suspense fallback={<div className="h-168 rounded-xl bg-muted" />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
