import { STATUS_LABELS, type OrderStatus } from "../types";

const STEPS: OrderStatus[] = ["pending", "confirmed", "out_for_delivery", "delivered"];


export function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === "cancelled" || status === "failed") {
    return (
      <p className="font-medium">
        {status === "cancelled"
          ? "This order was cancelled."
          : "We could not deliver this order."}
      </p>
    );
  }

  const reached = STEPS.indexOf(status);

  return (
    <ol className="flex">
      {STEPS.map((step, index) => (
        <li key={step} className="flex-1">
          <div className="flex items-center">
            <span
              className={`h-3 w-3 rounded-full ${index <= reached ? "bg-ink" : "bg-neutral-300"}`}
            />
            {index < STEPS.length - 1 && (
              <span
                className={`h-0.5 flex-1 ${index < reached ? "bg-ink" : "bg-neutral-300"}`}
              />
            )}
          </div>
          <p
            className={`mt-2 pr-2 text-sm ${index === reached ? "font-medium" : "text-muted"}`}
          >
            {STATUS_LABELS[step]}
          </p>
        </li>
      ))}
    </ol>
  );
}
