"use client";

import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition, type ChangeEvent } from "react";

export function DatePicker({ date, path }: { date: string; path: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [isLoading, startTransition] = useTransition();

  useEffect(() => {
    if (input.current) input.current.value = date;
  }, [date]);

  function showDate(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.value;
    if (next < "2000-01-01") return;
    startTransition(() => router.push(`${path}?date=${next}` as Route, { scroll: false }));
  }

  return (
    <input
      ref={input}
      type="date"
      aria-label="Date"
      aria-busy={isLoading}
      defaultValue={date}
      onChange={showDate}
      className="h-8 rounded-lg border border-input bg-card px-2 text-sm aria-busy:opacity-60"
    />
  );
}
