import type { Metadata } from "next";
import { Suspense } from "react";
import { RoomSchedule } from "@/components/room-schedule";
import { requireAdmin } from "@/lib/auth/current-user";

export const metadata: Metadata = { title: "Book a room" };

async function Content({ params, searchParams }: PageProps<"/admin/rooms/[id]">) {
  const viewer = await requireAdmin();
  const [{ id }, { date }] = await Promise.all([params, searchParams]);

  return <RoomSchedule roomId={id} requestedDate={date} listPath="/admin/rooms" viewer={viewer} />;
}

export default function AdminRoomPage(props: PageProps<"/admin/rooms/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 rounded-xl bg-muted" />}>
      <Content {...props} />
    </Suspense>
  );
}
