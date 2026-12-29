import { LogOut } from "lucide-react";
import { Suspense } from "react";
import { logout } from "@/actions/auth";
import { NavLinks, type NavItem } from "@/components/nav-links";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { requireAdmin, requireUser } from "@/lib/auth/current-user";

async function AccountMenu({ adminOnly }: { adminOnly: boolean }) {
  const user = adminOnly ? await requireAdmin() : await requireUser();
  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <form action={logout} className="flex items-center gap-3">
      <span
        aria-hidden
        className="flex size-8 items-center justify-center rounded-full bg-busy text-xs font-semibold text-ink"
      >
        {initials}
      </span>
      <span className="hidden text-sm sm:inline">{user.name}</span>
      <Button
        type="submit"
        variant="ghost"
        size="sm"
        className="text-white/70 hover:bg-white/10 hover:text-white"
      >
        <LogOut />
        Sign out
      </Button>
    </form>
  );
}

export function AppHeader({ items, adminOnly = false }: { items: NavItem[]; adminOnly?: boolean }) {
  return (
    <header className="bg-ink text-white">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:text-foreground"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-6">
        <nav aria-label="Main" className="flex items-center gap-2">
          <span className="mr-4 hidden font-heading text-lg font-semibold sm:inline">
            Meeting Rooms
          </span>
          <Suspense fallback={null}>
            <NavLinks items={items} />
          </Suspense>
        </nav>
        <div className="flex items-center gap-3">
          <ThemeToggle className="text-white/70 hover:bg-white/10 hover:text-white dark:hover:bg-white/10" />
          <Suspense fallback={<span className="h-8 w-32 rounded-md bg-white/10" />}>
            <AccountMenu adminOnly={adminOnly} />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
