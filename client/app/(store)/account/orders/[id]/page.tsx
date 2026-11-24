import type { Metadata } from "next";
import OrderClient from "./order-client";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ placed?: string }>;
};

export const metadata: Metadata = {
  title: "Order",
};

export default async function OrderPage({
  params,
  searchParams,
}: Props) {
  const { id } = await params;
  const { placed } = await searchParams;

  return <OrderClient id={id} placed={placed} />;
}