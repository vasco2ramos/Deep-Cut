"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/realtime-js";
import { party, type RoomState } from "./client";

/** Everything except the clock, so a poll that brings no news doesn't re-render the screen. */
const fingerprint = (s: RoomState) => JSON.stringify({ ...s, round: s.round && { ...s.round, seconds_left: 0 } });

/**
 * Keeps a room's state fresh. Any client that changes the room calls `ping()`,
 * which broadcasts on the room's Realtime channel so everyone refetches at once.
 * Polling covers dropped messages: every 2 s without a connection, less often with one.
 */
export function useRoom(code: string | null, asPlayer: boolean) {
  const [state, setState] = useState<RoomState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deadline, setDeadline] = useState(0);
  const [finale, setFinale] = useState(false);
  const roundRef = useRef<string | null>(null);
  const printRef = useRef("");
  const channelRef = useRef<RealtimeChannel | null>(null);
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

  // One request at a time. News that comes in meanwhile is covered by one more at the end,
  // so twelve answers at once don't make every device fetch twelve times.
  const busy = useRef(false);
  const again = useRef(false);
  const refresh = useCallback(async () => {
    if (!code) return;
    again.current = true;
    if (busy.current) return;
    busy.current = true;
    while (again.current) {
      again.current = false;
      const n = ++issued.current;
      try {
        commit(await party.state(code, asPlayer), n);
      } catch (e) {
        setError((e as Error).message);
      }
    }
    busy.current = false;
  }, [code, asPlayer, commit]);

  // What was sent before the connection was up goes out as soon as it is.
  const waiting = useRef(new Set<string>());
  const send = useCallback((event: string) => {
    if (channelRef.current) channelRef.current.send({ type: "broadcast", event, payload: {} });
    else waiting.current.add(event);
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
    let on = true;
    let connected = false;
    let close = () => {};
    refresh();
    import("./realtime")
      .then(({ realtime }) => {
        if (!on) return;
        const ch = realtime
          .channel(`room:${code}`)
          .on("broadcast", { event: "sync" }, () => refresh())
          .on("broadcast", { event: "finale" }, () => {
            setFinale(true);
            raiseCurtain();
          })
          .subscribe((status) => {
            connected = status === "SUBSCRIBED";
            if (!connected || !on) return;
            channelRef.current = ch;
            waiting.current.forEach(send);
            waiting.current.clear();
            refresh(); // whatever happened while connecting
          });
        close = () => realtime.removeChannel(ch);
      })
      .catch(() => {}); // no live connection: polling carries the game

    let id: ReturnType<typeof setTimeout>;
    const poll = () => {
      // A phone in a pocket needn't ask; it catches up when it wakes.
      if (!asPlayer || document.visibilityState === "visible") refresh();
      id = setTimeout(poll, !connected ? 2000 : asPlayer ? 5000 : 3000);
    };
    id = setTimeout(poll, 2000);
    const wake = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", wake);
    return () => {
      on = false;
      clearTimeout(id);
      document.removeEventListener("visibilitychange", wake);
      close();
      channelRef.current = null;
    };
  }, [code, asPlayer, refresh, raiseCurtain, send]);

  return { state, error, deadline, finale, apply, ping, announceFinale, raiseCurtain };
}
