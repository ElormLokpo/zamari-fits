import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "../components/admin/page-header";


export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {


  const stats = [
    {
      label: "Waiting to confirm",
      value: "35",
      href: "/admin/orders?status=pending",
    },
    {
      label: "Ready to send out",
      value: "20",
      href: "/admin/orders?status=confirmed",
    },
    {
      label: "Out for delivery",
      value: "35",
      href: "/admin/orders?status=out_for_delivery",
    },
    {
      label: "Collected on delivery",
      value: "45",
      href: "/admin/orders?status=delivered",
    },
  ];

  return (
    <div className="max-w-6xl">
      <PageHeader title="Dashboard" />

      <div className="border-line grid grid-cols-2 border-y lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="border-line hover:bg-tile border-b p-5 lg:border-r lg:border-b-0 lg:last:border-r-0"
          >
            <p className="text-3xl font-medium">{stat.value}</p>
            <p className="text-muted mt-1 text-sm">{stat.label}</p>
          </Link>
        ))}
      </div>

      {/* <section className="mt-10">
        <h2 className="mb-3 text-lg font-medium">What to do next</h2>
        {insights.length === 0 ? (
          <p className="text-muted">
            Recommendations appear here once customers start browsing, ordering and
            requesting products.
          </p>
        ) : (
          <ul className="list-disc space-y-2 pl-5">
            {insights.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-medium">Orders in the last 14 days</h2>
        <div
          className="flex h-40 items-end gap-1.5"
          role="img"
          aria-label="Bar chart of orders per day"
        >
          {perDay.map((day) => (
            <div
              key={day.day}
              className="flex h-full flex-1 flex-col justify-end"
              title={`${day.day}: ${day.orders} orders`}
            >
              <span className="text-muted mb-1 text-center text-xs">
                {day.orders || ""}
              </span>
              <div
                className="bg-ink"
                style={{
                  height: `${(day.orders / busiestDay) * 100}%`,
                  minHeight: day.orders ? 4 : 1,
                }}
              />
            </div>
          ))}
        </div>
        <div className="text-muted mt-1 flex justify-between text-xs">
          <span>{perDay[0]?.day}</span>
          <span>{perDay.at(-1)?.day}</span>
        </div>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="mb-1 text-lg font-medium">Most likely to sell</h2>
          <p className="text-muted mb-3 text-sm">
            Ranked by views, requests and sales in the last 30 days.
          </p>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-line text-muted border-b text-left">
                <th className="py-2 font-normal">Product</th>
                <th className="py-2 text-right font-normal">Views</th>
                <th className="py-2 text-right font-normal">Votes</th>
                <th className="py-2 text-right font-normal">Sold</th>
                <th className="py-2 text-right font-normal">Score</th>
              </tr>
            </thead>
            <tbody>
              {inDemand.map((product) => (
                <tr key={product.id} className="border-line border-b">
                  <td className="py-2.5 pr-2">
                    <Link
                      href={`/product/${product.slug}`}
                      className="font-medium hover:underline"
                    >
                      {product.name}
                    </Link>
                  </td>
                  <td className="py-2.5 text-right">{product.views}</td>
                  <td className="py-2.5 text-right">{product.requests}</td>
                  <td className="py-2.5 text-right">{product.unitsSold}</td>
                  <td className="py-2.5 text-right font-medium">{product.score}</td>
                </tr>
              ))}
              {inDemand.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-muted py-6">
                    No products yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        <div className="space-y-10">
          <section>
            <h2 className="mb-1 text-lg font-medium">Requested, not in the shop</h2>
            <p className="text-muted mb-3 text-sm">
              The strongest signal for what to buy next.
            </p>
            <ul className="divide-line border-line divide-y border-y text-sm">
              {wanted.map((request) => (
                <li key={request.id} className="flex justify-between gap-4 py-2.5">
                  <span>{request.title}</span>
                  <span className="shrink-0 font-medium">
                    {request.votes} {request.votes === 1 ? "vote" : "votes"}
                  </span>
                </li>
              ))}
              {wanted.length === 0 && (
                <li className="text-muted py-4">No open requests.</li>
              )}
            </ul>
            <Link
              href="/admin/requests"
              className="mt-2 inline-block text-sm underline underline-offset-4"
            >
              Manage requests
            </Link>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium">Best selling sizes</h2>
            <ul className="divide-line border-line divide-y border-y text-sm">
              {topSizes.map((row) => (
                <li key={row.size} className="flex justify-between py-2.5">
                  <span>Size {row.size}</span>
                  <span className="font-medium">{row.units} sold</span>
                </li>
              ))}
              {topSizes.length === 0 && (
                <li className="text-muted py-4">No sales in the last 30 days.</li>
              )}
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium">Running low</h2>
            <ul className="divide-line border-line divide-y border-y text-sm">
              {lowStock.map((row) => (
                <li
                  key={`${row.product_id}-${row.size}`}
                  className="flex justify-between py-2.5"
                >
                  <Link
                    href={`/admin/products/${row.product_id}`}
                    className="hover:underline"
                  >
                    {row.name} <span className="text-muted">(size {row.size})</span>
                  </Link>
                  <span className={`font-medium ${row.stock === 0 ? "text-alert" : ""}`}>
                    {row.stock} left
                  </span>
                </li>
              ))}
              {lowStock.length === 0 && (
                <li className="text-muted py-4">Everything is well stocked.</li>
              )}
            </ul>
          </section>
        </div>
      </div> */}
    </div>
  );
}
