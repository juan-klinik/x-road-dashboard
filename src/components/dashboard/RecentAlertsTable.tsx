import { useNavigate } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SEVERITY_CONFIG } from "@/lib/constants";
import { buildClinicLookup } from "@/lib/dashboard";
import { formatRelativeTime } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { AlertRead, DashboardClinic } from "@/api/types";

interface RecentAlertsTableProps {
  alerts: AlertRead[] | undefined;
  clinics: DashboardClinic[];
  isLoading: boolean;
}

export function RecentAlertsTable({ alerts, clinics, isLoading }: RecentAlertsTableProps) {
  const navigate = useNavigate();
  const lookup = buildClinicLookup(clinics);
  const recent = (alerts ?? []).slice(0, 10);

  if (isLoading) {
    return (
      <div className="rounded-lg border p-4 text-sm text-muted-foreground">
        Cargando alertas recientes…
      </div>
    );
  }

  if (recent.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
        No hay alertas activas. Todo en orden.
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Severidad</TableHead>
            <TableHead>Clínica</TableHead>
            <TableHead>Mensaje</TableHead>
            <TableHead className="w-32">Disparada</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {recent.map((alert) => {
            const sev = SEVERITY_CONFIG[alert.severity] ?? SEVERITY_CONFIG.info;
            const clinic = lookup.get(alert.clinic_id);
            return (
              <TableRow
                key={alert.id}
                className="cursor-pointer"
                onClick={() => navigate(`/alerts?id=${alert.id}`)}
              >
                <TableCell>
                  <Badge variant="outline" className={cn(sev.badgeClass)}>
                    {sev.label}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">
                  {clinic?.name ?? "—"}
                </TableCell>
                <TableCell className="max-w-md truncate text-muted-foreground">
                  {alert.message}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatRelativeTime(alert.triggered_at)}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
