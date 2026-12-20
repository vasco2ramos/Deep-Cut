"use client";

import { createClient } from "@supabase/supabase-js";
import { isLang, type Lang } from "./i18n";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { persistSession: false } },
);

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
  input: string;
  matched: string | null;
  tier: number | null;
  points: number;
  outcome: "scored" | "no_match" | "late" | "empty" | "duplicate";
};

export type PlayState = {
  play_id: string;
  day: string;
  lang: Lang;
  total: number;
  score: number;
  next_idx: number | null;
  results: Result[];
};

export type OpenedPrompt = { idx: number; prompt: string; timer_s: number; seconds_left: number };

export type SubmitResult = {
  idx: number;
  outcome: Result["outcome"];
  matched: string | null;
  tier: number | null;
  points: number;
  deep_cut_example: string | null;
  state: PlayState;
};

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
}

export const api = {
  startDaily: (lang: Lang) => rpc<PlayState>("dc_start_daily", { p_player: playerId(), p_lang: lang }),
  openPrompt: (play: string, idx: number) =>
    rpc<OpenedPrompt>("dc_open_prompt", { p_play: play, p_player: playerId(), p_idx: idx }),
  submit: (play: string, idx: number, text: string) =>
    rpc<SubmitResult>("dc_submit", { p_play: play, p_player: playerId(), p_idx: idx, p_text: text }),
};
