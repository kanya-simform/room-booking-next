import type { Route } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { requireAdmin, requireUser } from "@/lib/auth/current-user";

type NavItem = { href: Route; label: string };

async function AccountMenu({ adminOnly }: { adminOnly: boolean }) {
  const user = adminOnly ? await requireAdmin() : await requireUser();

  return (
    <form action={logout} className="flex items-center gap-3">
      <span className="text-sm text-muted-foreground">{user.name}</span>
      <Button type="submit" variant="outline" size="sm">
        Sign out
      </Button>
    </form>
  );
}

export function AppHeader({ items, adminOnly = false }: { items: NavItem[]; adminOnly?: boolean }) {
  return (
    <header className="flex items-center justify-between gap-4 border-b px-6 py-3">
      <nav aria-label="Main" className="flex items-center gap-4">
        <span className="font-semibold">Meeting Rooms</span>
        {items.map((item) => (
          <Link key={item.href} href={item.href} className="text-sm hover:underline">
            {item.label}
          </Link>
        ))}
      </nav>
      <Suspense fallback={<span className="h-7 w-32 rounded bg-muted" />}>
        <AccountMenu adminOnly={adminOnly} />
      </Suspense>
    </header>
  );
}
