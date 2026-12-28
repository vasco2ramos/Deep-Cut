"use client";

import { AnimatePresence, motion } from "motion/react";
import QRCode from "qrcode";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Confetti, CountUp, TimerRing, WordReveal, tierColor } from "@/components/anim";
import { RouteSign } from "@/components/icons";
import { Logo } from "@/components/Logo";
import { DeepCutMoment } from "@/components/DeepCutMoment";
import { LegTitle, Ranks, Woods, goalOf, journey, useLeg, type Built, type Walker } from "@/components/Woods";
import { Critter } from "@/components/Critters";
import { TvFinale } from "@/components/Finale";
import { OwlChecking } from "@/components/SecondLook";
import { OwlShow, scoresBefore } from "@/components/OwlShow";
import { Race, race } from "@/components/Race";
import { getLang, hostSecret, owlShow, party, secondLook, type PlayerSummary, type RevealRow, type RoomState, type SecondLook, type Verdict } from "@/lib/client";
import { LANGS, LANG_LABELS, T, type Lang } from "@/lib/i18n";
import { byName, castOf } from "@/lib/cast";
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
  const tvScale = useTvScale();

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
    <div className="tv" style={{ ...tvScale, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <h1 style={{ margin: 0 }}><Logo size={84} animate /></h1>
      <p className="muted" style={{ fontSize: 22 }}>{t.hostIntro}</p>
      <div className="panel" style={{ width: "100%", maxWidth: 620, padding: 28, gap: 16 }}>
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
  const { state, deadline, apply, ping, announceFinale, raiseCurtain, error } = useRoom(code, false);
  const tvScale = useTvScale();
  const secret = hostSecret(code);
  const [attempt, setAttempt] = useState(0);
  const [finaleReady, setFinaleReady] = useState(false);
  const t = T[state?.room.lang ?? "en"];

  async function act(fn: () => Promise<RoomState>): Promise<boolean> {
    try {
      apply(await fn());
      ping();
      return true;
    } catch (e) {
      console.warn((e as Error).message);
      return false;
    }
  }
  const start = async () => {
    sound.unlock();
    return !!secret && act(() => party.startRound(code, secret));
  };

  const kick = (nickname: string) => secret && act(() => party.kick(code, secret, nickname));
  const endRound = () => secret && act(() => party.endRound(code, secret));
  const rematch = () => {
    if (!secret) return;
    setFinaleReady(false);
    act(() => party.rematch(code, secret));
  };

  // Reveal automatically when time is up or everyone has answered.
  const round = state?.round;
  const everyone = !!state && state.players.length > 0 && (round?.answered ?? 0) >= state.players.length;
  useEffect(() => {
    if (!round || round.revealed || !secret) return;
    const wait = everyone ? 800 : deadline - Date.now() + 600;
    const id = setTimeout(async () => {
      // A failed reveal would leave the TV stuck at zero, so keep trying.
      if (!(await act(() => party.reveal(code, secret)))) setAttempt((n) => n + 1);
    }, Math.max(attempt ? 1000 : 0, wait));
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round?.id, round?.revealed, everyone, deadline, attempt]);

  // The referee starts as soon as the last round is in, while the TV plays it out.
  const look = useRef<Promise<SecondLook[]> | null>(null);
  const over = state?.room.status === "finished";
  if (over && !look.current) look.current = secondLook({ code }, 25000);
  if (state && !over) look.current = null;

  const stage = !state ? "off" : !round ? "lobby" : round.revealed ? "reveal" : "round";
  useEffect(() => sound?.music(stage), [stage]);
  useEffect(() => () => sound?.music("off"), []);

  if (!secret) return <div className="tv"><p>{T.en.error} (not the host of {code})</p></div>;
  if (!state) return <div className="tv"><p className="muted">{error ?? t.loading}</p></div>;

  const finished = state.room.status === "finished";
  const live = round && !round.revealed;
  const showTheFinale = async () => {
    setFinaleReady(true);
    raiseCurtain();
    return true;
  };
  const lastRound = !!round && round.n >= state.room.rounds_total;
  // The last reveal finishes the room on the server; play out that round first.
  const showFinale = finished && (!round?.revealed || finaleReady);

  return (
    <div className="tv" style={tvScale}>
      {/* the map is ready before the first question */}
      <link rel="preload" as="image" href="/map-back.webp" />
      <link rel="preload" as="image" href="/map-near.webp" />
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
            <Lobby t={t} state={state} onStart={start} onKick={kick} />
          </motion.div>
        )}
        {live && (
          <motion.div key={`live-${round.id}`} {...fade}>
            <LiveRound t={t} state={state} deadline={deadline} onKick={kick} onEnd={endRound} />
          </motion.div>
        )}
        {round?.revealed && !showFinale && (
          <motion.div key={`rev-${round.id}`} {...fade}>
            <Reveal t={t} state={state} last={lastRound} onNext={lastRound ? showTheFinale : start} />
          </motion.div>
        )}
        {showFinale && (
          <motion.div key="finale" {...fade}>
            <HostFinale t={t} state={state} look={look.current ?? NO_LOOK} announce={announceFinale} onPlayAgain={rematch} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const NO_LOOK = Promise.resolve<SecondLook[]>([]);

const fade = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.25 } },
};

/** Travellers from room state. Km before this round = score minus what the round gave. */
function walkersOf(state: RoomState, revealed: boolean): Walker[] {
  const cast = castOf(state.players);
  const rows = new Map((state.round?.reveal ?? []).map((r) => [r.nickname, r]));
  return [...state.players]
    .sort((a, b) => byName(a.nickname, b.nickname))
    .map((p) => {
      const row = revealed ? rows.get(p.nickname) : undefined;
      return {
        nickname: p.nickname,
        ...cast.get(p.nickname)!,
        from: p.score - (row?.points ?? 0),
        to: p.score,
        tier: row?.tier ?? null,
        outcome: revealed ? row?.outcome ?? "empty" : undefined,
      };
    });
}

// Bridges and tunnels stay in the forest all game. Only this screen draws them, so only it remembers them.
const builtKey = (code: string) => `dc.built.${code}`;

function builtByRound(code: string): Record<number, Built[]> {
  try {
    return JSON.parse(sessionStorage.getItem(builtKey(code)) ?? "{}");
  } catch {
    return {};
  }
}

function builtBefore(code: string, round: number): Built[] {
  const all = builtByRound(code);
  return Array.from({ length: round - 1 }, (_, i) => all[i + 1] ?? []).flat();
}

function rememberBuilt(code: string, round: number, built: Built[]) {
  try {
    sessionStorage.setItem(builtKey(code), JSON.stringify({ ...builtByRound(code), [round]: built }));
  } catch {
    /* the map just starts clean after a reload */
  }
}

/** Someone new in front. Nobody gets home on the map of the last round: the owl may still move people. */
function headline(t: Dict, all: Walker[]) {
  const best = (km: (w: Walker) => number) => {
    const top = Math.max(...all.map(km));
    return top > 0 ? all.filter((w) => km(w) === top).map((w) => w.nickname) : [];
  };
  const before = best((w) => w.from);
  const now = best((w) => w.to);
  return before.length && now.length === 1 && !before.includes(now[0]) ? t.takesTheLead(now[0]) : null;
}

/** TV screens are drawn for 1600 x 900 and scaled to fit whatever the TV reports. */
function useTvScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => setScale(innerWidth < 900 ? 1 : Math.min(innerWidth / 1600, innerHeight / 900));
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);
  return { "--tv": scale } as React.CSSProperties;
}

function Lobby({ t, state, onStart, onKick }: { t: Dict; state: RoomState; onStart: () => void; onKick: (nickname: string) => void }) {
  const [qr, setQr] = useState("");
  const cast = castOf(state.players);
  const url = typeof window !== "undefined" ? `${location.origin}/join?code=${state.room.code}` : "";
  useEffect(() => {
    if (url) QRCode.toString(url, { type: "svg", margin: 1, color: { dark: "#14110f", light: "#fffaf0" } }).then(setQr);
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
        <div className="tv-crowd">
          <AnimatePresence>
            {state.players.map((p, i) => (
              <motion.div
                key={p.nickname}
                layout
                initial={{ x: -60, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 380, damping: 15 }}
                exit={{ scale: 0, opacity: 0 }}
                style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}
              >
                <Kick t={t} name={p.nickname} onKick={onKick} style={{ position: "absolute", top: 0, right: 8 }} />
                <div className="breathe" style={{ animationDuration: `${1.7 + (i % 4) * 0.2}s` }}>
                  {/* a new pick pops in */}
                  <motion.div key={p.critter} initial={{ scale: 0.3, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 420, damping: 15 }}>
                    <Critter {...critterProps(cast.get(p.nickname)!)} size={104} />
                  </motion.div>
                </div>
                <span className="display" style={{ fontSize: 21, fontWeight: 600 }}>
                  {p.nickname} <span className="muted small">{p.lang.toUpperCase()}</span>
                </span>
              </motion.div>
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

/** Small cross to drop someone who left. They can join again and keep their score. */
function Kick({ t, name, onKick, style }: { t: Dict; name: string; onKick: (nickname: string) => void; style?: React.CSSProperties }) {
  return (
    <button className="kick" aria-label={t.remove(name)} title={t.remove(name)} onClick={() => onKick(name)} style={style}>
      <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden><path d="M2 2l8 8M10 2l-8 8" /></svg>
    </button>
  );
}

const critterProps = (c: { critter: Walker["critter"]; color: string }) => ({ kind: c.critter, color: c.color });

function LiveRound({ t, state, deadline, onKick, onEnd }: { t: Dict; state: RoomState; deadline: number; onKick: (nickname: string) => void; onEnd: () => void }) {
  const r = state.round!;
  const cast = castOf(state.players);
  const crowd = state.players.length > 6;
  useEffect(() => {
    let last = 0;
    const id = setInterval(() => {
      const left = Math.ceil((deadline - Date.now()) / 1000);
      if (left !== last && left > 0 && left <= 5) sound?.tick(left <= 2);
      last = left;
    }, 100);
    return () => clearInterval(id);
  }, [deadline]);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <div className="panel" style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 40, minHeight: 190, padding: "16px 44px" }}>
        <TimerRing deadline={deadline} total={r.timer_s} size={160} />
        <WordReveal text={r.prompt} className="tv-prompt" />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
        {state.players.map((p) => (
          <motion.span
            key={p.nickname}
            className="chip"
            initial={false}
            animate={p.answered ? { backgroundColor: "#8cc46a", color: "#1d3312", y: [0, -6, 0] } : { backgroundColor: "#fffaf0", color: "#2b2118", y: 0 }}
            transition={{ duration: 0.35 }}
            style={{ paddingLeft: 10, fontSize: crowd ? 28 : 22 }}
          >
            <Critter {...critterProps(cast.get(p.nickname)!)} size={crowd ? 76 : 48} />
            {p.nickname}{p.answered ? " ✓" : <Kick t={t} name={p.nickname} onKick={onKick} />}
          </motion.span>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <span className="muted" style={{ fontSize: 22 }}>{t.answered(r.answered, state.players.length)}</span>
        {r.answered > 0 && r.answered < state.players.length && (
          <button className="ghost" onClick={onEnd} style={{ padding: "10px 18px" }}>{t.skipWait}</button>
        )}
      </div>
      {/* With more players the names above need the room */}
      {!crowd && (
        <div className="woods" style={{ width: "100%", maxWidth: 950 }}>
          <Woods all={walkersOf(state, false)} goal={goalOf(walkersOf(state, false), state.room.rounds_total)} past={builtBefore(state.room.code, r.n)} labels={{ start: t.startLabel, finish: t.finish }} />
        </div>
      )}
    </div>
  );
}

function HostFinale({ t, state, look, announce, onPlayAgain }: { t: Dict; state: RoomState; look: Promise<SecondLook[]>; announce: () => void; onPlayAgain: () => void }) {
  const [rows, setRows] = useState<PlayerSummary[] | null>(null);
  const [verdicts, setVerdicts] = useState<Verdict[] | null>(null);
  const [podium, setPodium] = useState(false);
  const { code } = state.room;

  // The referee started when the last round ended, so it has usually finished by now.
  useEffect(() => {
    let on = true;
    look.then(async () => {
      // Without the summary there are no awards, but the podium still works from the scores.
      const plain = [...state.players]
        .sort((a, b) => b.score - a.score)
        .map((p) => ({ nickname: p.nickname, score: p.score, deep_cuts: 0, shortcuts: 0, scored: 0, duplicates: 0, misses: 0, best: null }));
      const [summary, judged] = await Promise.all([party.summary(code).catch(() => plain), owlShow(code).catch(() => [])]);
      if (!on) return;
      setRows(summary);
      setVerdicts(judged);
    });
    return () => {
      on = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, look]);

  useEffect(() => {
    if (!podium) return;
    sound?.deepCut();
    // Repeated so a phone that was asleep or reloading still catches it.
    announce();
    const id = setInterval(announce, 4000);
    return () => clearInterval(id);
  }, [podium, announce]);

  const cast = castOf(state.players);
  if (!rows || !verdicts) return <OwlChecking t={t} />;
  const rounds = state.room.rounds_total;
  const built = builtBefore(code, rounds + 1);
  const toPodium = () => setPodium(true);
  return (
    <AnimatePresence mode="wait">
      {podium ? (
        <motion.div key="podium" {...fade}><TvFinale t={t} rows={rows} cast={cast} onPlayAgain={onPlayAgain} /></motion.div>
      ) : verdicts.length ? (
        <motion.div key="show" exit={{ opacity: 0 }}>
          <OwlShow t={t} rows={verdicts} before={scoresBefore(rows, verdicts)} final={new Map(rows.map((r) => [r.nickname, r.score]))} cast={cast} lang={state.room.lang} built={built} rounds={rounds} onDone={toPodium} />
        </motion.div>
      ) : (
        <motion.div key="home" {...fade}><Homecoming t={t} rows={rows} cast={cast} built={built} rounds={rounds} onDone={toPodium} /></motion.div>
      )}
    </AnimatePresence>
  );
}

/** Nothing for the owl to judge: the winner goes straight home. */
function Homecoming({ t, rows, cast, built, rounds, onDone }: { t: Dict; rows: PlayerSummary[]; cast: ReturnType<typeof castOf>; built: Built[]; rounds: number; onDone: () => void }) {
  const [data] = useState(() => {
    const all = rows.filter((r) => cast.has(r.nickname)).sort((a, b) => byName(a.nickname, b.nickname)).map((r): Walker => ({ nickname: r.nickname, ...cast.get(r.nickname)!, from: r.score, to: r.score }));
    return race(all, goalOf(all, rounds), built, true);
  });
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const id = setTimeout(() => done.current(), (data.trip.end + 1.4) * 1000);
    return () => clearTimeout(id);
  }, [data]);
  return <Race data={data} t={t} before={t.finalScores} after={data.trip.winners.length ? t.madeItHome(data.trip.winners.join(" & ")) : t.finalScores} />;
}

const isDeep = (r?: RevealRow) => !!r && r.outcome === "scored" && r.tier === 5;
const MOMENT_MS = 2900;

/**
 * Answers one at a time (lowest score first). A deep cut stops everything for a
 * full-screen moment. Then the woods: everyone travels on, by road or by whatever shortcut they found.
 */
function Reveal({ t, state, last, onNext }: { t: Dict; state: RoomState; last: boolean; onNext: () => Promise<boolean> }) {
  const rows = [...(state.round!.reveal ?? [])].reverse();
  const [shown, setShown] = useState(0);
  const [moment, setMoment] = useState<RevealRow | null>(null);
  const [stage, setStage] = useState<"answers" | "woods">("answers");
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    if (stage !== "answers") return;
    const afterDeep = isDeep(rows[shown - 1]);
    if (shown >= rows.length) {
      const id = setTimeout(() => setStage("woods"), afterDeep ? MOMENT_MS + 1200 : 2600);
      return () => clearTimeout(id);
    }
    // Big groups go faster, so the reveal never drags.
    const gap = rows.length > 6 ? 850 : 1300;
    const id = setTimeout(
      () => {
        const row = rows[shown];
        setShown(shown + 1);
        sound?.outcome(row.outcome, row.tier);
        if (isDeep(row)) setMoment(row);
      },
      shown === 0 ? 600 : afterDeep ? MOMENT_MS + 400 : gap,
    );
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, rows.length, stage]);

  useEffect(() => {
    if (!moment) return;
    const id = setTimeout(() => setMoment(null), MOMENT_MS);
    return () => clearTimeout(id);
  }, [moment]);

  const walkers = walkersOf(state, true);
  const goal = goalOf(walkers, state.room.rounds_total);
  const past = useMemo(() => builtBefore(state.room.code, state.round!.n), [state.room.code, state.round]);
  const trip = journey(walkers, goal, past, false);
  const { leg, arrived, done } = useLeg(trip, stage === "woods");
  useEffect(() => {
    if (stage === "woods") rememberBuilt(state.room.code, state.round!.n, trip.built.slice(past.length));
    // Once per round, when the map comes up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);
  const star = moment && walkers.find((r) => r.nickname === moment.nickname);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <DeepCutMoment show={!!moment} name={moment?.nickname ?? ""} answer={moment?.matched ?? moment?.input ?? ""} label={t.tiers[4]} critter={star?.critter} color={star?.color} />
      {stage === "answers" && <h2 className="tv-prompt" style={{ fontSize: 38 }}>{state.round!.prompt}</h2>}

      {stage === "answers" ? (
        <>
          <div className={`reveal-list${rows.length > 6 ? " dense" : ""}`}>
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
        <>
          {burst > 0 && <Confetti key={burst} count={40} spread={900} />}
          <div className="row">
            <LegTitle leg={leg} idle={arrived ? (last ? t.lastWord : headline(t, walkers) ?? t.scores) : t.scores} ways={t.ways} />
            <NextButton seconds={Math.ceil(trip.end) + (last ? 4 : 7)} label={last ? t.seeFinale : t.nextRound} onNext={onNext} />
          </div>
          <div className="woods">
            <Woods
              all={walkers}
              goal={goal}
              past={past}
              trip={trip}
              labels={{ start: t.startLabel, finish: t.finish }}
              onSetOff={(tier) => tier >= 3 && sound?.whoosh()}
              onArrive={(tier) => {
                sound?.land(tier === 5);
                if (tier === 5) setBurst((n) => n + 1);
              }}
            />
          </div>
          <Ranks all={walkers} done={done} />
        </>
      )}
    </div>
  );
}

/** Moves on by itself. If the connection drops at that moment, it tries again every few seconds. */
function NextButton({ seconds, label, onNext }: { seconds: number; label: (s: number) => string; onNext: () => Promise<boolean> }) {
  const [left, setLeft] = useState(seconds);
  const busy = useRef(false);
  async function go() {
    if (busy.current) return;
    busy.current = true;
    const ok = await onNext();
    busy.current = false;
    if (!ok) setLeft(3);
  }
  useEffect(() => {
    if (left <= 0) {
      go();
      return;
    }
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);
  return <button onClick={go} style={{ fontSize: 22, padding: 20 }}>{label(left)}</button>;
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
        boxShadow: deep ? "0 0 0 4px rgba(210,60,47,0.22), var(--shadow)" : undefined,
      }}
    >
      <RouteSign outcome={row.outcome} tier={row.tier} size={52} />
      <span className="muted" style={{ width: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.nickname}</span>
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
