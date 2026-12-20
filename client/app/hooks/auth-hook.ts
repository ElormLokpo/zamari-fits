"use client";
import { useMutation } from "@tanstack/react-query";
import { api } from "../api";
import { AuthResponseType } from "../types";
import { API_ROUTES, CLIENT_ROUTES } from "../constants";
import { toast } from "sonner";
import { useAuthStore } from "../store";
import { useRouter } from "next/navigation";
import { ForgotInput, LoginInput, RegisterInput, ResetInput, VerifyInput } from "../lib/validators";
import { safeNext } from "../lib/utils";

export const useRegisterUser = (onSuccess?: () => void) => {
  const setAuth = useAuthStore((state) => state.setAuth);
  const router = useRouter();


  return useMutation({
    mutationFn: async (data: RegisterInput): Promise<AuthResponseType> =>
      api.post(API_ROUTES.register, data),
    onSuccess: (data) => {
      setAuth(data?.user);
      toast.success("Account created successfully");
      onSuccess?.();
      router.push(CLIENT_ROUTES.home)


    },
    onError: () => {
      toast.error("Something went wrong. Please try again later");
    },
  });
};

export const useVerifyAccount = (onSuccess?: () => void) => {

  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation({
    mutationFn: async (
      data: VerifyInput,
    ): Promise<AuthResponseType> =>
      api.post(API_ROUTES.verify, data),
    onSuccess: (data) => {
      toast.success("Account verified successfully");
      setAuth(data.user);
      onSuccess?.();
      router.push(CLIENT_ROUTES.home);
    },
    onError: () => {
      toast.error("Something went wrong. Please try again later");
    },
  });
};

export const useLoginUser = (onSuccess?: () => void) => {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation({
    mutationFn: async (data: LoginInput): Promise<AuthResponseType> =>
      api
        .post(API_ROUTES.login, data)
        .then((data) => data) as Promise<AuthResponseType>,
    onSuccess: (data: AuthResponseType) => {
      toast.success("Logged in successfully");
      onSuccess?.();
      setAuth(data.user);
        const next = new URLSearchParams(window.location.search).get("next");
        router.push(next ? safeNext(next) : CLIENT_ROUTES.home);
    },
    onError: () => {
      toast.error("Something went wrong. Please try again later");
    },
  });
};

export const useForgotPassword = (onSuccess?: () => void) => {
  return useMutation({
    mutationFn: async (data: ForgotInput) =>
      api.post(API_ROUTES.forgot, data).then((data) => data),
    onSuccess: () => {
      toast.success("Reset code sent your phone number");

      onSuccess?.();
    },
    onError: () => {
      toast.error("Something went wrong. Please try again later");
    },
  });
};

export const useResetPassword = (onSuccess?: () => void) => {
  const router = useRouter();

  return useMutation({
    mutationFn: async (data: ResetInput) =>
      api.post(API_ROUTES.reset, data).then((data) => data),
    onSuccess: () => {
      toast.success("Password reset successfully");
      onSuccess?.();
      router.push(CLIENT_ROUTES.login);
    },
    onError: () => {
      toast.error("Something went wrong. Please try again later");
    },
  });
};


export const useLogout = () => {
  const router = useRouter();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  return useMutation({
    mutationFn: async () =>
      api.post(API_ROUTES.logout),
    onSuccess: () => {
      clearAuth();
      router.refresh();
        router.push(CLIENT_ROUTES.home);
    },
    onError: () => {
      toast.error("Something went wrong. Please try again later");
    },
  });
}
