import { Badge } from "@/components/ui/badge";
import { STATUS_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ClinicStatus } from "@/api/types";

interface StatusBadgeProps {
  status: ClinicStatus;
  className?: string;
  showDot?: boolean;
}

export function StatusBadge({ status, className, showDot = true }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5 font-medium", config.badgeClass, className)}
    >
      {showDot && (
        <span
          className={cn("h-2 w-2 rounded-full", config.dotClass)}
          aria-hidden
        />
      )}
      {config.label}
    </Badge>
  );
}
