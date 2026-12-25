"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { AnswerForm } from "@/components/AnswerForm";
import { Confetti, CountUp, RarityMeter, TimerRing, tierColor } from "@/components/anim";
import { RouteSign } from "@/components/icons";
import { LogoMark } from "@/components/Logo";
import { SecondLookPanel } from "@/components/SecondLook";
import { getLang, party, seeSecondLook, setLang as saveLang, type PlayerSummary, type SecondLook } from "@/lib/client";
import { CRITTERS, CRITTER_NAMES, Critter } from "@/components/Critters";
import { PhoneFinale } from "@/components/Finale";
import { PLAYER_COLORS, castOf, type Cast } from "@/lib/cast";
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
      const nick = name.trim();
      await party.join(c, nick, lang);
      remember("dc.nick", nick);
      remember("dc.room", c);
      saveLang(lang);
      setJoined(c);
    } catch (e) {
      const m = (e as Error).message;
      setErr(m.includes("room_not_found") ? t.roomNotFound : m.includes("name_taken") ? t.nameTaken : m.includes("room_full") ? t.roomFull : m);
    } finally {
      setBusy(false);
    }
  }

  if (joined) return <Controller code={joined} lang={lang} name={name} onLeave={(why) => {
    setJoined(null);
    setErr(why ?? null);
  }} />;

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

function Controller({ code, lang, name, onLeave }: { code: string; lang: Lang; name: string; onLeave: (why?: string) => void }) {
  const { state, deadline, finale, apply, ping, error } = useRoom(code, true);
  const t = T[lang];
  const [finalReady, setFinalReady] = useState(false);
  const roomDone = state?.room.status === "finished";
  // The TV says when its finale starts, so phones don't spoil it. This is only the fallback.
  useEffect(() => {
    if (!roomDone) return setFinalReady(false);
    const id = setTimeout(() => setFinalReady(true), 60000);
    return () => clearTimeout(id);
  }, [roomDone]);

  useEffect(() => {
    ping(); // tell the TV someone joined
  }, [ping]);

  useEffect(() => {
    if (error?.includes("room_not_found")) onLeave();
  }, [error, onLeave]);

  // Left, or removed on the TV.
  const out = !!state && !state.players.some((p) => p.me);
  useEffect(() => {
    if (out) onLeave(t.removed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [out]);

  async function pick(critter: number) {
    try {
      apply(await party.pick(code, critter));
      ping();
      sound?.land();
    } catch (e) {
      console.warn((e as Error).message); // someone was faster; the grid updates by itself
    }
  }

  async function leave() {
    await party.leave(code).catch(() => {});
    ping();
    onLeave(t.removed);
  }

  const submit = useCallback(
    async (text: string) => {
      try {
        apply(await party.submit(code, text));
        ping();
        return true;
      } catch (e) {
        const m = (e as Error).message;
        // Already in, or the round just closed: the next refresh shows the right screen.
        if (m.includes("already_answered") || m.includes("no_live_round")) return true;
        console.warn(m);
        return false;
      }
    },
    [code, apply, ping],
  );

  if (!state) return <p className="muted">{t.loading}</p>;
  const r = state.round;
  const me = state.players.find((p) => p.me);
  const finished = state.room.status === "finished";
  const cast = castOf(state.players);
  const mine = me ? cast.get(me.nickname) : undefined;
  const avatar = mine ? <Critter kind={mine.critter} color={mine.color} size={110} /> : <LogoMark size={110} />;

  let view: string;
  if (finished && (finale || finalReady || !r?.revealed)) view = "final";
  else if (!r) view = "lobby";
  else if (!r.revealed && !r.me?.answered) view = `answer-${r.id}`;
  else if (!r.revealed) view = `locked-${r.id}`;
  else view = `result-${r.id}`;

  return (
    <>
      <div className="row">
        <span className="code-pill" style={{ fontSize: 16, letterSpacing: 3 }}>{state.room.code}</span>
        <strong className="pill" style={{ padding: "3px 14px 3px 8px", fontSize: 16 }}>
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
          {view === "lobby" && (
            <>
              <Waiting t={t} avatar={avatar} />
              <AnimalPicker t={t} lang={lang} players={state.players} onPick={pick} />
            </>
          )}
          {view.startsWith("answer") && r && (
            <AnswerForm prompt={r.prompt} deadline={deadline} total={r.timer_s} placeholder={t.answerPlaceholder} submitLabel={t.submit} onSubmit={submit} />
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
      {!view.startsWith("answer") && (
        <button className="quiet" onClick={leave}>{t.leave}</button>
      )}
    </>
  );
}

/** Every animal at once: yours is ringed, the ones others have are faded. */
function AnimalPicker({ t, lang, players, onPick }: { t: Dict; lang: Lang; players: { critter: number | null; me: boolean | null }[]; onPick: (critter: number) => void }) {
  return (
    <div className="panel">
      <strong>{t.pickAnimal}</strong>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
        {CRITTERS.map((kind, i) => {
          const owner = players.find((p) => p.critter === i);
          const taken = !!owner && !owner.me;
          return (
            <motion.button
              key={kind}
              type="button"
              className="ghost"
              whileTap={{ scale: 0.9 }}
              disabled={taken}
              aria-pressed={!!owner?.me}
              aria-label={CRITTER_NAMES[lang][kind]}
              onClick={() => !owner?.me && onPick(i)}
              style={{ padding: "8px 4px", display: "grid", placeItems: "center", borderColor: owner?.me ? PLAYER_COLORS[i] : undefined, borderWidth: owner?.me ? 3 : undefined, opacity: taken ? 0.25 : 1 }}
            >
              <Critter kind={kind} color={PLAYER_COLORS[i]} size={56} />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function FinalView({ t, lang, code, me, cast }: { t: Dict; lang: Lang; code: string; me: string; cast: Cast }) {
  const [rows, setRows] = useState<PlayerSummary[] | null>(null);
  const [look, setLook] = useState<SecondLook[]>([]);
  useEffect(() => {
    party.summary(code).then(setRows).catch(() => setRows([]));
    seeSecondLook({ code }).then((l) => setLook(l.filter((r) => r.nickname === me))).catch(() => {});
  }, [code, me]);
  if (!rows) return <p className="muted">{t.loading}</p>;
  return (
    <>
      <SecondLookPanel t={t} rows={look} />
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
