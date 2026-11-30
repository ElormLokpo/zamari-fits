"use client"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "../api"
import { API_ROUTES, CLIENT_ROUTES } from "../constants"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import type {
    Product,
    ProductFilters,
    ProductsResponse,
} from "../types";
import { useProductFilterStore } from "../store"
import { useDebounce } from "./debounce-hook"



export const useGetProducts = () => {
    return useQuery({
        queryKey: ["products"],
        queryFn: async (): Promise<Product[]> => api.get(API_ROUTES.products).then((response) => response.data as Product[]),

    })
}

export const useGetProductBySlug = (slug: string) => {
    return useQuery({
        queryKey: [`slug-${slug}`],
        queryFn: () => api.get(`${API_ROUTES.products}/slug/${slug}`).then((data) => data.data)

    })
}


export const useCreateProduct = (onSuccess?: () => void) => {
    const router = useRouter()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (data: {
            price: number;
            images: string[];
            variants: {
                // eslint-disable-next-line
                size: any;
                stock: number;
            }[];
            name: string;
            brand: string;
            gender: string;
            category: string;
            description?: string | undefined;
        }) =>
            api.post(API_ROUTES.products, data),

        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] })
            toast.success("Product created successfully");
            router.push(CLIENT_ROUTES.admin.products)
            onSuccess?.();
        },
        onError: () => {
            toast.error("Something went wrong. Please try again later");
        },
    });
}


export const useUpdateProduct = (slug: string, onSuccess?: () => void) => {
    const router = useRouter()
    const queryClient = useQueryClient()


    return useMutation({
        mutationFn: async (data: {
            price: number;
            images: string[];
            variants: {
                // eslint-disable-next-line
                size: any;
                stock: number;
            }[];
            name: string;
            brand: string;
            gender: string;
            category: string;
            description?: string | undefined;
        }) =>
            api.patch(`${API_ROUTES.products}/${slug}`, data),

        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] })
            toast.success("Product updated successfully");
            router.push(CLIENT_ROUTES.admin.products)
            onSuccess?.();
        },
        onError: () => {
            toast.error("Something went wrong. Please try again later");
        },
    });
}


export const useDeleteProduct = (success?: () => void) => {
    const queryClient = useQueryClient()


    return useMutation({
        mutationFn: async (id: string) => api.delete(`${API_ROUTES.products}/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] })
            toast.success("Product deleted successfully");
            success?.();
        }
    })
}









export async function filterProducts(
    filters: ProductFilters,
): Promise<ProductsResponse> {
    const params = {
        ...(filters.search && {
            search: filters.search,
        }),

        ...(filters.category && {
            category: filters.category,
        }),

        ...(filters.gender && {
            gender: filters.gender,
        }),

        ...(filters.minPrice !== null && {
            minPrice: filters.minPrice,
        }),

        ...(filters.maxPrice !== null && {
            maxPrice: filters.maxPrice,
        }),

        sort: filters.sort,
        page: filters.page,
        limit: filters.limit,
    };

    return api.get<
        ProductsResponse,
        ProductsResponse
    >(
        `${API_ROUTES.products}/filter`,
        { params },
    ) as unknown as Promise<ProductsResponse>;
}


export function useFilterProducts(enabled = true) {

    const search = useProductFilterStore((s) => s.search);
    const category = useProductFilterStore((s) => s.category);
    const gender = useProductFilterStore((s) => s.gender);
    const minPrice = useProductFilterStore((s) => s.minPrice);
    const maxPrice = useProductFilterStore((s) => s.maxPrice);
    const sort = useProductFilterStore((s) => s.sort);
    const page = useProductFilterStore((s) => s.page);
    const limit = useProductFilterStore((s) => s.limit);

    const debouncedSearch = useDebounce(search, 300);

    const filters = {
        search: debouncedSearch,
        category,
        gender,
        minPrice,
        maxPrice,
        sort,
        page,
        limit,
    };

    return useQuery({
        queryKey: ["products", filters],

        queryFn: () => filterProducts(filters),

        enabled:
            enabled &&
            search === debouncedSearch,

        staleTime: 30_000,

        placeholderData: (previousData) => previousData,
    });
}
