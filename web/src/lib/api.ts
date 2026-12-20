import { useAuth } from "@clerk/react";
import { useCallback } from "react";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function useApi() {
  const { getToken } = useAuth();

  return useCallback(
    async <T>(path: string, init: RequestInit = {}): Promise<T> => {
      const token = await getToken();
      const response = await fetch(`/api/v1${path}`, {
        signal: init.signal ?? AbortSignal.timeout(15_000),
        ...init,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        throw new ApiError(response.status, body.error ?? "Request failed");
      }
      return (await response.json()) as T;
    },
    [getToken],
  );
}