import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { createAlertRule, listAlertRules } from "@/api/endpoints";
import { ApiError, type AlertRuleCreate } from "@/api/types";
import { queryKeys } from "@/lib/queryKeys";

export function useAlertRules() {
  return useQuery({
    queryKey: queryKeys.alertRules,
    queryFn: listAlertRules,
    staleTime: 60_000,
  });
}

export function useCreateAlertRule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AlertRuleCreate) => createAlertRule(payload),
    onSuccess: () => {
      toast.success("Regla creada");
      queryClient.invalidateQueries({ queryKey: queryKeys.alertRules });
    },
    onError: (err) => {
      const message =
        err instanceof ApiError ? err.message : "No se pudo crear la regla";
      toast.error(message);
    },
  });
}
