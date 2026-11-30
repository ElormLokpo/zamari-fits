"use client";

import Link from "next/link";
import { useState } from "react";

import { btnPrimary, btnSecondary } from "../constants";
import { useCartStore } from "../store";

type Variant = { id: string; size: string; stock: number };

export function ProductBuy({
  product,
  variants,
}: {
  product: {
    id: string;
    slug: string;
    name: string;
    price: number;
    image: string | null;
  };
  variants: Variant[];
}) {

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [showHint, setShowHint] = useState(false);


  const selected = variants.find((v) => v.id === selectedId);

  const addToCart = useCartStore((state) => state.addItem)

  function addToBag() {


    if (!selected) {
      return;
    }

    addToCart({
      product,
      selected,
      quantity: 1,
    });
  }



  const handleAddToBag = () => {
    if (!selected) {
      setShowHint(true);
      return;
    }

    addToBag();

    setShowHint(false);
    setAdded(true);

   
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-medium">Select size</h2>
        {showHint && !selected && (
          <p className="text-alert text-sm">Please choose a size.</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {variants.map((variant) => {
          const soldOut = variant.stock === 0;
          const isSelected = variant.id === selectedId;
          return (
            <button
              key={variant.id}
              type="button"
              disabled={soldOut}
              aria-pressed={isSelected}
              onClick={() => {
                setSelectedId(variant.id);
                setAdded(false);
              }}
              className={`rounded-md border py-3 text-center ${isSelected
                ? "border-ink ring-ink ring-1"
                : "hover:border-ink border-neutral-300"
                } ${soldOut ? "bg-tile cursor-not-allowed text-neutral-400 line-through" : ""}`}
            >
              {variant.size}
            </button>
          );
        })}
      </div>

      {selected && selected.stock <= 3 && (
        <p className="text-alert mt-3 text-sm">
          Only {selected.stock} left in this size.
        </p>
      )}



      {added ? (
        <div
          className="bg-tile mt-4 flex items-center justify-between rounded-lg px-4 py-3"
          role="status"
        >
          <span className="font-medium">Added to your bag.</span>
          <Link href="/cart" className={`${btnSecondary} px-4 py-1.5 text-sm`}>
            View bag
          </Link>
        </div>
      ) : <button onClick={handleAddToBag} className={`${btnPrimary} mt-6 w-full py-4`}>
        Add to bag
      </button>}
    </div>

  );
}
