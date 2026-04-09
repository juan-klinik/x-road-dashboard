import { describe, expect, it } from "vitest";

import {
  buildClinicLookup,
  clinicsOnline,
  expiringCerts,
  fhirEndpointStatus,
  getNumericMetric,
  isHealthy,
  securityServerOk,
} from "@/lib/dashboard";
import { makeClinic, makeDashboard } from "@/test/fixtures";
import type { CertificateRead } from "@/api/types";

describe("dashboard helpers", () => {
  it("counts non-gray clinics in clinicsOnline", () => {
    const dashboard = makeDashboard();
    expect(clinicsOnline(dashboard)).toBe(3);
    expect(clinicsOnline(undefined)).toBe(0);
  });

  it("filters expiring certificates by threshold", () => {
    const certs: CertificateRead[] = [
      {
        id: "1",
        clinic_id: "c1",
        cert_type: "auth",
        subject: "",
        issuer: "",
        not_before: "",
        not_after: "",
        fingerprint: "",
        last_checked_at: "",
        days_until_expiry: 5,
        clinic_code: null,
        clinic_name: null,
      },
      {
        id: "2",
        clinic_id: "c2",
        cert_type: "sign",
        subject: "",
        issuer: "",
        not_before: "",
        not_after: "",
        fingerprint: "",
        last_checked_at: "",
        days_until_expiry: 90,
        clinic_code: null,
        clinic_name: null,
      },
    ];
    expect(expiringCerts(certs)).toHaveLength(1);
    expect(expiringCerts(certs, 100)).toHaveLength(2);
  });

  it("derives boolean health from numeric metrics", () => {
    const ok = makeClinic({});
    const broken = makeClinic({
      metrics: { ss_health: { metric_type: "ss_health", value: 0, time: "", metadata: {} } },
    });
    expect(securityServerOk(ok)).toBe(true);
    expect(securityServerOk(broken)).toBe(false);
    expect(isHealthy(ok)).toBe(true);
  });

  it("builds a lookup from clinic id → clinic", () => {
    const dashboard = makeDashboard();
    const lookup = buildClinicLookup(dashboard.clinics);
    expect(lookup.get("3")?.name).toBe("Godoy Cruz");
  });

  it("returns null for missing numeric metrics", () => {
    const clinic = makeClinic({ metrics: {} });
    expect(getNumericMetric(clinic, "cpu")).toBeNull();
  });

  it("reads fhir response time from metric metadata", () => {
    const clinic = makeClinic();
    const status = fhirEndpointStatus(clinic, "patient");
    expect(status.ok).toBe(true);
    expect(status.responseTime).toBe(120);
  });
});
