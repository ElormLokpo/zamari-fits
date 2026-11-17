"use client"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "../api"
import { API_ROUTES, CLIENT_ROUTES } from "../constants"
import { ProductInput } from "../lib/validators"
import { toast } from "sonner"
import { useRouter } from "next/navigation"




export const useGetProducts = () => {
    return useQuery({
        queryKey: ["products"],
        queryFn: () => api.get(API_ROUTES.products).then((data) => data.data),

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