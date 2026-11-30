"use client";

import { useDeleteRequest } from "@/app/hooks/requests-hook";
import { ProductImage } from "../product-image";


export function RequestRow({
  request,

}: {
  request: {
    id: string;
    title: string;
    details: string;
    images: string[]

  };

}) {

  const { mutate: deleteRequest, isPending: isDeleting } = useDeleteRequest()

  return (
    <tr className="border-line border-b align-top">
      <td className="max-w-xs py-3 pr-4">
        <p className="font-medium">{request.title}</p>
        {request.details && <p className="text-muted">{request.details}</p>}
      </td>

      <td className="max-w-xs py-3 pr-4">
        <ProductImage
          src={request.images[0]}
          alt=""
          label={"Request image"}
          width={120}
          className="w-12 [&_span]:text-sm"
        />
      </td>



      <td className="py-2 text-right">
        <button
          onClick={() => { deleteRequest(request.id) }}
          className="font-medium underline underline-offset-4 text-red-500"
        >
          {isDeleting ? "Deleting request..." : "Delete"}
        </button>
      </td>


    </tr>
  );
}
