import { useEffect, useRef, useCallback } from "react";
import { useSessionStore, FramePayload } from "@/lib/store";
import { createSessionWS } from "@/lib/api";

export function useSessionWS(sessionId: string | null) {
  const wsRef     = useRef<WebSocket | null>(null);
  const updateFrame = useSessionStore((s) => s.updateFrame);

  const connect = useCallback(() => {
    if (!sessionId) return;
    const ws = createSessionWS(sessionId);
    wsRef.current = ws;

    ws.onopen = () => console.log("[Mirage WS] connected");
    ws.onclose = () => console.log("[Mirage WS] disconnected");
    ws.onerror = (e) => console.error("[Mirage WS] error", e);

    ws.onmessage = (event) => {
      try {
        const data: FramePayload = JSON.parse(event.data);
        updateFrame(data);
      } catch (_) {}
    };
  }, [sessionId, updateFrame]);

  const disconnect = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
  }, []);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return { disconnect };
}
