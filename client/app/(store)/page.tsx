"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { ProductCard } from "../components/product-card";
import { ProductImage } from "../components/product-image";
import { ScrollReveal } from "../components/scroll-reveal";
import { LoadingSpinner } from "../components/loading-spinner";
import { btnLight, btnPrimary, btnSecondary, container } from "../constants";
import { useGetProducts } from "../hooks/products-hook";
import { getNItems } from "../lib/utils";
import { CATEGORY_LABELS, SITE, type Category, type Product } from "../types";

const categories: { name: Category; image: string; note: string }[] = [
  { name: "footwear", image: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=1100&auto=format&fit=crop&q=80", note: "Find your everyday pair" },
  { name: "clothing", image: "https://images.unsplash.com/photo-1716952029045-feb119b58583?w=1100&auto=format&fit=crop&q=80", note: "Move well, look sharp" },
  { name: "accessories", image: "https://images.unsplash.com/photo-1595909315417-2edd382a56dc?w=1100&auto=format&fit=crop&q=80", note: "Finish the rotation" },
];

const collections = [
  { title: "Everyday miles", text: "Easy pairs for the plans you make every day.", href: "/shop?category=footwear", image: "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=1100&auto=format&fit=crop&q=80" },
  { title: "Made to move", text: "Comfortable gear for training and everything after.", href: "/shop?category=clothing", image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1100&auto=format&fit=crop&q=80" },
  { title: "Street uniform", text: "The layers and details that make it yours.", href: "/shop?category=accessories", image: "https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=1100&auto=format&fit=crop&q=80" },
];

export default function Store() {
  const { data: allProducts = [], isLoading, isError, refetch } = useGetProducts();
  const latestProducts = getNItems(allProducts, 8);
  const availableProducts = allProducts.filter((product) => product.inStock);
  const featuredProducts = getNItems(availableProducts.slice(4), 4);

  if (isLoading) return <LoadingSpinner />;
  if (isError) return <div className={`${container} py-16`}><p className="text-alert">We couldn’t load the store just now.</p><button className="mt-3 underline" onClick={() => refetch()}>Try again</button></div>;

  return (
    <div>
      <section className={`${container} pt-4`}>
        <div className="bg-tile grid min-h-[70vh] overflow-hidden md:grid-cols-2">
          <div className="flex flex-col justify-end p-6 sm:p-12">
            <p className="mb-4 text-sm font-medium uppercase tracking-[0.18em]">The Zamari rotation</p>
            <h1 className="font-display text-[clamp(3.5rem,11vw,8.5rem)] leading-[0.88] font-extrabold tracking-tight uppercase">Fresh pairs.<br />Pay on arrival.</h1>
            <p className="mt-6 max-w-md text-lg">{SITE.tagline} Find sneakers, fitness wear and everyday essentials made to keep up.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop?sort=newest" className={btnPrimary}>Shop new arrivals</Link>
              <Link href="/requests" className={btnSecondary}>Request a product</Link>
            </div>
            <a href="#discover" className="mt-10 inline-flex w-fit items-center gap-2 text-sm font-medium">Scroll to discover <ArrowDown className="size-4 animate-bounce" /></a>
          </div>
          <Link href="/shop?gender=men&category=footwear" aria-label="Shop sneakers" className="group relative block min-h-80 overflow-hidden">
            <ProductImage src="https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=1500&auto=format&fit=crop&q=85" alt="A fresh pair of sneakers" width={1200} priority className="absolute inset-0 h-full aspect-auto! transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute bottom-4 left-4 bg-white px-4 py-3"><p className="font-medium">Step into something new</p><p className="text-muted text-sm">Fresh looks · Pay on delivery</p></div>
          </Link>
        </div>
      </section>

      <section className={`${container} mt-8`} id="discover">
        <ScrollReveal>
          <div className="border-line grid grid-cols-2 border-y py-5 sm:grid-cols-4">
            {[{ icon: Truck, title: "Delivered to you", text: "Across Ghana" }, { icon: PackageCheck, title: "Pay on arrival", text: "No upfront payment" }, { icon: ShieldCheck, title: "Shop with ease", text: "Order when ready" }, { icon: Check, title: "Your choice", text: "Check before you pay" }].map(({ icon: Icon, title, text }) => <div key={title} className="flex items-center gap-3 px-2 py-3 sm:justify-center"><Icon className="size-5 shrink-0" strokeWidth={1.6} /><div><p className="text-sm font-medium">{title}</p><p className="text-muted text-xs">{text}</p></div></div>)}
          </div>
        </ScrollReveal>
      </section>

      <section className={`${container} mt-20 sm:mt-24`}>
        <ScrollReveal>
          <div className="mb-5 flex items-end justify-between gap-4"><div><p className="text-muted mb-1 text-sm uppercase tracking-widest">Find your lane</p><h2 className="text-3xl font-medium sm:text-4xl">Shop by category</h2></div><Link href="/shop" className="hidden items-center gap-2 text-sm underline underline-offset-4 sm:flex">Explore everything <ArrowUpRight className="size-4" /></Link></div>
          <div className="grid gap-3 sm:grid-cols-3">
            {categories.map((category, index) => <Link key={category.name} href={`/shop?category=${category.name}`} className="group relative overflow-hidden bg-tile">
              <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[3/4]"><Image src={category.image} alt="" fill sizes="(max-width: 640px) 90vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" /></div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent p-5 pt-20 text-white sm:p-6 sm:pt-24"><p className="mb-1 text-sm text-white/75">0{index + 1} / {category.note}</p><h3 className="font-display text-4xl font-bold uppercase sm:text-5xl">{CATEGORY_LABELS[category.name]}</h3></div>
            </Link>)}
          </div>
        </ScrollReveal>
      </section>

      {latestProducts.length > 0 && <ScrollReveal className="mt-20 sm:mt-24"><ProductRow title="Just in" eyebrow="New to the store" href="/shop?sort=newest" products={latestProducts} /></ScrollReveal>}

      <section className={`${container} mt-20 sm:mt-24`}>
        <ScrollReveal>
          <div className="grid overflow-hidden bg-tile md:grid-cols-2">
            <div className="relative min-h-80 overflow-hidden md:order-2 md:min-h-[540px]"><Image fill sizes="(max-width: 768px) 100vw, 50vw" src="https://images.unsplash.com/photo-1771049873881-45b23a2e9847?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D?w=1500&auto=format&fit=crop&q=85" alt="Classic sneakers styled for everyday wear" className="object-cover transition-transform duration-700 hover:scale-105" /></div>
            <div className="flex flex-col justify-center p-7 sm:p-12 md:order-1"><p className="text-muted mb-3 text-sm uppercase tracking-[0.18em]">Good things go places</p><h2 className="font-display max-w-lg text-5xl leading-[0.95] font-extrabold uppercase sm:text-7xl">Built for your every day.</h2><p className="text-muted mt-5 max-w-md text-lg">From the first errand to the last link-up, find pieces that feel right and go with everything.</p><Link href="/shop?category=footwear" className={`${btnPrimary} mt-7 w-fit`}>Find your next pair <ArrowRight className="ml-2 size-4" /></Link></div>
          </div>
        </ScrollReveal>
      </section>

      {featuredProducts.length > 0 && <ScrollReveal className="mt-20 sm:mt-24"><ProductRow title="Ready for your rotation" eyebrow="Picked for everyday moves" href="/shop" products={featuredProducts} /></ScrollReveal>}

      <section className={`${container} mt-20 sm:mt-24`}>
        <ScrollReveal>
          <div className="mb-6 max-w-xl"><p className="text-muted mb-1 text-sm uppercase tracking-widest">A few ways to wear it</p><h2 className="text-3xl font-medium sm:text-4xl">Build your next rotation</h2><p className="text-muted mt-3">Start with what you need today. Add the pieces that make it yours.</p></div>
          <div className="grid gap-3 md:grid-cols-3">{collections.map((item) => <Link key={item.title} href={item.href} className="group"><div className="relative aspect-[4/3] overflow-hidden bg-tile"><Image fill sizes="(max-width: 768px) 100vw, 33vw" src={item.image} alt="" className="object-cover transition-transform duration-700 group-hover:scale-105" /></div><div className="flex items-start justify-between gap-3 pt-3"><div><h3 className="text-lg font-medium">{item.title}</h3><p className="text-muted mt-1 text-sm">{item.text}</p></div><ArrowUpRight className="mt-1 size-4 shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></div></Link>)}</div>
        </ScrollReveal>
      </section>

      <section className={`${container} mt-20 sm:mt-24`}>
        <ScrollReveal>
          <div className="bg-ink grid gap-8 p-7 text-white sm:p-12 md:grid-cols-[1fr_auto] md:items-end"><div><p className="mb-3 text-sm uppercase tracking-[0.18em] text-neutral-400">Looking for something specific?</p><h2 className="font-display max-w-2xl text-5xl leading-[0.95] font-extrabold uppercase sm:text-7xl">Tell us what you want next.</h2><p className="mt-5 max-w-lg text-lg text-neutral-300">Send a product request. The Zamari community can show interest, and we’ll know what to look for next.</p></div><Link href="/requests" className={`${btnLight} w-fit`}>Request a product <ArrowRight className="ml-2 size-4" /></Link></div>
        </ScrollReveal>
      </section>

      <section className={`${container} mt-20 sm:mt-24`}>
        <ScrollReveal>
          <div className="mb-6"><p className="text-muted mb-1 text-sm uppercase tracking-widest">Simple from start to finish</p><h2 className="text-3xl font-medium sm:text-4xl">Good shoes. Easy delivery.</h2></div>
          <div className="border-line grid gap-0 border-y md:grid-cols-3">{[{ number: "01", title: "Find your fit", text: "Browse the collection, choose your size and add your favourites to the bag." }, { number: "02", title: "Place your order", text: "Share your delivery details. No card or mobile money payment needed up front." }, { number: "03", title: "Pay when it arrives", text: "Meet your courier, check your order and pay on delivery." }].map((step) => <div key={step.number} className="border-line border-b py-5 md:border-r md:border-b-0 md:px-6 md:first:pl-0 md:last:border-r-0 md:last:pr-0"><p className="text-muted text-sm">{step.number}</p><h3 className="mt-3 text-xl font-medium">{step.title}</h3><p className="text-muted mt-2 max-w-sm">{step.text}</p></div>)}</div>
        </ScrollReveal>
      </section>

      <section className={`${container} mt-20 mb-20 sm:mt-24 sm:mb-24`}>
        <ScrollReveal>
          <div className="grid gap-10 md:grid-cols-[.8fr_1.2fr]"><div><p className="text-muted mb-1 text-sm uppercase tracking-widest">The details</p><h2 className="text-3xl font-medium sm:text-4xl">A little more to know.</h2><p className="text-muted mt-3">A few quick answers before you find your next favourite.</p></div><div className="border-line divide-line divide-y border-y">{[{ q: "When do I pay?", a: "You pay the courier when your order arrives, after you have checked it." }, { q: "How do I know my order is on its way?", a: "We’ll send an update with your courier’s details when your order leaves for delivery." }, { q: "Can I ask for a product that is not listed?", a: "Yes. Send a product request and tell us what you are looking for." }].map((item) => <details key={item.q} className="group py-4"><summary className="flex items-center justify-between gap-4 font-medium">{item.q}<span className="text-xl transition-transform group-open:rotate-45">+</span></summary><p className="text-muted max-w-2xl pt-3">{item.a}</p></details>)}</div></div>
        </ScrollReveal>
      </section>
    </div>
  );
}

function ProductRow({ title, eyebrow, href, products }: { title: string; eyebrow: string; href: string; products: Product[] }) {
  return <section className={container}>
    <div className="mb-4 flex items-end justify-between gap-4"><div><p className="text-muted mb-1 text-sm uppercase tracking-widest">{eyebrow}</p><h2 className="text-3xl font-medium sm:text-4xl">{title}</h2></div><Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-medium underline underline-offset-4">Shop all <ArrowRight className="size-4" /></Link></div>
    <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0">{products.map((product) => <div key={product.id} className="w-[70%] shrink-0 snap-start sm:w-auto"><ProductCard product={product} /></div>)}</div>
  </section>;
}
