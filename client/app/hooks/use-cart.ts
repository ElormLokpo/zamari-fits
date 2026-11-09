"use client";

import { useSyncExternalStore } from "react";


export type CartItem = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  size: string;
  price: number;
  image: string | null;
  quantity: number;
  maxQuantity: number; // stock when it was added
};

const KEY = "soleworks-bag";
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let cache: CartItem[] | null = null;

function read(): CartItem[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]") as CartItem[];
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: CartItem[]) {
  cache = items;
  localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another browser tab changed the bag.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart() {
  // The server renders an empty bag; the browser then swaps in the real one.
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);

  return {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),

    add(item: Omit<CartItem, "quantity">) {
      const current = read();
      const existing = current.find((i) => i.variantId === item.variantId);
      if (existing) {
        write(
          current.map((i) =>
            i.variantId === item.variantId
              ? { ...i, quantity: Math.min(i.quantity + 1, item.maxQuantity, 10) }
              : i,
          ),
        );
      } else {
        write([...current, { ...item, quantity: 1 }]);
      }
    },

    setQuantity(variantId: string, quantity: number) {
      write(
        read().map((i) =>
          i.variantId === variantId
            ? { ...i, quantity: Math.max(1, Math.min(quantity, i.maxQuantity, 10)) }
            : i,
        ),
      );
    },

    remove(variantId: string) {
      write(read().filter((i) => i.variantId !== variantId));
    },

    clear() {
      write([]);
    },
  };
}
