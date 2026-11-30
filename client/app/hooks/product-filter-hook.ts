
"use client";

import { useEffect, useRef, useState } from "react";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  useProductFilterStore,
  type SortOption,
} from "../store";

const SORT_OPTIONS: SortOption[] = [
  "newest",
  "price_asc",
  "price_desc",
  "name_asc",
];

function getPositiveNumber(
  value: string | null,
  fallback: number,
): number {
  if (!value) return fallback;

  const number = Number(value);

  return Number.isInteger(number) && number > 0
    ? number
    : fallback;
}

function getPrice(value: string | null): number | null {
  if (!value) return null;

  const number = Number(value);

  return Number.isFinite(number) && number >= 0
    ? number
    : null;
}

export function useProductFilterUrl() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const paramsString = searchParams.toString();

  const skipNextUrlUpdate = useRef<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Zustand selectors
  const search = useProductFilterStore((s) => s.search);
  const category = useProductFilterStore((s) => s.category);
  const gender = useProductFilterStore((s) => s.gender);
  const minPrice = useProductFilterStore((s) => s.minPrice);
  const maxPrice = useProductFilterStore((s) => s.maxPrice);
  const sort = useProductFilterStore((s) => s.sort);
  const page = useProductFilterStore((s) => s.page);
  const limit = useProductFilterStore((s) => s.limit);

  // ----------------------------------
  // URL -> ZUSTAND
  // ----------------------------------

  useEffect(() => {
    const params = new URLSearchParams(paramsString);

    const urlSort = params.get("sort");

    const filters = {
      search: params.get("q") ?? "",
      category: params.get("category") ?? "",
      gender: params.get("gender") ?? "",
      minPrice: getPrice(params.get("minPrice")),
      maxPrice: getPrice(params.get("maxPrice")),

      sort: SORT_OPTIONS.includes(urlSort as SortOption)
        ? (urlSort as SortOption)
        : "newest",

      page: getPositiveNumber(params.get("page"), 1),
      limit: getPositiveNumber(params.get("limit"), 12),
    };

    // Prevent the reverse effect from immediately
    // writing the same URL back to the browser.
    skipNextUrlUpdate.current = paramsString;

    useProductFilterStore
      .getState()
      .setFiltersFromUrl(filters);

    //eslint-disable-next-line
    setIsReady(true);
  }, [paramsString]);

  // ----------------------------------
  // ZUSTAND -> URL
  // ----------------------------------

  useEffect(() => {
    // This URL has already been processed.
    if (skipNextUrlUpdate.current === paramsString) {
      skipNextUrlUpdate.current = null;
      return;
    }

    const params = new URLSearchParams(paramsString);

    // Remove old filter values before rebuilding.
    [
      "q",
      "category",
      "gender",
      "minPrice",
      "maxPrice",
      "sort",
      "page",
      "limit",
    ].forEach((key) => params.delete(key));

    if (search.trim()) {
      params.set("q", search.trim());
    }

    if (category) params.set("category", category);
    if (gender) params.set("gender", gender);

    if (minPrice !== null) {
      params.set("minPrice", String(minPrice));
    }

    if (maxPrice !== null) {
      params.set("maxPrice", String(maxPrice));
    }

    if (sort) params.set("sort", sort);

    if (page > 1) {
      params.set("page", String(page));
    }

    if (limit !== 12) {
      params.set("limit", String(limit));
    }

    const nextParams = params.toString();

    if (nextParams === paramsString) return;

    const nextUrl = nextParams
      ? `${pathname}?${nextParams}`
      : pathname;

    router.replace(nextUrl, { scroll: false });
  }, [
    search,
    category,
    gender,
    minPrice,
    maxPrice,
    sort,
    page,
    limit,
    pathname,
    paramsString,
    router,
  ]);

  return isReady;
}
