"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/requests", label: "Requests" },
  { href: "/admin/couriers", label: "Couriers" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto md:flex-col" aria-label="Admin">
      {LINKS.map((link) => {
        // The dashboard link should only light up on /admin itself.
        const active =
          link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-lg px-3 py-2 font-medium ${active ? "bg-ink text-white" : "hover:bg-tile"}`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
