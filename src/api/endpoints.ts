/**
 * Typed wrappers around the backend REST API.
 *
 * Each function returns a Promise of the matching schema in `./types`.
 */
import { apiGet, apiPatch, apiPost } from "./client";
import type {
  AlertPatch,
  AlertRead,
  AlertRuleCreate,
  AlertRuleRead,
  CertificateRead,
  ClinicRead,
  DashboardResponse,
  LoginRequest,
  MetricRead,
  TokenResponse,
  UserRead,
} from "./types";

// ─── Auth ────────────────────────────────────────────────────────────────────

export const login = (payload: LoginRequest) =>
  apiPost<TokenResponse>("/api/v1/auth/login", payload, { anonymous: true });

export const refresh = (refresh_token: string) =>
  apiPost<TokenResponse>(
    "/api/v1/auth/refresh",
    { refresh_token },
    { anonymous: true, skipRefresh: true },
  );

export const getMe = () => apiGet<UserRead>("/api/v1/auth/me");

// ─── Dashboard ───────────────────────────────────────────────────────────────

export const getDashboard = () => apiGet<DashboardResponse>("/api/v1/dashboard");

// ─── Clinics ─────────────────────────────────────────────────────────────────

export const listClinics = () => apiGet<ClinicRead[]>("/api/v1/clinics");

export const getClinic = (id: string) => apiGet<ClinicRead>(`/api/v1/clinics/${id}`);

export interface ClinicMetricsParams {
  type?: string;
  /** ISO 8601 — sent as `from` literal in the wire (backend uses Pydantic alias). */
  from?: string;
  to?: string;
  limit?: number;
}

export const getClinicMetrics = (id: string, params: ClinicMetricsParams = {}) => {
  const search = new URLSearchParams();
  if (params.type) search.set("type", params.type);
  if (params.from) search.set("from", params.from);
  if (params.to) search.set("to", params.to);
  if (params.limit !== undefined) search.set("limit", String(params.limit));
  const qs = search.toString();
  const path = `/api/v1/clinics/${id}/metrics${qs ? `?${qs}` : ""}`;
  return apiGet<MetricRead[]>(path);
};

// ─── Alerts ──────────────────────────────────────────────────────────────────

export interface AlertFilters {
  clinic_id?: string;
  severity?: string;
  status?: string;
  limit?: number;
}

export const listAlerts = (filters: AlertFilters = {}) => {
  const search = new URLSearchParams();
  if (filters.clinic_id) search.set("clinic_id", filters.clinic_id);
  if (filters.severity) search.set("severity", filters.severity);
  if (filters.status) search.set("status", filters.status);
  if (filters.limit !== undefined) search.set("limit", String(filters.limit));
  const qs = search.toString();
  return apiGet<AlertRead[]>(`/api/v1/alerts${qs ? `?${qs}` : ""}`);
};

export const patchAlert = (id: string, payload: AlertPatch) =>
  apiPatch<AlertRead>(`/api/v1/alerts/${id}`, payload);

export const listAlertRules = () => apiGet<AlertRuleRead[]>("/api/v1/alerts/rules");

export const createAlertRule = (payload: AlertRuleCreate) =>
  apiPost<AlertRuleRead>("/api/v1/alerts/rules", payload);

// ─── Certificates ────────────────────────────────────────────────────────────

export const listCertificates = () => apiGet<CertificateRead[]>("/api/v1/certificates");
