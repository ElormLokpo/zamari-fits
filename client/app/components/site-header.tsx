import { Search } from "lucide-react";
import Link from "next/link";
import { SITE } from "../types";
import { container } from "../constants";

import { CartLink } from "./cart-link";
import { LogoutButton } from "./logout-button";

const NAV = [
  { label: "New", href: "/shop?sort=newest" },
  { label: "Men", href: "/shop?gender=men" },
  { label: "Women", href: "/shop?gender=women" },
  { label: "Kids", href: "/shop?gender=kids" },
  { label: "Shoes", href: "/shop?category=footwear" },
  { label: "Clothing", href: "/shop?category=clothing" },
];

function SearchBox({ className = "" }: { className?: string }) {

  return (
    <form action="/shop" className={`relative ${className}`} role="search">
      <Search
        size={18}
        className="text-muted pointer-events-none absolute top-1/2 left-4 -translate-y-1/2"
      />
      <input
        name="q"
        type="search"
        placeholder="Search"
        aria-label="Search products"
        className="bg-tile placeholder:text-muted focus-visible:ring-ink w-full rounded-full py-2.5 pr-4 pl-11 text-base focus:outline-none focus-visible:ring-2"
      />
    </form>
  );
}

export type Session = { id: string; role: "customer" | "admin" };


export async function SiteHeader() {
  // const session = {
  //   id: String("a7f0e630-f8be-45f6-90d7-a31f49ed05a4"),
  //   role: "admin",
  // };

  const session: Session | null = null;

  return (
    <>
      <div className="bg-tile text-xs">
        <div className={`${container} flex h-9 items-center justify-between`}>
          <span className="font-medium">Pay when your order arrives</span>
          <nav className="flex items-center gap-4" aria-label="Account">
            <Link href="/requests" className="hover:underline">
              Request a product
            </Link>
            {session ? (
              <>
                <Link href="/account/orders" className="hover:underline">
                  My orders
                </Link>
                {session?.role === "admin" && (
                  <Link href="/admin" className="hover:underline">
                    Admin
                  </Link>
                )}
                <LogoutButton />
              </>
            ) : (
              <>
                <Link href="/register" className="hover:underline">
                  Sign up
                </Link>
                <Link href="/login" className="hover:underline">
                  Log in
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>

      <header className="border-line sticky top-0 z-40 border-b bg-white">
        <div className={`${container} flex h-16 items-center gap-6`}>
          <Link
            href="/"
            className="font-display text-3xl leading-none font-extrabold tracking-tight uppercase"
          >
            {SITE.name}
          </Link>
          <nav
            className="hidden flex-1 justify-center gap-8 font-medium md:flex"
            aria-label="Shop"
          >
            {NAV.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="py-1 hover:underline hover:underline-offset-8"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <SearchBox className="ml-auto hidden w-56 sm:block lg:w-64" />
          <div className="ml-auto sm:ml-0">
            <CartLink />
          </div>
        </div>

        {/* Phones: search and links move to their own rows. */}
        <div className={`${container} pb-3 sm:hidden`}>
          <SearchBox />
        </div>
        <nav
          className={`${container} flex gap-6 overflow-x-auto pb-3 font-medium md:hidden`}
          aria-label="Shop"
        >
          {NAV.map((link) => (
            <Link key={link.label} href={link.href} className="shrink-0">
              {link.label}
            </Link>
          ))}
        </nav>
      </header>
    </>
  );
}
