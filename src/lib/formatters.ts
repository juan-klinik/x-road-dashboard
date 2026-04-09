import { format, formatDistanceToNowStrict } from "date-fns";
import { es } from "date-fns/locale";

export function formatRelativeTime(input: string | Date | null | undefined): string {
  if (!input) return "—";
  try {
    const date = typeof input === "string" ? new Date(input) : input;
    if (Number.isNaN(date.getTime())) return "—";
    return `hace ${formatDistanceToNowStrict(date, { locale: es })}`;
  } catch {
    return "—";
  }
}

export function formatDateTime(input: string | Date | null | undefined): string {
  if (!input) return "—";
  try {
    const date = typeof input === "string" ? new Date(input) : input;
    if (Number.isNaN(date.getTime())) return "—";
    return format(date, "dd/MM/yyyy HH:mm", { locale: es });
  } catch {
    return "—";
  }
}

export function formatDate(input: string | Date | null | undefined): string {
  if (!input) return "—";
  try {
    const date = typeof input === "string" ? new Date(input) : input;
    if (Number.isNaN(date.getTime())) return "—";
    return format(date, "dd/MM/yyyy", { locale: es });
  } catch {
    return "—";
  }
}

export function formatPercent(value: number | null | undefined, fractionDigits = 0): string {
  if (value == null || Number.isNaN(value)) return "—";
  return `${value.toFixed(fractionDigits)} %`;
}

export function formatBytes(bytes: number | null | undefined): string {
  if (bytes == null || Number.isNaN(bytes)) return "—";
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const idx = Math.min(Math.floor(Math.log(Math.abs(bytes)) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, idx);
  return `${value.toFixed(value >= 100 ? 0 : 1)} ${units[idx]}`;
}

export function formatDuration(seconds: number | null | undefined): string {
  if (seconds == null || Number.isNaN(seconds)) return "—";
  if (seconds < 60) return `${Math.round(seconds)} s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
  if (seconds < 86400) return `${(seconds / 3600).toFixed(1)} h`;
  return `${(seconds / 86400).toFixed(1)} d`;
}

export function formatNumber(value: number | null | undefined, fractionDigits = 0): string {
  if (value == null || Number.isNaN(value)) return "—";
  return new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatMs(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "—";
  if (value >= 1000) return `${(value / 1000).toFixed(2)} s`;
  return `${Math.round(value)} ms`;
}
