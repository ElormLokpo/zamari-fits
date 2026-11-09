"use client";

import { useApiMutation } from "./use-api";

type User = { user: { id: string; name: string; role: "customer" | "admin" } };

export const useRegister = () =>
  useApiMutation<{ name: string; phone: string; password: string }>(
    "POST",
    "/auth/register",
  );

export const useVerify = () =>
  useApiMutation<{ phone: string; code: string }, User>("POST", "/auth/verify");

export const useLogin = () =>
  useApiMutation<{ phone: string; password: string }, User>("POST", "/auth/login");

export const useLogout = () => useApiMutation("POST", "/auth/logout");

export const useForgotPassword = () =>
  useApiMutation<{ phone: string }>("POST", "/auth/forgot");

export const useResetPassword = () =>
  useApiMutation<{ phone: string; code: string; password: string }>(
    "POST",
    "/auth/reset",
  );
