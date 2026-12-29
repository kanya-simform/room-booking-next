"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ToolbarProps } from "react-big-calendar";
import { Button } from "@/components/ui/button";
import { CALENDAR_VIEWS } from "@/lib/calendar";

const viewLabels = { month: "Month", week: "Week", day: "Day" };

export function CalendarToolbar<TEvent extends object>({
  label,
  view,
  onNavigate,
  onView,
}: ToolbarProps<TEvent>) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label="Previous"
          onClick={() => onNavigate("PREV")}
        >
          <ChevronLeft />
        </Button>
        <Button variant="outline" size="icon" aria-label="Next" onClick={() => onNavigate("NEXT")}>
          <ChevronRight />
        </Button>
        <Button variant="outline" onClick={() => onNavigate("TODAY")}>
          Today
        </Button>
        <h2 aria-live="polite" className="ml-2 text-xl font-semibold">
          {label}
        </h2>
      </div>
      <div role="group" aria-label="Calendar view" className="flex gap-1 rounded-lg bg-muted p-1">
        {CALENDAR_VIEWS.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={view === option}
            onClick={() => onView(option)}
            className="cursor-pointer rounded-md px-3 py-1 text-sm text-muted-foreground hover:text-foreground aria-pressed:bg-card aria-pressed:font-medium aria-pressed:text-foreground aria-pressed:shadow-sm"
          >
            {viewLabels[option]}
          </button>
        ))}
      </div>
    </div>
  );
}
