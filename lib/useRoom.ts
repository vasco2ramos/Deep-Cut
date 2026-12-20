"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { party, supabase, type RoomState } from "./client";

/**
 * Keeps a room's state fresh. Any client that changes the room calls `ping()`,
 * which broadcasts on the room's Realtime channel so everyone refetches at once.
 * Polling every 2 s covers dropped messages.
 */
export function useRoom(code: string | null, asPlayer: boolean) {
  const [state, setState] = useState<RoomState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deadline, setDeadline] = useState(0);
  const roundRef = useRef<string | null>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const apply = useCallback((s: RoomState) => {
    setState(s);
    setError(null);
    if (s.round && !s.round.revealed) {
      const next = Date.now() + s.round.seconds_left * 1000;
      // Keep the deadline stable within a round unless it drifts by more than a second.
      setDeadline((d) => (roundRef.current !== s.round!.id || Math.abs(d - next) > 1000 ? next : d));
      roundRef.current = s.round.id;
    }
  }, []);

  const refresh = useCallback(async () => {
    if (!code) return;
    try {
      apply(await party.state(code, asPlayer));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [code, asPlayer, apply]);

  const ping = useCallback(() => {
    channelRef.current?.send({ type: "broadcast", event: "sync", payload: {} });
  }, []);

  useEffect(() => {
    if (!code) return;
    refresh();
    const ch = supabase
      .channel(`room:${code}`)
      .on("broadcast", { event: "sync" }, () => refresh())
      .subscribe();
    channelRef.current = ch;
    const id = setInterval(refresh, 2000);
    return () => {
      clearInterval(id);
      supabase.removeChannel(ch);
      channelRef.current = null;
    };
  }, [code, refresh]);

  return { state, error, deadline, refresh, apply, ping };
}
