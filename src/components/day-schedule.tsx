import type { ScheduleSlot } from "@/lib/dal/meetings";
import { formatTime } from "@/lib/time";

const HOUR = 60 * 60 * 1000;

type DayScheduleProps = {
  slots: ScheduleSlot[];
  dayStart: Date;
  timeZone: string;
};

export function DaySchedule({ slots, dayStart, timeZone }: DayScheduleProps) {
  const hoursFromStart = (instant: Date) => (instant.getTime() - dayStart.getTime()) / HOUR;
  const first = Math.max(
    0,
    Math.min(8, ...slots.map((slot) => Math.floor(hoursFromStart(slot.startsAt)))),
  );
  const last = Math.min(
    24,
    Math.max(20, ...slots.map((slot) => Math.ceil(hoursFromStart(slot.endsAt)))),
  );
  const percent = (hours: number) =>
    `${((Math.min(Math.max(hours, first), last) - first) / (last - first)) * 100}%`;

  return (
    <div className="flex flex-col gap-4">
      <div aria-hidden className="flex flex-col gap-1">
        <div className="relative h-12 overflow-hidden rounded-lg bg-free/15">
          {slots.map((slot) => {
            const left = percent(hoursFromStart(slot.startsAt));
            const right = percent(hoursFromStart(slot.endsAt));

            return (
              <span
                key={slot.id}
                className={`absolute inset-y-0 border-r border-card ${slot.isMine ? "bg-primary" : "bg-busy"}`}
                style={{ left, width: `calc(${right} - ${left})` }}
              />
            );
          })}
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{String(first).padStart(2, "0")}:00</span>
          <span>{String(last).padStart(2, "0")}:00</span>
        </div>
      </div>

      {slots.length === 0 ? (
        <p className="text-sm text-muted-foreground">Free all day.</p>
      ) : (
        <ul className="flex flex-col divide-y">
          {slots.map((slot) => (
            <li key={slot.id} className="flex items-center gap-3 py-3">
              <span
                aria-hidden
                className={`h-9 w-1 rounded-full ${slot.isMine ? "bg-primary" : "bg-busy"}`}
              />
              <span className="w-28 shrink-0 text-sm tabular-nums">
                {formatTime(slot.startsAt, timeZone)} to {formatTime(slot.endsAt, timeZone)}
              </span>
              <span className="flex flex-col text-sm">
                <span className="font-medium">{slot.title ?? "Booked"}</span>
                {(slot.bookedBy || slot.isMine) && (
                  <span className="text-muted-foreground">
                    {slot.isMine ? "Your booking" : slot.bookedBy}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
