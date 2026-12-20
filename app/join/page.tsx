"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Confetti, CountUp, RarityMeter, TimerRing, WordReveal, tierColor } from "@/components/anim";
import { RouteSign } from "@/components/icons";
import { LogoMark } from "@/components/Logo";
import { getLang, party, setLang as saveLang, type PlayerSummary } from "@/lib/client";
import { Critter } from "@/components/Critters";
import { PhoneFinale } from "@/components/Finale";
import { castOf } from "@/components/RaceTrack";
import { LANGS, LANG_LABELS, T, type Lang } from "@/lib/i18n";
import { useRoom } from "@/lib/useRoom";
import { sound } from "@/lib/audio";

type Dict = (typeof T)[Lang];

function remember(key: string, value?: string) {
  try {
    if (value !== undefined) localStorage.setItem(key, value);
    return localStorage.getItem(key) ?? "";
  } catch {
    return value ?? "";
  }
}

export default function JoinPage() {
  return (
    <Suspense>
      <Join />
    </Suspense>
  );
}

function Join() {
  const params = useSearchParams();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [lang, setLang] = useState<Lang>("en");
  const [joined, setJoined] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const t = T[lang];

  useEffect(() => {
    setLang(getLang());
    setName(remember("dc.nick"));
    const c = (params.get("code") ?? remember("dc.room")).toUpperCase();
    setCode(c);
  }, [params]);

  async function join(e?: React.FormEvent) {
    e?.preventDefault();
    sound.unlock();
    setBusy(true);
    setErr(null);
    try {
      const c = code.trim().toUpperCase();
      await party.join(c, name, lang);
      remember("dc.nick", name);
      remember("dc.room", c);
      saveLang(lang);
      setJoined(c);
    } catch (e) {
      const m = (e as Error).message;
      setErr(m.includes("room_not_found") ? t.roomNotFound : m);
    } finally {
      setBusy(false);
    }
  }

  if (joined) return <Controller code={joined} lang={lang} name={name} onLeave={() => setJoined(null)} />;

  return (
    <motion.form onSubmit={join} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="row">
        <Link href="/" className="muted small">← {t.home}</Link>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <LogoMark size={48} animate />
        <h2>{t.partyJoin}</h2>
      </div>
      <label className="small muted">{t.roomCode}</label>
      <input
        type="text"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 4))}
        placeholder="ABCD"
        autoCapitalize="characters"
        autoComplete="off"
        style={{ letterSpacing: 8, fontWeight: 800, textAlign: "center", fontSize: 32 }}
      />
      <label className="small muted">{t.yourName}</label>
      <input type="text" value={name} maxLength={16} onChange={(e) => setName(e.target.value)} autoComplete="nickname" />
      <label className="small muted">{t.language}</label>
      <div className="langs">
        {LANGS.map((l) => (
          <button type="button" key={l} aria-pressed={l === lang} onClick={() => setLang(l)}>{LANG_LABELS[l]}</button>
        ))}
      </div>
      <motion.button whileTap={{ scale: 0.96 }} type="submit" disabled={busy || code.length !== 4 || !name.trim()}>
        {t.join}
      </motion.button>
      {err && <p className="small" style={{ color: "var(--bad)" }}>{err}</p>}
    </motion.form>
  );
}

function Controller({ code, lang, name, onLeave }: { code: string; lang: Lang; name: string; onLeave: () => void }) {
  const { state, deadline, apply, ping, error } = useRoom(code, true);
  const t = T[lang];
  const [finalReady, setFinalReady] = useState(false);
  const roomDone = state?.room.status === "finished";
  // Show the last round's result for a while, then the finale (the TV does the same).
  useEffect(() => {
    if (!roomDone) return;
    const id = setTimeout(() => setFinalReady(true), 16000);
    return () => clearTimeout(id);
  }, [roomDone]);

  useEffect(() => {
    ping(); // tell the TV someone joined
  }, [ping]);

  useEffect(() => {
    if (error?.includes("room_not_found")) onLeave();
  }, [error, onLeave]);

  const submit = useCallback(
    async (text: string) => {
      try {
        apply(await party.submit(code, text));
        ping();
      } catch (e) {
        console.warn((e as Error).message);
      }
    },
    [code, apply, ping],
  );

  if (!state) return <p className="muted">{t.loading}</p>;
  const r = state.round;
  const me = state.players.find((p) => p.me);
  const finished = state.room.status === "finished";
  const cast = castOf(state.players.map((p) => p.nickname));
  const mine = me ? cast.get(me.nickname) : undefined;
  const avatar = mine ? <Critter kind={mine.critter} color={mine.color} size={110} /> : <LogoMark size={110} />;

  let view: string;
  if (finished && (finalReady || !r?.revealed)) view = "final";
  else if (!r) view = "lobby";
  else if (!r.revealed && !r.me?.answered) view = `answer-${r.id}`;
  else if (!r.revealed) view = `locked-${r.id}`;
  else view = `result-${r.id}`;

  return (
    <>
      <div className="row">
        <span className="code-pill" style={{ fontSize: 16, letterSpacing: 3 }}>{state.room.code}</span>
        <strong style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {mine && <Critter kind={mine.critter} color={mine.color} size={36} />}
          {name} · <CountUp value={me?.score ?? 0} />
        </strong>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
          {view === "lobby" && <Waiting t={t} avatar={avatar} />}
          {view.startsWith("answer") && r && (
            <AnswerBox t={t} prompt={r.prompt} deadline={deadline} total={r.timer_s} onSubmit={submit} />
          )}
          {view.startsWith("locked") && r && (
            <div className="panel" style={{ alignItems: "center", textAlign: "center", padding: 28, gap: 18 }}>
              <TimerRing deadline={deadline} total={r.timer_s} size={72} />
              <p style={{ fontSize: 22, fontWeight: 700 }}>{t.lockedIn(r.me?.input || "—")}</p>
              <Bob>{mine ? <Critter kind={mine.critter} color={mine.color} size={80} /> : <LogoMark size={56} />}</Bob>
              <p className="muted">{t.lookAtTv}</p>
            </div>
          )}
          {view.startsWith("result") && r && <MyResult t={t} r={r} />}
          {view === "final" && me && <FinalView t={t} lang={lang} code={state.room.code} me={me.nickname} cast={cast} />}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function FinalView({ t, lang, code, me, cast }: { t: Dict; lang: Lang; code: string; me: string; cast: ReturnType<typeof castOf> }) {
  const [rows, setRows] = useState<PlayerSummary[] | null>(null);
  useEffect(() => {
    party.summary(code).then(setRows).catch(() => setRows([]));
  }, [code]);
  if (!rows) return <p className="muted">{t.loading}</p>;
  return (
    <>
      <PhoneFinale t={t} lang={lang} rows={rows} me={me} cast={cast} />
      <Link className="btn" href="/">{t.home}</Link>
    </>
  );
}

function Waiting({ t, avatar }: { t: Dict; avatar: React.ReactNode }) {
  return (
    <div className="panel" style={{ alignItems: "center", textAlign: "center", padding: 36, gap: 18 }}>
      <Bob>{avatar}</Bob>
      <p style={{ fontSize: 22, fontWeight: 700 }}>{t.lookAtTv}</p>
      <p className="muted">{t.waitingPlayers}</p>
    </div>
  );
}

function AnswerBox({
  t,
  prompt,
  deadline,
  total,
  onSubmit,
}: {
  t: Dict;
  prompt: string;
  deadline: number;
  total: number;
  onSubmit: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const sent = useRef(false);
  const textRef = useRef(text);
  textRef.current = text;

  const send = useCallback(
    (v: string) => {
      if (sent.current) return;
      sent.current = true;
      onSubmit(v);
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
        <span />
        <TimerRing deadline={deadline} total={total} size={64} />
      </div>
      <WordReveal text={prompt} />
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
        <motion.button whileTap={{ scale: 0.96 }} type="submit" disabled={!text.trim()}>{t.submit}</motion.button>
      </form>
    </div>
  );
}

function MyResult({ t, r }: { t: Dict; r: NonNullable<ReturnType<typeof useRoom>["state"]>["round"] & object }) {
  const [done, setDone] = useState(false);
  const me = r.me;
  useEffect(() => {
    sound?.outcome(me?.outcome ?? "empty", me?.tier);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const dup = me?.outcome === "duplicate";
  const tier = me?.outcome === "scored" ? me.tier ?? null : dup ? me?.tier ?? null : null;
  return (
    <div className="panel" style={{ gap: 16, position: "relative" }}>
      {done && !dup && tier && tier >= 4 && <Confetti />}
      <p className="muted small">{r.prompt}</p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <RouteSign outcome={(me?.outcome ?? "empty") as "scored"} tier={me?.outcome === "scored" ? tier : null} size={84} />
      </div>
      <RarityMeter tier={tier} names={t.tiers} onDone={() => setDone(true)} compact />
      <AnimatePresence>
        {done && (
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
            style={{ textAlign: "center" }}
          >
            <div className="points" style={{ color: me?.points ? tierColor(tier) : "var(--muted)" }}>
              +<CountUp value={me?.points ?? 0} duration={0.5} />
            </div>
            <p>
              {dup
                ? `${t.outcomeTitle.duplicate}: ${me?.matched ?? ""}`
                : me?.outcome === "scored"
                  ? t.countedAs(me.matched ?? "")
                  : me?.outcome === "late"
                    ? t.late
                    : !me?.answered || me?.outcome === "empty"
                      ? t.empty
                      : t.noMatch}
            </p>
            <p className="muted small" style={{ marginTop: 8 }}>{t.lookAtTv}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Gentle floating motion for waiting screens. */
function Bob({ children }: { children: React.ReactNode }) {
  return (
    <motion.div animate={{ y: [0, -8, 0], rotate: [0, -3, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}>
      {children}
    </motion.div>
  );
}
