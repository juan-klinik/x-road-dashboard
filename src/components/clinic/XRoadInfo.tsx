import { Network } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDuration } from "@/lib/formatters";
import type { ClinicRead, DashboardClinic } from "@/api/types";

interface XRoadInfoProps {
  clinic: ClinicRead;
  dashboardClinic: DashboardClinic | undefined;
}

export function XRoadInfo({ clinic, dashboardClinic }: XRoadInfoProps) {
  const globalConfAge = dashboardClinic?.metrics["global_conf_age_seconds"]?.value;

  const rows: Array<{ label: string; value: string }> = [
    { label: "Member code", value: clinic.xroad_member_code || "—" },
    { label: "Subsystem", value: clinic.xroad_subsystem || "—" },
    { label: "Security Server", value: clinic.security_server_host || "—" },
    {
      label: "Configuración global",
      value:
        globalConfAge != null
          ? `Sincronizada hace ${formatDuration(globalConfAge)}`
          : "—",
    },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-3">
        <Network className="h-4 w-4 text-muted-foreground" />
        <CardTitle className="text-sm">Información X-Road</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-3">
            <span className="text-muted-foreground">{row.label}</span>
            <span className="break-all text-right font-mono text-xs">{row.value}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
