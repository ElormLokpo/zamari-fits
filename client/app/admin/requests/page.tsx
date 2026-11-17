"use client"

import { PageHeader } from "../../components/admin/page-header";
import { RequestRow } from "../../components/admin/request-row";
import { useGetAllProductRequests } from "@/app/hooks/requests-hook";
import { LoadingSpinner } from "@/app/components/loading-spinner";




export default function AdminRequestsPage() {

    const { data: requests = [], isPending } = useGetAllProductRequests()

    if (isPending) return <LoadingSpinner />

    return (
        <div className="max-w-5xl">
            <PageHeader title="Product requests" />
            <p className="text-muted mb-6 max-w-xl">
                Most wanted first. When you add a requested item to the shop, link it here and set
                it to &ldquo;Now stocked&rdquo;. Customers who asked for it will see it on the
                requests page.
            </p>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-sm">
                    <thead>
                        <tr className="border-line text-muted border-b text-left">
                            <th className="py-2 font-normal">Request</th>
                            <th className="py-2 text-right font-normal">Votes</th>
                            <th className="py-2 pl-6 font-normal">Status</th>
                            <th className="py-2 pl-3 font-normal">Product</th>
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {requests.map((request) => (
                            <RequestRow key={request.id} request={request}  />
                        ))}
                        {requests.length === 0 && (
                            <tr>
                                <td colSpan={5} className="text-muted py-10">
                                    No requests yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
