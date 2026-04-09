import { ClinicCard } from "./ClinicCard";
import { ClinicCardSkeleton } from "./ClinicCardSkeleton";
import type { DashboardClinic } from "@/api/types";

interface ClinicGridProps {
  clinics: DashboardClinic[];
  isLoading: boolean;
}

export function ClinicGrid({ clinics, isLoading }: ClinicGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <ClinicCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (clinics.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        No hay clínicas registradas todavía.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {clinics.map((clinic) => (
        <ClinicCard key={clinic.id} clinic={clinic} />
      ))}
    </div>
  );
}
