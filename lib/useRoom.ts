"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { party, realtime, type RoomState } from "./client";

/** Everything except the clock, so a poll that brings no news doesn't re-render the screen. */
const fingerprint = (s: RoomState) => JSON.stringify({ ...s, round: s.round && { ...s.round, seconds_left: 0 } });

/**
 * Keeps a room's state fresh. Any client that changes the room calls `ping()`,
 * which broadcasts on the room's Realtime channel so everyone refetches at once.
 * Polling every 2 s covers dropped messages.
 */
export function useRoom(code: string | null, asPlayer: boolean) {
  const [state, setState] = useState<RoomState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deadline, setDeadline] = useState(0);
  const [finale, setFinale] = useState(false);
  const roundRef = useRef<string | null>(null);
  const printRef = useRef("");
  const channelRef = useRef<ReturnType<typeof realtime.channel> | null>(null);
  // Requests are numbered so a slow poll can't overwrite something newer.
  const issued = useRef(0);
  const applied = useRef(0);

  // The referee may fix scores while the last round is still playing out on the TV.
  // Hold the game as it ended until the finale, so the owl gets to break the news.
  const ended = useRef(false);
  const curtain = useRef(false);

  const commit = useCallback((s: RoomState, n: number) => {
    if (n < applied.current) return;
    applied.current = n;
    setError(null);
    const over = s.room.status === "finished";
    if (over && ended.current && !curtain.current) return;
    ended.current = over;
    if (!over) curtain.current = false;
    const print = fingerprint(s);
    if (print !== printRef.current) {
      printRef.current = print;
      setState(s);
    }
    if (s.room.status !== "finished") setFinale(false); // a rematch started
    if (s.round && !s.round.revealed) {
      const next = Date.now() + s.round.seconds_left * 1000;
      const sameRound = roundRef.current === s.round.id;
      roundRef.current = s.round.id;
      // Keep the deadline stable within a round unless it drifts by more than a second.
      setDeadline((d) => (sameRound && Math.abs(d - next) <= 1000 ? d : next));
    }
  }, []);

  /** Use the state returned by an action. It is newer than any poll already in flight. */
  const apply = useCallback((s: RoomState) => commit(s, ++issued.current), [commit]);

  const refresh = useCallback(async () => {
    if (!code) return;
    const n = ++issued.current;
    try {
      commit(await party.state(code, asPlayer), n);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [code, asPlayer, commit]);

  const send = useCallback((event: string) => {
    channelRef.current?.send({ type: "broadcast", event, payload: {} });
  }, []);
  const ping = useCallback(() => send("sync"), [send]);
  /** TV only: tells the phones the finale is on screen. */
  const announceFinale = useCallback(() => send("finale"), [send]);

  /** The finale is on screen: show the final scores. */
  const raiseCurtain = useCallback(() => {
    if (curtain.current) return;
    curtain.current = true;
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!code) return;
    refresh();
    const ch = realtime
      .channel(`room:${code}`)
      .on("broadcast", { event: "sync" }, () => refresh())
      .on("broadcast", { event: "finale" }, () => {
        setFinale(true);
        raiseCurtain();
      })
      .subscribe();
    channelRef.current = ch;
    const id = setInterval(refresh, 2000);
    // Phones pause timers when locked, so catch up as soon as they wake.
    const wake = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", wake);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", wake);
      realtime.removeChannel(ch);
      channelRef.current = null;
    };
  }, [code, refresh, raiseCurtain]);

  return { state, error, deadline, finale, apply, ping, announceFinale, raiseCurtain };
}
