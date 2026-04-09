import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { METRIC_LABELS, SEVERITY_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { AlertRuleRead } from "@/api/types";

interface AlertRulesTableProps {
  rules: AlertRuleRead[] | undefined;
  isLoading: boolean;
}

const CONDITION_LABEL: Record<string, string> = {
  gt: ">",
  lt: "<",
  eq: "=",
  absent: "ausente",
};

export function AlertRulesTable({ rules, isLoading }: AlertRulesTableProps) {
  if (isLoading) return <Skeleton className="h-48 w-full" />;
  if (!rules || rules.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
        No hay reglas configuradas.
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Métrica</TableHead>
            <TableHead>Condición</TableHead>
            <TableHead>Duración</TableHead>
            <TableHead>Severidad</TableHead>
            <TableHead>Canales</TableHead>
            <TableHead>Activa</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rules.map((rule) => {
            const sev = SEVERITY_CONFIG[rule.severity] ?? SEVERITY_CONFIG.info;
            return (
              <TableRow key={rule.id}>
                <TableCell className="font-medium">{rule.name}</TableCell>
                <TableCell className="text-xs">
                  {METRIC_LABELS[rule.metric_type] ?? rule.metric_type}
                </TableCell>
                <TableCell className="font-mono text-xs">
                  {CONDITION_LABEL[rule.condition] ?? rule.condition} {rule.threshold}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {rule.duration_seconds > 0 ? `${rule.duration_seconds}s` : "—"}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={cn(sev.badgeClass)}>
                    {sev.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {rule.channels.map((channel) => (
                      <Badge key={channel} variant="secondary" className="text-[10px]">
                        {channel}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="text-xs">
                  {rule.is_active ? (
                    <span className="text-status-green">Sí</span>
                  ) : (
                    <span className="text-muted-foreground">No</span>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
