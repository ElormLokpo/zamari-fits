"use client"
import { useMutation, useQuery } from "@tanstack/react-query"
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


export const useCreateProduct = () => {
    const router = useRouter()

    return useMutation({
        mutationFn: async (data: ProductInput) =>
            api.post(API_ROUTES.products, data),

        onSuccess: () => {
            toast.success("Account created successfully");
            router.push(CLIENT_ROUTES.admin.products)
        },
        onError: () => {
            toast.error("Something went wrong. Please try again later");
        },
    });
}