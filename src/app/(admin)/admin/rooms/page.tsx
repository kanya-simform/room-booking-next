import type { Metadata, Route } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeading } from "@/components/page-heading";
import { RoomCard } from "@/components/room-card";
import { AddRoomButton, RoomActions } from "@/components/room-dialogs";
import { requireAdmin } from "@/lib/auth/current-user";
import { getRooms } from "@/lib/dal/room-list";

export const metadata: Metadata = { title: "Manage rooms" };

async function Content() {
  await requireAdmin();
  const rooms = await getRooms();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <AddRoomButton />
      </div>
      {rooms.length === 0 ? (
        <EmptyState title="No rooms yet" description="Add a room so people can book it." />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <li key={room.id} className="grid">
              <RoomCard
                room={room}
                bookHref={`/admin/rooms/${room.id}` as Route}
                actions={<RoomActions room={room} />}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AdminRoomsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeading title="Manage rooms" description="The rooms people can book." />
      <Suspense fallback={<div className="h-56 rounded-xl bg-muted" />}>
        <Content />
      </Suspense>
    </div>
  );
}
