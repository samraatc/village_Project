import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { store } from "@/store";
import { setAccessToken, logout } from "@/store/slices/authSlice";

const baseURL = import.meta.env.VITE_API_URL || "/api/v1";

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 30_000,
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = store.getState().auth.accessToken;
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

let isRefreshing = false;
let waitQueue: ((token: string | null) => void)[] = [];

function processQueue(token: string | null) {
  waitQueue.forEach((cb) => cb(token));
  waitQueue = [];
}

apiClient.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (!original) return Promise.reject(error);

    const status = error.response?.status;
    const url = original.url ?? "";
    // Skip refresh-retry for the auth endpoints themselves to prevent recursion
    // and the duplicate 401s that come with it.
    const isAuthRoute =
      url.includes("/auth/login") ||
      url.includes("/auth/refresh") ||
      url.includes("/auth/logout") ||
      url.includes("/auth/me");
    if (status === 401 && !original._retry && !isAuthRoute) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          waitQueue.push((token) => {
            if (token) {
              original.headers.set("Authorization", `Bearer ${token}`);
              resolve(apiClient(original));
            } else reject(error);
          });
        });
      }

      original._retry = true;
      isRefreshing = true;
      try {
        const { data } = await apiClient.post("/auth/refresh");
        const newToken = data?.data?.accessToken as string | undefined;
        if (!newToken) throw error;
        store.dispatch(setAccessToken(newToken));
        processQueue(newToken);
        original.headers.set("Authorization", `Bearer ${newToken}`);
        return apiClient(original);
      } catch (e) {
        processQueue(null);
        store.dispatch(logout());
        return Promise.reject(e);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export function unwrap<T>(p: Promise<{ data: { data: T } }>) {
  return p.then((res) => res.data.data);
}
