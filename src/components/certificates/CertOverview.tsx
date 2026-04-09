import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { CertificateRead } from "@/api/types";

interface CertOverviewProps {
  certificates: CertificateRead[] | undefined;
  isLoading: boolean;
}

type TypeFilter = "all" | "auth" | "sign";
type StateFilter = "all" | "expired" | "critical" | "warning" | "ok";

const ANY = "all";

function classifyDays(days: number | null): StateFilter {
  if (days == null) return "ok";
  if (days < 0) return "expired";
  if (days <= 7) return "critical";
  if (days <= 30) return "warning";
  return "ok";
}

function badgeFor(days: number | null) {
  const cls = classifyDays(days);
  if (cls === "expired") return { label: "Vencido", className: "bg-status-red/15 text-status-red border-status-red/40" };
  if (cls === "critical") return { label: `${days} d`, className: "bg-status-red/15 text-status-red border-status-red/40" };
  if (cls === "warning") return { label: `${days} d`, className: "bg-status-yellow/15 text-status-yellow border-status-yellow/40" };
  return { label: `${days} d`, className: "bg-status-green/15 text-status-green border-status-green/40" };
}

export function CertOverview({ certificates, isLoading }: CertOverviewProps) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>(ANY);
  const [stateFilter, setStateFilter] = useState<StateFilter | typeof ANY>(ANY);

  const filtered = useMemo(() => {
    const list = certificates ?? [];
    return list.filter((cert) => {
      if (typeFilter !== ANY && cert.cert_type !== typeFilter) return false;
      if (stateFilter !== ANY && classifyDays(cert.days_until_expiry) !== stateFilter) {
        return false;
      }
      return true;
    });
  }, [certificates, typeFilter, stateFilter]);

  if (isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as TypeFilter)}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            <SelectItem value="auth">Autenticación</SelectItem>
            <SelectItem value="sign">Firma</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={stateFilter}
          onValueChange={(v) => setStateFilter(v as StateFilter | typeof ANY)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            <SelectItem value="expired">Vencidos</SelectItem>
            <SelectItem value="critical">Críticos (≤7d)</SelectItem>
            <SelectItem value="warning">Por vencer (8–30d)</SelectItem>
            <SelectItem value="ok">Vigentes (&gt;30d)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          No hay certificados que coincidan con los filtros.
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Clínica</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Vigencia</TableHead>
                <TableHead>Vence</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Fingerprint</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((cert) => {
                const badge = badgeFor(cert.days_until_expiry);
                return (
                  <TableRow key={cert.id}>
                    <TableCell className="font-medium">
                      {cert.clinic_name ?? cert.clinic_code ?? "—"}
                    </TableCell>
                    <TableCell className="uppercase text-xs">{cert.cert_type}</TableCell>
                    <TableCell className="max-w-xs truncate font-mono text-xs">
                      {cert.subject || "—"}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDate(cert.not_before)}
                    </TableCell>
                    <TableCell className="text-xs">
                      {formatDate(cert.not_after)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn(badge.className)}>
                        {badge.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[140px] truncate font-mono text-[10px] text-muted-foreground">
                      {cert.fingerprint || "—"}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
