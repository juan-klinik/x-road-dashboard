import type { DashboardClinic, DashboardResponse } from "@/api/types";

export function makeClinic(overrides: Partial<DashboardClinic> = {}): DashboardClinic {
  return {
    id: overrides.id ?? "11111111-1111-1111-1111-111111111111",
    code: overrides.code ?? "ateneo",
    name: overrides.name ?? "Clínica Ateneo",
    location: overrides.location ?? "Mendoza",
    status: overrides.status ?? "green",
    last_seen: overrides.last_seen ?? new Date().toISOString(),
    active_alerts: overrides.active_alerts ?? 0,
    critical_alerts: overrides.critical_alerts ?? 0,
    warning_alerts: overrides.warning_alerts ?? 0,
    metrics: overrides.metrics ?? {
      cpu: { metric_type: "cpu", value: 25, time: new Date().toISOString(), metadata: {} },
      memory: { metric_type: "memory", value: 60, time: new Date().toISOString(), metadata: {} },
      disk: { metric_type: "disk", value: 40, time: new Date().toISOString(), metadata: {} },
      ss_health: { metric_type: "ss_health", value: 1, time: new Date().toISOString(), metadata: {} },
      fhir_patient: { metric_type: "fhir_patient", value: 1, time: new Date().toISOString(), metadata: { response_time_ms: 120 } },
      fhir_ips: { metric_type: "fhir_ips", value: 1, time: new Date().toISOString(), metadata: { response_time_ms: 200 } },
    },
    certificates: overrides.certificates ?? [
      { cert_type: "auth", not_after: "2099-01-01T00:00:00Z", days_until_expiry: 365 },
      { cert_type: "sign", not_after: "2099-01-01T00:00:00Z", days_until_expiry: 365 },
    ],
    issues: overrides.issues ?? [],
  };
}

export function makeDashboard(): DashboardResponse {
  return {
    generated_at: new Date().toISOString(),
    total_clinics: 4,
    healthy_clinics: 1,
    warning_clinics: 1,
    critical_clinics: 1,
    offline_clinics: 1,
    total_active_alerts: 2,
    clinics: [
      makeClinic({ id: "1", code: "ateneo", name: "Ateneo", status: "green" }),
      makeClinic({
        id: "2",
        code: "alvear",
        name: "Alvear",
        status: "yellow",
        active_alerts: 1,
        warning_alerts: 1,
      }),
      makeClinic({
        id: "3",
        code: "godoycruz",
        name: "Godoy Cruz",
        status: "red",
        active_alerts: 1,
        critical_alerts: 1,
      }),
      makeClinic({
        id: "4",
        code: "lujan",
        name: "Luján",
        status: "gray",
        last_seen: null,
      }),
    ],
  };
}
