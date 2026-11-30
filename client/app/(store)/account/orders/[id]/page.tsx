import type { Metadata } from "next";
import { Suspense } from "react";
import OrderClient from "./order-client";
import { LoadingSpinner } from "../../../../components/loading-spinner";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ placed?: string }>;
};

export const metadata: Metadata = {
  title: "Order",
};

export default function OrderPage({
  params,
  searchParams,
}: Props) {
  return <Suspense fallback={<LoadingSpinner />}><OrderPageContent params={params} searchParams={searchParams} /></Suspense>;
}

async function OrderPageContent({ params, searchParams }: Props) {
  const { id } = await params;
  const { placed } = await searchParams;

  return <OrderClient id={id} placed={placed} />;
}
