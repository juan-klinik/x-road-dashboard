/**
 * Shared UI constants — labels, colors, and routing data.
 *
 * Status enum mirrors the backend (`green`/`yellow`/`red`/`gray`). UI labels
 * are in Spanish to match the operator audience.
 */
import type { ClinicStatus } from "@/api/types";

export interface StatusVisual {
  /** Spanish-language label shown to operators. */
  label: string;
  /** Tailwind classes for a colored Badge background. */
  badgeClass: string;
  /** Tailwind classes for a small colored dot. */
  dotClass: string;
  /** Stroke / fill color for charts and indicators. */
  color: string;
}

export const STATUS_CONFIG: Record<ClinicStatus, StatusVisual> = {
  green: {
    label: "Operativo",
    badgeClass: "bg-status-green/15 text-status-green border-status-green/30",
    dotClass: "bg-status-green",
    color: "hsl(142 71% 45%)",
  },
  yellow: {
    label: "Atención",
    badgeClass: "bg-status-yellow/15 text-status-yellow border-status-yellow/40",
    dotClass: "bg-status-yellow",
    color: "hsl(38 92% 50%)",
  },
  red: {
    label: "Crítico",
    badgeClass: "bg-status-red/15 text-status-red border-status-red/40",
    dotClass: "bg-status-red",
    color: "hsl(0 84% 60%)",
  },
  gray: {
    label: "Sin datos",
    badgeClass: "bg-status-gray/15 text-status-gray border-status-gray/40",
    dotClass: "bg-status-gray",
    color: "hsl(220 9% 46%)",
  },
};

export const SEVERITY_CONFIG: Record<string, { label: string; badgeClass: string }> = {
  critical: {
    label: "Crítica",
    badgeClass: "bg-status-red/15 text-status-red border-status-red/40",
  },
  warning: {
    label: "Advertencia",
    badgeClass: "bg-status-yellow/15 text-status-yellow border-status-yellow/40",
  },
  info: {
    label: "Info",
    badgeClass: "bg-status-gray/15 text-status-gray border-status-gray/40",
  },
};

export const ALERT_STATUS_CONFIG: Record<string, { label: string; badgeClass: string }> = {
  active: {
    label: "Activa",
    badgeClass: "bg-status-red/15 text-status-red border-status-red/40",
  },
  acknowledged: {
    label: "Reconocida",
    badgeClass: "bg-status-yellow/15 text-status-yellow border-status-yellow/40",
  },
  resolved: {
    label: "Resuelta",
    badgeClass: "bg-status-green/15 text-status-green border-status-green/30",
  },
};

export const METRIC_LABELS: Record<string, string> = {
  cpu: "CPU",
  memory: "Memoria",
  disk: "Disco",
  ss_health: "Security Server",
  fhir_patient: "FHIR Patient",
  fhir_ips: "FHIR IPS",
  response_time_ms: "Tiempo de respuesta",
  opmon_requests: "Solicitudes",
  opmon_errors: "Errores",
  global_conf_age_seconds: "Antigüedad de configuración",
  cert_auth_days: "Cert. autenticación",
  cert_sign_days: "Cert. firma",
};

export const METRIC_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "cpu", label: METRIC_LABELS.cpu },
  { value: "memory", label: METRIC_LABELS.memory },
  { value: "disk", label: METRIC_LABELS.disk },
  { value: "response_time_ms", label: METRIC_LABELS.response_time_ms },
  { value: "opmon_errors", label: METRIC_LABELS.opmon_errors },
  { value: "global_conf_age_seconds", label: METRIC_LABELS.global_conf_age_seconds },
];

export const TIME_RANGES = [
  { value: "1h", label: "1 h", hours: 1 },
  { value: "6h", label: "6 h", hours: 6 },
  { value: "24h", label: "24 h", hours: 24 },
  { value: "7d", label: "7 d", hours: 24 * 7 },
  { value: "30d", label: "30 d", hours: 24 * 30 },
] as const;

export type TimeRangeValue = (typeof TIME_RANGES)[number]["value"];
