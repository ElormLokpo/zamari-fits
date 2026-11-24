
import { Suspense } from "react";
import type { Metadata } from "next";

import ShopClient from "./shop-client";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse our sneaker collection.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<div>Loading shop...</div>}>
      <ShopClient />
    </Suspense>
  );
}
