import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { ALERT_STATUS_CONFIG, SEVERITY_CONFIG } from "@/lib/constants";
import { formatDateTime } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import {
  useAcknowledgeAlert,
  useResolveAlert,
} from "@/hooks/useAlertMutations";
import type { AlertRead, ClinicRead } from "@/api/types";

interface AlertDetailProps {
  alert: AlertRead | null;
  clinic: ClinicRead | undefined;
  onClose: () => void;
}

export function AlertDetail({ alert, clinic, onClose }: AlertDetailProps) {
  const ack = useAcknowledgeAlert();
  const resolve = useResolveAlert();

  if (!alert) return null;

  const sev = SEVERITY_CONFIG[alert.severity] ?? SEVERITY_CONFIG.info;
  const status = ALERT_STATUS_CONFIG[alert.status] ?? ALERT_STATUS_CONFIG.active;

  const timeline = [
    { label: "Disparada", at: alert.triggered_at },
    { label: "Reconocida", at: alert.acknowledged_at },
    { label: "Resuelta", at: alert.resolved_at },
  ];

  return (
    <Sheet open={!!alert} onOpenChange={(open) => !open && onClose()}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Detalle de la alerta</SheetTitle>
          <SheetDescription>
            Información completa y acciones disponibles
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={cn(sev.badgeClass)}>
              {sev.label}
            </Badge>
            <Badge variant="outline" className={cn(status.badgeClass)}>
              {status.label}
            </Badge>
          </div>

          <p className="text-sm">{alert.message}</p>

          {clinic && (
            <div className="rounded-md border p-3 text-sm">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Clínica
              </p>
              <p className="font-medium">{clinic.name}</p>
              <p className="text-xs text-muted-foreground">{clinic.location}</p>
              <Button asChild variant="link" size="sm" className="mt-1 h-auto p-0">
                <Link to={`/clinics/${clinic.id}`}>Ver detalle de la clínica →</Link>
              </Button>
            </div>
          )}

          <Separator />

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Línea de tiempo
            </p>
            <ol className="space-y-2 text-sm">
              {timeline.map((step) => (
                <li key={step.label} className="flex justify-between gap-3">
                  <span className={step.at ? "" : "text-muted-foreground"}>
                    {step.label}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {step.at ? formatDateTime(step.at) : "—"}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {alert.notified_channels.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Canales notificados
              </p>
              <div className="flex flex-wrap gap-1">
                {alert.notified_channels.map((channel) => (
                  <Badge key={channel} variant="secondary">
                    {channel}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <Separator />

          <div className="flex flex-col gap-2">
            {alert.status === "active" && (
              <Button onClick={() => ack.mutate(alert.id)} disabled={ack.isPending}>
                Marcar como reconocida
              </Button>
            )}
            {alert.status !== "resolved" && (
              <Button
                variant="outline"
                onClick={() => resolve.mutate(alert.id)}
                disabled={resolve.isPending}
              >
                Marcar como resuelta
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
