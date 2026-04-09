/**
 * Authentication store.
 *
 * Tokens live in `sessionStorage` (NOT `localStorage`) to reduce XSS blast
 * radius — they die when the tab closes. We persist them manually instead of
 * using Zustand's `persist` middleware to keep tight control over what gets
 * written and avoid hydration races with the protected route bootstrap.
 */
import { create } from "zustand";

import * as api from "@/api/endpoints";
import { ApiError, type TokenResponse, type UserRead } from "@/api/types";

const STORAGE_KEY = "xroad-monitor.auth";

export type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated";

interface PersistedAuth {
  accessToken: string | null;
  refreshToken: string | null;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: UserRead | null;
  status: AuthStatus;
  error: string | null;
  /** Hydrate from sessionStorage on first render. */
  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setTokens: (tokens: TokenResponse) => void;
}

function readStorage(): PersistedAuth {
  if (typeof window === "undefined") {
    return { accessToken: null, refreshToken: null };
  }
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { accessToken: null, refreshToken: null };
    return JSON.parse(raw) as PersistedAuth;
  } catch {
    return { accessToken: null, refreshToken: null };
  }
}

function writeStorage(state: PersistedAuth): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // sessionStorage may be unavailable in private mode — degrade silently.
  }
}

function clearStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* noop */
  }
}

const initial = readStorage();

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: initial.accessToken,
  refreshToken: initial.refreshToken,
  user: null,
  status: "idle",
  error: null,

  bootstrap: async () => {
    if (get().status === "loading") return;
    const token = get().accessToken;
    if (!token) {
      set({ status: "unauthenticated" });
      return;
    }
    set({ status: "loading", error: null });
    try {
      const user = await api.getMe();
      set({ user, status: "authenticated", error: null });
    } catch (err) {
      // refresh flow already attempted in apiFetch; if we still failed → logout
      const message = err instanceof ApiError ? err.message : "Sesión inválida";
      set({
        accessToken: null,
        refreshToken: null,
        user: null,
        status: "unauthenticated",
        error: message,
      });
      clearStorage();
    }
  },

  login: async (email, password) => {
    set({ status: "loading", error: null });
    try {
      const tokens = await api.login({ email, password });
      writeStorage({
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
      });
      set({
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
      });
      const user = await api.getMe();
      set({ user, status: "authenticated", error: null });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.status === 401
            ? "Email o contraseña incorrectos"
            : err.message
          : "Error de conexión con el servidor";
      set({
        accessToken: null,
        refreshToken: null,
        user: null,
        status: "unauthenticated",
        error: message,
      });
      clearStorage();
      throw err;
    }
  },

  logout: () => {
    clearStorage();
    set({
      accessToken: null,
      refreshToken: null,
      user: null,
      status: "unauthenticated",
      error: null,
    });
  },

  setTokens: (tokens) => {
    writeStorage({
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
    });
    set({
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
    });
  },
}));
