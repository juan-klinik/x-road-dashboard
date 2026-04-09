import { useQuery } from "@tanstack/react-query";

import { listClinics } from "@/api/endpoints";
import { queryKeys } from "@/lib/queryKeys";

export function useClinics() {
  return useQuery({
    queryKey: queryKeys.clinics,
    queryFn: listClinics,
    staleTime: 5 * 60_000,
  });
}
