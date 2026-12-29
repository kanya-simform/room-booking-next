import type { ReactNode } from "react";
import { AppHeader } from "@/components/app-header";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppHeader
        adminOnly
        items={[
          { href: "/admin/rooms", label: "Rooms" },
          { href: "/admin/bookings", label: "Bookings" },
          { href: "/admin/users", label: "Users" },
        ]}
      />
      <main id="content" className="mx-auto w-full max-w-5xl flex-1 p-6">
        {children}
      </main>
    </>
  );
}
