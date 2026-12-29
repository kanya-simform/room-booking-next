import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingsView } from "@/components/bookings-view";
import { PageHeading } from "@/components/page-heading";
import { requireUser } from "@/lib/auth/current-user";

export const metadata: Metadata = { title: "My bookings" };

async function Content({ searchParams }: Pick<PageProps<"/my-bookings">, "searchParams">) {
  const user = await requireUser();
  return <BookingsView params={await searchParams} viewer={{ id: user.id, role: "USER" }} />;
}

export default function MyBookingsPage({ searchParams }: PageProps<"/my-bookings">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeading
        title="My bookings"
        description="Your meetings. Select one to see its details or cancel it before it starts."
      />
      <Suspense fallback={<div className="h-168 rounded-xl bg-muted" />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
