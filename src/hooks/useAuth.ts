import { useAuthStore } from "@/store/auth";

export function useAuth() {
  return useAuthStore((state) => ({
    user: state.user,
    status: state.status,
    error: state.error,
    accessToken: state.accessToken,
    isAuthenticated: state.status === "authenticated",
    isAdmin: state.user?.role === "admin",
    login: state.login,
    logout: state.logout,
    bootstrap: state.bootstrap,
  }));
}
