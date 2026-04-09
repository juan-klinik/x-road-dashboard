import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useClinics } from "@/hooks/useClinics";

export interface AlertFiltersValue {
  status?: string;
  severity?: string;
  clinic_id?: string;
}

interface AlertsFiltersProps {
  value: AlertFiltersValue;
  onChange: (value: AlertFiltersValue) => void;
}

const ANY = "__any__";

export function AlertsFilters({ value, onChange }: AlertsFiltersProps) {
  const clinics = useClinics();

  const update = (key: keyof AlertFiltersValue, raw: string) => {
    onChange({ ...value, [key]: raw === ANY ? undefined : raw });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={value.status ?? ANY} onValueChange={(v) => update("status", v)}>
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Estado" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>Todos los estados</SelectItem>
          <SelectItem value="active">Activas</SelectItem>
          <SelectItem value="acknowledged">Reconocidas</SelectItem>
          <SelectItem value="resolved">Resueltas</SelectItem>
        </SelectContent>
      </Select>

      <Select value={value.severity ?? ANY} onValueChange={(v) => update("severity", v)}>
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Severidad" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>Toda severidad</SelectItem>
          <SelectItem value="critical">Crítica</SelectItem>
          <SelectItem value="warning">Advertencia</SelectItem>
          <SelectItem value="info">Info</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={value.clinic_id ?? ANY}
        onValueChange={(v) => update("clinic_id", v)}
      >
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Clínica" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>Todas las clínicas</SelectItem>
          {clinics.data?.map((clinic) => (
            <SelectItem key={clinic.id} value={clinic.id}>
              {clinic.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
