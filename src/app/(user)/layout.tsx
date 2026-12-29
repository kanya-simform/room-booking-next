import type { ReactNode } from "react";
import { AppHeader } from "@/components/app-header";

export default function UserLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppHeader
        items={[
          { href: "/rooms", label: "Rooms" },
          { href: "/my-bookings", label: "My bookings" },
        ]}
      />
      <main id="content" className="mx-auto w-full max-w-5xl flex-1 p-6">
        {children}
      </main>
    </>
  );
}
