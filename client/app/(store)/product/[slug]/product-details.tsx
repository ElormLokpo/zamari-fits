"use client";

import { formatPrice, productKind } from "@/app/lib/utils";
import { useGetProductBySlug } from "../../../hooks/products-hook";
import { ProductImage } from "@/app/components/product-image";
import { container } from "@/app/constants";
import { ProductBuy } from "@/app/components/product-buy";
import { LoadingSpinner } from "@/app/components/loading-spinner";

type Props = {
    slug: string;
};

export default function ProductDetails({ slug }: Props) {
    const { data: product, isLoading, isError } = useGetProductBySlug(slug);

    if (isLoading) return <LoadingSpinner />;

    if (isError || !product) return <p>Product not found.</p>;

    console.log("product", product)

    const images = product.images.length > 0 ? product.images : [null];


    return (
        <div className={`${container} grid gap-10 pt-8 lg:grid-cols-[1fr_420px] lg:gap-16`}>
            <div className="grid gap-3 sm:grid-cols-2">
                {images.map((image: string, index: number) => (

                    <ProductImage
                        key={index}
                        src={image}
                        alt={`${product.name}, photo ${index + 1}`}
                        label={product.brand}
                        width={900}
                        priority={index === 0}

                        className={images.length === 1 ? "sm:col-span-2" : ""}
                    />

                ))}
            </div>

            <div className="lg:sticky lg:top-24 lg:self-start">
                <p className="text-muted">{product.brand}</p>
                <h1 className="mt-1 text-3xl font-medium">{product.name}</h1>
                <p className="mt-1">{productKind(product.gender, product.category)}</p>
                <p className="mt-4 text-lg font-medium">{formatPrice(product.price)}</p>

                <div className="mt-8">
                    <ProductBuy
                        product={{
                            id: product.id,
                            slug: product.slug,
                            name: product.name,
                            price: product.price,
                            image: product.images[0] ?? null,
                        }}
                        variants={product.variants}
                    />
                </div>

                <p className="border-line mt-6 border-t pt-6 text-sm">
                    <strong className="font-medium">Pay on delivery.</strong> You pay the courier
                    when your order arrives. We text you their name, number and a delivery code.
                </p>

                {product.description && (
                    <p className="mt-6 max-w-prose leading-relaxed whitespace-pre-line">
                        {product.description}
                    </p>
                )}
            </div>
        </div>
    );
}