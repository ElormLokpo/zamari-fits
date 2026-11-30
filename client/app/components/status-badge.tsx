import { STATUS_LABELS, type OrderStatus } from "../types";

const DOT: Record<OrderStatus, string> = {
  pending: "bg-amber-500",
  confirmed: "bg-ink",
  out_for_delivery: "bg-blue-600",
  delivered: "bg-ok",
  cancelled: "bg-neutral-400",
  failed: "bg-alert",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className="inline-flex items-center gap-2 font-medium">
      <span className={`h-2.5 w-2.5 rounded-full ${DOT[status]}`} aria-hidden />
      {STATUS_LABELS[status]}
    </span>
  );
}
