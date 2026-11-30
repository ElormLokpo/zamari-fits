"use client"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "../api"
import { API_ROUTES, CLIENT_ROUTES } from "../constants"
import { toast } from "sonner"
import { useRouter } from "next/navigation"



export const usePlaceOrder = (onSuccess?: () => void) => {

  const router = useRouter()

  return useMutation({
    mutationFn: async (data: {
      contactPhone: string;
      address: string;
      city: string;
      note: string;
      items: {
        productId: string;
        variantId: string;
        quantity: number;
      }[];
    }) => await api.post(API_ROUTES.orders, data),
    onSuccess: () => {
      onSuccess?.();
      toast.success("Order placed successfully")
      router.push(CLIENT_ROUTES.home)
    }
  })
}



export type OrderStatus =
  | "pending"
  | "confirmed"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "failed";

export type OrderItem = {
  id: string;
  orderId: string;
  productId: string | null;
  variantId: string | null;
  productName: string;
  size: string;
  unitPrice: number;
  quantity: number;
};

export type Courier = {
  id: string;
  name: string;
  phone: string;
};

export type Order = {
  id: string;
  number: number;
  userId: string;
  status: OrderStatus;
  contactPhone: string;
  address: string;
  city: string;
  note: string;
  total: number;
  courierId: string | null;
  createdAt: string;
  updatedAt: string;
  deliveredAt: string | null;
  items: OrderItem[];
};

export type OrderDetails = Order & {
  courier: Courier | null;
};



export async function getMyOrders(): Promise<Order[]> {
  const response = await api.get(`${API_ROUTES.orders}/my-orders`);

  return response.data;
}

export async function getMyOrderById(
  id: string,
): Promise<OrderDetails> {
  const response = await api.get(`${API_ROUTES.orders}/${id}`);

  return response.data;
}

export function useGetMyOrders() {
  return useQuery({
    queryKey: ["orders", "my-orders"],
    queryFn: getMyOrders,
    staleTime: 30_000,
  });
}


export function useGetOrderById(id: string) {
  return useQuery({
    queryKey: ["orders", id],
    queryFn: () => getMyOrderById(id),
    enabled: Boolean(id),
    staleTime: 30_000,
  });
}

export function useGetAdminOrders() {
  return useQuery({
    queryKey: ["orders", "admin"],
    queryFn: async () => api.get(`${API_ROUTES.orders}/admin`).then((response) => response.data),
    staleTime: 15_000,
  });
}

export function useUpdateAdminOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, ...data }: {
      orderId: string;
      contactPhone: string;
      address: string;
      city: string;
      note: string;
    }) => api.patch(`${API_ROUTES.orders}/${orderId}`, data),
    onSuccess: () => {
      toast.success("Order details updated");
      queryClient.invalidateQueries({ queryKey: ["orders", "admin"] });
    },
    onError: () => toast.error("Could not update order details"),
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: OrderStatus }) =>
      api.patch(`${API_ROUTES.orders}/${orderId}/status`, { status }),
    onSuccess: () => {
      toast.success("Order status updated");
      queryClient.invalidateQueries({ queryKey: ["orders", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["orders", "my-orders"] });
    },
    onError: () => toast.error("Could not update order status"),
  });
}

export function useAssignOrderCourier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, courierId }: { orderId: string; courierId: string }) =>
      api.patch(`${API_ROUTES.orders}/${orderId}/courier`, { courierId }),
    onSuccess: () => {
      toast.success("Courier assigned");
      queryClient.invalidateQueries({ queryKey: ["orders", "admin"] });
    },
    onError: () => toast.error("Could not assign courier"),
  });
}

export function useDeleteAdminOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (orderId: string) => api.delete(`${API_ROUTES.orders}/${orderId}`),
    onSuccess: () => {
      toast.success("Order deleted");
      queryClient.invalidateQueries({ queryKey: ["orders", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: () => toast.error("Could not delete order"),
  });
}
