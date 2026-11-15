import { PageHeader } from "@/app/components/admin/page-header";
import { ProductForm } from "@/app/components/admin/product-form";
import { useGetProductBySlug } from "@/app/hooks/products-hook";
import { notFound } from "next/navigation";
import { sortSizes } from "../../../lib/utils";


export const AdminProductPage = ({ slug }: { slug: string }) => {
    const { data: product, isLoading } = useGetProductBySlug(slug);


    if (!product) notFound();
    const order = sortSizes(product.variants.map((v) => v.size));


    return (
        <>
            <PageHeader title={product.name} />
            <ProductForm
                initial={{
                    id: product.id,
                    name: product.name,
                    brand: product.brand,
                    description: product.description,
                    category: product.category,
                    gender: product.gender,
                    price: product.price,
                    images: product.images,
                    isActive: product.isActive,
                    variants: product.variants
                        .map((v) => ({ size: v.size, stock: v.stock }))
                        .sort((a, b) => order.indexOf(a.size) - order.indexOf(b.size)),
                }}
            />
        </>
    )
}