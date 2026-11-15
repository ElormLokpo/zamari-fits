"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { OrderStatus } from "../../types";
import { btnPrimary, btnSecondary, btnSmall, errorText, input, label } from "../../constants";

type Courier = { id: string; name: string; phone: string };


export function OrderActions({
  orderId,
  status,
  couriers,
  attemptsUsed,
}: {
  orderId: string;
  status: OrderStatus;
  couriers: Courier[];
  attemptsUsed: number;
}) {
  const router = useRouter();


  const [courierId, setCourierId] = useState("");
  const [code, setCode] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = () => router.refresh();


  function move(next: OrderStatus, question?: string) {
    if (question && !window.confirm(question)) return;
    setNotice("");

  }

  if (status === "delivered" || status === "cancelled" || status === "failed") {
    return (
      <p className="text-muted">This order is closed. No further action is needed.</p>
    );
  }

  return (
    <div className="space-y-6">
      {status === "pending" && (
        <div className="flex flex-wrap gap-3">
          <button
            className={btnPrimary}
            disabled={false}
            onClick={() => move("confirmed")}
          >
            Confirm order
          </button>
          <button
            className={btnSecondary}
            disabled={false}
            onClick={() =>
              move("cancelled", "Cancel this order? The items go back into stock.")
            }
          >
            Cancel order
          </button>
        </div>
      )}

      {status === "confirmed" && (
        <div className="max-w-sm space-y-3">
          <div>
            <label htmlFor="courier" className={label}>
              Courier
            </label>
            <select
              id="courier"
              className={input}
              value={courierId}
              onChange={(e) => setCourierId(e.target.value)}
            >
              <option value="">Choose a courier</option>
              {couriers.map((courier) => (
                <option key={courier.id} value={courier.id}>
                  {courier.name} ({courier.phone})
                </option>
              ))}
            </select>
            {couriers.length === 0 && (
              <p className="text-muted mt-1.5 text-sm">
                Add a courier on the Couriers page first.
              </p>
            )}
          </div>
          <p className="text-muted text-sm">
            The customer is sent the courier&apos;s name and number and a 6-digit delivery
            code by SMS.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              className={btnPrimary}
              disabled={!courierId || false}
              onClick={() => move("out_for_delivery")}
            >
              Send out for delivery
            </button>
            <button
              className={btnSecondary}
              disabled={false}
              onClick={() =>
                move("cancelled", "Cancel this order? The items go back into stock.")
              }
            >
              Cancel order
            </button>
          </div>
        </div>
      )}

      {status === "out_for_delivery" && (
        <>
          <form
            className="max-w-sm space-y-3"
            onSubmit={(event) => {

            }}
          >
            <label htmlFor="code" className={label}>
              Delivery code from the customer
            </label>
            <input
              id="code"
              inputMode="numeric"
              maxLength={6}
              placeholder="6 digits"
              className={input}
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <p className="text-muted text-sm">
              The customer shares this with the courier after paying. Enter it to mark the
              order delivered.
              {attemptsUsed > 0 && ` Wrong attempts so far: ${attemptsUsed} of 5.`}
            </p>
            <button
              className={btnPrimary}
              disabled={code.length !== 6 || false}
            >
              Confirm delivery
            </button>
          </form>

          <div className="border-line flex flex-wrap gap-3 border-t pt-6">
            <button
              className={btnSmall}
              disabled={false}
              onClick={() => { }

              }
            >
              Send a new code
            </button>
            <button
              className={btnSmall}
              disabled={false}
              onClick={() =>
                move(
                  "failed",
                  "Mark this delivery as failed? The items go back into stock.",
                )
              }
            >
              Delivery failed
            </button>
          </div>
        </>
      )}

      {notice && (
        <p className="text-ok text-sm" role="status">
          {notice}
        </p>
      )}

    </div>
  );
}
