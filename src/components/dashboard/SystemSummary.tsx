import { AlertTriangle, Building2, Clock, ShieldAlert } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { clinicsOnline, expiringCerts } from "@/lib/dashboard";
import { formatRelativeTime } from "@/lib/formatters";
import type { CertificateRead, DashboardResponse } from "@/api/types";

interface SystemSummaryProps {
  dashboard: DashboardResponse | undefined;
  certificates: CertificateRead[] | undefined;
  isLoading: boolean;
}

export function SystemSummary({ dashboard, certificates, isLoading }: SystemSummaryProps) {
  if (isLoading || !dashboard) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-3 h-8 w-16" />
              <Skeleton className="mt-2 h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const online = clinicsOnline(dashboard);
  const expiring = expiringCerts(certificates).length;

  const cards = [
    {
      label: "Clínicas en línea",
      value: `${online} / ${dashboard.total_clinics}`,
      hint: `${dashboard.healthy_clinics} operativas, ${dashboard.warning_clinics} en atención, ${dashboard.critical_clinics} críticas`,
      icon: Building2,
      tone: dashboard.critical_clinics > 0 ? "text-status-red" : "text-status-green",
    },
    {
      label: "Alertas activas",
      value: dashboard.total_active_alerts,
      hint: `${dashboard.critical_clinics} clínicas en estado crítico`,
      icon: AlertTriangle,
      tone:
        dashboard.total_active_alerts > 0 ? "text-status-yellow" : "text-status-green",
    },
    {
      label: "Certificados por vencer",
      value: expiring,
      hint: "Próximos 30 días",
      icon: ShieldAlert,
      tone: expiring > 0 ? "text-status-yellow" : "text-status-green",
    },
    {
      label: "Última actualización",
      value: formatRelativeTime(dashboard.generated_at),
      hint: `Sin datos en ${dashboard.offline_clinics} clínicas`,
      icon: Clock,
      tone: "text-muted-foreground",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <card.icon className={`h-4 w-4 ${card.tone}`} />
            </div>
            <p className="mt-2 text-2xl font-semibold">{card.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{card.hint}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
