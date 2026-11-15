"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { REQUEST_STATUSES, type RequestStatus } from "../../types";
import { btnSmall, input } from "../../constants";

const STATUS_TEXT: Record<RequestStatus, string> = {
  open: "Open",
  stocked: "Now stocked",
  rejected: "Won't stock",
};

export function RequestRow({
  request,
  products,
}: {
  request: {
    id: string;
    title: string;
    details: string;
    votes: number;
    status: RequestStatus;
    productId: string | null;
  };
  products: { id: string; name: string }[];
}) {
  const router = useRouter();

  const [status, setStatus] = useState(request.status);
  const [productId, setProductId] = useState(request.productId ?? "");

  return (
    <tr className="border-line border-b align-top">
      <td className="max-w-xs py-3 pr-4">
        <p className="font-medium">{request.title}</p>
        {request.details && <p className="text-muted">{request.details}</p>}
      </td>
      <td className="py-3 text-right font-medium">{request.votes}</td>
      <td className="py-3 pl-6">
        <select
          aria-label="Status"
          className={`${input} py-1.5 text-sm`}
          value={status}
          onChange={(e) => setStatus(e.target.value as RequestStatus)}
        >
          {REQUEST_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_TEXT[s]}
            </option>
          ))}
        </select>
      </td>
      <td className="py-3 pl-3">
        <select
          aria-label="Linked product"
          className={`${input} py-1.5 text-sm`}
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
        >
          <option value="">No product linked</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </td>
      <td className="py-3 pl-3 text-right">
        <button
          className={btnSmall}
          disabled={false}
          onClick={() => { }
          }
        >
         
        </button>
        
      </td>
    </tr>
  );
}
