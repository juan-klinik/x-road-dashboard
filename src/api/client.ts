/**
 * Thin fetch wrapper with JWT injection and automatic refresh on 401.
 *
 * Imports from the auth store are deferred to avoid a circular dependency
 * between the store (which calls the client) and the client (which reads
 * tokens from the store).
 */
import { ApiError, type TokenResponse } from "./types";

export function getApiBaseUrl(): string {
  // Empty string means "use the current host" (proxied via Vite/nginx).
  return import.meta.env.VITE_API_BASE_URL ?? "";
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** When true, do not attach the bearer token. */
  anonymous?: boolean;
  /** When true, do not attempt to refresh on 401 (avoids infinite loops). */
  skipRefresh?: boolean;
}

// Single in-flight refresh promise to avoid stampedes.
let refreshInFlight: Promise<TokenResponse> | null = null;

async function callRefreshEndpoint(refreshToken: string): Promise<TokenResponse> {
  const res = await fetch(`${getApiBaseUrl()}/api/v1/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  if (!res.ok) {
    throw new ApiError(res.status, await safeJson(res), "Refresh failed");
  }
  return (await res.json()) as TokenResponse;
}

async function safeJson(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

async function tryRefreshTokens(): Promise<string | null> {
  // Lazy import — see file-level comment.
  const { useAuthStore } = await import("@/store/auth");
  const refreshToken = useAuthStore.getState().refreshToken;
  if (!refreshToken) return null;

  if (!refreshInFlight) {
    refreshInFlight = callRefreshEndpoint(refreshToken).finally(() => {
      refreshInFlight = null;
    });
  }

  try {
    const tokens = await refreshInFlight;
    useAuthStore.getState().setTokens(tokens);
    return tokens.access_token;
  } catch {
    useAuthStore.getState().logout();
    return null;
  }
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, anonymous, skipRefresh, headers, ...rest } = options;

  const buildHeaders = async (): Promise<HeadersInit> => {
    const finalHeaders: Record<string, string> = {
      Accept: "application/json",
      ...((headers ?? {}) as Record<string, string>),
    };
    if (body !== undefined && !(body instanceof FormData)) {
      finalHeaders["Content-Type"] = "application/json";
    }
    if (!anonymous) {
      const { useAuthStore } = await import("@/store/auth");
      const token = useAuthStore.getState().accessToken;
      if (token) {
        finalHeaders["Authorization"] = `Bearer ${token}`;
      }
    }
    return finalHeaders;
  };

  const doFetch = async (): Promise<Response> => {
    const init: RequestInit = {
      ...rest,
      headers: await buildHeaders(),
    };
    if (body !== undefined) {
      init.body = body instanceof FormData ? body : JSON.stringify(body);
    }
    return fetch(`${getApiBaseUrl()}${path}`, init);
  };

  let res = await doFetch();

  if (res.status === 401 && !anonymous && !skipRefresh) {
    const newToken = await tryRefreshTokens();
    if (newToken) {
      res = await doFetch();
    }
  }

  if (!res.ok) {
    throw new ApiError(res.status, await safeJson(res));
  }

  // 204 No Content
  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

export const apiGet = <T>(path: string, options: RequestOptions = {}) =>
  apiFetch<T>(path, { ...options, method: "GET" });

export const apiPost = <T>(path: string, body?: unknown, options: RequestOptions = {}) =>
  apiFetch<T>(path, { ...options, method: "POST", body });

export const apiPatch = <T>(path: string, body?: unknown, options: RequestOptions = {}) =>
  apiFetch<T>(path, { ...options, method: "PATCH", body });

export const apiDelete = <T>(path: string, options: RequestOptions = {}) =>
  apiFetch<T>(path, { ...options, method: "DELETE" });
