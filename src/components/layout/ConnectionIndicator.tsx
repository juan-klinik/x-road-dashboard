import { Wifi, WifiOff } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useRealtimeStore } from "@/store/realtime";

const STATE_LABELS: Record<string, { label: string; className: string }> = {
  idle: { label: "En espera", className: "bg-status-gray" },
  connecting: { label: "Conectando…", className: "bg-status-yellow animate-pulse" },
  connected: { label: "Tiempo real activo", className: "bg-status-green" },
  reconnecting: { label: "Reconectando…", className: "bg-status-yellow animate-pulse" },
  closed: { label: "Sin conexión en tiempo real", className: "bg-status-red" },
};

export function ConnectionIndicator() {
  const { connectionStatus, lastError } = useRealtimeStore();
  const meta = STATE_LABELS[connectionStatus] ?? STATE_LABELS.idle;
  const Icon = connectionStatus === "connected" ? Wifi : WifiOff;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-2 rounded-md border bg-card px-2 py-1 text-xs"
            aria-label={meta.label}
          >
            <span className={cn("h-2 w-2 rounded-full", meta.className)} />
            <Icon className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <div className="text-xs">
            <div>{meta.label}</div>
            {lastError && (
              <div className="mt-1 text-destructive">Error: {lastError}</div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
