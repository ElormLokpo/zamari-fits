import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AdminNav } from "../components/admin/admin-nav";
import { LogoutButton } from "../components/logout-button";
import { SITE } from "../types";


export const metadata: Metadata = {
  title: { default: "Admin", template: `%s | ${SITE.name} admin` },
};

// export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
 

  return (
    <div className="min-h-screen md:grid md:grid-cols-[220px_1fr]">
      <aside className="border-line border-b p-4 md:sticky md:top-0 md:h-screen md:border-r md:border-b-0 md:p-6">
        <Link
          href="/admin"
          className="font-display mb-4 block text-2xl leading-none font-extrabold tracking-tight uppercase md:mb-8"
        >
          {SITE.name} <span className="text-muted">Admin</span>
        </Link>
        <Suspense fallback={<nav className="min-h-44" aria-label="Admin" />}>
          <AdminNav />
        </Suspense>
        <div className="mt-4 flex gap-4 text-sm md:absolute md:bottom-6 md:mt-0 md:flex-col md:gap-2">
          <Link href="/" className="hover:underline">
            View store
          </Link>
          <LogoutButton />
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-8">{children}</main>
    </div>
  );
}
