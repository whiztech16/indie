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

async function toError(response: Response): Promise<ApiError> {
  const body = (await response.json().catch(() => ({}))) as { error?: string };
  return new ApiError(response.status, body.error ?? "Request failed");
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
      if (!response.ok) throw await toError(response);
      if (response.status === 204) return undefined as T;
      return (await response.json()) as T;
    },
    [getToken],
  );
}

export function useUpload() {
  const { getToken } = useAuth();

  return useCallback(
    async <T>(path: string, file: File): Promise<T> => {
      const token = await getToken();
      const response = await fetch(`/api/v1${path}`, {
        method: "PUT",
        signal: AbortSignal.timeout(30_000),
        headers: {
          "Content-Type": file.type || "application/octet-stream",
          Authorization: `Bearer ${token}`,
        },
        body: file,
      });
      if (!response.ok) throw await toError(response);
      return (await response.json()) as T;
    },
    [getToken],
  );
}