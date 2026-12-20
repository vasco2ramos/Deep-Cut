"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import QRCode from "qrcode";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Confetti, CountUp, TimerRing, WordReveal, tierColor } from "@/components/anim";
import { RouteSign } from "@/components/icons";
import { Logo } from "@/components/Logo";
import { DeepCutMoment, RaceTrack, Standings, castOf, raceDuration, type Racer } from "@/components/RaceTrack";
import { Critter } from "@/components/Critters";
import { TvFinale } from "@/components/Finale";
import { getLang, hostSecret, party, type PlayerSummary, type RevealRow, type RoomState } from "@/lib/client";
import { LANGS, LANG_LABELS, T, type Lang } from "@/lib/i18n";
import { useRoom } from "@/lib/useRoom";
import { sound } from "@/lib/audio";
import { SoundToggle } from "@/components/SoundToggle";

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
    sound.unlock();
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
      <h1 style={{ margin: 0 }}><Logo size={84} animate /></h1>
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
  const [finaleReady, setFinaleReady] = useState(false);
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
  const start = () => {
    sound.unlock();
    return secret && act(() => party.startRound(code, secret));
  };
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

  const stage = !round ? "lobby" : round.revealed ? "reveal" : "round";
  useEffect(() => {
    sound?.music(state ? (stage as "lobby" | "round" | "reveal") : "off");
  }, [stage, state]);
  useEffect(() => () => sound?.music("off"), []);

  if (!secret) return <div className="tv"><p>{T.en.error} (not the host of {code})</p></div>;
  if (!state) return <div className="tv"><p className="muted">{error ?? t.loading}</p></div>;

  const finished = state.room.status === "finished";
  const live = round && !round.revealed;
  const lastRound = !!round && round.n >= state.room.rounds_total;
  // The last reveal finishes the room on the server; play out that round first.
  const showFinale = finished && (!round?.revealed || finaleReady);

  return (
    <div className="tv">
      <header className="row">
        <Logo size={44} />
        <div className="row" style={{ gap: 20 }}>
          <SoundToggle size={48} />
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
        {round?.revealed && !showFinale && (
          <motion.div key={`rev-${round.id}`} {...fade}>
            <Reveal t={t} state={state} last={lastRound} onNext={lastRound ? () => setFinaleReady(true) : start} />
          </motion.div>
        )}
        {showFinale && (
          <motion.div key="finale" {...fade}>
            <HostFinale t={t} state={state} />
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

/** Build lanes from room state: stable colours by name, previous km = score minus this round's points. */
function racersOf(state: RoomState, revealed: boolean): Racer[] {
  const names = [...state.players].map((p) => p.nickname).sort((a, b) => a.localeCompare(b));
  const cast = castOf(names);
  const rows = new Map((state.round?.reveal ?? []).map((r) => [r.nickname, r]));
  return names.map((name) => {
    const p = state.players.find((x) => x.nickname === name)!;
    const row = revealed ? rows.get(name) : undefined;
    return {
      nickname: name,
      color: cast.get(name)!.color,
      critter: cast.get(name)!.critter,
      from: p.score - (row?.points ?? 0),
      to: p.score,
      tier: row?.tier ?? null,
      outcome: revealed ? row?.outcome ?? "empty" : undefined,
    };
  });
}

const trackLabels = (t: Dict) => ({ start: t.startLabel, finish: t.finish, shortcut: t.shortcut, deepCut: t.tiers[4] });

function Lobby({ t, state, onStart }: { t: Dict; state: RoomState; onStart: () => void }) {
  const [qr, setQr] = useState("");
  const cast = castOf(state.players.map((x) => x.nickname));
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
            {state.players.map((p) => (
              <motion.span
                key={p.nickname}
                className="chip"
                initial={{ scale: 0, rotate: -12 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 14 }}
                style={{ borderColor: cast.get(p.nickname)?.color, paddingLeft: 8 }}
              >
                <Critter kind={cast.get(p.nickname)!.critter} color={cast.get(p.nickname)!.color} size={44} />
                {p.nickname} <span className="muted small">{p.lang.toUpperCase()}</span>
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
        <button onClick={onStart} disabled={!state.players.length} style={{ fontSize: 24, padding: 22 }}>
          {t.startGame}
        </button>
      </div>
      {state.players.length > 0 && (
        <div className="panel" style={{ gridColumn: "1 / -1", padding: "16px 24px" }}>
          <RaceTrack racers={racersOf(state, false)} max={state.room.rounds_total * 100} animate={false} laneH={52} labels={trackLabels(t)} />
        </div>
      )}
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
  useEffect(() => {
    const id = setInterval(() => {
      const left = Math.ceil((deadline - Date.now()) / 1000);
      if (left > 0 && left <= 5) sound?.tick(left <= 2);
    }, 1000);
    return () => clearInterval(id);
  }, [deadline]);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28, paddingTop: 8 }}>
      <TimerRing deadline={deadline} total={r.timer_s} size={160} />
      <WordReveal text={r.prompt} className="tv-prompt" />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
        {state.players.map((p) => (
          <motion.span
            key={p.nickname}
            className="chip"
            animate={p.answered ? { backgroundColor: "#2f5d3a", color: "#ffffff", scale: [1, 1.15, 1] } : {}}
          >
            {p.answered ? "✓ " : ""}{p.nickname}
          </motion.span>
        ))}
      </div>
      <p className="muted" style={{ fontSize: 22 }}>{t.answered(r.answered, state.players.length)}</p>
      <div className="panel" style={{ width: "100%", maxWidth: 1300, padding: "12px 24px" }}>
        <RaceTrack racers={racersOf(state, false)} max={state.room.rounds_total * 100} animate={false} laneH={44} labels={trackLabels(t)} />
      </div>
      {everyone || Date.now() > deadline ? null : (
        <button className="ghost" onClick={onReveal} style={{ opacity: 0.6 }}>{t.revealNow}</button>
      )}
    </div>
  );
}

/**
 * Answers one at a time (lowest score first). A deep cut stops everything for a
 * full-screen moment. Then the race: every car drives forward by its points.
 */
function HostFinale({ t, state }: { t: Dict; state: RoomState }) {
  const [rows, setRows] = useState<PlayerSummary[] | null>(null);
  useEffect(() => {
    party.summary(state.room.code).then(setRows).catch(() => setRows([]));
    sound?.music("reveal");
    sound?.deepCut();
  }, [state.room.code]);
  if (!rows) return <p className="muted">{t.loading}</p>;
  const cast = castOf(state.players.map((p) => p.nickname));
  return <TvFinale t={t} rows={rows} cast={cast} onPlayAgain={() => (location.href = "/host")} />;
}

function Reveal({ t, state, last, onNext }: { t: Dict; state: RoomState; last: boolean; onNext: () => void }) {
  const rows = [...(state.round!.reveal ?? [])].reverse();
  const [shown, setShown] = useState(0);
  const [moment, setMoment] = useState<RevealRow | null>(null);
  const [stage, setStage] = useState<"answers" | "race">("answers");
  const [countdown, setCountdown] = useState(last ? 10 : 15);
  const isDeep = (r?: RevealRow) => !!r && r.outcome === "scored" && r.tier === 5;

  useEffect(() => {
    if (stage !== "answers") return;
    if (shown < rows.length) {
      const id = setTimeout(() => {
        const row = rows[shown];
        setShown((s) => s + 1);
        sound?.outcome(row.outcome, row.tier);
        if (isDeep(row)) {
          setMoment(row);
          setTimeout(() => setMoment(null), 2900);
        }
      }, shown === 0 ? 600 : isDeep(rows[shown - 1]) ? 3300 : 1300);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => setStage("race"), isDeep(rows.at(-1)) ? 3600 : 2600);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, rows.length, stage]);

  useEffect(() => {
    if (stage !== "race") return;
    if (countdown <= 0) {
      onNext();
      return;
    }
    const id = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, countdown]);

  const racers = racersOf(state, true);
  const anyDeep = rows.some(isDeep);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22, paddingTop: 8, position: "relative" }}>
      <DeepCutMoment
        show={!!moment}
        name={moment?.nickname ?? ""}
        answer={moment?.matched ?? moment?.input ?? ""}
        label={t.tiers[4]}
        critter={moment ? racers.find((r) => r.nickname === moment.nickname)?.critter : undefined}
        color={moment ? racers.find((r) => r.nickname === moment.nickname)?.color : undefined}
      />
      <h2 className="tv-prompt" style={{ fontSize: 38 }}>{state.round!.prompt}</h2>

      {stage === "answers" ? (
        <>
          <div className="reveal-list">
            {rows.slice(0, shown).map((r, i) => (
              <RevealCard key={r.nickname} t={t} row={r} isBest={i === rows.length - 1 && r.points > 0} />
            ))}
          </div>
          {shown >= rows.length && state.round!.deep_cut_example && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="muted" style={{ textAlign: "center", fontSize: 22 }}>
              {t.nobodySaid(state.round!.deep_cut_example)}
            </motion.p>
          )}
        </>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24, alignItems: "start", position: "relative" }}>
          {anyDeep && <Confetti count={40} />}
          <div className="panel" style={{ padding: "16px 24px" }}>
            <RaceTrack racers={racers} max={state.room.rounds_total * 100} laneH={racers.length > 8 ? 64 : 100} labels={trackLabels(t)} onJump={() => sound?.whoosh()} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Standings racers={racers} title={last ? t.finalScores : t.scores} revealAfter={raceDuration(racers)} />
            <button onClick={onNext} style={{ fontSize: 22, padding: 20 }}>{last ? t.seeFinale(countdown) : t.nextRound(countdown)}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function RevealCard({ t, row, isBest }: { t: Dict; row: RevealRow; isBest: boolean }) {
  const dup = row.outcome === "duplicate";
  const miss = row.outcome !== "scored" && !dup;
  const deep = row.outcome === "scored" && row.tier === 5;
  return (
    <motion.div
      className="reveal-card"
      initial={{ opacity: 0, x: -60, scale: 0.9 }}
      animate={{ opacity: 1, x: dup ? [0, -10, 10, -6, 6, 0] : 0, scale: isBest ? 1.04 : 1 }}
      transition={{ duration: dup ? 0.5 : 0.4 }}
      style={{
        borderColor: row.tier && !dup ? tierColor(row.tier) : "var(--line)",
        background: deep ? "#fdeee9" : undefined,
        boxShadow: deep ? "0 0 0 4px rgba(255,90,54,0.25), var(--shadow)" : undefined,
      }}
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
