"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: Route; label: string };

export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return items.map((item) => {
    const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={isActive ? "page" : undefined}
        className="rounded-md px-3 py-1.5 text-sm text-white/70 hover:text-white aria-[current=page]:bg-white/12 aria-[current=page]:text-white"
      >
        {item.label}
      </Link>
    );
  });
}
