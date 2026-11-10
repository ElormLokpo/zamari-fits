"use client"
import Link from "next/link";
import { LoadingSpinner } from "../components/loading-spinner";
import { btnLight, btnPrimary, btnSecondary, container } from "../constants";
import { useGetAnalytics } from "../hooks/analytics-hook";
import { useGetLatestProducts } from "../hooks/catalogue-hook";
import { useGetProducts } from "../hooks/products-hook";
import { Category, CATEGORY_LABELS, ProductCard as ProductCardData, SITE } from "../types"
import { ProductImage } from "../components/product-image";
import { formatPrice, productKind } from "../lib/utils";
import { ProductCard } from "../components/product-card";


export default function Store() {
  const { data: allProducts, isLoading: isLoadingProducts } =
    useGetProducts();

  const { data: latestProducts = [], isLoading: isLoadingLatestProducts } =
    useGetLatestProducts("8");

  const { data: analytics, isLoading: isLoadingAnalytics } =
    useGetAnalytics();

  console.log("latest", latestProducts)


  const hero: ProductCardData = latestProducts?.[0] as ProductCardData;
  const categoryArray = [
    { name: "footwear", img: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" },
    { name: "clothing", img: "https://images.unsplash.com/photo-1716952029045-feb119b58583?q=80&w=2340&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" },
    { name: "accessories", img: "https://images.unsplash.com/photo-1595909315417-2edd382a56dc?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" }]


  if (isLoadingLatestProducts || isLoadingAnalytics) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <section className={`${container} pt-4`}>
        <div
          className={`bg-tile grid min-h-[70vh] overflow-hidden ${hero ? "md:grid-cols-2" : ""}`}
        >
          <div className="flex flex-col justify-end p-6 sm:p-12">
            <h1 className="font-display text-[clamp(3.5rem,11vw,8.5rem)] leading-[0.88] font-extrabold tracking-tight uppercase">
              Fresh pairs.
              <br />
              Pay on arrival.
            </h1>
            <p className="mt-6 max-w-md text-lg">{SITE.tagline}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop?sort=newest" className={btnPrimary}>
                Shop new arrivals
              </Link>
              <Link href="/requests" className={btnSecondary}>
                Request a product
              </Link>
            </div>
          </div>
          {hero && (
            <Link href={`/product/${hero.slug}`} className="relative block min-h-80">
              <ProductImage
                src={hero.image}
                alt={hero.name}
                width={1000}
                priority
                className="absolute inset-0 aspect-auto! h-full"
              />
              <div className="absolute bottom-4 left-4 bg-white px-4 py-3">
                <p className="font-medium">{hero.name}</p>
                <p className="font-semibold text-sm">
                  {productKind(hero.gender, hero.category)} · {formatPrice(hero.price)}
                </p>
              </div>
            </Link>
          )}
        </div>
      </section>



      <section className={`${container} mt-16`}>
        <h2 className="mb-4 text-2xl font-medium">Shop by category</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {(categoryArray).map((category) => (
            <Link
              style={{
                backgroundImage: `url(${category.img})`,
                backgroundSize: "cover",
                backgroundPosition: "center"
              }}
              key={category.name}
              href={`/shop?category=${category}`}
              className=" hover:bg-ink/50 "
            >
              <div className="w-full h-full bg-stone-900/50 flex aspect-[4/3] items-end p-6 transition-colors text-white hover:text-stone-300">

                <span className="font-display text-5xl font-extrabold tracking-tight uppercase">
                  {CATEGORY_LABELS[category.name as Category]}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>


      {latestProducts.length > 0 ? (
        <ProductRow title="Just in" href="/shop?sort=newest" products={latestProducts} />
      ) : (
        <section className={`${container} mt-16`}>
          <p className="text-lg">
            New stock is on the way. Tell us what you want and we will look for it.
          </p>
        </section>
      )}


      <section className={`${container} mt-16`}>
        <div className="bg-ink p-8 text-white sm:p-14">
          <h2 className="font-display max-w-2xl text-5xl leading-[0.95] font-extrabold tracking-tight uppercase sm:text-7xl">
            Cannot find your pair?
          </h2>
          <p className="mt-5 max-w-lg text-lg text-neutral-300">
            Tell us the shoe or kit you want. Other customers can add their vote, and the
            most wanted items are what we stock next.
          </p>
          <Link href="/requests" className={`${btnLight} mt-8`}>
            Request a product
          </Link>
        </div>
      </section>

      <section className={`${container} mt-16`}>
        <h2 className="mb-6 text-2xl font-medium">How paying on delivery works</h2>
        <div className="border-line grid gap-8 border-t pt-6 md:grid-cols-3">
          <p>
            <strong className="block text-lg font-medium">
              You pay when it arrives.
            </strong>
            <span className="text-muted">
              No card and no mobile money transfer before delivery.
            </span>
          </p>
          <p>
            <strong className="block text-lg font-medium">
              We text you the courier.
            </strong>
            <span className="text-muted">
              When your order leaves, you get the courier name, their number and a 6-digit
              delivery code.
            </span>
          </p>
          <p>
            <strong className="block text-lg font-medium">Pay only that courier.</strong>
            <span className="text-muted">
              Share the delivery code after you have paid and checked your order.
            </span>
          </p>
        </div>
      </section>
    </div>
  );
}

function ProductRow({
  title,
  href,
  products,
}: {
  title: string;
  href: string;
  products: ProductCardData[];
}) {
  return (
    <section className={`${container} mt-16`}>
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-2xl font-medium">{title}</h2>
        <Link href={href} className="font-medium underline underline-offset-4">
          Shop all
        </Link>
      </div>
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[70%] shrink-0 snap-start sm:w-[40%] lg:w-[24%]"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
