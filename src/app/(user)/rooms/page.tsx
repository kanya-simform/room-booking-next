import type { Metadata, Route } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeading } from "@/components/page-heading";
import { RoomCard } from "@/components/room-card";
import { requireUser } from "@/lib/auth/current-user";
import { getRooms } from "@/lib/dal/room-list";

export const metadata: Metadata = { title: "Rooms" };

async function Content() {
  await requireUser();
  const rooms = await getRooms();

  if (rooms.length === 0) {
    return <EmptyState title="No rooms yet" description="Ask your administrator to add one." />;
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {rooms.map((room) => (
        <li key={room.id} className="grid">
          <RoomCard room={room} bookHref={`/rooms/${room.id}` as Route} />
        </li>
      ))}
    </ul>
  );
}

export default function RoomsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeading title="Rooms" description="Find a free room for your next meeting." />
      <Suspense fallback={<div className="h-56 rounded-xl bg-muted" />}>
        <Content />
      </Suspense>
    </div>
  );
}
