"use client";

import Link from "next/link";

import { OrderTimeline } from "../../../../components/order-timeline";
import { StatusBadge } from "../../../../components/status-badge";
import { LoadingSpinner } from "../../../../components/loading-spinner";
import { formatDate, formatPrice } from "../../../../lib/utils";
import { container } from "../../../../constants";
import { useGetOrderById } from "../../../../hooks/orders-hook";

type Props = {
    id: string;
    placed?: string;
};

export default function OrderClient({ id, placed }: Props) {
    const {
        data: order,
        isLoading,
        isError,
    } = useGetOrderById(id);

    if (isLoading) return <LoadingSpinner />;

    if (isError || !order) {
        return (
            <div className={`${container} max-w-4xl pt-8`}>
                <Link
                    href="/account/orders"
                    className="text-muted text-sm underline underline-offset-4"
                >
                    All orders
                </Link>

                <p className="mt-6">Order not found.</p>
            </div>
        );
    }

    return (
        <div className={`${container} max-w-4xl pt-8`}>
            <Link
                href="/account/orders"
                className="text-muted text-sm underline underline-offset-4"
            >
                All orders
            </Link>

            {placed && (
                <div className="bg-tile mt-4 p-5" role="status">
                    <p className="font-medium">Order placed.</p>

                    <p className="mt-1 text-sm">
                        We will confirm it shortly. When it leaves for delivery,
                        we{"'"}ll text you the courier details and your delivery code.
                    </p>
                </div>
            )}

            <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-medium">
                        Order #{order.number}
                    </h1>

                    <p className="text-muted text-sm">
                        Placed {formatDate(order.createdAt)}
                    </p>
                </div>

                <StatusBadge status={order.status} />
            </div>

            <div className="mt-8">
                <OrderTimeline status={order.status} />
            </div>

            {order.status === "out_for_delivery" && order.courier && (
                <section className="bg-tile mt-8 p-6">
                    <h2 className="font-medium">Your courier</h2>

                    <p className="mt-2 text-lg">{order.courier.name}</p>

                    <a
                        href={`tel:${order.courier.phone}`}
                        className="underline underline-offset-4"
                    >
                        {order.courier.phone}
                    </a>

                    <p className="mt-4 text-sm">
                        Pay only this courier. Your 6-digit delivery code is in
                        the SMS we sent. Share it with the courier after you have
                        paid and checked your order.
                    </p>
                </section>
            )}

            {order.status === "delivered" && order.courier && (
                <p className="text-muted mt-8 text-sm">
                    Delivered by {order.courier.name}.
                </p>
            )}

            <section className="mt-10">
                <h2 className="mb-3 font-medium">Items</h2>

                <ul className="divide-line border-line divide-y border-y">
                    {order.items.map((item) => (
                        <li
                            key={item.id}
                            className="flex justify-between gap-4 py-4"
                        >
                            <span>
                                {item.quantity} × {item.productName}{" "}
                                <span className="text-muted">
                                    (size {item.size})
                                </span>
                            </span>

                            <span>
                                {formatPrice(item.unitPrice * item.quantity)}
                            </span>
                        </li>
                    ))}
                </ul>

                <p className="flex justify-between pt-4 font-medium">
                    <span>
                        {order.status === "delivered"
                            ? "Paid on delivery"
                            : "To pay on delivery"}
                    </span>

                    <span>{formatPrice(order.total)}</span>
                </p>
            </section>

            <section className="mt-10">
                <h2 className="mb-2 font-medium">Delivery address</h2>

                <p>{order.address}</p>
                <p>{order.city}</p>

                <p className="text-muted">{order.contactPhone}</p>

                {order.note && (
                    <p className="text-muted mt-2 text-sm">
                        Note: {order.note}
                    </p>
                )}
            </section>
        </div>
    );
}