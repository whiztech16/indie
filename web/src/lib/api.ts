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

type UploadPlan = { mode: "local" } | { mode: "r2"; url: string; ticket: unknown };

export function useUpload() {
  const api = useApi();
  const { getToken } = useAuth();

  return useCallback(
    async <T>(path: string, file: File): Promise<T> => {
      if (!file.size) throw new ApiError(400, "Choose a non-empty file.");
      const plan = await api<UploadPlan>(path + "/upload-url", {
        method: "POST",
        body: JSON.stringify({ size: file.size }),
      });
      if (plan.mode === "r2") {
        // Never forward Clerk credentials to the object store.
        const result = await fetch(plan.url, {
          method: "PUT",
          body: file,
          credentials: "omit",
          redirect: "error",
          headers: { "Content-Type": "application/octet-stream" },
          signal: AbortSignal.timeout(300_000),
        }).catch(() => {
          throw new ApiError(503, "Upload interrupted. Check your connection and retry.");
        });
        if (!result.ok) throw new ApiError(result.status, "Upload failed. Please retry.");
        return api<T>(path + "/complete-upload", {
          method: "POST",
          body: JSON.stringify(plan.ticket),
          signal: AbortSignal.timeout(120_000),
        });
      }

      const token = await getToken();
      const response = await fetch("/api/v1" + path, {
        method: "PUT",
        signal: AbortSignal.timeout(120_000),
        headers: {
          "Content-Type": file.type || "application/octet-stream",
          Authorization: "Bearer " + token,
        },
        body: file,
      });
      if (!response.ok) throw await toError(response);
      return (await response.json()) as T;
    },
    [api, getToken],
  );
}
