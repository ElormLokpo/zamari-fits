"use client"

import { useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { PageHeader } from "../../components/admin/page-header";

import { ProductImage } from "../../components/product-image";
import { CATEGORY_LABELS, GENDER_LABELS } from "../../types";
import { formatPrice,  } from "../../lib/utils";
import { btnPrimary, input } from "../../constants";
import { useDeleteProduct, useGetProducts } from "@/app/hooks/products-hook";
import { LoadingSpinner } from "@/app/components/loading-spinner";





export default function AdminProductsPage() {

  const { data: allProducts, isPending } = useGetProducts();
  const { mutate: deleteProduct } = useDeleteProduct();
  const [search, setSearch] = useState("");

 


  const products = allProducts ?? []
  const total = products.length
  const term = search.trim().toLocaleLowerCase();
  const filteredProducts = term ? products.filter((product) => [product.name, product.brand, product.category, product.gender]
    .some((value) => value.toLocaleLowerCase().includes(term))) : products;

  if (isPending) return <LoadingSpinner />

  return (
    <div className="max-w-6xl">
      <PageHeader title={`Products (${total})`}>

        <div className="flex gap-4">
          <div className="relative w-full sm:w-64">
            <Search aria-hidden="true" className="text-muted absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <label htmlFor="admin-product-search" className="sr-only">Search products</label>
            <input id="admin-product-search" type="search" className={`${input} pl-9 ${search ? "pr-9" : ""}`} placeholder="Search products" value={search} onChange={(event) => setSearch(event.target.value)} />
            {search && <button type="button" aria-label="Clear search" className="text-muted absolute top-1/2 right-3 -translate-y-1/2" onClick={() => setSearch("")}><X className="size-4" /></button>}
          </div>

          <Link href="/admin/products/new" className={btnPrimary}>
            New product
          </Link>
        </div>
      </PageHeader>



      <div className="overflow-x-auto">
        <table className="w-full min-w-160 text-sm">
          <thead>
            <tr className="border-line text-muted border-b text-left">
              <th className="w-16 py-2" />
              <th className="py-2 font-normal">Product</th>
              <th className="py-2 font-normal">Type</th>
              <th className="py-2 text-right font-normal">Price</th>
              <th className="py-2 text-right font-normal">In stock</th>
              <th className="py-2 pl-6 font-normal">Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            
            {filteredProducts.map((product) => (
              <tr key={product.id} className="border-line hover:bg-tile/50 border-b">
                <td className="py-2 pr-3">
                  <ProductImage
                    src={product.images[0]}
                    alt=""
                    label={product.brand.slice(0, 2)}
                    width={120}
                    className="w-12 [&_span]:text-sm"
                  />
                </td>
                <td className="py-2">
                  <p className="font-medium">{product.name}</p>
                  <p className="text-muted">{product.brand}</p>
                </td>
                <td className="py-2">
                  {GENDER_LABELS[product.gender]} · {CATEGORY_LABELS[product.category]}
                </td>
                <td className="py-2 text-right">{formatPrice(product.price)}</td>
                <td
                  className={`py-2 text-right ${product.stock === 0 ? "text-alert font-medium" : ""}`}
                >
                  {product.stock}
                </td>
                <td className="py-2 pl-6">{product.isActive ? "Visible" : "Hidden"}</td>
                <td className="py-2 text-right">
                  <Link
                    href={`/admin/products/edit/${product.slug}`}
                    className="font-medium underline underline-offset-4 mr-5"
                  >
                    Edit
                  </Link>

                  <button
                    onClick={() => deleteProduct(product.id as string)}
                    className="font-medium underline underline-offset-4 text-red-500"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
            }
            {filteredProducts.length === 0 && <tr><td colSpan={7} className="text-muted py-10 text-center">{products.length ? "No products match your search." : "No products yet. Add your first product."}</td></tr>}


          </tbody>
        </table>
      </div>


    </div>
  );
}
