"use client"
import { useGetAllCouriers } from "@/app/hooks/couriers-hook";
import { CourierManager } from "../../components/admin/courier-manager";
import { PageHeader } from "../../components/admin/page-header";
import { LoadingSpinner } from "@/app/components/loading-spinner";





export default function CouriersPage() {

  const { data: couriers = [], isPending } = useGetAllCouriers();

 

  if (isPending) return <div><LoadingSpinner /></div>

  return (
    <>
      <PageHeader title="Couriers" />
      <CourierManager
        couriers={couriers.map((c) => ({
          id: c.id,
          name: c.name,
          phone: c.phone,
          isActive: c.isActive,
        }))}
      />
    </>
  );
}
