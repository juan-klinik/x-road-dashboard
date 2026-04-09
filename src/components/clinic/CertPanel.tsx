import { ShieldCheck } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatDate } from "@/lib/formatters";
import type { CertificateRead } from "@/api/types";

interface CertPanelProps {
  certificates: CertificateRead[];
}

function tone(days: number | null): { progress: string; label: string } {
  if (days == null) return { progress: "bg-status-gray", label: "Sin datos" };
  if (days <= 7) return { progress: "bg-status-red", label: "Crítico" };
  if (days <= 30) return { progress: "bg-status-yellow", label: "Por vencer" };
  return { progress: "bg-status-green", label: "Vigente" };
}

export function CertPanel({ certificates }: CertPanelProps) {
  if (certificates.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <ShieldCheck className="h-4 w-4" />
            Certificados
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          No hay certificados registrados.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <ShieldCheck className="h-4 w-4" />
          Certificados
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {certificates.map((cert) => {
          const days = cert.days_until_expiry ?? 0;
          const t = tone(cert.days_until_expiry);
          // Progress assumes a 365-day validity window.
          const pct = Math.max(0, Math.min(100, (days / 365) * 100));
          return (
            <div key={cert.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium uppercase tracking-wide">
                  {cert.cert_type}
                </span>
                <span className="text-muted-foreground">{t.label}</span>
              </div>
              <Progress value={pct} indicatorClassName={t.progress} />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Vence {formatDate(cert.not_after)}</span>
                <span>{days} días restantes</span>
              </div>
              <p className="truncate font-mono text-[10px] text-muted-foreground/80">
                {cert.subject || "—"}
              </p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
