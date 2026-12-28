import { MapPin, Users } from "lucide-react";
import type { ReactNode } from "react";
import type { RoomSummary } from "@/lib/dal/room-list";

export function RoomCard({ room, actions }: { room: RoomSummary; actions?: ReactNode }) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-semibold">{room.name}</h2>
        {actions && <div className="-mt-1 -mr-2 flex">{actions}</div>}
      </div>
      <dl className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <dt>
            <MapPin aria-hidden className="size-4" />
            <span className="sr-only">Location</span>
          </dt>
          <dd>{room.location}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <dt>
            <Users aria-hidden className="size-4" />
            <span className="sr-only">Capacity</span>
          </dt>
          <dd>
            {room.capacity} {room.capacity === 1 ? "person" : "people"}
          </dd>
        </div>
      </dl>
      {room.description && <p className="text-sm">{room.description}</p>}
    </article>
  );
}
