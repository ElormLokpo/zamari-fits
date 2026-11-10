import { useQuery } from "@tanstack/react-query"
import { api } from "../api"
import { API_ROUTES } from "../constants"
import { AnalyticsResponse } from "../types"


export const useGetAnalytics = () => {
    return useQuery({
        queryKey: [],
        queryFn: () => api.get<AnalyticsResponse>(API_ROUTES.analytics).then((data) => data)
    })
}