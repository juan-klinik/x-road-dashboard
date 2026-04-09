/**
 * TypeScript types mirroring the FastAPI Pydantic schemas.
 *
 * Source of truth: xroad-monitor/backend/app/schemas/*.py
 * Update both sides in the same PR if anything changes here.
 */

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RefreshRequest {
  refresh_token: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export type UserRole = "admin" | "viewer";

export interface UserRead {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

// ─── Clinics ─────────────────────────────────────────────────────────────────

export interface ClinicRead {
  id: string;
  name: string;
  code: string;
  location: string;
  security_server_host: string;
  xroad_member_code: string;
  xroad_subsystem: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ─── Metrics ─────────────────────────────────────────────────────────────────

/**
 * Known metric types reported by the agent + computed by the backend.
 * The wire format is a string; this union helps autocomplete and type narrowing.
 */
export type MetricType =
  | "cpu"
  | "memory"
  | "disk"
  | "ss_health"
  | "fhir_patient"
  | "fhir_ips"
  | "response_time_ms"
  | "opmon_requests"
  | "opmon_errors"
  | "global_conf_age_seconds"
  | "cert_auth_days"
  | "cert_sign_days";

export interface MetricRead {
  time: string;
  clinic_id: string;
  metric_type: string;
  value: number;
  extra: Record<string, unknown>;
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

export type ClinicStatus = "green" | "yellow" | "red" | "gray";

export interface ClinicMetricSummary {
  metric_type: string;
  value: number;
  time: string;
  metadata: Record<string, unknown>;
}

export interface CertificateSummary {
  cert_type: "auth" | "sign" | string;
  not_after: string;
  days_until_expiry: number;
}

export interface DashboardClinic {
  id: string;
  code: string;
  name: string;
  location: string;
  status: ClinicStatus;
  last_seen: string | null;
  active_alerts: number;
  critical_alerts: number;
  warning_alerts: number;
  metrics: Record<string, ClinicMetricSummary>;
  certificates: CertificateSummary[];
  issues: string[];
}

export interface DashboardResponse {
  generated_at: string;
  total_clinics: number;
  healthy_clinics: number;
  warning_clinics: number;
  critical_clinics: number;
  offline_clinics: number;
  total_active_alerts: number;
  clinics: DashboardClinic[];
}

// ─── Alerts ──────────────────────────────────────────────────────────────────

export type AlertSeverity = "info" | "warning" | "critical";
export type AlertStatus = "active" | "acknowledged" | "resolved";
export type AlertCondition = "gt" | "lt" | "eq" | "absent";

export interface AlertRead {
  id: string;
  clinic_id: string;
  rule_id: string;
  severity: AlertSeverity | string;
  status: AlertStatus | string;
  message: string;
  triggered_at: string;
  acknowledged_at: string | null;
  resolved_at: string | null;
  notified_channels: string[];
}

export interface AlertPatch {
  status: "acknowledged" | "resolved";
}

export interface AlertRuleBase {
  name: string;
  metric_type: string;
  condition: AlertCondition | string;
  threshold: number;
  duration_seconds: number;
  severity: AlertSeverity | string;
  channels: string[];
  is_active: boolean;
}

export type AlertRuleCreate = AlertRuleBase;

export interface AlertRuleRead extends AlertRuleBase {
  id: string;
  created_at: string;
}

// ─── Certificates ────────────────────────────────────────────────────────────

export interface CertificateRead {
  id: string;
  clinic_id: string;
  cert_type: "auth" | "sign" | string;
  subject: string;
  issuer: string;
  not_before: string;
  not_after: string;
  fingerprint: string;
  last_checked_at: string;
  days_until_expiry: number | null;
  clinic_code: string | null;
  clinic_name: string | null;
}

// ─── WebSocket ───────────────────────────────────────────────────────────────

export interface WsMessage {
  type: string;
  [key: string]: unknown;
}

// ─── Errors ──────────────────────────────────────────────────────────────────

export class ApiError extends Error {
  status: number;
  detail: unknown;

  constructor(status: number, detail: unknown, message?: string) {
    super(
      message ??
        (typeof detail === "string"
          ? detail
          : (detail as { detail?: string })?.detail ?? `Request failed (${status})`),
    );
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }

  get isAuthError(): boolean {
    return this.status === 401 || this.status === 403;
  }
}
