import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useCreateAlertRule } from "@/hooks/useAlertRules";
import { METRIC_LABELS } from "@/lib/constants";

const METRIC_TYPES = [
  "cpu",
  "memory",
  "disk",
  "ss_health",
  "fhir_patient",
  "fhir_ips",
  "response_time_ms",
  "opmon_requests",
  "opmon_errors",
  "global_conf_age_seconds",
  "cert_auth_days",
  "cert_sign_days",
] as const;

const schema = z.object({
  name: z.string().min(1, "Nombre obligatorio").max(120),
  metric_type: z.enum(METRIC_TYPES),
  condition: z.enum(["gt", "lt", "eq", "absent"]),
  threshold: z.coerce.number(),
  duration_seconds: z.coerce.number().int().min(0),
  severity: z.enum(["info", "warning", "critical"]),
  channels: z.array(z.enum(["email", "slack"])).min(0),
  is_active: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

export function AlertRuleForm() {
  const create = useCreateAlertRule();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      metric_type: "cpu",
      condition: "gt",
      threshold: 80,
      duration_seconds: 300,
      severity: "warning",
      channels: ["email"],
      is_active: true,
    },
  });

  const channels = watch("channels");
  const isActive = watch("is_active");

  const toggleChannel = (channel: "email" | "slack") => {
    if (channels.includes(channel)) {
      setValue(
        "channels",
        channels.filter((c) => c !== channel),
        { shouldDirty: true },
      );
    } else {
      setValue("channels", [...channels, channel], { shouldDirty: true });
    }
  };

  const onSubmit = async (values: FormValues) => {
    await create.mutateAsync(values);
    reset();
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2 space-y-0">
        <Plus className="h-4 w-4" />
        <CardTitle className="text-base">Nueva regla</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="name">Nombre</Label>
            <Input id="name" {...register("name")} placeholder="CPU alta sostenida" />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Métrica</Label>
            <Select
              defaultValue="cpu"
              onValueChange={(v) => setValue("metric_type", v as FormValues["metric_type"])}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {METRIC_TYPES.map((m) => (
                  <SelectItem key={m} value={m}>
                    {METRIC_LABELS[m] ?? m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Condición</Label>
            <Select
              defaultValue="gt"
              onValueChange={(v) => setValue("condition", v as FormValues["condition"])}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gt">Mayor que (&gt;)</SelectItem>
                <SelectItem value="lt">Menor que (&lt;)</SelectItem>
                <SelectItem value="eq">Igual a (=)</SelectItem>
                <SelectItem value="absent">Ausente</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="threshold">Umbral</Label>
            <Input
              id="threshold"
              type="number"
              step="any"
              {...register("threshold")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="duration_seconds">Duración (s)</Label>
            <Input
              id="duration_seconds"
              type="number"
              {...register("duration_seconds")}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Severidad</Label>
            <Select
              defaultValue="warning"
              onValueChange={(v) => setValue("severity", v as FormValues["severity"])}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="info">Info</SelectItem>
                <SelectItem value="warning">Advertencia</SelectItem>
                <SelectItem value="critical">Crítica</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Canales</Label>
            <div className="flex items-center gap-3 pt-2 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={channels.includes("email")}
                  onChange={() => toggleChannel("email")}
                />
                Email
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={channels.includes("slack")}
                  onChange={() => toggleChannel("slack")}
                />
                Slack
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between md:col-span-2">
            <Label htmlFor="is_active" className="flex items-center gap-2">
              Regla activa
            </Label>
            <Switch
              id="is_active"
              checked={isActive}
              onCheckedChange={(checked) => setValue("is_active", checked)}
            />
          </div>

          <div className="md:col-span-2">
            <Button type="submit" disabled={create.isPending}>
              {create.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Crear regla
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
