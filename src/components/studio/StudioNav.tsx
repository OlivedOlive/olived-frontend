"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string; icon: "designs" | "new" | "review" | "admin" | "help" | "orders" | "director" };

const ICONS: Record<NavItem["icon"], React.ReactNode> = {
  designs: <path d="M4 5h7v7H4zM13 5h7v7h-7zM4 14h7v5H4zM13 14h7v5h-7z" />,
  new: <path d="M12 5v14M5 12h14" />,
  review: <path d="M5 12.5l4.2 4.2L19 7" />,
  admin: <path d="M4 19V10M10 19V5M16 19v-6M21 19H3" />,
  orders: <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6M9 20h.01M17 20h.01" />,
  director: <path d="M12 3l7 3v5.5c0 4.3-2.9 7.6-7 9.5-4.1-1.9-7-5.2-7-9.5V6zM9 12l2.2 2.2L15.2 10" />,
  help: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.3-2.5 3.9M12 17h.01" />,
};

/**
 * The Studio's main links, the current one highlighted. "Designs" stays highlighted inside a design;
 * "New design" only on its own page.
 */
export function StudioNav({ items, label }: { items: NavItem[]; label: string }) {
  const path = usePathname();
  const matches = (href: string) =>
    href === "/studio/designs" ? path === href || (path.startsWith("/studio/designs/") && !path.startsWith("/studio/designs/new")) : path.startsWith(href);
  // When two links match (Admin and Admin › Orders), the longer one is the current page.
  const current = items.filter((item) => matches(item.href)).sort((x, y) => y.href.length - x.href.length)[0]?.href;
  const active = (href: string) => href === current;
  return (
    <nav className="studio-nav" aria-label={label}>
      {items.map((item) => (
        <Link key={item.href} href={item.href} className="studio-nav-link" aria-current={active(item.href) ? "page" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[item.icon]}</svg>
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
