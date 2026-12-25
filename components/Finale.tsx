"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Confetti, CountUp, tierColor } from "@/components/anim";
import { CRITTER_NAMES, Critter, CottageG, Crown, TreeG } from "@/components/Critters";
import { RouteSign } from "@/components/icons";
import type { PlayerSummary } from "@/lib/client";
import type { Cast } from "@/lib/cast";
import type { T, Lang } from "@/lib/i18n";

type Dict = (typeof T)[Lang];
export type AwardKey = "deep" | "shortcuts" | "steady" | "herd" | "lost";
export type Award = { key: AwardKey; nickname: string; value: number };

const FIELD: Record<AwardKey, keyof PlayerSummary> = {
  deep: "deep_cuts",
  shortcuts: "shortcuts",
  steady: "scored",
  herd: "duplicates",
  lost: "misses",
};

/**
 * One winner per award, highest count wins, ties go to the higher score.
 * Spread the love: when someone already has an award, a tied runner-up gets it.
 */
export function computeAwards(rows: PlayerSummary[]): Award[] {
  const won = new Map<string, number>();
  const out: Award[] = [];
  for (const key of ["deep", "shortcuts", "steady", "herd", "lost"] as AwardKey[]) {
    const f = FIELD[key];
    const best = Math.max(0, ...rows.map((r) => Number(r[f]) || 0));
    if (best <= 0) continue;
    const tied = rows.filter((r) => Number(r[f]) === best).sort((a, b) => (won.get(a.nickname) ?? 0) - (won.get(b.nickname) ?? 0) || b.score - a.score);
    const w = tied[0];
    won.set(w.nickname, (won.get(w.nickname) ?? 0) + 1);
    out.push({ key, nickname: w.nickname, value: best });
  }
  return out;
}

const AWARD_ICON: Record<AwardKey, { outcome: "scored" | "duplicate" | "no_match"; tier?: number }> = {
  deep: { outcome: "scored", tier: 5 },
  shortcuts: { outcome: "scored", tier: 4 },
  steady: { outcome: "scored", tier: 2 },
  herd: { outcome: "duplicate" },
  lost: { outcome: "no_match" },
};

const PODIUM = [
  { height: 230, delay: 1.7, bg: "var(--t5)", size: 170 },
  { height: 170, delay: 1.0, bg: "var(--t3)", size: 130 },
  { height: 135, delay: 0.4, bg: "var(--moss)", size: 130 },
];

/** TV: a podium for the top three on the left, awards on the right, all on one screen. */
export function TvFinale({ t, rows, cast, onPlayAgain }: { t: Dict; rows: PlayerSummary[]; cast: Cast; onPlayAgain: () => void }) {
  const podium = [rows[1], rows[0], rows[2]].filter(Boolean) as PlayerSummary[];
  const awards = computeAwards(rows);
  const rest = rows.slice(3);

  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 14 }} style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <svg width="88" height="72" viewBox="-50 -66 100 80" aria-hidden><CottageG x={0} y={6} s={1.2} /></svg>
        <h1 style={{ fontSize: 60 }}>{t.finale}</h1>
      </motion.div>

      <div className="tv-finale">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, position: "relative" }}>
          <Burst delay={PODIUM[0].delay + 1.2} />
          <div style={{ width: "100%" }}>
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 16 }}>
              <svg width="80" height="110" viewBox="-24 -60 48 66" aria-hidden><TreeG x={0} y={0} kind={0} /></svg>
              {podium.map((p) => {
                const place = rows.indexOf(p);
                const c = cast.get(p.nickname);
                const { height, delay, bg, size } = PODIUM[place];
                return (
                  <div key={p.nickname} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: "0 1 220px", minWidth: 0 }}>
                    {place === 0 && (
                      <motion.div initial={{ y: -120, rotate: -30, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} transition={{ delay: delay + 1.2, type: "spring", stiffness: 260, damping: 13 }}>
                        <Crown size={70} />
                      </motion.div>
                    )}
                    {/* drop in, squash on landing */}
                    <motion.div
                      style={{ originY: 1 }}
                      initial={{ y: -260, opacity: 0, scaleY: 1.15, scaleX: 0.9 }}
                      animate={{ y: 0, opacity: 1, scaleY: [1.15, 1.15, 0.7, 1.08, 1], scaleX: [0.9, 0.9, 1.22, 0.96, 1] }}
                      transition={{
                        y: { delay: delay + 0.5, duration: 0.42, ease: "easeIn" },
                        opacity: { delay: delay + 0.5, duration: 0.1 },
                        default: { delay: delay + 0.5, duration: 0.85, times: [0, 0.48, 0.58, 0.8, 1] },
                      }}
                    >
                      {c && <Critter kind={c.critter} color={c.color} size={size} />}
                    </motion.div>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height }}
                      transition={{ delay, duration: 0.5, ease: [0.2, 0.9, 0.3, 1.1] }}
                      style={{ width: "100%", background: bg, borderRadius: "16px 16px 0 0", border: "3px solid #3b2a1e", borderBottom: 0, color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 12, overflow: "hidden" }}
                    >
                      <span className="display" style={{ fontSize: 52, fontWeight: 700, lineHeight: 1 }}>{place + 1}</span>
                      <span className="display" style={{ fontSize: 26, fontWeight: 600 }}>{p.nickname}</span>
                      <span className="display" style={{ fontSize: 21 }}><CountUp value={p.score} /> km</span>
                    </motion.div>
                  </div>
                );
              })}
              <svg width="80" height="110" viewBox="-24 -60 48 66" aria-hidden><TreeG x={0} y={0} kind={1} /></svg>
            </div>
            <div style={{ height: 14, background: "#7a5233", borderRadius: 8, border: "3px solid #3b2a1e" }} />
          </div>

          {rest.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.2 }} style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
              {rest.map((p, i) => {
                const c = cast.get(p.nickname);
                return (
                  <span key={p.nickname} className="chip" style={{ gap: 6, padding: "5px 14px 5px 10px", fontSize: 19 }}>
                    <span>{i + 4}</span>
                    {c && <Critter kind={c.critter} color={c.color} size={34} />}
                    {p.nickname} <span className="muted">{p.score} km</span>
                  </span>
                );
              })}
            </motion.div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {awards.length > 0 && <motion.strong initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3 }} style={{ fontSize: 26 }}>{t.awards}</motion.strong>}
          {awards.map((a, i) => {
            const c = cast.get(a.nickname);
            const ic = AWARD_ICON[a.key];
            return (
              <motion.div
                key={a.key}
                className="panel"
                initial={{ x: 80, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 3.2 + i * 0.4, type: "spring", stiffness: 260, damping: 20 }}
                style={{ flexDirection: "row", alignItems: "center", gap: 14, padding: "10px 18px", borderLeft: `7px solid ${ic.tier ? tierColor(ic.tier) : "var(--t1)"}` }}
              >
                <RouteSign outcome={ic.outcome} tier={ic.tier} size={42} animate={false} />
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 21 }}>{t.award[a.key].title}</strong>
                  <div className="muted" style={{ fontSize: 17 }}>{t.award[a.key].line(a.value)}</div>
                </div>
                <span className="display" style={{ fontSize: 22, fontWeight: 600 }}>{a.nickname}</span>
                {c && <Critter kind={c.critter} color={c.color} size={62} />}
              </motion.div>
            );
          })}
          <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 5 }} onClick={onPlayAgain} style={{ fontSize: 24, padding: 18, marginTop: 4 }}>
            {t.playAgain}
          </motion.button>
        </div>
      </div>
    </div>
  );
}

/** Leaves fly when the winner lands, not when the screen opens. */
function Burst({ delay }: { delay: number }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setOn(true), delay * 1000);
    return () => clearTimeout(id);
  }, [delay]);
  return on ? <Confetti count={80} spread={900} /> : null;
}

/** Phone: where you finished, your animal, your numbers and your best answer. */
export function PhoneFinale({ t, lang, rows, me, cast }: { t: Dict; lang: Lang; rows: PlayerSummary[]; me: string; cast: Cast }) {
  const mine = rows.find((r) => r.nickname === me);
  const place = rows.findIndex((r) => r.nickname === me) + 1;
  const c = cast.get(me);
  const myAwards = computeAwards(rows).filter((a) => a.nickname === me);
  if (!mine) return null;
  const stats: [string, number, string][] = [
    [t.stats.deep, mine.deep_cuts, "var(--t5)"],
    [t.stats.shortcuts, mine.shortcuts, "var(--t4)"],
    [t.stats.dupes, mine.duplicates, "#c99a1e"],
    [t.stats.misses, mine.misses, "var(--t1)"],
  ];
  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 14 }}>
      {place === 1 && <Confetti count={50} />}
      <div className="panel" style={{ alignItems: "center", textAlign: "center", gap: 6 }}>
        <span className="muted">{t.finale}</span>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 12 }} className="display" style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: 72, fontWeight: 700, lineHeight: 1, color: place === 1 ? "var(--t5)" : "var(--text)" }}>
          {place === 1 && <Crown size={64} />}
          {place}
        </motion.div>
        <span>{t.youPlaced(place, rows.length)}</span>
        {c && (
          <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 1.1 }}>
            <Critter kind={c.critter} color={c.color} size={130} />
          </motion.div>
        )}
        {c && <span className="muted small">{t.youAre(CRITTER_NAMES[lang][c.critter])}</span>}
        <strong className="points"><CountUp value={mine.score} /> km</strong>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {stats.map(([label, n, color], i) => (
          <motion.div key={label} className="panel" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.1 }} style={{ gap: 2, padding: 14, borderLeft: `5px solid ${color}` }}>
            <span className="display" style={{ fontSize: 32, fontWeight: 700 }}>{n}</span>
            <span className="muted small">{label}</span>
          </motion.div>
        ))}
      </div>

      {mine.best && (
        <motion.div className="panel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <RouteSign outcome="scored" tier={mine.best.tier} size={46} />
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <span className="muted small">{t.bestAnswer}{mine.best.prompt ? ` · ${mine.best.prompt}` : ""}</span>
            <strong style={{ fontSize: 22 }}>{mine.best.answer}</strong>
          </div>
          <strong style={{ color: tierColor(mine.best.tier) }}>+{mine.best.points}</strong>
        </motion.div>
      )}

      {myAwards.map((a) => (
        <motion.div key={a.key} className="panel" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 1, type: "spring" }} style={{ flexDirection: "row", alignItems: "center", gap: 12, background: "#fff6dc" }}>
          <RouteSign outcome={AWARD_ICON[a.key].outcome} tier={AWARD_ICON[a.key].tier} size={40} animate={false} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <strong>{t.award[a.key].title}</strong>
            <span className="muted small">{t.award[a.key].line(a.value)}</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
