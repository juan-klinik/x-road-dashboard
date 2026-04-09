import { Check, CheckCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ALERT_STATUS_CONFIG, SEVERITY_CONFIG } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import {
  useAcknowledgeAlert,
  useResolveAlert,
} from "@/hooks/useAlertMutations";
import type { AlertRead, ClinicRead } from "@/api/types";

interface AlertsTableProps {
  alerts: AlertRead[] | undefined;
  clinics: ClinicRead[] | undefined;
  isLoading: boolean;
  onSelect: (alert: AlertRead) => void;
}

export function AlertsTable({ alerts, clinics, isLoading, onSelect }: AlertsTableProps) {
  const ack = useAcknowledgeAlert();
  const resolve = useResolveAlert();
  const clinicLookup = new Map((clinics ?? []).map((c) => [c.id, c]));

  if (isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (!alerts || alerts.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        No hay alertas que coincidan con los filtros.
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
            <TableHead>Estado</TableHead>
            <TableHead>Disparada</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {alerts.map((alert) => {
            const sev = SEVERITY_CONFIG[alert.severity] ?? SEVERITY_CONFIG.info;
            const status = ALERT_STATUS_CONFIG[alert.status] ?? ALERT_STATUS_CONFIG.active;
            const clinic = clinicLookup.get(alert.clinic_id);
            return (
              <TableRow
                key={alert.id}
                className="cursor-pointer"
                onClick={() => onSelect(alert)}
              >
                <TableCell>
                  <Badge variant="outline" className={cn(sev.badgeClass)}>
                    {sev.label}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">{clinic?.name ?? "—"}</TableCell>
                <TableCell className="max-w-md truncate text-muted-foreground">
                  {alert.message}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={cn(status.badgeClass)}>
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatRelativeTime(alert.triggered_at)}
                </TableCell>
                <TableCell className="text-right">
                  <div
                    className="inline-flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {alert.status === "active" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => ack.mutate(alert.id)}
                        disabled={ack.isPending}
                      >
                        <Check className="mr-1 h-3 w-3" />
                        Reconocer
                      </Button>
                    )}
                    {alert.status !== "resolved" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => resolve.mutate(alert.id)}
                        disabled={resolve.isPending}
                      >
                        <CheckCircle2 className="mr-1 h-3 w-3" />
                        Resolver
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
