
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

import { ProductCard } from "../../components/product-card";
import {
    CATEGORIES,
    CATEGORY_LABELS,
    GENDERS,
    GENDER_LABELS,
} from "../../types";

import { productKind } from "../../lib/utils";
import { btnSecondary, container } from "../../constants";

import { useFilterProducts } from "../../hooks/products-hook";
import { useProductFilterStore } from "../../store";

import type { ProductFilters } from "../../types";
import { useProductFilterUrl } from "@/app/hooks/product-filter-hook";

const SORTS = [
    { value: "newest", label: "Newest" },
    { value: "price_asc", label: "Price: low to high" },
    { value: "price_desc", label: "Price: high to low" },
    { value: "name_asc", label: "Name: A-Z" },
] as const;

function pageTitle(filters: ProductFilters) {
    if (filters.search) {
        return `Results for "${filters.search}"`;
    }

    if (filters.gender && filters.category) {
        return productKind(
            filters.gender as never,
            filters.category as never,
        );
    }

    if (filters.gender) {
        return (
            GENDER_LABELS[
            filters.gender as keyof typeof GENDER_LABELS
            ] ?? "Products"
        );
    }

    if (filters.category) {
        return (
            CATEGORY_LABELS[
            filters.category as keyof typeof CATEGORY_LABELS
            ] ?? "Products"
        );
    }

    return "All products";
}

export default function ShopClient() {
    const filtersReady = useProductFilterUrl();
    const { data, isPending, isFetching, error } = useFilterProducts(filtersReady);


    const search = useProductFilterStore(
        (state) => state.search,
    );

    const setSearch = useProductFilterStore(
        (state) => state.setSearch,
    );

    const sort = useProductFilterStore(
        (state) => state.sort,
    );

    const setSort = useProductFilterStore(
        (state) => state.setSort,
    );

    const resetFilters = useProductFilterStore(
        (state) => state.resetFilters,
    );

    const page = useProductFilterStore(
        (state) => state.page,
    );

    const setPage = useProductFilterStore(
        (state) => state.setPage,
    );

    const filters = {
        search,
        category: useProductFilterStore.getState().category,
        gender: useProductFilterStore.getState().gender,
        minPrice: useProductFilterStore.getState().minPrice,
        maxPrice: useProductFilterStore.getState().maxPrice,
        sort,
        page,
        limit: 12,
    };

    const total = data?.pagination.total ?? 0;
    const totalPages = data?.pagination.totalPages ?? 0;
    const items = data?.data ?? [];

    const panel = <FilterPanel />;

    if (isPending) {
        return (
            <div className={`${container} py-20`}>
                <p>Loading products...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className={`${container} py-20`}>
                <p>Unable to load products. Please try again.</p>
            </div>
        );
    }

    return (
        <div className={`${container} pt-8`}>
            {/* Heading and search */}
            <div className="mb-6 flex flex-col gap-5">
                <div className="flex items-end justify-between gap-4">
                    <h1 className="text-2xl font-medium">
                        {pageTitle(filters)}
                        <span className="text-muted">
                            {" "}({total})
                        </span>
                    </h1>

                    <div className="text-muted text-sm">
                        {isFetching && "Updating..."}
                    </div>
                </div>

                <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search sneakers, brands..."
                    className="w-full rounded-md border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
                />
            </div>

            {/* Sorting */}
            <div className="mb-6 flex items-center justify-between">
                <button
                    onClick={resetFilters}
                    className="text-sm underline underline-offset-4"
                >
                    Clear filters
                </button>

                <div className="flex items-center gap-2">
                    <label htmlFor="sort" className="text-sm font-medium">
                        Sort:
                    </label>

                    <select
                        id="sort"
                        value={sort}
                        onChange={(e) =>
                            setSort(
                                e.target.value as ProductFilters["sort"],
                            )
                        }
                        className="border border-neutral-300 rounded-md px-3 py-2 text-sm"
                    >
                        {SORTS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Mobile filters */}
            <details className="border-line mb-6 border-y py-3 md:hidden">
                <summary className="flex cursor-pointer items-center justify-between font-medium">
                    Filters
                    <span>⌄</span>
                </summary>

                <div className="pt-6">{panel}</div>
            </details>

            {/* Main content */}
            <div className="grid gap-10 md:grid-cols-[220px_1fr]">
                {/* Desktop sidebar */}
                <aside className="hidden md:block">
                    {panel}
                </aside>

                <div>
                    {items.length === 0 ? (
                        <div className="py-16">
                            <p className="text-xl font-medium">
                                Nothing matches those filters.
                            </p>

                            <p className="text-muted mt-2">
                                Try removing a filter, or ask us to stock it.
                            </p>

                            <div className="mt-6 flex gap-3">
                                <button
                                    onClick={resetFilters}
                                    className={btnSecondary}
                                >
                                    Clear filters
                                </button>

                                <Link
                                    href="/requests"
                                    className={btnSecondary}
                                >
                                    Request a product
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-2 gap-x-3 gap-y-10 lg:grid-cols-3">
                                {items.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        //eslint-disable-next-line
                                        product={product}
                                    />
                                ))}
                            </div>

                            {/* Pagination */}
                            <div className="mt-12 flex items-center justify-between">
                                <button
                                    disabled={page <= 1}
                                    onClick={() => setPage(page - 1)}
                                    className={`${btnSecondary} disabled:opacity-40`}
                                >
                                    Previous
                                </button>

                                <span className="text-sm">
                                    Page {page} of {totalPages}
                                </span>

                                <button
                                    disabled={page >= totalPages}
                                    onClick={() => setPage(page + 1)}
                                    className={`${btnSecondary} disabled:opacity-40`}
                                >
                                    Next
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}


function FilterPanel() {
    const gender = useProductFilterStore(
        (state) => state.gender,
    );

    const category = useProductFilterStore(
        (state) => state.category,
    );

    const minPrice = useProductFilterStore(
        (state) => state.minPrice,
    );

    const maxPrice = useProductFilterStore(
        (state) => state.maxPrice,
    );

    const setGender = useProductFilterStore(
        (state) => state.setGender,
    );

    const setCategory = useProductFilterStore(
        (state) => state.setCategory,
    );

    const setPriceRange = useProductFilterStore(
        (state) => state.setPriceRange,
    );

    const [min, setMin] = useState(
        minPrice?.toString() ?? "",
    );

    const [max, setMax] = useState(
        maxPrice?.toString() ?? "",
    );

    function applyPrice(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const minValue = min === "" ? null : Number(min);
        const maxValue = max === "" ? null : Number(max);

        if (
            (minValue !== null &&
                (!Number.isFinite(minValue) || minValue < 0)) ||
            (maxValue !== null &&
                (!Number.isFinite(maxValue) || maxValue < 0)) ||
            (minValue !== null &&
                maxValue !== null &&
                minValue > maxValue)
        ) {
            return;
        }

        setPriceRange(minValue, maxValue);
    }

    return (
        <div className="space-y-8">
            {/* Gender */}
            <Group title="Gender">
                <Choice
                    label="All"
                    active={!gender}
                    onClick={() => setGender("")}
                />

                {GENDERS.filter((g) => g !== "unisex").map(
                    (item) => (
                        <Choice
                            key={item}
                            label={GENDER_LABELS[item]}
                            active={gender === item}
                            onClick={() => setGender(item)}
                        />
                    ),
                )}
            </Group>

            {/* Category */}
            <Group title="Category">
                <Choice
                    label="All"
                    active={!category}
                    onClick={() => setCategory("")}
                />

                {CATEGORIES.map((item) => (
                    <Choice
                        key={item}
                        label={CATEGORY_LABELS[item]}
                        active={category === item}
                        onClick={() => setCategory(item)}
                    />
                ))}
            </Group>

            {/* Price */}
            <Group title="Price (GH₵)">
                <form onSubmit={applyPrice} className="space-y-3">
                    <div className="flex gap-2">
                        <input
                            type="number"
                            min="0"
                            placeholder="Min"
                            value={min}
                            onChange={(e) => setMin(e.target.value)}
                            className="w-full min-w-0 rounded-md border border-neutral-300 px-3 py-2 text-sm"
                            aria-label="Minimum price"
                        />

                        <input
                            type="number"
                            min="0"
                            placeholder="Max"
                            value={max}
                            onChange={(e) => setMax(e.target.value)}
                            className="w-full min-w-0 rounded-md border border-neutral-300 px-3 py-2 text-sm"
                            aria-label="Maximum price"
                        />
                    </div>

                    <button
                        type="submit"
                        className="text-sm font-medium underline underline-offset-4"
                    >
                        Apply price
                    </button>
                </form>
            </Group>
        </div>
    );
}

// --------------------------------------------------
// REUSABLE COMPONENTS
// --------------------------------------------------

function Group({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className="border-line border-b pb-6">
            <h2 className="mb-3 font-medium">{title}</h2>
            <div className="space-y-2">{children}</div>
        </div>
    );
}

function Choice({
    active,
    label,
    onClick,
}: {
    active: boolean;
    label: string;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={`block text-left ${active
                ? "font-medium underline underline-offset-4"
                : "text-muted hover:text-ink"
                }`}
        >
            {label}
        </button>
    );
}
