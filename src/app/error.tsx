"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-semibold">This page didn&apos;t load</h1>
      <p className="text-muted-foreground">
        Try again. If it keeps happening, tell your administrator.
      </p>
      <Button className="h-11" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
