
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { filterProducts } from "../hooks/products-hook";
import { useDebounce } from "../hooks/debounce-hook";
import Image from "next/image"

export default function SearchBox() {
    const router = useRouter();

    const [search, setSearch] = useState("");
    const [isOpen, setIsOpen] = useState(false);

    const debouncedSearch = useDebounce(search, 300);

    const { data, isLoading } = useQuery({
        queryKey: ["product-search", debouncedSearch],
        queryFn: () =>
            filterProducts({
                search: debouncedSearch,
                category: "",
                gender: "",
                minPrice: null,
                maxPrice: null,
                sort: "newest",
                page: 1,
                limit: 6,
            }),
        enabled: isOpen && debouncedSearch.trim().length >= 2,
        staleTime: 30_000,
    });

    const products = data?.data ?? [];
    const hasSearch = debouncedSearch.trim().length >= 2;

    useEffect(() => {
        if (!isOpen) return;

        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        }

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen]);

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const query = search.trim();

        if (!query) return;

        setIsOpen(false);
        router.push(`/shop?q=${encodeURIComponent(query)}`);
    }

    return (
        <>

            <button
                type="button"
                onClick={() => setIsOpen(true)}
                aria-label="Open search"
                className="ml-auto flex items-center justify-center rounded-full p-2 hover:bg-gray-100"
            >
                <Search size={21} />
            </button>


            {isOpen && (
                <div className="fixed inset-0 z-200">

                    <button
                        type="button"
                        aria-label="Close search"
                        onClick={() => setIsOpen(false)}
                        className="absolute inset-0 h-full w-full bg-black/80"
                    />


                    <div className="relative z-10 w-full bg-white h-130 text-black shadow-2xl">


                        <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 py-6">
                            <Search size={22} className="shrink-0 text-gray-500" />

                            <form
                                onSubmit={handleSubmit}
                                className="flex-1"
                            >
                                <input
                                    autoFocus
                                    type="search"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search sneakers, brands..."
                                    className="w-full bg-transparent text-lg outline-none border-none focus:border-transparent focus:outline-none focus:ring-0 focus-visible:ring-0 placeholder:text-gray-400 sm:text-2xl"
                                />
                            </form>

                            <button
                                type="button"
                                onClick={() => {
                                    setSearch("");
                                    setIsOpen(false);
                                }}
                                aria-label="Close search"
                                className="rounded-full p-2 hover:bg-gray-100"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <div className="border-t border-gray-100">
                            <div className="mx-auto max-h-[70vh] max-w-7xl overflow-y-auto px-6 py-8">

                                {!hasSearch && (
                                    <p className="text-sm text-gray-500">
                                        Start typing to discover sneakers.
                                    </p>
                                )}

                                {hasSearch && isLoading && (
                                    <p className="py-6 text-sm text-gray-500">
                                        Searching sneakers...
                                    </p>
                                )}

                                {hasSearch && !isLoading && products.length === 0 && (
                                    <p className="py-6 text-sm text-gray-500">
                                        No sneakers found. Try another search.
                                    </p>
                                )}

                                {products.length > 0 && (
                                    <>
                                        <h3 className="mb-6 text-sm font-semibold uppercase tracking-wider text-gray-500">
                                            Products
                                        </h3>

                                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                            {products.map((product) => (
                                                <Link
                                                    key={product.id}
                                                    href={`/product/${product.slug}`}
                                                    onClick={() => setIsOpen(false)}
                                                    className="group flex items-center gap-4"
                                                >
                                                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                                        {product.images?.[0] && (
                                                            <Image
                                                                src={product.images[0]}
                                                                alt={product.name}
                                                                className="h-full w-full object-cover transition-transform group-hover:scale-105"
                                                            />
                                                        )}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-semibold group-hover:underline">
                                                            {product.name}
                                                        </p>

                                                        <p className="mt-1 text-sm text-gray-500">
                                                            {product.brand}
                                                        </p>

                                                        <p className="mt-1 text-sm font-medium">
                                                            GH₵ {product.price.toLocaleString()}
                                                        </p>
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsOpen(false);
                                                router.push(
                                                    `/shop?q=${encodeURIComponent(search.trim())}`
                                                );
                                            }}
                                            className="mt-8 border-b border-black pb-1 text-sm font-semibold"
                                        >
                                            View all results →
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
