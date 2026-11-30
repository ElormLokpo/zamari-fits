import Link from "next/link";
import { formatPrice, productKind } from "../lib/utils";
import { ProductCard as ProductCardData } from "../types"
import { ProductImage } from "./product-image";

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <Link href={`/product/${product.slug}`} className="product-card block">
      <div className="relative overflow-hidden">
        <ProductImage src={product.images?.[0] as string} alt={product.name} label={product.brand} />
        {!product.inStock && (
          <span className="absolute bottom-3 left-3 bg-white px-2.5 py-1 text-sm font-medium">
            Sold out
          </span>
        )}
      </div>
      <div className="pt-3">
        <p className="font-medium">{product.name}</p>
        <p className="text-muted">{productKind(product.gender, product.category)}</p>
        <p className="pt-2 font-medium">{formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}
