"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Confetti, CountUp, TierBars, TimerRing, WordReveal, tierColor } from "@/components/anim";
import { CategoryIcon, RouteSign } from "@/components/icons";
import { Journey } from "@/components/Journey";
import { LogoMark } from "@/components/Logo";
import { api, getLang, type OpenedPrompt, type PlayState, type SubmitResult } from "@/lib/client";
import { T, TIER_POINTS, type Lang } from "@/lib/i18n";
import { sound } from "@/lib/audio";
import { SoundToggle } from "@/components/SoundToggle";

type Dict = (typeof T)[Lang];
type Mode = "daily" | "random";

type Phase =
  | { kind: "loading" }
  | { kind: "ready"; state: PlayState }
  | { kind: "playing"; state: PlayState; prompt: OpenedPrompt; deadline: number }
  | { kind: "answered"; state: PlayState; result: SubmitResult; prompt: OpenedPrompt }
  | { kind: "done"; state: PlayState }
  | { kind: "error"; message: string };

const page = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.2, 0.8, 0.2, 1] as const } },
  exit: { opacity: 0, y: -16, transition: { duration: 0.2 } },
};

const TRIP_KEY = "dc.trip";
function tripStore(value?: string | null) {
  try {
    if (value === null) sessionStorage.removeItem(TRIP_KEY);
    else if (value !== undefined) sessionStorage.setItem(TRIP_KEY, value);
    return sessionStorage.getItem(TRIP_KEY);
  } catch {
    return null;
  }
}

export function Game({ mode, category }: { mode: Mode; category?: string | null }) {
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });
  const [lang, setLang] = useState<Lang>("en");
  const t = T[lang];

  const show = useCallback((state: PlayState) => {
    setLang(state.lang);
    setPhase(state.next_idx === null ? { kind: "done", state } : { kind: "ready", state });
  }, []);

  const load = useCallback(
    async (fresh = false) => {
      setPhase({ kind: "loading" });
      try {
        if (mode === "daily") return show(await api.startDaily(getLang()));
        const saved = fresh ? null : tripStore();
        if (saved) {
          try {
            const s = await api.getPlay(saved);
            if (s.next_idx !== null) return show(s);
          } catch {
            /* start a new one */
          }
        }
        const s = await api.startRandom(getLang(), category ?? null);
        tripStore(s.play_id);
        show(s);
      } catch (e) {
        setPhase({ kind: "error", message: (e as Error).message });
      }
    },
    [mode, category, show],
  );

  useEffect(() => {
    setLang(getLang());
    load();
  }, [load]);

  useEffect(() => {
    if (phase.kind === "answered") sound?.music("reveal");
    if (phase.kind === "done") sound?.music("lobby");
    if (phase.kind === "ready" && phase.state.next_idx && phase.state.next_idx > 0) sound?.music("round");
  }, [phase.kind]);
  useEffect(() => () => sound?.music("off"), []);

  async function open(state: PlayState) {
    sound.unlock();
    sound.music("round");
    try {
      const prompt = await api.openPrompt(state.play_id, state.next_idx!);
      setPhase({ kind: "playing", state, prompt, deadline: Date.now() + prompt.seconds_left * 1000 });
    } catch (e) {
      if ((e as Error).message.includes("already_answered")) return load();
      setPhase({ kind: "error", message: (e as Error).message });
    }
  }

  async function submit(state: PlayState, prompt: OpenedPrompt, text: string) {
    try {
      const result = await api.submit(state.play_id, prompt.idx, text);
      sound?.outcome(result.outcome, result.tier);
      if ((result.tier ?? 0) >= 3 && result.outcome === "scored") setTimeout(() => sound?.whoosh(), 450);
      setPhase({ kind: "answered", state: result.state, result, prompt });
    } catch (e) {
      if ((e as Error).message.includes("already_answered")) return load();
      setPhase({ kind: "error", message: (e as Error).message });
    }
  }

  function next(state: PlayState) {
    setPhase(state.next_idx === null ? { kind: "done", state } : { kind: "ready", state });
  }

  const state = "state" in phase ? phase.state : null;
  const max = (state?.total ?? 7) * TIER_POINTS[4];
  const lastTier = state?.results.at(-1)?.tier ?? null;
  const key =
    phase.kind === "playing" ? `p${phase.prompt.idx}` : phase.kind === "answered" ? `a${phase.result.idx}` : phase.kind;
  const title = mode === "daily" ? t.todaysTrip : category ? `${t.randomTrip} · ${t.categories[category] ?? category}` : t.randomTrip;

  return (
    <>
      <div className="row">
        <Link href="/" aria-label={t.home} style={{ display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
          <LogoMark size={34} />
          <span className="muted small">← {t.home}</span>
        </Link>
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="small" style={{ fontWeight: 800 }}>{title}</span>
          <SoundToggle size={36} />
        </span>
      </div>

      {state && (
        <div className="panel" style={{ padding: "10px 12px 6px", gap: 4 }}>
          <div className="row small">
            <span className="muted">{t.ready(Math.min((state.next_idx ?? state.total - 1) + 1, state.total), state.total)}</span>
            <strong style={{ fontSize: 18 }}>
              <CountUp value={state.score} /> <span className="muted small">/ {max} km</span>
            </strong>
          </div>
          <Journey score={state.score} max={max} lastTier={lastTier} labels={{ start: t.startLabel, finish: t.finish, shortcut: t.shortcut }} />
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div key={key} {...page} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {phase.kind === "loading" && <p className="muted">{t.loading}</p>}

          {phase.kind === "error" && (
            <div className="panel">
              <p>{t.error}</p>
              <p className="small muted">{phase.message}</p>
              <button onClick={() => load()}>{t.retry}</button>
            </div>
          )}

          {phase.kind === "ready" && (
            <div className="panel" style={{ alignItems: "center", padding: 24, gap: 16 }}>
              <button onClick={() => open(phase.state)} style={{ width: "100%" }}>{t.start}</button>
            </div>
          )}

          {phase.kind === "playing" && (
            <PromptCard t={t} prompt={phase.prompt} deadline={phase.deadline} onSubmit={(text) => submit(phase.state, phase.prompt, text)} />
          )}

          {phase.kind === "answered" && (
            <Answered t={t} prompt={phase.prompt} result={phase.result} onNext={() => next(phase.state)} />
          )}

          {phase.kind === "done" && (
            <Results
              t={t}
              state={phase.state}
              mode={mode}
              onAnother={() => {
                tripStore(null);
                load(true);
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function CategoryChip({ t, category }: { t: Dict; category?: string }) {
  if (!category) return null;
  return (
    <span className="pill" style={{ alignSelf: "flex-start" }}>
      <CategoryIcon category={category} size={16} /> {t.categories[category] ?? category}
    </span>
  );
}

function PromptCard({ t, prompt, deadline, onSubmit }: { t: Dict; prompt: OpenedPrompt; deadline: number; onSubmit: (text: string) => void }) {
  const [text, setText] = useState("");
  const sent = useRef(false);
  const textRef = useRef(text);
  textRef.current = text;

  const send = useCallback(
    (value: string) => {
      if (sent.current) return;
      sent.current = true;
      onSubmit(value);
    },
    [onSubmit],
  );

  useEffect(() => {
    const id = setInterval(() => {
      if (Date.now() >= deadline) send(textRef.current);
    }, 200);
    const tick = setInterval(() => {
      const left = Math.ceil((deadline - Date.now()) / 1000);
      if (left > 0 && left <= 5 && !sent.current) sound?.tick(left <= 2);
    }, 1000);
    return () => {
      clearInterval(id);
      clearInterval(tick);
    };
  }, [deadline, send]);

  return (
    <div className="panel" style={{ gap: 16 }}>
      <div className="row">
        <CategoryChip t={t} category={prompt.category} />
        <TimerRing deadline={deadline} total={prompt.timer_s} size={60} />
      </div>
      <WordReveal text={prompt.prompt} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
        style={{ display: "flex", flexDirection: "column", gap: 12 }}
      >
        <input
          type="text"
          autoFocus
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={80}
          placeholder={t.answerPlaceholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" disabled={!text.trim()}>{t.submit}</button>
      </form>
    </div>
  );
}

function Answered({ t, prompt, result: r, onNext }: { t: Dict; prompt: OpenedPrompt; result: SubmitResult; onNext: () => void }) {
  const scored = r.outcome === "scored";
  const tier = scored ? r.tier : null;
  const counts = r.context?.tier_counts ?? [];
  const headline = scored ? t.tiers[(tier ?? 1) - 1] : t.outcomeTitle[r.outcome as keyof Dict["outcomeTitle"]];
  const detail = scored
    ? t.countedAs(r.matched ?? "")
    : r.outcome === "late"
      ? t.late
      : r.outcome === "empty"
        ? t.empty
        : `${t.noMatch} "${r.state.results.at(-1)?.input ?? ""}"`;

  return (
    <div className="panel" style={{ position: "relative", gap: 14 }}>
      {tier && tier >= 4 && <Confetti />}
      <p className="muted small">{prompt.prompt}</p>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <RouteSign outcome={r.outcome} tier={tier} size={72} />
        <div style={{ flex: 1 }}>
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            style={{ fontSize: 24, fontWeight: 900, color: tier ? tierColor(tier) : "var(--text)" }}
          >
            {headline}
          </motion.div>
          <p className="small">{detail}</p>
        </div>
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 300, damping: 15 }}
          className="points"
          style={{ fontSize: 30, color: tier ? tierColor(tier) : "var(--muted)", whiteSpace: "nowrap" }}
        >
          +<CountUp value={r.points} duration={0.6} /> km
        </motion.div>
      </div>
      {scored && counts.length === 5 && (
        <TierBars counts={counts} tier={tier} caption={t.rarityCaption(counts[(tier ?? 1) - 1], r.context.total_answers)} />
      )}
      {r.deep_cut_example && <p className="small muted">{t.deepCutExample(r.deep_cut_example)}</p>}
      <button onClick={onNext}>{r.state.next_idx === null ? t.seeResults : t.next}</button>
    </div>
  );
}

const SQUARES = ["⬜", "🟩", "🟦", "🟪", "🟧"];

function Results({ t, state, mode, onAnother }: { t: Dict; state: PlayState; mode: Mode; onAnother: () => void }) {
  const [copied, setCopied] = useState(false);
  const max = state.total * TIER_POINTS[4];

  function share() {
    const squares = state.results.map((r) => (r.tier && r.outcome === "scored" ? SQUARES[r.tier - 1] : "⬛")).join("");
    const head = mode === "daily" ? `Deep Cut ${state.day}` : `Deep Cut · ${t.randomTrip}`;
    const text = `${head}\n${t.traveled(state.score, max)}\n${squares}\n${location.origin}`;
    navigator.clipboard?.writeText(text).then(() => setCopied(true));
  }

  return (
    <>
      <div className="panel" style={{ alignItems: "center", textAlign: "center", padding: 24, position: "relative" }}>
        {state.score >= max * 0.6 && <Confetti count={40} />}
        <span className="muted small">{t.yourScore}</span>
        <span className="points" style={{ fontSize: 56 }}>
          <CountUp value={state.score} duration={1.4} /> <span className="muted small">/ {max} km</span>
        </span>
        <div style={{ display: "flex", gap: 6 }}>
          {state.results.map((r, i) => (
            <motion.div key={r.idx} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + i * 0.1 }}>
              <RouteSign outcome={r.outcome} tier={r.tier} size={36} animate={false} />
            </motion.div>
          ))}
        </div>
        {mode === "daily" && <p className="small muted">{t.doneToday}</p>}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, width: "100%" }}>
          <button className="ghost" onClick={share}>{copied ? t.copied : t.share}</button>
          {mode === "random" ? (
            <button onClick={onAnother}>{t.anotherTrip}</button>
          ) : (
            <Link className="btn" href="/trip">{t.randomTrip}</Link>
          )}
        </div>
      </div>
      <ul className="results">
        {state.results.map((r, i) => (
          <motion.li key={r.idx} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.08 }}>
            <div className="row" style={{ alignItems: "flex-start" }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <RouteSign outcome={r.outcome} tier={r.tier} size={30} animate={false} />
                <div>
                  <p className="small muted">{r.prompt}</p>
                  <strong>{r.matched ?? (r.input || "—")}</strong>
                </div>
              </div>
              <strong style={{ color: r.points ? tierColor(r.tier) : "var(--muted)", whiteSpace: "nowrap" }}>+{r.points} km</strong>
            </div>
          </motion.li>
        ))}
      </ul>
    </>
  );
}
