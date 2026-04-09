import { create } from "zustand";

export type ConnectionStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "closed";

interface RealtimeState {
  connectionStatus: ConnectionStatus;
  lastEventAt: number | null;
  lastError: string | null;
  setStatus: (status: ConnectionStatus) => void;
  recordEvent: () => void;
  setError: (error: string | null) => void;
}

export const useRealtimeStore = create<RealtimeState>((set) => ({
  connectionStatus: "idle",
  lastEventAt: null,
  lastError: null,
  setStatus: (connectionStatus) => set({ connectionStatus }),
  recordEvent: () => set({ lastEventAt: Date.now(), lastError: null }),
  setError: (lastError) => set({ lastError }),
}));
