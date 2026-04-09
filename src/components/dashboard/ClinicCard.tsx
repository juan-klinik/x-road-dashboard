import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  HardDrive,
  MemoryStick,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "./StatusBadge";
import {
  fhirEndpointStatus,
  getNumericMetric,
  securityServerOk,
} from "@/lib/dashboard";
import { formatPercent, formatRelativeTime } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { CertificateSummary, DashboardClinic } from "@/api/types";

interface ClinicCardProps {
  clinic: DashboardClinic;
}

function progressTone(value: number | null): string {
  if (value == null) return "bg-status-gray";
  if (value >= 95) return "bg-status-red";
  if (value >= 85) return "bg-status-yellow";
  return "bg-status-green";
}

function certBadgeTone(days: number): string {
  if (days <= 7) return "border-status-red/40 text-status-red bg-status-red/10";
  if (days <= 30) return "border-status-yellow/40 text-status-yellow bg-status-yellow/10";
  return "border-status-green/40 text-status-green bg-status-green/10";
}

function findCert(certs: CertificateSummary[], type: "auth" | "sign") {
  return certs.find((cert) => cert.cert_type === type);
}

export function ClinicCard({ clinic }: ClinicCardProps) {
  const navigate = useNavigate();
  const cpu = getNumericMetric(clinic, "cpu");
  const memory = getNumericMetric(clinic, "memory");
  const disk = getNumericMetric(clinic, "disk");
  const ssOk = securityServerOk(clinic);
  const fhirPatient = fhirEndpointStatus(clinic, "patient");
  const fhirIps = fhirEndpointStatus(clinic, "ips");
  const certAuth = findCert(clinic.certificates, "auth");
  const certSign = findCert(clinic.certificates, "sign");

  return (
    <Card
      role="link"
      tabIndex={0}
      onClick={() => navigate(`/clinics/${clinic.id}`)}
      onKeyDown={(e) => {
        if (e.key === "Enter") navigate(`/clinics/${clinic.id}`);
      }}
      className="cursor-pointer transition-all hover:border-primary/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <CardHeader className="space-y-2 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="truncate text-base">{clinic.name}</CardTitle>
            <p className="truncate text-xs text-muted-foreground">{clinic.location}</p>
          </div>
          <StatusBadge status={clinic.status} />
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span>{formatRelativeTime(clinic.last_seen)}</span>
          {clinic.active_alerts > 0 && (
            <Badge variant="outline" className="ml-auto gap-1">
              <AlertCircle className="h-3 w-3" />
              {clinic.active_alerts}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <MetricBar icon={Cpu} label="CPU" value={cpu} tone={progressTone(cpu)} />
          <MetricBar
            icon={MemoryStick}
            label="Memoria"
            value={memory}
            tone={progressTone(memory)}
          />
          <MetricBar icon={HardDrive} label="Disco" value={disk} tone={progressTone(disk)} />
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <ServiceLine ok={ssOk} label="Security Server" />
          <ServiceLine ok={fhirPatient.ok} label="FHIR Patient" />
          <ServiceLine ok={fhirIps.ok} label="FHIR IPS" />
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t pt-3">
          <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Certificados:</span>
          {certAuth && (
            <Badge variant="outline" className={cn("text-[10px]", certBadgeTone(certAuth.days_until_expiry))}>
              auth {certAuth.days_until_expiry}d
            </Badge>
          )}
          {certSign && (
            <Badge variant="outline" className={cn("text-[10px]", certBadgeTone(certSign.days_until_expiry))}>
              sign {certSign.days_until_expiry}d
            </Badge>
          )}
          {clinic.certificates.length === 0 && (
            <span className="text-[10px] text-muted-foreground">sin datos</span>
          )}
          <ArrowRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
        </div>
      </CardContent>
    </Card>
  );
}

interface MetricBarProps {
  icon: typeof Cpu;
  label: string;
  value: number | null;
  tone: string;
}

function MetricBar({ icon: Icon, label, value, tone }: MetricBarProps) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <Icon className="h-3 w-3" />
          {label}
        </span>
        <span className="font-medium">{formatPercent(value)}</span>
      </div>
      <Progress value={value ?? 0} indicatorClassName={tone} className="h-1.5" />
    </div>
  );
}

function ServiceLine({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      {ok ? (
        <CheckCircle2 className="h-3.5 w-3.5 text-status-green" />
      ) : (
        <XCircle className="h-3.5 w-3.5 text-status-red" />
      )}
      <span className="truncate">{label}</span>
    </span>
  );
}
