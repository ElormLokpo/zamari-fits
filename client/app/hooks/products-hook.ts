"use client"
import { useQuery } from "@tanstack/react-query"
import { api } from "../api"
import { API_ROUTES } from "../constants"




export const useGetProducts = () => {
    return useQuery({
        queryKey: ["products"],
        queryFn: () => api.get(API_ROUTES.products).then((data) => data.data),

    })
}