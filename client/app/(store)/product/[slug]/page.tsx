import { Suspense } from "react";
import ProductDetails from "./product-details";
import { LoadingSpinner } from "@/app/components/loading-spinner";

type Props = {
  params: Promise<{ slug: string }>;
};

async function ProductPageContent({ params }: Props) {
  const { slug } = await params;

  return <ProductDetails slug={slug} />;
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}