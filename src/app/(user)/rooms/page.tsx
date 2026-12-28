import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth/current-user";

export const metadata: Metadata = { title: "Rooms" };

async function Content() {
  await requireUser();
  return <p className="text-muted-foreground">Room booking is coming soon.</p>;
}

export default function RoomsPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Rooms</h1>
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <Content />
      </Suspense>
    </div>
  );
}
