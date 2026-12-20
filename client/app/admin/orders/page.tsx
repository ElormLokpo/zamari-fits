"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, ChevronUp, Search } from "lucide-react";
import { PageHeader } from "../../components/admin/page-header";
import { AdminLoadError } from "../../components/admin/admin-load-error";
import { OrderActions } from "../../components/admin/order-actions";
import { LoadingSpinner } from "../../components/loading-spinner";
import { useGetAdminOrders, useDeleteAdminOrder, useUpdateAdminOrder } from "../../hooks/orders-hook";
import { useGetAllCouriers } from "../../hooks/couriers-hook";
import { STATUS_LABELS, type OrderStatus } from "../../types";
import { formatPrice } from "../../lib/utils";
import { btnSmall, input } from "../../constants";

type AdminOrder = {
  id: string;
  number: number;
  status: OrderStatus;
  customerName: string;
  contactPhone: string;
  address: string;
  city: string;
  note: string;
  total: number;
  courierId: string | null;
  courier: { id: string; name: string; phone: string } | null;
  createdAt: string;
  items: { id: string; productName: string; size: string; unitPrice: number; quantity: number }[];
};

const statuses: (OrderStatus | "all")[] = ["all", "pending", "confirmed", "out_for_delivery", "delivered", "cancelled", "failed"];

function dateLabel(value: string) {
  return new Intl.DateTimeFormat("en-GH", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function AdminOrdersPage() {
  return <Suspense fallback={<LoadingSpinner />}><AdminOrdersContent /></Suspense>;
}

function AdminOrdersContent() {
  const searchParams = useSearchParams();
  const { data: orders = [], error, isPending, isError, refetch } = useGetAdminOrders();
  const { data: couriers = [] } = useGetAllCouriers();
  const deleteOrder = useDeleteAdminOrder();
  const updateOrder = useUpdateAdminOrder();
  const [search, setSearch] = useState("");
  const initialStatus = searchParams.get("status");
  const [status, setStatus] = useState(statuses.includes(initialStatus as OrderStatus) ? initialStatus as OrderStatus : "all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);

  const filtered = useMemo(() => (orders as AdminOrder[]).filter((order) => {
    const matchesStatus = status === "all" || order.status === status;
    const query = search.trim().toLowerCase();
    const matchesQuery = !query || [String(order.number), order.customerName, order.contactPhone, order.city, order.address]
      .some((value) => value.toLowerCase().includes(query));
    return matchesStatus && matchesQuery;
  }), [orders, search, status]);

  if (isPending) return <LoadingSpinner />;
  if (isError) return <AdminLoadError title="Orders" error={error} retry={() => void refetch()} returnTo="/admin/orders" />;

  return (
    <div className="max-w-6xl">
      <PageHeader title={`Orders (${(orders as AdminOrder[]).length})`}>
        <label className="relative block w-full sm:w-64">
          <span className="sr-only">Search orders</span>
          <Search aria-hidden="true" className="text-muted absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input className={`${input} pl-9`} placeholder="Search orders" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
      </PageHeader>

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {statuses.map((item) => {
          const count = item === "all" ? (orders as AdminOrder[]).length : (orders as AdminOrder[]).filter((order) => order.status === item).length;
          return <button key={item} onClick={() => setStatus(item)} className={`${btnSmall} shrink-0 ${status === item ? "border-ink bg-ink text-white" : ""}`}>
            {item === "all" ? "All" : STATUS_LABELS[item]} <span className="ml-1 opacity-70">{count}</span>
          </button>;
        })}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-220 text-sm">
          <thead><tr className="border-line text-muted border-b text-left">
            <th className="py-3 pr-3 font-normal">Order</th><th className="py-3 pr-3 font-normal">Customer</th><th className="py-3 pr-3 font-normal">Placed</th><th className="py-3 pr-3 text-right font-normal">Total</th><th className="py-3 pr-3 font-normal">Status</th><th className="py-3 pr-3 font-normal">Courier</th><th className="py-3 font-normal">Details</th>
          </tr></thead>
          <tbody>
            {filtered.map((order) => <OrderRow key={order.id} order={order} couriers={couriers} expanded={expanded === order.id} editing={editing === order.id} busy={deleteOrder.isPending || updateOrder.isPending} onToggle={() => setExpanded(expanded === order.id ? null : order.id)} onEdit={() => setEditing(editing === order.id ? null : order.id)} onDelete={() => {
              if (window.confirm(`Delete order #${order.number}? Available stock will be returned for orders that are still in progress.`)) deleteOrder.mutate(order.id);
            }} onSave={(data) => updateOrder.mutate({ orderId: order.id, ...data }, { onSuccess: () => setEditing(null) })} />)}
            {filtered.length === 0 && <tr><td colSpan={7} className="text-muted py-10 text-center">{(orders as AdminOrder[]).length ? "No orders match these filters." : "No orders have been placed yet."}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OrderRow({ order, couriers, expanded, editing, busy, onToggle, onEdit, onDelete, onSave }: {
  order: AdminOrder;
  couriers: { id: string; name: string; phone: string; isActive: boolean }[];
  expanded: boolean;
  editing: boolean;
  busy: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onSave: (data: { contactPhone: string; address: string; city: string; note: string }) => void;
}) {
  return <>
    <tr className="border-line border-b align-top">
      <td className="py-4 pr-3 font-medium">#{order.number}</td>
      <td className="py-4 pr-3"><p className="font-medium">{order.customerName}</p><p className="text-muted">{order.contactPhone}</p></td>
      <td className="py-4 pr-3 whitespace-nowrap">{dateLabel(order.createdAt)}</td>
      <td className="py-4 pr-3 text-right whitespace-nowrap">{formatPrice(order.total)}</td>
      <td className="py-4 pr-3 whitespace-nowrap"><span className="bg-tile rounded-full px-2.5 py-1 text-xs">{STATUS_LABELS[order.status]}</span></td>
      <td className="py-4 pr-3">{order.courier?.name ?? <span className="text-muted">Unassigned</span>}</td>
      <td className="py-4"><button aria-expanded={expanded} aria-label={`${expanded ? "Hide" : "Show"} order ${order.number} details`} onClick={onToggle} className="hover:underline">{expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}</button></td>
    </tr>
    {expanded && <tr className="border-line bg-tile/40 border-b"><td colSpan={7} className="p-4 sm:p-6">
      <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
        <section>
          <h2 className="mb-3 font-medium">Items and delivery</h2>
          <ul className="border-line divide-line divide-y border-y">
            {order.items.map((item) => <li key={item.id} className="flex justify-between gap-4 py-2"><span>{item.quantity} × {item.productName} <span className="text-muted">(size {item.size})</span></span><span>{formatPrice(item.unitPrice * item.quantity)}</span></li>)}
          </ul>
          <p className="mt-3">{order.address}, {order.city}</p>
          {order.note && <p className="text-muted mt-1">Note: {order.note}</p>}
          {order.courier && <p className="text-muted mt-1">{order.courier.name} · {order.courier.phone}</p>}
          <div className="mt-4 flex flex-wrap gap-4"><button className="text-sm underline underline-offset-4" onClick={onEdit}>{editing ? "Close editor" : "Edit delivery details"}</button><button className="text-alert text-sm underline underline-offset-4" onClick={onDelete}>Delete order</button></div>
          {editing && <DeliveryEditor order={order} busy={busy} onSave={onSave} />}
        </section>
        <section><h2 className="mb-3 font-medium">Fulfillment</h2><OrderActions orderId={order.id} status={order.status} courierId={order.courierId} couriers={couriers.filter((courier) => courier.isActive).map(({ id, name, phone }) => ({ id, name, phone }))} /></section>
      </div>
    </td></tr>}
  </>;
}

function DeliveryEditor({ order, busy, onSave }: { order: AdminOrder; busy: boolean; onSave: (data: { contactPhone: string; address: string; city: string; note: string }) => void }) {
  const [contactPhone, setPhone] = useState(order.contactPhone);
  const [address, setAddress] = useState(order.address);
  const [city, setCity] = useState(order.city);
  const [note, setNote] = useState(order.note);
  return <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); onSave({ contactPhone, address, city, note }); }}>
    <label className="text-sm">Phone<input className={input} required value={contactPhone} onChange={(event) => setPhone(event.target.value)} /></label>
    <label className="text-sm">City<input className={input} required value={city} onChange={(event) => setCity(event.target.value)} /></label>
    <label className="text-sm sm:col-span-2">Address<input className={input} required value={address} onChange={(event) => setAddress(event.target.value)} /></label>
    <label className="text-sm sm:col-span-2">Courier note<textarea className={input} rows={2} value={note} onChange={(event) => setNote(event.target.value)} /></label>
    <button className={btnSmall} disabled={busy}>Save delivery details</button>
  </form>;
}
