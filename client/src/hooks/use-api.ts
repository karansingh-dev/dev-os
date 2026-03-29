import { useState, useEffect, useCallback } from "react";
import { apiRequestClient, type ApiResponse } from "@/lib/axios";
import type { Method } from "axios";

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T>(method: Method, url: string, immediate = true) {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: immediate,
    error: null,
  });

  const execute = useCallback(
    async (body?: Record<string, unknown>) => {
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const res: ApiResponse<T> = await apiRequestClient<T>(method, url, {
          data: body,
        });
        if (res.success) {
          setState({ data: res.data, loading: false, error: null });
          return res.data;
        } else {
          const errMsg = res.error ?? "Request failed";
          setState({ data: null, loading: false, error: errMsg });
          return null;
        }
      } catch {
        setState({ data: null, loading: false, error: "Network error" });
        return null;
      }
    },
    [method, url],
  );

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [immediate, execute]);

  return { ...state, execute, refetch: execute };
}
