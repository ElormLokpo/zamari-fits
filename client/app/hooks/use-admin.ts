"use client";

import type { OrderStatus } from "../types";
import { useApiMutation } from "./use-api";

export type ProductBody = {
  name: string;
  brand: string;
  description: string;
  category: string;
  gender: string;
  price: number; 
  images: string[];
  isActive: boolean;
  variants: { size: string; stock: number }[];
};


export const useSaveProduct = (id?: string) =>
  useApiMutation<ProductBody>(
    id ? "PUT" : "POST",
    id ? `/admin/products/${id}` : "/admin/products",
  );

export const useDeleteProduct = (id: string) =>
  useApiMutation("DELETE", `/admin/products/${id}`);

export const useChangeStatus = (orderId: string) =>
  useApiMutation<{ status: OrderStatus; courierId?: string }>(
    "PATCH",
    `/admin/orders/${orderId}/status`,
  );

export const useConfirmDelivery = (orderId: string) =>
  useApiMutation<{ code: string }>("POST", `/admin/orders/${orderId}/deliver`);

export const useResendCode = (orderId: string) =>
  useApiMutation("POST", `/admin/orders/${orderId}/resend-code`);

export const useCreateCourier = () =>
  useApiMutation<{ name: string; phone: string }>("POST", "/admin/couriers");

export const useUpdateCourier = (id: string) =>
  useApiMutation<{ name: string; phone: string; isActive: boolean }>(
    "PUT",
    `/admin/couriers/${id}`,
  );

export const useUpdateRequest = (id: string) =>
  useApiMutation<{ status: string; productId: string | null }>(
    "PATCH",
    `/admin/requests/${id}`,
  );
