import { useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CertPanel } from "@/components/clinic/CertPanel";
import { IssuesBanner } from "@/components/clinic/IssuesBanner";
import { MetricsChart } from "@/components/clinic/MetricsChart";
import { ServiceStatus } from "@/components/clinic/ServiceStatus";
import { XRoadInfo } from "@/components/clinic/XRoadInfo";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { useAlerts } from "@/hooks/useAlerts";
import { useCertificates } from "@/hooks/useCertificates";
import { useClinic } from "@/hooks/useClinic";
import { useDashboard } from "@/hooks/useDashboard";
import { SEVERITY_CONFIG, ALERT_STATUS_CONFIG } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/formatters";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function ClinicPage() {
  const { id } = useParams<{ id: string }>();
  const clinic = useClinic(id);
  const dashboard = useDashboard();
  const certificates = useCertificates();
  const alerts = useAlerts({ clinic_id: id, limit: 50 });

  const dashboardClinic = useMemo(
    () => dashboard.data?.clinics.find((c) => c.id === id),
    [dashboard.data, id],
  );

  const clinicCertificates = useMemo(
    () => (certificates.data ?? []).filter((cert) => cert.clinic_id === id),
    [certificates.data, id],
  );

  if (clinic.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-48" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-96 lg:col-span-2" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (clinic.error || !clinic.data) {
    return (
      <Alert variant="destructive">
        <AlertTitle>No se pudo cargar la clínica</AlertTitle>
        <AlertDescription>
          {clinic.error instanceof Error ? clinic.error.message : "Error desconocido"}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <Button asChild variant="ghost" size="sm" className="-ml-3">
            <Link to="/">
              <ArrowLeft className="mr-1 h-4 w-4" />
              Panel general
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold">{clinic.data.name}</h1>
          <p className="text-sm text-muted-foreground">
            {clinic.data.location} · Código <code>{clinic.data.code}</code>
          </p>
        </div>
        {dashboardClinic && (
          <div className="flex flex-col items-end gap-2">
            <StatusBadge status={dashboardClinic.status} />
            <span className="text-xs text-muted-foreground">
              Última señal: {formatRelativeTime(dashboardClinic.last_seen)}
            </span>
          </div>
        )}
      </div>

      {dashboardClinic && <IssuesBanner issues={dashboardClinic.issues} />}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <MetricsChart clinicId={clinic.data.id} />
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Alertas de la clínica
            </h2>
            {alerts.isLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : (alerts.data?.length ?? 0) === 0 ? (
              <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                Sin alertas registradas para esta clínica.
              </p>
            ) : (
              <ul className="space-y-2">
                {alerts.data!.slice(0, 5).map((alert) => {
                  const sev = SEVERITY_CONFIG[alert.severity] ?? SEVERITY_CONFIG.info;
                  const status = ALERT_STATUS_CONFIG[alert.status] ?? ALERT_STATUS_CONFIG.active;
                  return (
                    <li
                      key={alert.id}
                      className="flex items-start justify-between gap-2 rounded-md border p-3 text-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={cn(sev.badgeClass)}>
                            {sev.label}
                          </Badge>
                          <Badge variant="outline" className={cn(status.badgeClass)}>
                            {status.label}
                          </Badge>
                        </div>
                        <p className="mt-1 truncate text-foreground">{alert.message}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeTime(alert.triggered_at)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
        <div className="space-y-4">
          {dashboardClinic && <ServiceStatus clinic={dashboardClinic} />}
          <XRoadInfo clinic={clinic.data} dashboardClinic={dashboardClinic} />
          <CertPanel certificates={clinicCertificates} />
        </div>
      </div>
    </div>
  );
}
