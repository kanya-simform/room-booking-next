import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeading } from "@/components/page-heading";
import { requireUser } from "@/lib/auth/current-user";

export const metadata: Metadata = { title: "Rooms" };

async function Content() {
  await requireUser();
  return (
    <EmptyState
      title="Room booking is on the way"
      description="You will be able to see free times and book a room here."
    />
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
