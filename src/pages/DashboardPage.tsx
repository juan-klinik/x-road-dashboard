import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ClinicGrid } from "@/components/dashboard/ClinicGrid";
import { RecentAlertsTable } from "@/components/dashboard/RecentAlertsTable";
import { SystemSummary } from "@/components/dashboard/SystemSummary";
import { useAlerts } from "@/hooks/useAlerts";
import { useCertificates } from "@/hooks/useCertificates";
import { useDashboard } from "@/hooks/useDashboard";

export function DashboardPage() {
  const dashboard = useDashboard();
  const certificates = useCertificates();
  const alerts = useAlerts({ status: "active", limit: 50 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Panel general</h1>
        <p className="text-sm text-muted-foreground">
          Estado consolidado de los Security Servers X-Road de las clínicas conectadas.
        </p>
      </div>

      {dashboard.error && (
        <Alert variant="destructive">
          <AlertTitle>No se pudo cargar el panel</AlertTitle>
          <AlertDescription>
            {dashboard.error instanceof Error
              ? dashboard.error.message
              : "Error desconocido"}
          </AlertDescription>
        </Alert>
      )}

      <SystemSummary
        dashboard={dashboard.data}
        certificates={certificates.data}
        isLoading={dashboard.isLoading}
      />

      <ClinicGrid
        clinics={dashboard.data?.clinics ?? []}
        isLoading={dashboard.isLoading}
      />

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Alertas recientes</h2>
        <RecentAlertsTable
          alerts={alerts.data}
          clinics={dashboard.data?.clinics ?? []}
          isLoading={alerts.isLoading}
        />
      </section>
    </div>
  );
}
