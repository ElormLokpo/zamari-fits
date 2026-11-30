"use client";

import { useState } from "react";
import { btnPrimary, btnSecondary, input, label } from "../../constants";
import type { OrderStatus } from "../../types";
import { useAssignOrderCourier, useUpdateOrderStatus } from "../../hooks/orders-hook";

type Courier = { id: string; name: string; phone: string };

export function OrderActions({
  orderId,
  status,
  courierId,
  couriers,
}: {
  orderId: string;
  status: OrderStatus;
  courierId: string | null;
  couriers: Courier[];
}) {
  const [selectedCourier, setSelectedCourier] = useState(courierId ?? "");
  const updateStatus = useUpdateOrderStatus();
  const assignCourier = useAssignOrderCourier();
  const closed = status === "delivered" || status === "cancelled" || status === "failed";
  const busy = updateStatus.isPending || assignCourier.isPending;

  function changeStatus(next: OrderStatus) {
    if ((next === "cancelled" || next === "failed") && !window.confirm(`Mark this order ${next.replaceAll("_", " ")}?`)) return;
    updateStatus.mutate({ orderId, status: next });
  }

  if (closed) return <p className="text-muted text-sm">Order closed · {status.replaceAll("_", " ")}</p>;

  return (
    <div className="space-y-4">
      {status !== "pending" && (
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-56 flex-1 sm:flex-none">
            <label className={label} htmlFor={`courier-${orderId}`}>Assigned courier</label>
            <select id={`courier-${orderId}`} className={input} value={selectedCourier} onChange={(event) => setSelectedCourier(event.target.value)}>
              <option value="">Choose a courier</option>
              {couriers.map((courier) => <option key={courier.id} value={courier.id}>{courier.name} · {courier.phone}</option>)}
            </select>
          </div>
          <button className={btnSecondary} disabled={!selectedCourier || selectedCourier === courierId || busy} onClick={() => assignCourier.mutate({ orderId, courierId: selectedCourier })}>
            {assignCourier.isPending ? "Saving…" : "Assign courier"}
          </button>
          {couriers.length === 0 && <p className="text-muted basis-full text-sm">Add a courier on the Couriers page first.</p>}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {status === "pending" && <button className={btnPrimary} disabled={busy} onClick={() => changeStatus("confirmed")}>Confirm order</button>}
        {status === "confirmed" && <button className={btnPrimary} disabled={busy || !courierId} onClick={() => changeStatus("out_for_delivery")}>Send out for delivery</button>}
        {status === "out_for_delivery" && <button className={btnPrimary} disabled={busy} onClick={() => changeStatus("delivered")}>Mark delivered</button>}
        <button className={btnSecondary} disabled={busy} onClick={() => changeStatus("cancelled")}>Cancel order</button>
        {status === "out_for_delivery" && <button className={btnSecondary} disabled={busy} onClick={() => changeStatus("failed")}>Delivery failed</button>}
      </div>
      {status === "confirmed" && !courierId && <p className="text-muted text-sm">Assign a courier before sending this order out.</p>}
    </div>
  );
}
