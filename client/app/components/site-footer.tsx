import Link from "next/link";
import { SITE } from "../types";
import { container } from "../constants";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "New arrivals", href: "/shop?sort=newest" },
      { label: "Men", href: "/shop?gender=men" },
      { label: "Women", href: "/shop?gender=women" },
      { label: "Kids", href: "/shop?gender=kids" },
    ],
  },
  {
    title: "Categories",
    links: [
      { label: "Shoes", href: "/shop?category=footwear" },
      { label: "Clothing", href: "/shop?category=clothing" },
      { label: "Accessories", href: "/shop?category=accessories" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "My orders", href: "/account/orders" },
      { label: "Request a product", href: "/requests" },
      { label: "Log in", href: "/login" },
    ],
  },
];

const CURRENT_YEAR = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="bg-ink mt-24 text-white">
      <div className={`${container} grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr_1fr]`}>
        <div>
          <p className="font-display text-3xl font-extrabold tracking-tight uppercase">
            {SITE.name}
          </p>
          <p className="mt-3 max-w-xs text-sm text-neutral-400">{SITE.tagline}</p>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="mb-3 text-sm font-medium">{column.title}</p>
            <ul className="space-y-2 text-sm text-neutral-400">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-neutral-800">
        <p className={`${container} py-5 text-xs text-neutral-500`}>
          © {CURRENT_YEAR} {SITE.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
