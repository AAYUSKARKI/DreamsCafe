import axios, { AxiosError } from "axios";
import { emitSessionExpired } from "./sessionEvents";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "/",
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

const STORAGE_KEY = "dreamsCafe.session";

interface StoredSession {
  user?: { id: string; name: string; email: string; role: string };
  tokens?: { accessToken?: string; refreshToken?: string };
}

export const SESSION_STORAGE_KEY = STORAGE_KEY;
export const SESSION_UPDATED_EVENT = "dreamsCafe:session-updated";

const emitSessionUpdated = () => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(SESSION_UPDATED_EVENT));
};

const getSession = (): StoredSession | null => {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredSession;
  } catch {
    return null;
  }
};

const getAccessToken = () => {
  const session = getSession();
  return session?.tokens?.accessToken ?? null;
};

const getRefreshToken = () => {
  const session = getSession();
  return session?.tokens?.refreshToken ?? null;
};

const updateTokens = (accessToken: string, refreshToken: string) => {
  if (typeof window === "undefined") return;
  const session = getSession();
  if (session) {
    session.tokens = { accessToken, refreshToken };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    emitSessionUpdated();
  }
};

const clearSession = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
  emitSessionUpdated();
};

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: string) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (
  error: unknown,
  token: string | null = null
) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token ?? "");
    }
  });
  failedQueue = [];
};

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest.headers["X-Retry"]
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(apiClient(originalRequest));
            },
            reject,
          });
        });
      }

      isRefreshing = true;
      originalRequest.headers["X-Retry"] = "true";

      try {
        const refreshToken = getRefreshToken();
        if (!refreshToken) {
          clearSession();
          processQueue(new Error("No refresh token available"), null);
          emitSessionExpired();
          return Promise.reject(error);
        }

        const response = await axios.post<{
          data: { accessToken: string; refreshToken: string };
        }>(
          `${apiClient.defaults.baseURL}/users/refresh`,
          { refreshToken },
          { timeout: 15000 }
        );

        const { accessToken, refreshToken: newRefreshToken } =
          response.data.data;
        updateTokens(accessToken, newRefreshToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);

        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed - clear session and emit event
        clearSession();
        processQueue(refreshError, null);
        emitSessionExpired();
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
