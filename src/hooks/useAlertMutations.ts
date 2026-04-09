import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { patchAlert } from "@/api/endpoints";
import { ApiError, type AlertRead } from "@/api/types";
import { queryKeys } from "@/lib/queryKeys";

interface OptimisticContext {
  previous: Array<[unknown, AlertRead[] | undefined]>;
}

function applyStatus(alert: AlertRead, status: "acknowledged" | "resolved"): AlertRead {
  const now = new Date().toISOString();
  return {
    ...alert,
    status,
    acknowledged_at: alert.acknowledged_at ?? now,
    resolved_at: status === "resolved" ? now : alert.resolved_at,
  };
}

function useAlertStatusMutation(targetStatus: "acknowledged" | "resolved") {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => patchAlert(id, { status: targetStatus }),
    onMutate: async (id: string): Promise<OptimisticContext> => {
      await queryClient.cancelQueries({ queryKey: ["alerts"] });
      const previous: Array<[unknown, AlertRead[] | undefined]> = [];
      queryClient
        .getQueriesData<AlertRead[]>({ queryKey: ["alerts"] })
        .forEach(([key, value]) => {
          previous.push([key, value]);
          if (value) {
            queryClient.setQueryData<AlertRead[]>(
              key as readonly unknown[],
              value.map((alert) => (alert.id === id ? applyStatus(alert, targetStatus) : alert)),
            );
          }
        });
      return { previous };
    },
    onError: (err, _id, context) => {
      context?.previous.forEach(([key, value]) => {
        queryClient.setQueryData(key as readonly unknown[], value);
      });
      const message = err instanceof ApiError ? err.message : "No se pudo actualizar la alerta";
      toast.error(message);
    },
    onSuccess: () => {
      toast.success(
        targetStatus === "acknowledged"
          ? "Alerta marcada como reconocida"
          : "Alerta marcada como resuelta",
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

export const useAcknowledgeAlert = () => useAlertStatusMutation("acknowledged");
export const useResolveAlert = () => useAlertStatusMutation("resolved");
