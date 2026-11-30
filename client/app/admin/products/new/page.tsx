"use client"
import { useRouter } from "next/navigation";
import { PageHeader } from "../../../components/admin/page-header";
import { ProductForm } from "../../../components/admin/product-form";



export default function NewProductPage() {
  const router = useRouter();

  return (
    <>
      <button
        className=" hover:cursor-pointer"
        onClick={() => {
          router.push("/admin/products")
        }}
      >
        Back
      </button>
      <PageHeader title="New product" />
      <ProductForm isEdit={false} />
    </>
  );
}
