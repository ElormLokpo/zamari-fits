"use client";

import Link from "next/link";

import { StatusBadge } from "../../../components/status-badge";
import { LoadingSpinner } from "../../../components/loading-spinner";
import { formatDate, formatPrice } from "../../../lib/utils";
import { btnPrimary, container } from "../../../constants";
import { useGetMyOrders } from "../../../hooks/orders-hook";

export default function OrdersClient() {
  const {
    data: orders,
    isLoading,
    isError,
  } = useGetMyOrders();

  if (isLoading) return <LoadingSpinner />;

  if (isError) {
    return (
      <div className={`${container} pt-8`}>
        <p>Unable to retrieve your orders. Please try again.</p>
      </div>
    );
  }

  return (
    <div className={`${container} max-w-4xl pt-8`}>
      <h1 className="mb-6 text-2xl font-medium">My orders</h1>

      {!orders || orders.length === 0 ? (
        <div>
          <p className="text-muted">
            You have not ordered anything yet.
          </p>

          <Link href="/shop" className={`${btnPrimary} mt-6`}>
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="divide-line border-line divide-y border-y">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/account/orders/${order.id}`}
                className="hover:bg-tile/60 flex flex-wrap items-start justify-between gap-4 py-6"
              >
                <div>
                  <p className="font-medium">
                    Order #{order.number}
                  </p>

                  <p className="text-muted text-sm">
                    {formatDate(order.createdAt)}
                  </p>

                  <p className="mt-2 text-sm">
                    {order.items
                      .map(
                        (item) =>
                          `${item.quantity} × ${item.productName} (${item.size})`,
                      )
                      .join(", ")}
                  </p>
                </div>

                <div className="text-right">
                  <StatusBadge status={order.status} />

                  <p className="mt-1 font-medium">
                    {formatPrice(order.total)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}