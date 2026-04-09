import { CheckCircle2, ServerCog, XCircle } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { fhirEndpointStatus, securityServerOk } from "@/lib/dashboard";
import { formatMs, formatRelativeTime } from "@/lib/formatters";
import type { DashboardClinic } from "@/api/types";

interface ServiceStatusProps {
  clinic: DashboardClinic;
}

export function ServiceStatus({ clinic }: ServiceStatusProps) {
  const ssOk = securityServerOk(clinic);
  const ssMetric = clinic.metrics["ss_health"];
  const patient = fhirEndpointStatus(clinic, "patient");
  const ips = fhirEndpointStatus(clinic, "ips");
  const patientMetric = clinic.metrics["fhir_patient"];
  const ipsMetric = clinic.metrics["fhir_ips"];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-3">
        <ServerCog className="h-4 w-4 text-muted-foreground" />
        <CardTitle className="text-sm">Servicios</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <ServiceRow
          ok={ssOk}
          label="Security Server"
          updatedAt={ssMetric?.time}
          subtitle={
            ssMetric?.metadata?.["error"]
              ? String(ssMetric.metadata["error"])
              : ssOk
                ? "Operativo"
                : "No responde"
          }
        />
        <ServiceRow
          ok={patient.ok}
          label="FHIR /Patient"
          updatedAt={patientMetric?.time}
          subtitle={
            patient.responseTime != null
              ? `${formatMs(patient.responseTime)} de respuesta`
              : "Sin métricas"
          }
        />
        <ServiceRow
          ok={ips.ok}
          label="FHIR /IPS"
          updatedAt={ipsMetric?.time}
          subtitle={
            ips.responseTime != null
              ? `${formatMs(ips.responseTime)} de respuesta`
              : "Sin métricas"
          }
        />
      </CardContent>
    </Card>
  );
}

function ServiceRow({
  ok,
  label,
  subtitle,
  updatedAt,
}: {
  ok: boolean;
  label: string;
  subtitle: string;
  updatedAt: string | undefined;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-start gap-2">
        {ok ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 text-status-green" />
        ) : (
          <XCircle className="mt-0.5 h-4 w-4 text-status-red" />
        )}
        <div>
          <p className="font-medium">{label}</p>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <span className="text-[10px] text-muted-foreground">
        {updatedAt ? formatRelativeTime(updatedAt) : "—"}
      </span>
    </div>
  );
}
