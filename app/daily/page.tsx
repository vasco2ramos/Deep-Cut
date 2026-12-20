"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, getLang, type OpenedPrompt, type PlayState, type SubmitResult } from "@/lib/client";
import { T, TIER_POINTS, type Lang } from "@/lib/i18n";

type Phase =
  | { kind: "loading" }
  | { kind: "ready"; state: PlayState }
  | { kind: "playing"; state: PlayState; prompt: OpenedPrompt; deadline: number }
  | { kind: "answered"; state: PlayState; result: SubmitResult; prompt: string }
  | { kind: "done"; state: PlayState }
  | { kind: "error"; message: string };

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
      // Already answered (e.g. another tab): reload state.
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

  switch (phase.kind) {
    case "loading":
      return <p className="muted">{t.loading}</p>;

    case "error":
      return (
        <div className="panel">
          <p>{t.error}</p>
          <p className="small muted">{phase.message}</p>
          <button onClick={load}>{t.retry}</button>
        </div>
      );

    case "ready":
      return (
        <>
          <Header t={t} score={phase.state.score} />
          <div className="panel">
            <p className="muted">{t.ready(phase.state.next_idx! + 1, phase.state.total)}</p>
            <button onClick={() => open(phase.state)}>{t.start}</button>
          </div>
        </>
      );

    case "playing":
      return (
        <>
          <Header t={t} score={phase.state.score} />
          <PromptCard
            key={phase.prompt.idx}
            t={t}
            state={phase.state}
            prompt={phase.prompt}
            deadline={phase.deadline}
            onSubmit={(text) => submit(phase.state, phase.prompt, text)}
          />
        </>
      );

    case "answered": {
      const r = phase.result;
      return (
        <>
          <Header t={t} score={phase.state.score} />
          <div className="panel">
            <p className="muted">{phase.prompt}</p>
            {r.outcome === "scored" ? (
              <>
                <div className="row">
                  <span className={`tier tier-${r.tier}`}>{t.tiers[(r.tier ?? 1) - 1]}</span>
                  <span className="points">+{r.points}</span>
                </div>
                <p>{t.countedAs(r.matched ?? "")}</p>
              </>
            ) : (
              <div className="row">
                <p>{r.outcome === "late" ? t.late : r.outcome === "empty" ? t.empty : t.noMatch}</p>
                <span className="points muted">+0</span>
              </div>
            )}
            {r.deep_cut_example && <p className="small muted">{t.deepCutExample(r.deep_cut_example)}</p>}
            <button onClick={() => next(phase.state)}>
              {phase.state.next_idx === null ? t.seeResults : t.next}
            </button>
          </div>
        </>
      );
    }

    case "done":
      return <Results t={t} state={phase.state} />;
  }
}

function Header({ t, score }: { t: (typeof T)[Lang]; score: number }) {
  return (
    <div className="row">
      <Link href="/" className="muted small">← {t.home}</Link>
      <strong>{score}</strong>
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
  t: (typeof T)[Lang];
  state: PlayState;
  prompt: OpenedPrompt;
  deadline: number;
  onSubmit: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const [left, setLeft] = useState(prompt.seconds_left);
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
      const s = Math.max(0, (deadline - Date.now()) / 1000);
      setLeft(s);
      if (s <= 0) send(textRef.current);
    }, 200);
    return () => clearInterval(id);
  }, [deadline, send]);

  return (
    <div className="panel">
      <div className="row small muted">
        <span>{t.ready(prompt.idx + 1, state.total)}</span>
        <span>{t.secondsLeft(Math.ceil(left))}</span>
      </div>
      <div className="timer"><div style={{ width: `${(left / prompt.timer_s) * 100}%` }} /></div>
      <h2>{prompt.prompt}</h2>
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

function Results({ t, state }: { t: (typeof T)[Lang]; state: PlayState }) {
  const [copied, setCopied] = useState(false);
  const max = state.total * TIER_POINTS[4];

  function share() {
    const bars = state.results
      .map((r) => (r.tier ? "●".repeat(r.tier) + "○".repeat(5 - r.tier) : "○○○○○"))
      .join("\n");
    const text = `Deep Cut ${state.day}\n${state.score}/${max}\n${bars}`;
    navigator.clipboard?.writeText(text).then(() => setCopied(true));
  }

  return (
    <>
      <div className="row">
        <Link href="/" className="muted small">← {t.home}</Link>
      </div>
      <div className="panel">
        <span className="muted small">{t.yourScore}</span>
        <span className="points">{state.score} <span className="muted small">/ {max}</span></span>
        <p className="small muted">{t.doneToday}</p>
        <button onClick={share}>{copied ? t.copied : t.share}</button>
      </div>
      <ul className="results">
        {state.results.map((r) => (
          <li key={r.idx}>
            <p className="small muted">{r.prompt}</p>
            <div className="row">
              <span>{r.matched ?? (r.input || "—")}</span>
              {r.tier ? (
                <span className={`tier tier-${r.tier}`}>+{r.points}</span>
              ) : (
                <span className="muted">+0</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
