/**
 * Pure helpers over the dashboard / clinic data shapes from the backend.
 *
 * Co-locating these helpers here makes it cheap to detect drift if the
 * backend ever changes the schema — the type errors will surface here first.
 */
import type {
  CertificateRead,
  ClinicMetricSummary,
  DashboardClinic,
  DashboardResponse,
} from "@/api/types";

export function getMetric(
  clinic: DashboardClinic,
  type: string,
): ClinicMetricSummary | undefined {
  return clinic.metrics[type];
}

export function getNumericMetric(
  clinic: DashboardClinic,
  type: string,
): number | null {
  const metric = clinic.metrics[type];
  if (!metric || Number.isNaN(metric.value)) return null;
  return metric.value;
}

export function isHealthy(clinic: DashboardClinic): boolean {
  return clinic.status === "green";
}

export function clinicsOnline(dashboard: DashboardResponse | undefined): number {
  if (!dashboard) return 0;
  return (
    dashboard.healthy_clinics +
    dashboard.warning_clinics +
    dashboard.critical_clinics
  );
}

export function expiringCerts(
  certificates: CertificateRead[] | undefined,
  withinDays = 30,
): CertificateRead[] {
  if (!certificates) return [];
  return certificates.filter(
    (cert) => cert.days_until_expiry != null && cert.days_until_expiry <= withinDays,
  );
}

export function fhirEndpointStatus(clinic: DashboardClinic, key: "patient" | "ips"): {
  ok: boolean;
  responseTime: number | null;
} {
  const metricKey = key === "patient" ? "fhir_patient" : "fhir_ips";
  const metric = clinic.metrics[metricKey];
  if (!metric) return { ok: false, responseTime: null };
  const rt = (metric.metadata?.["response_time_ms"] as number | undefined) ?? null;
  return { ok: metric.value >= 1.0, responseTime: rt };
}

/**
 * Backend exposes ss_health as 0 (down) | 1 (up) — convert to boolean.
 */
export function securityServerOk(clinic: DashboardClinic): boolean {
  const value = getNumericMetric(clinic, "ss_health");
  return value != null && value >= 1.0;
}

/**
 * Lookup helper used by the alerts table to render the clinic name from the
 * dashboard payload (AlertRead only carries clinic_id).
 */
export function buildClinicLookup(clinics: DashboardClinic[]) {
  return new Map(clinics.map((c) => [c.id, c]));
}
