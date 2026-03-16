import axios, { type Method } from "axios";

const api = axios.create({
  baseURL: `http://localhost:3001/api`,
  withCredentials: true,
  validateStatus: () => true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("user-token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface ApiResponse<T = null> {
  success: boolean;
  message: string;
  error: string | null;
  data: T;
  pagination: {
    total: number;
    page: number;
    totalPages: number;
    limit: number;
    order: "desc" | "asc";
  } | null;
}

export async function apiRequestClient<T>(
  method: Method,
  url: string,
  {
    data,
    params,
  }: {
    data?: Record<string, unknown> | FormData;
    params?: Record<string, unknown>;
  } = {},
): Promise<ApiResponse<T>> {
  try {
    const res = await api.request<ApiResponse<T>>({
      method,
      url,
      data,
      params,
    });
    return res.data;
  } catch (err: unknown) {
    console.error(`Unexpected API error:`, err);
    throw err;
  }
}
