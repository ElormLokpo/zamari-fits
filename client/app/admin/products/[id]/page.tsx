import type { Metadata } from "next";
import { AdminProductPage } from "./admin-product-page";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {

  const { slug } = await params;

  return (
    <>
      <AdminProductPage slug={slug} />
    </>
  );
}
