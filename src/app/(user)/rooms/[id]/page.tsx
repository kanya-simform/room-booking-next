import type { Metadata } from "next";
import { Suspense } from "react";
import { RoomSchedule } from "@/components/room-schedule";
import { requireUser } from "@/lib/auth/current-user";

export const metadata: Metadata = { title: "Book a room" };

async function Content({ params, searchParams }: PageProps<"/rooms/[id]">) {
  const viewer = await requireUser();
  const [{ id }, { date }] = await Promise.all([params, searchParams]);

  return <RoomSchedule roomId={id} requestedDate={date} listPath="/rooms" viewer={viewer} />;
}

export default function RoomPage(props: PageProps<"/rooms/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 rounded-xl bg-muted" />}>
      <Content {...props} />
    </Suspense>
  );
}
