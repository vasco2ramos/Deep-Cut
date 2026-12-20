"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import QRCode from "qrcode";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Confetti, CountUp, TimerRing, Vinyl, WordReveal, tierColor } from "@/components/anim";
import { RouteSign } from "@/components/icons";
import { getLang, hostSecret, party, type RevealRow, type RoomState } from "@/lib/client";
import { LANGS, LANG_LABELS, T, type Lang } from "@/lib/i18n";
import { useRoom } from "@/lib/useRoom";

type Dict = (typeof T)[Lang];

export default function HostPage() {
  return (
    <Suspense>
      <Host />
    </Suspense>
  );
}

function Host() {
  const params = useSearchParams();
  const router = useRouter();
  const code = params.get("code");
  const [lang, setLang] = useState<Lang>("en");
  const [rounds, setRounds] = useState(7);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => setLang(getLang()), []);

  async function create() {
    setBusy(true);
    try {
      const r = await party.create(lang, rounds);
      hostSecret(r.code, r.host_secret);
      router.replace(`/host?code=${r.code}`);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (code) return <HostRoom code={code} />;

  const t = T[lang];
  return (
    <div className="tv">
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Vinyl size={88} />
        <h1>Deep Cut</h1>
      </div>
      <p className="muted" style={{ fontSize: 22 }}>{t.hostIntro}</p>
      <div className="panel" style={{ maxWidth: 560 }}>
        <span className="small muted">{t.language}</span>
        <div className="langs">
          {LANGS.map((l) => (
            <button key={l} aria-pressed={l === lang} onClick={() => setLang(l)}>{LANG_LABELS[l]}</button>
          ))}
        </div>
        <span className="small muted">{t.rounds}</span>
        <div className="langs">
          {[5, 7, 10].map((n) => (
            <button key={n} aria-pressed={n === rounds} onClick={() => setRounds(n)}>{n}</button>
          ))}
        </div>
        <button onClick={create} disabled={busy}>{t.createRoom}</button>
        {err && <p className="small" style={{ color: "var(--bad)" }}>{err}</p>}
      </div>
    </div>
  );
}

function HostRoom({ code }: { code: string }) {
  const { state, deadline, apply, ping, error } = useRoom(code, false);
  const secret = hostSecret(code);
  const revealing = useRef<string | null>(null);
  const t = T[state?.room.lang ?? "en"];

  async function act(fn: () => Promise<RoomState>) {
    try {
      apply(await fn());
      ping();
    } catch (e) {
      const m = (e as Error).message;
      if (!m.includes("round_not_over") && !m.includes("round_in_progress")) console.warn(m);
    }
  }
  const start = () => secret && act(() => party.startRound(code, secret));
  const reveal = () => secret && act(() => party.reveal(code, secret));

  // Reveal automatically when time is up or everyone has answered.
  const round = state?.round;
  const everyone = !!state && state.players.length > 0 && (round?.answered ?? 0) >= state.players.length;
  useEffect(() => {
    if (!round || round.revealed || revealing.current === round.id) return;
    const fire = () => {
      revealing.current = round.id;
      reveal();
    };
    if (everyone) {
      const t = setTimeout(fire, 800);
      return () => clearTimeout(t);
    }
    const ms = deadline - Date.now() + 600;
    const t = setTimeout(fire, Math.max(0, ms));
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round?.id, round?.revealed, everyone, deadline]);

  if (!secret) return <div className="tv"><p>{T.en.error} (not the host of {code})</p></div>;
  if (!state) return <div className="tv"><p className="muted">{error ?? t.loading}</p></div>;

  const finished = state.room.status === "finished";
  const live = round && !round.revealed;

  return (
    <div className="tv">
      <header className="row">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Vinyl size={44} spinning={!!live} />
          <strong style={{ fontSize: 22 }}>Deep Cut</strong>
        </div>
        <div className="row" style={{ gap: 20 }}>
          {round && <span className="muted" style={{ fontSize: 20 }}>{t.round(round.n, state.room.rounds_total)}</span>}
          <span className="code-pill">{state.room.code}</span>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {!round && (
          <motion.div key="lobby" {...fade}>
            <Lobby t={t} state={state} onStart={start} />
          </motion.div>
        )}
        {live && (
          <motion.div key={`live-${round.id}`} {...fade}>
            <LiveRound t={t} state={state} deadline={deadline} onReveal={reveal} everyone={everyone} />
          </motion.div>
        )}
        {round?.revealed && (
          <motion.div key={`rev-${round.id}`} {...fade}>
            <Reveal t={t} state={state} finished={finished} onNext={start} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const fade = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.25 } },
};

function Lobby({ t, state, onStart }: { t: Dict; state: RoomState; onStart: () => void }) {
  const [qr, setQr] = useState("");
  const url = typeof window !== "undefined" ? `${location.origin}/join?code=${state.room.code}` : "";
  useEffect(() => {
    if (url) QRCode.toString(url, { type: "svg", margin: 1, color: { dark: "#14110f", light: "#f3ece4" } }).then(setQr);
  }, [url]);

  return (
    <div className="tv-grid">
      <div className="panel" style={{ alignItems: "center", textAlign: "center", gap: 18, padding: 32 }}>
        <span className="muted" style={{ fontSize: 22 }}>{t.joinAt}</span>
        <div style={{ width: 260, height: 260, borderRadius: 16, overflow: "hidden" }} dangerouslySetInnerHTML={{ __html: qr }} />
        <span className="muted">{url.replace(/^https?:\/\//, "").replace(/\?.*/, "")}</span>
        <div className="big-code">
          {state.room.code.split("").map((c, i) => (
            <motion.span key={i} initial={{ rotateX: 90 }} animate={{ rotateX: 0 }} transition={{ delay: 0.2 + i * 0.1 }}>
              {c}
            </motion.span>
          ))}
        </div>
      </div>
      <div className="panel" style={{ gap: 18, padding: 32 }}>
        <span className="muted" style={{ fontSize: 22 }}>
          {state.players.length ? `${state.players.length} / 12` : t.waitingPlayers}
        </span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, minHeight: 120, alignContent: "flex-start" }}>
          <AnimatePresence>
            {state.players.map((p, i) => (
              <motion.span
                key={p.nickname}
                className="chip"
                initial={{ scale: 0, rotate: -12 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 14 }}
                style={{ borderColor: tierColor((i % 5) + 1) }}
              >
                {p.nickname} <span className="muted small">{p.lang.toUpperCase()}</span>
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
        <button onClick={onStart} disabled={!state.players.length} style={{ fontSize: 24, padding: 22 }}>
          {t.startGame}
        </button>
      </div>
    </div>
  );
}

function LiveRound({
  t,
  state,
  deadline,
  onReveal,
  everyone,
}: {
  t: Dict;
  state: RoomState;
  deadline: number;
  onReveal: () => void;
  everyone: boolean;
}) {
  const r = state.round!;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36, paddingTop: 24 }}>
      <TimerRing deadline={deadline} total={r.timer_s} size={180} />
      <WordReveal text={r.prompt} className="tv-prompt" />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
        {state.players.map((p) => (
          <motion.span
            key={p.nickname}
            className="chip"
            animate={p.answered ? { backgroundColor: "var(--accent)", color: "#1a0f07", scale: [1, 1.15, 1] } : {}}
          >
            {p.answered ? "✓ " : ""}{p.nickname}
          </motion.span>
        ))}
      </div>
      <p className="muted" style={{ fontSize: 22 }}>{t.answered(r.answered, state.players.length)}</p>
      {everyone || Date.now() > deadline ? null : (
        <button className="ghost" onClick={onReveal} style={{ opacity: 0.6 }}>{t.revealNow}</button>
      )}
    </div>
  );
}

/** Shows answers one at a time from lowest to highest score, then the scoreboard. */
function Reveal({ t, state, finished, onNext }: { t: Dict; state: RoomState; finished: boolean; onNext: () => void }) {
  const rows = [...(state.round!.reveal ?? [])].reverse();
  const [shown, setShown] = useState(0);
  const [stage, setStage] = useState<"answers" | "scores">("answers");
  const [countdown, setCountdown] = useState(12);

  useEffect(() => {
    if (shown < rows.length) {
      const id = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 600 : 1300);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => setStage("scores"), 3200);
    return () => clearTimeout(id);
  }, [shown, rows.length]);

  useEffect(() => {
    if (stage !== "scores" || finished) return;
    if (countdown <= 0) {
      onNext();
      return;
    }
    const id = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, countdown, finished]);

  const best = rows.at(-1);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, paddingTop: 12, position: "relative" }}>
      <h2 className="tv-prompt" style={{ fontSize: 38, textAlign: "center" }}>{state.round!.prompt}</h2>

      {stage === "answers" ? (
        <>
          <div className="reveal-list">
            {rows.slice(0, shown).map((r, i) => (
              <RevealCard key={r.nickname} t={t} row={r} isBest={i === rows.length - 1 && r.points > 0} />
            ))}
          </div>
          {shown >= rows.length && state.round!.deep_cut_example && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="muted"
              style={{ textAlign: "center", fontSize: 22 }}
            >
              {t.nobodySaid(state.round!.deep_cut_example)}
            </motion.p>
          )}
          {shown >= rows.length && best && (best.tier ?? 0) >= 4 && best.points > 0 && <Confetti count={40} />}
        </>
      ) : (
        <Scoreboard t={t} state={state} finished={finished} countdown={countdown} onNext={onNext} />
      )}
    </div>
  );
}

function RevealCard({ t, row, isBest }: { t: Dict; row: RevealRow; isBest: boolean }) {
  const dup = row.outcome === "duplicate";
  const miss = row.outcome !== "scored" && !dup;
  return (
    <motion.div
      className="reveal-card"
      initial={{ opacity: 0, x: -60, scale: 0.9 }}
      animate={{ opacity: 1, x: dup ? [0, -10, 10, -6, 6, 0] : 0, scale: isBest ? 1.04 : 1 }}
      transition={{ duration: dup ? 0.5 : 0.4 }}
      style={{ borderColor: row.tier && !dup ? tierColor(row.tier) : "var(--line)" }}
    >
      <RouteSign outcome={row.outcome} tier={row.tier} size={52} />
      <span className="muted" style={{ width: 160 }}>{row.nickname}</span>
      <span style={{ flex: 1, fontSize: 30, fontWeight: 700, textDecoration: miss || dup ? "line-through" : "none", opacity: miss ? 0.5 : 1 }}>
        {row.matched ?? (row.input || "—")}
      </span>
      {dup && (
        <motion.span
          className="stamp"
          initial={{ scale: 2.5, opacity: 0, rotate: -20 }}
          animate={{ scale: 1, opacity: 1, rotate: -8 }}
          transition={{ delay: 0.25, type: "spring", stiffness: 300, damping: 12 }}
        >
          {t.outcomeTitle.duplicate}
        </motion.span>
      )}
      {row.tier && !dup && <span className={`tier tier-${row.tier}`} style={{ fontSize: 16 }}>{t.tiers[row.tier - 1]}</span>}
      {miss && <span className="muted" style={{ fontSize: 16 }}>{t.outcomeTitle[row.outcome as keyof Dict["outcomeTitle"]]}</span>}
      <span style={{ width: 140, textAlign: "right", fontSize: 30, fontWeight: 800, color: row.points ? tierColor(row.tier) : "var(--muted)" }}>
        +<CountUp value={row.points} duration={0.5} /> km
      </span>
    </motion.div>
  );
}

function Scoreboard({
  t,
  state,
  finished,
  countdown,
  onNext,
}: {
  t: Dict;
  state: RoomState;
  finished: boolean;
  countdown: number;
  onNext: () => void;
}) {
  const top = Math.max(1, ...state.players.map((p) => p.score));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 900, width: "100%", margin: "0 auto" }}>
      <h2 style={{ fontSize: 34 }}>{finished ? t.finalScores : t.scores}</h2>
      <LayoutGroup>
        {state.players.map((p, i) => (
          <motion.div key={p.nickname} layout className="score-row" transition={{ type: "spring", stiffness: 200, damping: 24 }}>
            <span style={{ width: 40, fontWeight: 800, fontSize: 26 }}>{i + 1}</span>
            <span style={{ width: 200, fontSize: 24 }}>{p.nickname}</span>
            <div style={{ flex: 1, height: 22, background: "var(--line)", borderRadius: 11, overflow: "hidden" }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(p.score / top) * 100}%` }}
                transition={{ duration: 0.9, delay: 0.2 + i * 0.08 }}
                style={{ height: "100%", background: i === 0 ? "var(--t5)" : "var(--t3)", borderRadius: 11 }}
              />
            </div>
            <strong style={{ width: 90, textAlign: "right", fontSize: 26 }}><CountUp value={p.score} /></strong>
          </motion.div>
        ))}
      </LayoutGroup>
      {finished ? (
        <>
          {state.players[0] && <Confetti count={60} />}
          <a className="btn" href="/host" style={{ fontSize: 22, padding: 20 }}>{t.newGame}</a>
        </>
      ) : (
        <button onClick={onNext} style={{ fontSize: 22, padding: 20 }}>{t.nextRound(countdown)}</button>
      )}
    </div>
  );
}
