import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeading } from "@/components/page-heading";
import { requireAdmin } from "@/lib/auth/current-user";

export const metadata: Metadata = { title: "Manage rooms" };

async function Content() {
  await requireAdmin();
  return (
    <EmptyState
      title="Room management is on the way"
      description="You will be able to add, edit and remove rooms here."
    />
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
