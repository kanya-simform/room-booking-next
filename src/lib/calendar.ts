import { addDays } from "@/lib/time";

export const CALENDAR_VIEWS = ["month", "week", "day"] as const;

export type CalendarView = (typeof CALENDAR_VIEWS)[number];

export function calendarRange(date: string, view: CalendarView) {
  if (view !== "month") return { from: addDays(date, -7), to: addDays(date, 8) };

  const firstOfMonth = `${date.slice(0, 7)}-01`;
  const firstOfNextMonth = `${addDays(firstOfMonth, 31).slice(0, 7)}-01`;
  return { from: addDays(firstOfMonth, -7), to: addDays(firstOfNextMonth, 14) };
}
