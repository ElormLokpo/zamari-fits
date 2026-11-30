"use client";

import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import { ProductImage } from "../../components/product-image";
import { formatPrice } from "../../lib/utils";
import { btnPrimary, btnSecondary, container } from "../../constants";
import { useCartStore } from "@/app/store";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const { getSubtotal, increaseQuantity, decreaseQuantity, removeItem } = useCartStore((state) => state);

  const subtotal = getSubtotal();



  if (items.length === 0) {
    return (
      <div className={`${container} py-20`}>
        <h1 className="text-2xl font-medium">Your bag is empty</h1>
        <p className="text-muted mt-2">Items you add will show up here.</p>
        <Link href="/shop" className={`${btnPrimary} mt-6`}>
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className={`${container} grid gap-12 pt-8 lg:grid-cols-[1fr_360px]`}>
      <div>
        <h1 className="mb-6 text-2xl font-medium">Bag</h1>
        <ul className="divide-line border-line divide-y border-y">
          {items.map((item) => (
            <li key={item.variantId} className="flex gap-4 py-6">
              <Link href={`/product/${item.product.slug}`} className="w-28 shrink-0 sm:w-36">
                <ProductImage
                  src={item.product.image}
                  alt={item.product.name}
                  label={item.product.name}
                  width={300}
                />
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex justify-between gap-4">
                  <div>
                    <p className="font-medium">{item.product.name}</p>
                    <p className="text-muted">Size {item.size}</p>
                  </div>
                  <p className="font-medium">{formatPrice(item.product.price * item.quantity)}</p>
                </div>

                <div className="mt-auto flex items-center gap-4 pt-4">
                  <div className="flex items-center rounded-full border border-neutral-300">
                    <button
                      aria-label="One less"
                      className="p-2.5 disabled:opacity-30"
                      disabled={item.quantity <= 1}
                      onClick={() => decreaseQuantity(item.productId, item.size)}
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-8 text-center" aria-live="polite">
                      {item.quantity}
                    </span>
                    <button
                      aria-label="One more"
                      className="p-2.5 disabled:opacity-30"
                      disabled={item.quantity >= Math.min(item.stock, 10)}
                      onClick={() => increaseQuantity(item.productId, item.size)}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.productId, item.size)}
                    className="text-muted hover:text-ink text-sm underline underline-offset-4"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <h2 className="mb-6 text-2xl font-medium">Summary</h2>
        <div className="border-line flex justify-between border-b pb-4">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between py-4 font-medium">
          <span>Pay on delivery</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <Link href="/checkout" className={`${btnPrimary} w-full py-4`}>
          Checkout
        </Link>
        <Link href="/shop" className={`${btnSecondary} mt-3 w-full`}>
          Keep shopping
        </Link>
      </aside>
    </div>
  );
}
