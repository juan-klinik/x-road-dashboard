import { useQuery } from "@tanstack/react-query";

import { getDashboard } from "@/api/endpoints";
import { queryKeys } from "@/lib/queryKeys";

export function useDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: getDashboard,
    staleTime: 30_000,
    refetchInterval: 30_000,
  });
}
