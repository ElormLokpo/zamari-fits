import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import { API_ROUTES } from "../constants";


export const useGetLatestProducts = (limit: string) => {
    return useQuery({
        queryKey: ["latest"],
        queryFn: () => api.get(`${API_ROUTES.catalogue}/latest/${limit}`).then((data) => data.data)
    });
}