"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Confetti, CountUp, RarityMeter, TierBars, TimerRing, WordReveal, tierColor } from "@/components/anim";
import { api, getLang, type OpenedPrompt, type PlayState, type SubmitResult } from "@/lib/client";
import { T, TIER_POINTS, type Lang } from "@/lib/i18n";

type Dict = (typeof T)[Lang];

type Phase =
  | { kind: "loading" }
  | { kind: "ready"; state: PlayState }
  | { kind: "playing"; state: PlayState; prompt: OpenedPrompt; deadline: number }
  | { kind: "answered"; state: PlayState; result: SubmitResult; prompt: string }
  | { kind: "done"; state: PlayState }
  | { kind: "error"; message: string };

const page = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.2, 0.8, 0.2, 1] as const } },
  exit: { opacity: 0, y: -16, transition: { duration: 0.2 } },
};

export default function Daily() {
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });
  const [lang, setLang] = useState<Lang>("en");
  const t = T[lang];

  const load = useCallback(async () => {
    setPhase({ kind: "loading" });
    try {
      const state = await api.startDaily(getLang());
      setLang(state.lang);
      setPhase(state.next_idx === null ? { kind: "done", state } : { kind: "ready", state });
    } catch (e) {
      setPhase({ kind: "error", message: (e as Error).message });
    }
  }, []);

  useEffect(() => {
    setLang(getLang());
    load();
  }, [load]);

  async function open(state: PlayState) {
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
      setPhase({ kind: "answered", state: result.state, result, prompt: prompt.prompt });
    } catch (e) {
      if ((e as Error).message.includes("already_answered")) return load();
      setPhase({ kind: "error", message: (e as Error).message });
    }
  }

  function next(state: PlayState) {
    setPhase(state.next_idx === null ? { kind: "done", state } : { kind: "ready", state });
  }

  const key =
    phase.kind === "playing" ? `p${phase.prompt.idx}` : phase.kind === "answered" ? `a${phase.result.idx}` : phase.kind;
  const score = "state" in phase ? phase.state.score : 0;
  const progress = "state" in phase ? phase.state : null;

  return (
    <>
      {phase.kind !== "loading" && phase.kind !== "error" && phase.kind !== "done" && (
        <div className="row">
          <Link href="/" className="muted small">← {t.home}</Link>
          <strong style={{ fontSize: 20 }}><CountUp value={score} /></strong>
        </div>
      )}
      {progress && phase.kind !== "done" && <Progress state={progress} />}

      <AnimatePresence mode="wait">
        <motion.div key={key} {...page} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {phase.kind === "loading" && <p className="muted">{t.loading}</p>}

          {phase.kind === "error" && (
            <div className="panel">
              <p>{t.error}</p>
              <p className="small muted">{phase.message}</p>
              <button onClick={load}>{t.retry}</button>
            </div>
          )}

          {phase.kind === "ready" && (
            <div className="panel" style={{ alignItems: "center", padding: 32, gap: 20 }}>
              <p className="muted">{t.ready(phase.state.next_idx! + 1, phase.state.total)}</p>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => open(phase.state)}
                style={{ width: "100%" }}
              >
                {t.start}
              </motion.button>
            </div>
          )}

          {phase.kind === "playing" && (
            <PromptCard
              t={t}
              state={phase.state}
              prompt={phase.prompt}
              deadline={phase.deadline}
              onSubmit={(text) => submit(phase.state, phase.prompt, text)}
            />
          )}

          {phase.kind === "answered" && (
            <Answered t={t} prompt={phase.prompt} result={phase.result} onNext={() => next(phase.state)} />
          )}

          {phase.kind === "done" && <Results t={t} state={phase.state} />}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function Progress({ state }: { state: PlayState }) {
  const byIdx = new Map(state.results.map((r) => [r.idx, r]));
  return (
    <div style={{ display: "flex", gap: 6 }}>
      {Array.from({ length: state.total }, (_, i) => {
        const r = byIdx.get(i);
        const current = state.next_idx === i;
        return (
          <motion.div
            key={i}
            layout
            animate={{
              backgroundColor: r ? tierColor(r.tier) : current ? "var(--accent)" : "var(--line)",
              opacity: r && !r.tier ? 0.4 : 1,
            }}
            style={{ flex: 1, height: 6, borderRadius: 3 }}
          />
        );
      })}
    </div>
  );
}

function PromptCard({
  t,
  state,
  prompt,
  deadline,
  onSubmit,
}: {
  t: Dict;
  state: PlayState;
  prompt: OpenedPrompt;
  deadline: number;
  onSubmit: (text: string) => void;
}) {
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
    return () => clearInterval(id);
  }, [deadline, send]);

  return (
    <div className="panel" style={{ gap: 18 }}>
      <div className="row">
        <span className="small muted">{t.ready(prompt.idx + 1, state.total)}</span>
        <TimerRing deadline={deadline} total={prompt.timer_s} size={64} />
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
        <motion.button whileTap={{ scale: 0.96 }} type="submit" disabled={!text.trim()}>
          {t.submit}
        </motion.button>
      </form>
    </div>
  );
}

function Answered({ t, prompt, result: r, onNext }: { t: Dict; prompt: string; result: SubmitResult; onNext: () => void }) {
  const [done, setDone] = useState(false);
  const scored = r.outcome === "scored";
  const tier = scored ? r.tier : null;
  const counts = r.context?.tier_counts ?? [];

  return (
    <div className="panel" style={{ position: "relative", overflow: "visible", gap: 16 }}>
      {done && tier && tier >= 4 && <Confetti />}
      <p className="muted small">{prompt}</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "center" }}>
        <RarityMeter tier={tier} names={t.tiers} onDone={() => setDone(true)} compact />
        <div style={{ textAlign: "center" }}>
          <AnimatePresence>
            {done && (
              <motion.div
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 16 }}
              >
                <div className="points" style={{ fontSize: 56, color: tier ? tierColor(tier) : "var(--muted)" }}>
                  +<CountUp value={r.points} duration={0.6} />
                </div>
                {scored ? (
                  <span className={`tier tier-${tier}`}>{t.tiers[(tier ?? 1) - 1]}</span>
                ) : (
                  <p className="muted">{r.outcome === "late" ? t.late : r.outcome === "empty" ? t.empty : t.noMatch}</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {done && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
          >
            {scored && <p>{t.countedAs(r.matched ?? "")}</p>}
            {scored && counts.length === 5 && (
              <TierBars counts={counts} tier={tier} caption={t.rarityCaption(counts[(tier ?? 1) - 1], r.context.total_answers)} />
            )}
            {r.deep_cut_example && <p className="small muted">{t.deepCutExample(r.deep_cut_example)}</p>}
            <motion.button whileTap={{ scale: 0.96 }} onClick={onNext}>
              {r.state.next_idx === null ? t.seeResults : t.next}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Results({ t, state }: { t: Dict; state: PlayState }) {
  const [copied, setCopied] = useState(false);
  const max = state.total * TIER_POINTS[4];

  function share() {
    const bars = state.results
      .map((r) => (r.tier ? "●".repeat(r.tier) + "○".repeat(5 - r.tier) : "○○○○○"))
      .join("\n");
    const text = `Deep Cut ${state.day}\n${state.score}/${max}\n${bars}\n${location.origin}`;
    navigator.clipboard?.writeText(text).then(() => setCopied(true));
  }

  return (
    <>
      <div className="row">
        <Link href="/" className="muted small">← {t.home}</Link>
      </div>
      <div className="panel" style={{ alignItems: "center", textAlign: "center", padding: 28 }}>
        <span className="muted small">{t.yourScore}</span>
        <span className="points" style={{ fontSize: 64 }}>
          <CountUp value={state.score} duration={1.4} />
          <span className="muted small"> / {max}</span>
        </span>
        <div style={{ display: "flex", gap: 6, width: "100%", marginTop: 8 }}>
          {state.results.map((r, i) => (
            <motion.div
              key={r.idx}
              initial={{ height: 0 }}
              animate={{ height: 12 + (r.tier ?? 0) * 14 }}
              transition={{ delay: 0.3 + i * 0.12, type: "spring", stiffness: 200, damping: 18 }}
              style={{ flex: 1, alignSelf: "flex-end", borderRadius: 6, background: tierColor(r.tier), opacity: r.tier ? 1 : 0.35 }}
            />
          ))}
        </div>
        <p className="small muted">{t.doneToday}</p>
        <motion.button whileTap={{ scale: 0.96 }} onClick={share} style={{ width: "100%" }}>
          {copied ? t.copied : t.share}
        </motion.button>
      </div>
      <ul className="results">
        {state.results.map((r, i) => (
          <motion.li
            key={r.idx}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 + i * 0.08 }}
          >
            <p className="small muted">{r.prompt}</p>
            <div className="row">
              <span>{r.matched ?? (r.input || "—")}</span>
              {r.tier ? <span className={`tier tier-${r.tier}`}>+{r.points}</span> : <span className="muted">+0</span>}
            </div>
          </motion.li>
        ))}
      </ul>
    </>
  );
}
