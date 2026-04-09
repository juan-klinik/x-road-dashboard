/**
 * Persistent WebSocket connection that pipes server-sent events into the
 * React Query cache.
 *
 * Strategy:
 *   - One connection per authenticated session, mounted from `AppLayout`.
 *   - Reconnects with exponential backoff (1s → 30s).
 *   - Re-creates the socket whenever the access token changes (after refresh)
 *     or the network comes back online.
 *   - Server messages are JSON without an envelope. We treat any non-`ping`
 *     message as a hint to refetch the affected slices.
 */
import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { getApiBaseUrl } from "@/api/client";
import { useAuthStore } from "@/store/auth";
import { useRealtimeStore } from "@/store/realtime";
import { queryKeys } from "@/lib/queryKeys";
import type { WsMessage } from "@/api/types";

const INITIAL_BACKOFF_MS = 1_000;
const MAX_BACKOFF_MS = 30_000;

function buildWsUrl(token: string): string {
  const base = getApiBaseUrl();
  if (base) {
    // Absolute base — convert http(s) → ws(s).
    return `${base.replace(/^http/, "ws")}/api/v1/ws/dashboard?token=${encodeURIComponent(token)}`;
  }
  if (typeof window === "undefined") return "";
  const proto = window.location.protocol === "https:" ? "wss" : "ws";
  return `${proto}://${window.location.host}/api/v1/ws/dashboard?token=${encodeURIComponent(token)}`;
}

export function useWebSocket() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const queryClient = useQueryClient();
  const setStatus = useRealtimeStore((state) => state.setStatus);
  const recordEvent = useRealtimeStore((state) => state.recordEvent);
  const setError = useRealtimeStore((state) => state.setError);

  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const backoffRef = useRef(INITIAL_BACKOFF_MS);
  const cancelledRef = useRef(false);

  useEffect(() => {
    if (!accessToken) {
      setStatus("idle");
      return;
    }

    cancelledRef.current = false;

    const handleEvent = (msg: WsMessage) => {
      if (!msg || msg.type === "ping") return;
      recordEvent();
      // Most events affect the dashboard. Be aggressive but bounded.
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      if (msg.type?.startsWith("alert.")) {
        queryClient.invalidateQueries({ queryKey: ["alerts"] });
      }
      if (msg.type?.startsWith("certificate.") || msg.type === "alert.created") {
        queryClient.invalidateQueries({ queryKey: queryKeys.certificates });
      }
    };

    const connect = () => {
      if (cancelledRef.current) return;
      try {
        setStatus(socketRef.current ? "reconnecting" : "connecting");
        const url = buildWsUrl(accessToken);
        const ws = new WebSocket(url);
        socketRef.current = ws;

        ws.onopen = () => {
          backoffRef.current = INITIAL_BACKOFF_MS;
          setStatus("connected");
          setError(null);
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data) as WsMessage;
            handleEvent(data);
          } catch (err) {
            // Non-JSON payloads are unexpected; surface but don't crash.
            console.warn("ws: failed to parse message", err);
          }
        };

        ws.onerror = () => {
          setError("Conexión en tiempo real interrumpida");
        };

        ws.onclose = () => {
          if (cancelledRef.current) {
            setStatus("closed");
            return;
          }
          setStatus("reconnecting");
          const delay = backoffRef.current;
          backoffRef.current = Math.min(backoffRef.current * 2, MAX_BACKOFF_MS);
          reconnectTimerRef.current = window.setTimeout(connect, delay);
        };
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error desconocido");
        const delay = backoffRef.current;
        backoffRef.current = Math.min(backoffRef.current * 2, MAX_BACKOFF_MS);
        reconnectTimerRef.current = window.setTimeout(connect, delay);
      }
    };

    const handleOnline = () => {
      backoffRef.current = INITIAL_BACKOFF_MS;
      if (socketRef.current?.readyState !== WebSocket.OPEN) {
        if (reconnectTimerRef.current) {
          window.clearTimeout(reconnectTimerRef.current);
          reconnectTimerRef.current = null;
        }
        connect();
      }
    };

    window.addEventListener("online", handleOnline);
    connect();

    return () => {
      cancelledRef.current = true;
      window.removeEventListener("online", handleOnline);
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      if (socketRef.current) {
        socketRef.current.onclose = null;
        socketRef.current.close();
        socketRef.current = null;
      }
      setStatus("closed");
    };
  }, [accessToken, queryClient, setStatus, recordEvent, setError]);
}
