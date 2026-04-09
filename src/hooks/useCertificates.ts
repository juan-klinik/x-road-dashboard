import { useQuery } from "@tanstack/react-query";

import { listCertificates } from "@/api/endpoints";
import { queryKeys } from "@/lib/queryKeys";

export function useCertificates() {
  return useQuery({
    queryKey: queryKeys.certificates,
    queryFn: listCertificates,
    staleTime: 60_000,
  });
}
