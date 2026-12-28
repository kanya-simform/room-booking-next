import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/current-user";

export const metadata: Metadata = { title: "Manage rooms" };

async function Content() {
  await requireAdmin();
  return <p className="text-muted-foreground">Room management is the next module.</p>;
}

export default function AdminRoomsPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Manage rooms</h1>
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <Content />
      </Suspense>
    </div>
  );
}
