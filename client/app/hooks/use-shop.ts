"use client";

import { useApiMutation } from "./use-api";

export const usePlaceOrder = () =>
  useApiMutation<
    {
      items: { variantId: string; quantity: number }[];
      contactPhone: string;
      address: string;
      city: string;
      note: string;
    },
    { id: string; number: number }
  >("POST", "/orders");

export const useCreateRequest = () =>
  useApiMutation<{ title: string; details: string }, { id: string }>("POST", "/requests");

export const useToggleVote = () =>
  useApiMutation<string, { voted: boolean }>("POST", (id) => `/requests/${id}/vote`);
