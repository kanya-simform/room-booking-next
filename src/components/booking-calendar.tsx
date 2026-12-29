"use client";

import { format, getDay, parse, startOfWeek } from "date-fns";
import { enGB } from "date-fns/locale";
import type { Route } from "next";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition, type CSSProperties } from "react";
import { Calendar, dateFnsLocalizer, type EventProps } from "react-big-calendar";
import { BookingDetails } from "@/components/booking-details";
import { CalendarToolbar } from "@/components/calendar-toolbar";
import { Dialog } from "@/components/modal";
import { CALENDAR_VIEWS, type CalendarView } from "@/lib/calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales: { "en-GB": enGB },
});

const roomColors = ["#2d4bd8", "#0f766e", "#9a3412", "#7c3aed", "#be185d", "#3f6212"];
const otherRoomColor = "#475569";

type RoomEvent = { id: string; title: string; name: string; start: Date; end: Date; color: string };

function MonthEvent({ event }: EventProps<RoomEvent>) {
  return (
    <span className="flex gap-1.5">
      <span className="tabular-nums opacity-80">{format(event.start, "HH:mm")}</span>
      <span className="truncate font-medium">{event.name}</span>
    </span>
  );
}

const components = { toolbar: CalendarToolbar<RoomEvent>, month: { event: MonthEvent } };

const formats = { dayFormat: "EEE d", weekdayFormat: "EEE", timeGutterFormat: "HH:mm" };

export type CalendarBooking = {
  id: string;
  title: string;
  description: string | null;
  start: string;
  end: string;
  roomName: string;
  bookedBy: string;
  canCancel: boolean;
};

type BookingCalendarProps = {
  bookings: CalendarBooking[];
  roomNames: string[];
  date: string;
  view: CalendarView;
  now: string;
};

export function BookingCalendar({ bookings, roomNames, date, view, now }: BookingCalendarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, startTransition] = useTransition();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = bookings.find((booking) => booking.id === selectedId);

  const colorOf = (roomName: string) => {
    const index = roomNames.indexOf(roomName);
    return index < 0 ? otherRoomColor : roomColors[index % roomColors.length];
  };

  const events: RoomEvent[] = bookings.map((booking) => ({
    id: booking.id,
    title: `${booking.roomName}: ${booking.title}`,
    name: booking.title,
    start: new Date(booking.start),
    end: new Date(booking.end),
    color: colorOf(booking.roomName),
  }));

  const show = (nextDate: Date, nextView: string) =>
    startTransition(() => {
      const query = `date=${format(nextDate, "yyyy-MM-dd")}&view=${nextView}`;
      router.push(`${pathname}?${query}` as Route, { scroll: false });
    });

  return (
    <div className="flex flex-col gap-4">
      <div aria-busy={isLoading} className="booking-calendar h-176 aria-busy:opacity-60">
        <Calendar
          localizer={localizer}
          culture="en-GB"
          components={components}
          formats={formats}
          events={events}
          eventPropGetter={(event) => ({
            style: { "--event-color": event.color } as CSSProperties,
          })}
          date={new Date(`${date}T00:00`)}
          view={view}
          views={[...CALENDAR_VIEWS]}
          getNow={() => new Date(now)}
          scrollToTime={new Date(`${date}T08:00`)}
          onNavigate={show}
          onView={(nextView) => show(new Date(`${date}T00:00`), nextView)}
          onDrillDown={(day) => show(day, "day")}
          onSelectEvent={(event) => setSelectedId(event.id)}
          onKeyPressEvent={(event, keyboard) => {
            const { key } = keyboard.nativeEvent as KeyboardEvent;
            if (key !== "Enter" && key !== " ") return;
            keyboard.preventDefault();
            setSelectedId(event.id);
          }}
          popup
        />
      </div>

      <ul aria-label="Room colours" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {roomNames.map((roomName) => (
          <li key={roomName} className="flex items-center gap-2">
            <span
              aria-hidden
              className="size-3 rounded-sm"
              style={{ backgroundColor: colorOf(roomName) }}
            />
            {roomName}
          </li>
        ))}
      </ul>

      <Dialog
        isOpen={selected !== undefined}
        onClose={() => setSelectedId(null)}
        title={selected?.title ?? ""}
      >
        {selected && (
          <BookingDetails
            key={selected.id}
            booking={selected}
            onClose={() => setSelectedId(null)}
          />
        )}
      </Dialog>
    </div>
  );
}
