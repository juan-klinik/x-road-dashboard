import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { subHours } from "date-fns";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";
import { Skeleton } from "@/components/ui/skeleton";
import { useClinicMetrics } from "@/hooks/useClinicMetrics";
import { METRIC_LABELS, METRIC_OPTIONS, TIME_RANGES } from "@/lib/constants";
import type { TimeRangeValue } from "@/lib/constants";
import { formatDateTime, formatMs, formatNumber, formatPercent } from "@/lib/formatters";

interface MetricsChartProps {
  clinicId: string;
}

function formatValue(metric: string, value: number): string {
  if (["cpu", "memory", "disk", "ss_health", "fhir_patient", "fhir_ips"].includes(metric)) {
    return formatPercent(value, 1);
  }
  if (metric === "response_time_ms") return formatMs(value);
  if (metric === "global_conf_age_seconds") return `${formatNumber(value)} s`;
  return formatNumber(value, 2);
}

export function MetricsChart({ clinicId }: MetricsChartProps) {
  const [metric, setMetric] = useState<string>("cpu");
  const [range, setRange] = useState<TimeRangeValue>("24h");

  const { from, to } = useMemo(() => {
    const rangeConfig = TIME_RANGES.find((r) => r.value === range)!;
    const now = new Date();
    return {
      from: subHours(now, rangeConfig.hours).toISOString(),
      to: now.toISOString(),
    };
  }, [range]);

  const { data, isLoading } = useClinicMetrics(clinicId, {
    type: metric,
    from,
    to,
    limit: 5000,
  });

  const chartData = useMemo(
    () =>
      (data ?? []).map((m) => ({
        timestamp: new Date(m.time).getTime(),
        value: m.value,
      })),
    [data],
  );

  const stats = useMemo(() => {
    if (chartData.length === 0) return null;
    const values = chartData.map((d) => d.value).sort((a, b) => a - b);
    const p = (q: number) => values[Math.min(values.length - 1, Math.floor(values.length * q))];
    return {
      min: values[0],
      max: values[values.length - 1],
      p50: p(0.5),
      p95: p(0.95),
    };
  }, [chartData]);

  return (
    <Card>
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle>Métricas históricas</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={metric} onValueChange={setMetric}>
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {METRIC_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ToggleGroup
              type="single"
              value={range}
              onValueChange={(value) => value && setRange(value as TimeRangeValue)}
              size="sm"
            >
              {TIME_RANGES.map((r) => (
                <ToggleGroupItem key={r.value} value={r.value}>
                  {r.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-72 w-full" />
        ) : chartData.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
            Sin datos para el rango seleccionado.
          </div>
        ) : (
          <>
            <div className="h-72 w-full">
              <ResponsiveContainer>
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="metricGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="timestamp"
                    type="number"
                    domain={["dataMin", "dataMax"]}
                    tickFormatter={(t) => formatDateTime(new Date(t))}
                    fontSize={11}
                    minTickGap={60}
                  />
                  <YAxis fontSize={11} width={50} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 6,
                      fontSize: 12,
                    }}
                    labelFormatter={(t) => formatDateTime(new Date(t as number))}
                    formatter={(value: number) => [
                      formatValue(metric, value),
                      METRIC_LABELS[metric] ?? metric,
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="hsl(var(--primary))"
                    fill="url(#metricGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            {stats && (
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                <Stat label="Mínimo" value={formatValue(metric, stats.min)} />
                <Stat label="Máximo" value={formatValue(metric, stats.max)} />
                <Stat label="p50" value={formatValue(metric, stats.p50)} />
                <Stat label="p95" value={formatValue(metric, stats.p95)} />
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border p-2">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
