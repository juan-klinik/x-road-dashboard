import { useQuery } from "@tanstack/react-query";

import { listAlerts, type AlertFilters } from "@/api/endpoints";
import { queryKeys } from "@/lib/queryKeys";

export function useAlerts(filters: AlertFilters = {}) {
  return useQuery({
    queryKey: queryKeys.alerts(filters),
    queryFn: () => listAlerts(filters),
    staleTime: 30_000,
  });
}
