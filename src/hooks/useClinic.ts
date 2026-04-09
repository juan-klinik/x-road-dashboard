import { useQuery } from "@tanstack/react-query";

import { getClinic } from "@/api/endpoints";
import { queryKeys } from "@/lib/queryKeys";

export function useClinic(id: string | undefined) {
  return useQuery({
    queryKey: id ? queryKeys.clinic(id) : ["clinic", "missing"],
    queryFn: () => getClinic(id as string),
    enabled: !!id,
    staleTime: 60_000,
  });
}
