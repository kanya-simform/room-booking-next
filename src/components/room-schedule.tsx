import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Route } from "next";
import Form from "next/form";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/booking-form";
import { DaySchedule } from "@/components/day-schedule";
import { PageHeading } from "@/components/page-heading";
import { Button, buttonVariants } from "@/components/ui/button";
import type { Role } from "@/generated/prisma/client";
import { getSchedule } from "@/lib/dal/meetings";
import { getRooms } from "@/lib/dal/room-list";
import { getEnv } from "@/lib/env";
import { addDays, formatDate, toInstant, todayIn } from "@/lib/time";
import { dateSchema } from "@/lib/validation/meetings";

type RoomScheduleProps = {
  roomId: string;
  requestedDate?: string | string[];
  listPath: "/rooms" | "/admin/rooms";
  viewer: { id: string; role: Role };
};

export async function RoomSchedule({ roomId, requestedDate, listPath, viewer }: RoomScheduleProps) {
  const room = (await getRooms()).find((candidate) => candidate.id === roomId);
  if (!room) notFound();

  const { APP_TIMEZONE } = getEnv();
  const today = todayIn(APP_TIMEZONE);
  const parsedDate = dateSchema.safeParse(requestedDate);
  const date = parsedDate.success ? parsedDate.data : today;
  const dayStart = toInstant(date, "00:00", APP_TIMEZONE);
  const slots = await getSchedule(
    room.id,
    { from: dayStart, to: toInstant(addDays(date, 1), "00:00", APP_TIMEZONE) },
    viewer,
  );
  const path = `${listPath}/${room.id}`;
  const dayLink = (day: string) => `${path}?date=${day}` as Route;
  const arrowClass = buttonVariants({ variant: "outline", size: "icon" });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Link href={listPath} className="text-sm text-primary hover:underline">
          Back to rooms
        </Link>
        <PageHeading title={room.name} description={`${room.location}, seats ${room.capacity}`} />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{formatDate(date)}</h2>
            <div className="flex items-center gap-2">
              <Link
                href={dayLink(addDays(date, -1))}
                aria-label="Previous day"
                className={arrowClass}
              >
                <ChevronLeft />
              </Link>
              <Form action={path as Route} className="flex items-center gap-2">
                <input
                  key={date}
                  type="date"
                  name="date"
                  aria-label="Date"
                  defaultValue={date}
                  className="h-8 rounded-lg border border-input bg-card px-2 text-sm"
                />
                <Button type="submit" variant="outline">
                  Show
                </Button>
              </Form>
              <Link href={dayLink(addDays(date, 1))} aria-label="Next day" className={arrowClass}>
                <ChevronRight />
              </Link>
            </div>
          </div>
          <DaySchedule slots={slots} dayStart={dayStart} timeZone={APP_TIMEZONE} />
          <p className="text-xs text-muted-foreground">Times are in {APP_TIMEZONE}.</p>
        </section>

        <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
          <h2 className="text-lg font-semibold">Book this room</h2>
          {date < today ? (
            <p className="text-sm text-muted-foreground">
              This day has passed. Choose today or a later date.
            </p>
          ) : (
            <BookingForm key={`${room.id}-${date}`} roomId={room.id} date={date} />
          )}
        </section>
      </div>
    </div>
  );
}
