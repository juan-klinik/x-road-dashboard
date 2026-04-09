import { useNavigate } from "react-router-dom";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { useDashboard } from "@/hooks/useDashboard";
import { formatRelativeTime } from "@/lib/formatters";

export function ClinicsPage() {
  const navigate = useNavigate();
  const { data, isLoading } = useDashboard();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Clínicas</h1>
        <p className="text-sm text-muted-foreground">
          Listado completo de los Security Servers conectados.
        </p>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Cargando…</p>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {data?.clinics.map((clinic) => (
          <Card
            key={clinic.id}
            role="link"
            tabIndex={0}
            className="cursor-pointer transition-colors hover:border-primary/50"
            onClick={() => navigate(`/clinics/${clinic.id}`)}
            onKeyDown={(e) => {
              if (e.key === "Enter") navigate(`/clinics/${clinic.id}`);
            }}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-base">{clinic.name}</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    {clinic.location} · {clinic.code}
                  </p>
                </div>
                <StatusBadge status={clinic.status} />
              </div>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Última señal: {formatRelativeTime(clinic.last_seen)}
              {clinic.active_alerts > 0 && (
                <span className="ml-2 text-status-yellow">
                  {clinic.active_alerts} alerta(s) activa(s)
                </span>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
