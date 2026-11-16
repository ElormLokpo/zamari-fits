
import { LoadingSpinner } from "@/app/components/loading-spinner";
import { Suspense } from "react";
import { EditProductFormContainer } from "./edit-product-page"

export default function EditProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<> <LoadingSpinner /> </>}>
      <EditProductPageContent params={params} />
    </Suspense>
  );
}

async function EditProductPageContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div>
      <EditProductFormContainer slug={slug} />
    </div>
  );
}