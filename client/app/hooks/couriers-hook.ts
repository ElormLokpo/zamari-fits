"use client"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "../api"
import { API_ROUTES } from "../constants"
import { toast } from "sonner"
import { CourierInput } from "../lib/validators"

export type Courier = { id: string; name: string; phone: string; isActive: boolean };


export const useGetAllCouriers = () => {

    return useQuery({
        queryKey: ["courier"],
        queryFn: async (): Promise<Courier[]> => api.get(API_ROUTES.couriers) as unknown as Promise<Courier[]>
    })
}

export const useCreateCourier = (onSuccess?: () => void) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: CourierInput) => api.post(API_ROUTES.couriers, data),
        onSuccess: () => {
            toast.success("Your courier created successfully")
            onSuccess?.()

            queryClient.invalidateQueries({ queryKey: ["courier"] })
        }
    })
}

export const useUpdateCourier = (onSuccess?: () => void) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: CourierInput) => api.patch(API_ROUTES.couriers, data),
        onSuccess: () => {
            toast.success("Your courier updated successfully")
            onSuccess?.()

            queryClient.invalidateQueries({ queryKey: ["courier"] })
        }
    })
}

export const useDeleteCourier = () => {
    const queryClient = useQueryClient();


    return useMutation({
        mutationFn: async (id: string) => api.delete(`${API_ROUTES.couriers}/${id}`),
        onSuccess: () => {
            toast.success("Courier deleted successfully.")
            queryClient.invalidateQueries({ queryKey: ["courier"] })
        }

    })
}
