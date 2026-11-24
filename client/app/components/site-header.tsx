"use client"

import Link from "next/link";
import { SITE } from "../types";
import { container } from "../constants";
import { CartLink } from "./cart-link";
import { LogoutButton } from "./logout-button";
import { useAuthStore } from "../store";
import SearchBox from "./search-box";

const NAV = [
  { label: "New", href: "/shop?sort=newest" },
  { label: "Men", href: "/shop?gender=men" },
  { label: "Shoes", href: "/shop?category=footwear" },
  { label: "Clothing", href: "/shop?category=clothing" },
];



export type Session = { id: string; role: "customer" | "admin" };


export function SiteHeader() {
  const user = useAuthStore((state) => state.user)

  return (
    <>
      <div className="bg-tile text-xs">
        <div className={`${container} flex h-9 items-center justify-between`}>
          <span className="font-medium hidden lg:block">Pay when your order arrives</span>
          <nav className="flex items-center gap-4" aria-label="Account">
            <Link href="/requests" className="hover:underline">
              Request a product
            </Link>
            {user ? (
              <>
                <Link href="/account/orders" className="hover:underline">
                  My orders
                </Link>
                {user?.role === "admin" && (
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

      <header className="border-line sticky top-0 z-[100] border-b bg-white relative">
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
          <SearchBox  />
          <div className="ml-auto sm:ml-0">
            <CartLink />
          </div>
        </div>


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
