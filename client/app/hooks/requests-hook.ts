"use client"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "../api"
import { API_ROUTES } from "../constants"
import { toast } from "sonner"
import { RequestInput } from "../lib/validators"

export type ProductRequest = { id: string; title: string; details: string; images: string[]; createdAt: string };


export const useGetAllProductRequests = () => {

    return useQuery({
        queryKey: ["product-requests"],
        queryFn: async (): Promise<ProductRequest[]> => api.get(API_ROUTES.requests).then((response) => response.data as ProductRequest[])
    })
}

export const useCreateProductRequest = (onSuccess?: () => void) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: RequestInput) => api.post(API_ROUTES.requests, data),
        onSuccess: () => {
            toast.success("Your product request has been submitted")
            onSuccess?.()

            queryClient.invalidateQueries({ queryKey: ["product-requests"] })
        }
    })
}


export const useDeleteRequest = () => {
    const queryClient = useQueryClient();


    return useMutation({
        mutationFn: async (id: string) => api.delete(`${API_ROUTES.requests}/${id}`),
        onSuccess: () => {
            toast.success("Product request deleted successfully.")
            queryClient.invalidateQueries({ queryKey: ["product-requests"] })
        }

    })
}
