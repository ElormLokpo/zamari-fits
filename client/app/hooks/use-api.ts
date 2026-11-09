"use client";

import { useMutation } from "@tanstack/react-query";


export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
) {
  const response = await fetch(`/api${path}`, {
    method: options.method ?? "GET",
    headers:
      options.body === undefined ? undefined : { "Content-Type": "application/json" },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok)
    throw new Error(data?.error ?? "Something went wrong. Please try again.");
  return data as T;
}


export function useApiMutation<TBody = void, TResult = unknown>(
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  path: string | ((body: TBody) => string),
) {
  return useMutation<TResult, Error, TBody>({
    mutationFn: (body) =>
      api<TResult>(typeof path === "function" ? path(body) : path, {
        method,
        body: body === undefined ? undefined : body,
      }),
  });
}
