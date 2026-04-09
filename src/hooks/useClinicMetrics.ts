import { useQuery } from "@tanstack/react-query";

import { getClinicMetrics, type ClinicMetricsParams } from "@/api/endpoints";
import { queryKeys } from "@/lib/queryKeys";

export function useClinicMetrics(id: string | undefined, params: ClinicMetricsParams) {
  return useQuery({
    queryKey: id ? queryKeys.clinicMetrics(id, params) : ["clinicMetrics", "missing"],
    queryFn: () => getClinicMetrics(id as string, params),
    enabled: !!id,
    staleTime: 60_000,
  });
}
