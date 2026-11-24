"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useCartStore } from "../store";

export function CartLink() {
  const count = useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0)
  );

  return (
    <Link
      href="/cart"
      className="relative flex h-10 w-10 items-center justify-center"
      aria-label={`Bag, ${count} items`}
    >
      <ShoppingBag size={24} strokeWidth={1.5} />

      {count > 0 && (
        <span className="bg-ink absolute top-1 right-0 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}