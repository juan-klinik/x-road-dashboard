import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { AlertDetail } from "@/components/alerts/AlertDetail";
import { AlertsFilters, type AlertFiltersValue } from "@/components/alerts/AlertsFilters";
import { AlertsTable } from "@/components/alerts/AlertsTable";
import { useAlerts } from "@/hooks/useAlerts";
import { useClinics } from "@/hooks/useClinics";
import type { AlertRead } from "@/api/types";

export function AlertsPage() {
  const [filters, setFilters] = useState<AlertFiltersValue>({ status: "active" });
  const [selected, setSelected] = useState<AlertRead | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const alerts = useAlerts({ ...filters, limit: 200 });
  const clinics = useClinics();

  // Open the drawer when navigating with ?id=... (from the recent alerts table).
  useEffect(() => {
    const id = searchParams.get("id");
    if (!id || !alerts.data) return;
    const found = alerts.data.find((alert) => alert.id === id);
    if (found && found.id !== selected?.id) {
      setSelected(found);
    }
  }, [searchParams, alerts.data, selected?.id]);

  const selectedClinic = useMemo(
    () => (selected ? clinics.data?.find((c) => c.id === selected.clinic_id) : undefined),
    [selected, clinics.data],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Alertas</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de alertas operativas: filtrá, reconocelas o resolvelas.
        </p>
      </div>

      <AlertsFilters value={filters} onChange={setFilters} />

      <AlertsTable
        alerts={alerts.data}
        clinics={clinics.data}
        isLoading={alerts.isLoading}
        onSelect={setSelected}
      />

      <AlertDetail
        alert={selected}
        clinic={selectedClinic}
        onClose={() => {
          setSelected(null);
          if (searchParams.has("id")) {
            const next = new URLSearchParams(searchParams);
            next.delete("id");
            setSearchParams(next, { replace: true });
          }
        }}
      />
    </div>
  );
}
