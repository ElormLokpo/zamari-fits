"use client"
import { useMutation, useQuery } from "@tanstack/react-query"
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