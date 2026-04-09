/**
 * Centralized React Query keys to keep cache invalidation consistent.
 */
import type { ClinicMetricsParams, AlertFilters } from "@/api/endpoints";

export const queryKeys = {
  me: ["auth", "me"] as const,
  dashboard: ["dashboard"] as const,
  clinics: ["clinics"] as const,
  clinic: (id: string) => ["clinics", id] as const,
  clinicMetrics: (id: string, params: ClinicMetricsParams) =>
    ["clinics", id, "metrics", params] as const,
  alerts: (filters: AlertFilters = {}) => ["alerts", filters] as const,
  alertRules: ["alerts", "rules"] as const,
  certificates: ["certificates"] as const,
};
