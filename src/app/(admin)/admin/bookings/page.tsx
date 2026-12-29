import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingsView } from "@/components/bookings-view";
import { PageHeading } from "@/components/page-heading";
import { requireAdmin } from "@/lib/auth/current-user";

export const metadata: Metadata = { title: "Bookings" };

async function Content({ searchParams }: Pick<PageProps<"/admin/bookings">, "searchParams">) {
  const admin = await requireAdmin();
  return <BookingsView params={await searchParams} viewer={admin} />;
}

export default function AdminBookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeading title="Bookings" description="Every booked meeting across all rooms." />
      <Suspense fallback={<div className="h-168 rounded-xl bg-muted" />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
