"use client";

import { RealtimeClient } from "@supabase/realtime-js";
import { isLang, type Lang } from "./i18n";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Only the realtime part of Supabase, and plain requests for the rest: a third less to download and start.
export const realtime = new RealtimeClient(`${URL.replace(/^http/, "ws")}/realtime/v1`, { params: { apikey: KEY }, accessToken: async () => KEY });

function store(key: string, value?: string): string | null {
  try {
    if (value !== undefined) localStorage.setItem(key, value);
    return localStorage.getItem(key);
  } catch {
    return value ?? null;
  }
}

// Guest identity: a random id kept in this browser.
export function playerId(): string {
  const existing = store("dc.player");
  if (existing) return existing;
  return store("dc.player", crypto.randomUUID())!;
}

export function getLang(): Lang {
  const saved = store("dc.lang");
  if (isLang(saved)) return saved;
  const nav = typeof navigator !== "undefined" ? navigator.language.slice(0, 2) : "en";
  return isLang(nav) ? nav : "en";
}

export function setLang(lang: Lang) {
  store("dc.lang", lang);
}

export type Result = {
  idx: number;
  prompt: string;
  category?: string;
  input: string;
  matched: string | null;
  tier: number | null;
  points: number;
  outcome: "scored" | "no_match" | "late" | "empty" | "duplicate";
};

export type PlayState = {
  play_id: string;
  kind?: "daily" | "random";
  day: string;
  lang: Lang;
  total: number;
  score: number;
  next_idx: number | null;
  results: Result[];
};

export type OpenedPrompt = { idx: number; prompt: string; category?: string; timer_s: number; seconds_left: number };

export type SubmitResult = {
  idx: number;
  outcome: Result["outcome"];
  matched: string | null;
  tier: number | null;
  points: number;
  deep_cut_example: string | null;
  context: { tier_counts: number[]; total_answers: number; pick_share: number | null };
  state: PlayState;
};

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: KEY, Authorization: `Bearer ${KEY}` },
    body: JSON.stringify(args),
  });
  const text = await res.text();
  if (res.ok) return (text ? JSON.parse(text) : null) as T;
  let message = `error ${res.status}`;
  try {
    message = JSON.parse(text).message ?? message;
  } catch {
    /* not from the database: a proxy or an outage */
  }
  throw new Error(message);
}

export const api = {
  startDaily: (lang: Lang) => rpc<PlayState>("dc_start_daily", { p_player: playerId(), p_lang: lang }),
  startRandom: (lang: Lang, category: string | null) =>
    rpc<PlayState>("dc_start_random", { p_player: playerId(), p_lang: lang, p_category: category }),
  getPlay: (play: string) => rpc<PlayState>("dc_get_play", { p_play: play, p_player: playerId() }),
  categories: () => rpc<{ category: string; prompts: number }[]>("dc_categories", {}),
  openPrompt: (play: string, idx: number) =>
    rpc<OpenedPrompt>("dc_open_prompt", { p_play: play, p_player: playerId(), p_idx: idx }),
  submit: (play: string, idx: number, text: string) =>
    rpc<SubmitResult>("dc_submit", { p_play: play, p_player: playerId(), p_idx: idx, p_text: text }),
};

/** An answer the referee accepted after the game. */
export type SecondLook = {
  nickname: string | null;
  input: string;
  answer: string;
  tier: number;
  points: number;
  outcome: "scored" | "duplicate";
  /** The question, in the player's language and in the TV's. */
  prompt?: string;
  tv?: string | null;
};

/**
 * End of a game: the referee checks the answers that weren't on the lists and
 * fixes the scores. Never fails the game: if it can't answer in time, nothing changes.
 * It is off, and says so at once, until the referee function has a Groq key.
 */
export async function secondLook(game: { code: string } | { play: string }, waitMs = 12000): Promise<SecondLook[]> {
  try {
    const res = await fetch("/api/referee", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(game),
      signal: AbortSignal.timeout(waitMs),
    });
    if (!res.ok) return [];
  } catch {
    /* no referee this time */
  }
  return seeSecondLook(game).catch(() => []);
}

/** One answer on the owl's show. `no_match` ones were judged and turned down. */
export type Verdict = {
  nickname: string;
  input: string;
  answer: string | null;
  tier: number | null;
  points: number;
  outcome: "scored" | "duplicate" | "no_match";
  tv: string | null;
};

export const owlShow = (code: string) => rpc<Verdict[]>("dc_owl_show", { p_code: code });

/** What the referee changed, without asking it again. */
export const seeSecondLook = (game: { code: string } | { play: string }) =>
  rpc<SecondLook[]>("dc_second_look", "code" in game ? { p_code: game.code } : { p_play: game.play, p_player: playerId() });

// ---------- Party mode ----------

export type RevealRow = {
  nickname: string;
  input: string;
  matched: string | null;
  tier: number | null;
  points: number;
  outcome: Result["outcome"];
};

export type RoomState = {
  room: { code: string; status: "lobby" | "playing" | "finished"; lang: Lang; rounds_total: number };
  players: { nickname: string; lang: Lang; score: number; critter: number | null; me: boolean | null; answered: boolean }[];
  round: null | {
    id: string;
    n: number;
    revealed: boolean;
    seconds_left: number;
    timer_s: number;
    prompt: string;
    answered: number;
    reveal?: RevealRow[];
    deep_cut_example?: string | null;
    me?: { answered: boolean; input?: string; matched?: string | null; tier?: number | null; points?: number; outcome?: Result["outcome"] };
  };
};

export const party = {
  create: (lang: Lang, rounds: number) =>
    rpc<{ code: string; host_secret: string }>("dc_room_create", { p_lang: lang, p_rounds: rounds }),
  join: (code: string, nickname: string, lang: Lang) =>
    rpc<RoomState>("dc_room_join", { p_code: code, p_player: playerId(), p_nickname: nickname, p_lang: lang }),
  state: (code: string, asPlayer: boolean) =>
    rpc<RoomState>("dc_room_state", { p_code: code, p_player: asPlayer ? playerId() : null }),
  startRound: (code: string, secret: string) => rpc<RoomState>("dc_room_start_round", { p_code: code, p_secret: secret }),
  submit: (code: string, text: string) =>
    rpc<RoomState>("dc_room_submit", { p_code: code, p_player: playerId(), p_text: text }),
  reveal: (code: string, secret: string) => rpc<RoomState>("dc_room_reveal", { p_code: code, p_secret: secret }),
  pick: (code: string, critter: number) => rpc<RoomState>("dc_room_pick", { p_code: code, p_player: playerId(), p_critter: critter }),
  leave: (code: string) => rpc<void>("dc_room_leave", { p_code: code, p_player: playerId() }),
  kick: (code: string, secret: string, nickname: string) =>
    rpc<RoomState>("dc_room_kick", { p_code: code, p_secret: secret, p_nickname: nickname }),
  endRound: (code: string, secret: string) => rpc<RoomState>("dc_room_end_round", { p_code: code, p_secret: secret }),
  rematch: (code: string, secret: string) => rpc<RoomState>("dc_room_rematch", { p_code: code, p_secret: secret }),
  summary: (code: string) => rpc<PlayerSummary[]>("dc_room_summary", { p_code: code }),
};

export type PlayerSummary = {
  nickname: string;
  score: number;
  deep_cuts: number;
  shortcuts: number;
  scored: number;
  duplicates: number;
  misses: number;
  best: null | { answer: string; tier: number; points: number; prompt: string | null };
};

export function hostSecret(code: string, secret?: string) {
  return store(`dc.host.${code}`, secret);
}
