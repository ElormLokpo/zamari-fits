"use client"
import { PageHeader } from "@/app/components/admin/page-header";
import { ProductForm } from "@/app/components/admin/product-form";
import { useGetProductBySlug } from "@/app/hooks/products-hook";
import { sortSizes } from "../../../../lib/utils";
import { LoadingSpinner } from "@/app/components/loading-spinner";
import { useRouter } from "next/navigation";


export const EditProductFormContainer = ({ slug }: { slug: string }) => {
    const { data: product, isLoading } = useGetProductBySlug(slug);
    const router = useRouter();

    if (isLoading) return <LoadingSpinner />
    // if (!product) notFound();
    // eslint-disable-next-line
    const order = sortSizes(product.variants.map((v: any) => v.size));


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

            <PageHeader title={product.name} />
            <ProductForm
                isEdit={true}
                initial={{
                    id: product.id,
                    name: product.name,
                    slug: product.slug,
                    brand: product.brand,
                    description: product.description,
                    category: product.category,
                    gender: product.gender,
                    price: String(Number(product.price) / 100),
                    images: product.images,
                    isActive: product.isActive,
                    variants: product.variants
                        // eslint-disable-next-line
                        .map((v: any) => ({ size: v.size, stock: v.stock }))
                        // eslint-disable-next-line
                        .sort((a: any, b: any) => order.indexOf(a.size) - order.indexOf(b.size)),
                }}
            />
        </>
    )
}
