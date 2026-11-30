"use client";

import Link from "next/link";
import { AlertTriangle, ArrowUpRight, ClipboardList, PackageCheck } from "lucide-react";
import { PageHeader } from "./page-header";
import { LoadingSpinner } from "../loading-spinner";
import { useGetAdminAnalytics } from "../../hooks/analytics-hook";
import { formatDate, formatPrice } from "../../lib/utils";

export function AdminDashboard() {
  const { data, isPending, isError, refetch } = useGetAdminAnalytics();

  if (isPending) return <LoadingSpinner />;
  if (isError || !data) {
    return <div className="max-w-6xl"><PageHeader title="Dashboard" /><p className="text-alert">Could not load dashboard data.</p><button className="mt-3 text-sm underline" onClick={() => refetch()}>Try again</button></div>;
  }

  const { overview, perDay, inDemand, wanted, topSizes, lowStock } = data;
  const busiestDay = Math.max(1, ...perDay.map((day) => day.orders));
  const stats = [
    { label: "Waiting to confirm", value: overview.pending, href: "/admin/orders?status=pending" },
    { label: "Ready to send out", value: overview.confirmed, href: "/admin/orders?status=confirmed" },
    { label: "Out for delivery", value: overview.out_for_delivery, href: "/admin/orders?status=out_for_delivery" },
    { label: "Collected on delivery", value: formatPrice(overview.revenue), href: "/admin/orders?status=delivered" },
  ];
  const insights = [
    ...(overview.pending > 0 ? [`${overview.pending} ${overview.pending === 1 ? "order is" : "orders are"} waiting for confirmation.`] : []),
    ...(lowStock.length > 0 ? ["Some product sizes are running low. Review stock before they sell out."] : []),
    ...(wanted.length > 0 ? ["Review the latest product requests from shoppers."] : []),
  ];

  return (
    <div className="max-w-6xl">
      <PageHeader title="Dashboard">
        <Link href="/admin/orders" className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4">Manage orders <ArrowUpRight className="size-4" /></Link>
      </PageHeader>

      <div className="border-line grid grid-cols-2 border-y lg:grid-cols-4">
        {stats.map((stat) => <Link key={stat.label} href={stat.href} className="border-line group border-b p-5 transition-colors hover:bg-tile lg:border-r lg:border-b-0 lg:last:border-r-0">
          <p className="text-3xl font-medium tabular-nums">{stat.value}</p>
          <p className="text-muted mt-1 text-sm">{stat.label}</p>
        </Link>)}
      </div>

      <section className="mt-10">
        <div className="mb-3 flex items-center gap-2"><ClipboardList className="size-4" /><h2 className="text-lg font-medium">What to do next</h2></div>
        {insights.length === 0 ? <p className="text-muted">You’re all caught up. New order and stock recommendations will appear here.</p> : <ul className="space-y-2">{insights.map((line) => <li key={line} className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-ink" />{line}</li>)}</ul>}
      </section>

      <section className="mt-10">
        <div className="mb-3 flex items-center gap-2"><PackageCheck className="size-4" /><h2 className="text-lg font-medium">Orders in the last 14 days</h2></div>
        <div className="border-line flex h-48 items-end gap-1 border-b pt-5 sm:gap-2" role="img" aria-label="Bar chart of orders per day for the last 14 days">
          {perDay.map((day) => <div key={day.day} className="group flex h-full min-w-0 flex-1 flex-col justify-end" title={`${day.day}: ${day.orders} ${day.orders === 1 ? "order" : "orders"}`}>
            <span className="text-muted mb-1 text-center text-xs">{day.orders || ""}</span>
            <div className="bg-ink origin-bottom transition-[height,opacity] duration-500 group-hover:opacity-70" style={{ height: `${(day.orders / busiestDay) * 100}%`, minHeight: day.orders ? 4 : 1 }} />
          </div>)}
        </div>
        <div className="text-muted mt-2 flex justify-between text-xs"><span>{perDay[0]?.day}</span><span>{perDay.at(-1)?.day}</span></div>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="mb-1 text-lg font-medium">Most likely to sell</h2>
          <p className="text-muted mb-3 text-sm">Ranked by product views and completed sales in the last 30 days.</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[440px] text-sm">
              <thead><tr className="border-line text-muted border-b text-left"><th className="py-2 font-normal">Product</th><th className="py-2 text-right font-normal">Views</th><th className="py-2 text-right font-normal">Sold</th><th className="py-2 text-right font-normal">Score</th></tr></thead>
              <tbody>{inDemand.map((product) => <tr key={product.id} className="border-line border-b"><td className="py-2.5 pr-2"><Link href={`/product/${product.slug}`} className="font-medium hover:underline">{product.name}</Link></td><td className="py-2.5 text-right">{product.views}</td><td className="py-2.5 text-right">{product.unitsSold}</td><td className="py-2.5 text-right font-medium">{product.score}</td></tr>)}
                {inDemand.length === 0 && <tr><td colSpan={4} className="text-muted py-6">No product activity yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-10">
          <section>
            <div className="mb-1 flex items-center justify-between gap-3"><h2 className="text-lg font-medium">Latest product requests</h2><Link href="/admin/requests" className="text-sm underline underline-offset-4">Manage</Link></div>
            <p className="text-muted mb-3 text-sm">What shoppers are asking to see in the store.</p>
            <ul className="divide-line border-line divide-y border-y text-sm">
              {wanted.map((request) => <li key={request.id} className="flex justify-between gap-4 py-2.5"><span className="min-w-0"><span className="block truncate font-medium">{request.title}</span>{request.details && <span className="text-muted block truncate">{request.details}</span>}</span><time className="text-muted shrink-0 text-xs">{formatDate(request.createdAt)}</time></li>)}
              {wanted.length === 0 && <li className="text-muted py-4">No product requests yet.</li>}
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium">Best selling sizes</h2>
            <ul className="divide-line border-line divide-y border-y text-sm">
              {topSizes.map((row) => <li key={row.size} className="flex justify-between py-2.5"><span>Size {row.size}</span><span className="font-medium">{row.units} sold</span></li>)}
              {topSizes.length === 0 && <li className="text-muted py-4">No completed sales yet.</li>}
            </ul>
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2"><AlertTriangle className="text-alert size-4" /><h2 className="text-lg font-medium">Running low</h2></div>
            <ul className="divide-line border-line divide-y border-y text-sm">
              {lowStock.map((row) => <li key={`${row.product_id}-${row.size}`} className="flex justify-between gap-4 py-2.5"><Link href={`/admin/products/edit/${row.slug}`} className="min-w-0 truncate hover:underline">{row.name} <span className="text-muted">(size {row.size})</span></Link><span className={`shrink-0 font-medium ${row.stock === 0 ? "text-alert" : ""}`}>{row.stock} left</span></li>)}
              {lowStock.length === 0 && <li className="text-muted py-4">Everything is well stocked.</li>}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
