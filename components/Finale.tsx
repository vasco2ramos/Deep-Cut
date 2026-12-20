"use client";

import { motion } from "motion/react";
import { Confetti, CountUp, tierColor } from "@/components/anim";
import { CRITTER_NAMES, Critter, CottageG, TreeG, type CritterKind } from "@/components/Critters";
import { RouteSign } from "@/components/icons";
import type { PlayerSummary } from "@/lib/client";
import type { T, Lang } from "@/lib/i18n";

type Dict = (typeof T)[Lang];
type Cast = Map<string, { critter: CritterKind; color: string }>;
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

/** TV: Grandma's house, a podium for the top three, then the awards. */
export function TvFinale({ t, rows, cast, onPlayAgain }: { t: Dict; rows: PlayerSummary[]; cast: Cast; onPlayAgain: () => void }) {
  const podium = [rows[1], rows[0], rows[2]].filter(Boolean) as PlayerSummary[];
  const heights: Record<number, number> = { 0: 230, 1: 170, 2: 135 };
  const awards = computeAwards(rows);
  const rest = rows.slice(3);

  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <Confetti count={90} />
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 14 }} style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <svg width="110" height="90" viewBox="-50 -66 100 80" aria-hidden><CottageG x={0} y={6} s={1.2} /></svg>
        <h1 style={{ fontSize: 76 }}>{t.finale}</h1>
      </motion.div>

      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 28, position: "relative" }}>
        <svg width="140" height="120" viewBox="-30 -60 60 70" style={{ position: "absolute", left: -150, bottom: 0 }} aria-hidden><TreeG x={0} y={6} s={1.1} kind={0} /></svg>
        <svg width="140" height="120" viewBox="-30 -60 60 70" style={{ position: "absolute", right: -150, bottom: 0 }} aria-hidden><TreeG x={0} y={6} s={1.1} kind={1} /></svg>
        {podium.map((p) => {
          const place = rows.indexOf(p);
          const c = cast.get(p.nickname);
          const delay = place === 0 ? 1.6 : place === 1 ? 0.9 : 0.3;
          return (
            <div key={p.nickname} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 250 }}>
              <motion.div
                initial={{ y: -300, opacity: 0 }}
                animate={place === 0 ? { y: [-300, 0, -24, 0, -14, 0], opacity: 1 } : { y: 0, opacity: 1 }}
                transition={{ delay: delay + 0.5, duration: place === 0 ? 1.4 : 0.6, ease: "easeOut" }}
              >
                {place === 0 && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: delay + 1.6, type: "spring" }} style={{ textAlign: "center", fontSize: 54, marginBottom: -10 }}>
                    👑
                  </motion.div>
                )}
                {c && <Critter kind={c.critter} color={c.color} size={place === 0 ? 170 : 130} />}
              </motion.div>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: heights[place] }}
                transition={{ delay, duration: 0.6, ease: "easeOut" }}
                style={{
                  width: "100%",
                  background: place === 0 ? "var(--t5)" : place === 1 ? "var(--t3)" : "var(--moss)",
                  borderRadius: "16px 16px 0 0",
                  border: "3px solid #3b2a1e",
                  borderBottom: 0,
                  color: "#fff",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  paddingTop: 12,
                  overflow: "hidden",
                }}
              >
                <span className="display" style={{ fontSize: 56, fontWeight: 700, lineHeight: 1 }}>{place + 1}</span>
                <span className="display" style={{ fontSize: 28, fontWeight: 600 }}>{p.nickname}</span>
                <span className="display" style={{ fontSize: 22, opacity: 0.9 }}><CountUp value={p.score} /> km</span>
              </motion.div>
            </div>
          );
        })}
      </div>
      <div style={{ width: "min(1100px, 100%)", height: 14, background: "#7a5233", borderRadius: 8, marginTop: -26, border: "3px solid #3b2a1e" }} />
      {rows[0] && <p className="muted" style={{ fontSize: 22, marginTop: -12 }}>{t.champion}: <strong style={{ color: "var(--text)" }}>{rows[0].nickname}</strong></p>}

      {awards.length > 0 && (
        <div style={{ width: "100%", maxWidth: 1300, display: "flex", flexDirection: "column", gap: 14 }}>
          <motion.strong initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.8 }} style={{ fontSize: 28, textAlign: "center" }}>{t.awards}</motion.strong>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(awards.length, 5)}, 1fr)`, gap: 16 }}>
            {awards.map((a, i) => {
              const c = cast.get(a.nickname);
              const ic = AWARD_ICON[a.key];
              return (
                <motion.div
                  key={a.key}
                  className="panel"
                  initial={{ y: 40, opacity: 0, rotate: i % 2 ? 3 : -3 }}
                  animate={{ y: 0, opacity: 1, rotate: 0 }}
                  transition={{ delay: 3 + i * 0.45, type: "spring", stiffness: 260, damping: 18 }}
                  style={{ alignItems: "center", textAlign: "center", gap: 6, padding: 18, borderTop: `6px solid ${ic.tier ? tierColor(ic.tier) : "var(--t1)"}` }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <RouteSign outcome={ic.outcome} tier={ic.tier} size={40} animate={false} />
                    {c && <Critter kind={c.critter} color={c.color} size={70} />}
                  </div>
                  <strong style={{ fontSize: 22 }}>{t.award[a.key].title}</strong>
                  <span className="display" style={{ fontSize: 24, fontWeight: 600 }}>{a.nickname}</span>
                  <span className="muted" style={{ fontSize: 17 }}>{t.award[a.key].line(a.value)}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {rest.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.4 + awards.length * 0.45 }} style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
          {rest.map((p, i) => {
            const c = cast.get(p.nickname);
            return (
              <span key={p.nickname} className="chip" style={{ gap: 6 }}>
                <span style={{ fontWeight: 800 }}>{i + 4}</span>
                {c && <Critter kind={c.critter} color={c.color} size={34} />}
                {p.nickname} <span className="muted">{p.score} km</span>
              </span>
            );
          })}
        </motion.div>
      )}

      <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 4.5 }} onClick={onPlayAgain} style={{ fontSize: 26, padding: "20px 44px" }}>
        {t.playAgain}
      </motion.button>
    </div>
  );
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
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 12 }} className="display" style={{ fontSize: 72, fontWeight: 700, lineHeight: 1, color: place === 1 ? "var(--t5)" : "var(--text)" }}>
          {place === 1 ? "👑 1" : place}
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
          <span style={{ fontSize: 34 }}>🏅</span>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <strong>{t.award[a.key].title}</strong>
            <span className="muted small">{t.award[a.key].line(a.value)}</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
