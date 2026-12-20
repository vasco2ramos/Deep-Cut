"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { CountUp } from "@/components/anim";
import { RouteSign } from "@/components/icons";
import { CRITTERS, Critter, CritterG, CottageG, HutG, LeafBurstG, MushroomG, TreeG, type CritterKind } from "@/components/Critters";

/** Scarf colours, one per player. */
export const PLAYER_COLORS = [
  "#d23c2f", "#2f7f8a", "#f3a531", "#7b4fa0", "#4f8a3a", "#e26d9c",
  "#3a5ba0", "#b5651d", "#1f9e89", "#8c2f5d", "#9ab83a", "#5c4a3a",
];

export type Racer = {
  nickname: string;
  color: string;
  critter: CritterKind;
  from: number; // km before this round
  to: number; // km after this round
  tier?: number | null;
  outcome?: string;
};

/** Stable animal and scarf per player: sorted by name so TV and phones agree. */
export function castOf(names: string[]) {
  const sorted = [...names].sort((a, b) => a.localeCompare(b));
  return new Map(sorted.map((n, i) => [n, { critter: CRITTERS[i % CRITTERS.length], color: PLAYER_COLORS[i % PLAYER_COLORS.length] }]));
}

const W = 1200;
const X0 = 90;
const X1 = 1080;

// Deterministic pseudo-random so the scenery doesn't jump between renders.
const rnd = (i: number) => {
  const x = Math.sin(i * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

/**
 * One forest trail per player, from the little hut to Grandma's cottage.
 * Animals hop along by their points. Shortcuts (tier 3-4) leap over the trees;
 * a deep cut (tier 5) is a huge leap with a burst of leaves and a glowing trail.
 * Lanes go one after another, smallest gain first, so the best move lands last.
 */
export function RaceTrack({
  racers,
  max,
  animate = true,
  laneH = 96,
  startDelay = 0.3,
  labels,
  onJump,
}: {
  racers: Racer[];
  max: number;
  animate?: boolean;
  laneH?: number;
  startDelay?: number;
  labels: { start: string; finish: string; shortcut: string; deepCut: string };
  onJump?: (r: Racer) => void;
}) {
  const order = [...racers].map((r, i) => ({ r, i })).sort((a, b) => a.r.to - a.r.from - (b.r.to - b.r.from));
  const delayOf = new Map(order.map(({ i }, k) => [i, startDelay + k * 0.75]));
  useEffect(() => {
    if (!animate || !onJump) return;
    const ids = racers.map((r, i) => {
      const tier = r.outcome === "scored" ? r.tier ?? 0 : 0;
      if (tier < 3 || r.to <= r.from) return null;
      return setTimeout(() => onJump(r), (delayOf.get(i) ?? 0) * 1000);
    });
    return () => ids.forEach((id) => id && clearTimeout(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate]);

  const top = 64;
  const H = top + racers.length * laneH + 10;
  const x = (km: number) => X0 + Math.min(1, km / max) * (X1 - X0);
  const scale = Math.min(1, laneH / 96) * 0.95;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", overflow: "visible" }} role="img" aria-label="race">
      {/* meadow */}
      <rect x={0} y={top - 20} width={W} height={H - top + 20} rx={22} fill="#dfe8c4" />
      <HutG x={X0 - 40} y={top - 6} s={0.9} />
      <text x={X0 - 40} y={top + 14} textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--muted)" style={{ fontFamily: "Fredoka Variable, sans-serif" }}>{labels.start}</text>
      <CottageG x={X1 + 62} y={top - 2} s={1.05} />
      <text x={X1 + 62} y={top + 18} textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--text)" style={{ fontFamily: "Fredoka Variable, sans-serif" }}>{labels.finish}</text>

      {/* picket fence at the finish */}
      {Array.from({ length: Math.ceil((H - top) / 16) }, (_, k) => (
        <path key={k} d={`M${X1 + 18} ${top + 24 + k * 16} l5 -5 l5 5 v12 h-10 z`} fill="#fffaf0" stroke="#3b2a1e" strokeWidth="1.5" />
      ))}

      {racers.map((r, i) => {
        const y = top + i * laneH + laneH / 2 + 10;
        const fx = x(r.from);
        const tx = x(r.to);
        const tier = r.outcome === "scored" ? r.tier ?? 0 : 0;
        const jump = tier >= 3 && r.to > r.from;
        const deep = tier === 5 && r.to > r.from;
        const arc = deep ? laneH * 1.4 : laneH * 0.7;
        const d = delayOf.get(i) ?? 0;
        const dur = deep ? 1.7 : jump ? 1.2 : 1.0;
        // Hops along the trail: more hops for longer walks.
        const hops = Math.max(2, Math.round((tx - fx) / 60));
        const hopX = Array.from({ length: hops * 2 + 1 }, (_, k) => fx + ((tx - fx) * k) / (hops * 2));
        const hopY = hopX.map((_, k) => (k % 2 ? y - 14 * scale : y));
        const trees = laneH >= 60 ? [0.22, 0.47, 0.71].map((f, k) => ({ f, k })) : [];
        return (
          <g key={r.nickname}>
            {/* trail with grassy edges */}
            <path
              d={`M${X0 - 20} ${y + 6} C ${X0 + 250} ${y + 2}, ${X0 + 500} ${y + 12}, ${X1 + 10} ${y + 6}`}
              fill="none"
              stroke="#c9ad7d"
              strokeWidth={Math.min(40, laneH * 0.42) + 4}
              strokeLinecap="round"
            />
            <path
              d={`M${X0 - 20} ${y + 6} C ${X0 + 250} ${y + 2}, ${X0 + 500} ${y + 12}, ${X1 + 10} ${y + 6}`}
              fill="none"
              stroke="var(--road)"
              strokeWidth={Math.min(40, laneH * 0.42)}
              strokeLinecap="round"
            />
            {/* pebbles */}
            {Array.from({ length: 8 }, (_, k) => (
              <circle key={k} cx={X0 + rnd(i * 31 + k) * (X1 - X0)} cy={y + 2 + rnd(i * 17 + k) * 10} r={1.6 + rnd(k + i) * 1.4} fill="#b89a6a" opacity="0.6" />
            ))}
            {/* trees between lanes: the long way round */}
            {trees.map(({ f, k }) => (
              <TreeG key={k} x={X0 + f * (X1 - X0) + rnd(i * 7 + k) * 40} y={y - laneH * 0.28} s={0.55 * scale + 0.2} kind={i + k} />
            ))}
            {laneH >= 60 && <MushroomG x={X0 + rnd(i + 99) * (X1 - X0)} y={y + laneH * 0.36} s={0.9} />}

            {animate && deep && (
              <motion.path
                d={`M${X0 - 20} ${y + 6} L${X1 + 10} ${y + 6}`}
                stroke="var(--t5)"
                strokeWidth={laneH * 0.6}
                strokeLinecap="round"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.3, 0, 0.22, 0] }}
                transition={{ delay: d + dur * 0.9, duration: 1.2 }}
              />
            )}

            {/* ground covered: footprints in the player's colour */}
            <motion.path
              d={`M${X0 - 10} ${y + 6} L${tx} ${y + 6}`}
              stroke={r.color}
              strokeWidth="5"
              strokeDasharray="2 14"
              strokeLinecap="round"
              opacity="0.8"
              initial={{ pathLength: (fx - X0 + 10) / Math.max(1, tx - X0 + 10) }}
              animate={{ pathLength: animate ? 1 : (fx - X0 + 10) / Math.max(1, tx - X0 + 10) }}
              transition={{ delay: d + (jump ? dur * 0.85 : 0), duration: jump ? 0.4 : dur }}
            />

            {/* the leap over the trees */}
            {animate && jump && (
              <motion.path
                d={`M${fx} ${y} Q${(fx + tx) / 2} ${y - arc * 1.8} ${tx} ${y}`}
                fill="none"
                stroke={deep ? "var(--t5)" : "var(--t4)"}
                strokeWidth={deep ? 5 : 3.5}
                strokeDasharray="1 10"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: [0, 1, 1, 0.5] }}
                transition={{ delay: d, duration: dur, ease: "easeOut" }}
              />
            )}

            {/* the animal */}
            <motion.g
              initial={{ x: fx, y }}
              animate={
                animate
                  ? jump
                    ? { x: [fx, (fx + tx) / 2, tx], y: [y, y - arc, y] }
                    : { x: hopX, y: hopY }
                  : { x: fx, y }
              }
              transition={{ delay: d, duration: dur, ease: jump ? "easeInOut" : "linear" }}
            >
              {deep && animate && (
                <motion.g
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: [0, 1, 0], scale: [0.4, 1.4, 2] }}
                  transition={{ delay: d + dur, duration: 1 }}
                >
                  <LeafBurstG n={10} r={44} />
                </motion.g>
              )}
              <g transform="translate(0 -18)">
                <CritterG kind={r.critter} color={r.color} scale={scale} />
              </g>
              <g transform={`translate(0 ${-62 * scale - 6})`}>
                <rect x={-r.nickname.length * 6.5 - 10} y={-16} width={r.nickname.length * 13 + 20} height={24} rx={6} fill="#fffaf0" stroke="#3b2a1e" strokeWidth="1.8" />
                <text x="0" y="2" textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--text)" style={{ fontFamily: "Fredoka Variable, sans-serif" }}>
                  {r.nickname}
                </text>
              </g>
            </motion.g>

            {/* what they did this round */}
            {animate && r.outcome && (
              <motion.g
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: d + dur, type: "spring", stiffness: 400, damping: 14 }}
                style={{ originX: `${tx + 56}px`, originY: `${y}px` }}
              >
                <foreignObject x={tx + 40} y={y - 30} width="48" height="48">
                  <RouteSign outcome={r.outcome as "scored"} tier={r.tier} size={44} animate={false} />
                </foreignObject>
                {r.to > r.from && (
                  <text x={tx + 94} y={y + 2} fontSize={deep ? 30 : 24} fontWeight="800" fill={deep ? "var(--t5)" : "var(--text)"} style={{ fontFamily: "Fredoka Variable, sans-serif" }}>
                    +{r.to - r.from}{deep ? ` · ${labels.deepCut.toUpperCase()}` : ""}
                  </text>
                )}
              </motion.g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Seconds until every animal in a race has landed. */
export function raceDuration(racers: Racer[], startDelay = 0.3) {
  return startDelay + Math.max(0, racers.length - 1) * 0.75 + 1.7 + 0.3;
}

/** Rank list beside the track: positions re-sort when scores change. */
export function Standings({ racers, title, revealAfter = 0 }: { racers: Racer[]; title: string; revealAfter?: number }) {
  const [after, setAfter] = useState(revealAfter <= 0);
  useEffect(() => {
    if (revealAfter <= 0) return;
    const id = setTimeout(() => setAfter(true), revealAfter * 1000);
    return () => clearTimeout(id);
  }, [revealAfter]);
  const km = (r: Racer) => (after ? r.to : r.from);
  const sorted = [...racers].sort((a, b) => km(b) - km(a));
  return (
    <div className="panel" style={{ gap: 6, minWidth: 260 }}>
      <strong style={{ fontSize: 22 }}>{title}</strong>
      {sorted.map((r, i) => (
        <motion.div key={r.nickname} layout transition={{ type: "spring", stiffness: 260, damping: 26 }} className="row" style={{ fontSize: 20 }}>
          <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ width: 20, fontWeight: 800 }}>{i + 1}</span>
            <Critter kind={r.critter} color={r.color} size={38} />
            {r.nickname}
          </span>
          <strong><CountUp value={km(r)} /> km</strong>
        </motion.div>
      ))}
    </div>
  );
}

/**
 * Full-screen moment for a deep cut: the forest goes dark, a red trail slashes
 * through it, leaves fly, and the player's animal and answer land in the middle.
 */
export function DeepCutMoment({ show, name, answer, label, critter, color }: { show: boolean; name: string; answer: string; label: string; critter?: CritterKind; color?: string }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4 } }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            background: "radial-gradient(circle at 50% 50%, rgba(47, 93, 58, 0.94), rgba(20, 32, 22, 0.97))",
            display: "grid",
            placeItems: "center",
            overflow: "hidden",
          }}
        >
          {/* silhouettes of trees around the edge */}
          <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden>
            {Array.from({ length: 14 }, (_, k) => {
              const left = k < 7;
              const tx = left ? 40 + (k % 7) * 70 * rnd(k) : 1560 - (k % 7) * 70 * rnd(k);
              const ty = 300 + rnd(k + 3) * 600;
              return <path key={k} d={`M${tx} ${ty - 260} l90 180 h-50 l80 160 h-240 l80 -160 h-50 z`} fill="#142016" opacity={0.75} />;
            })}
          </svg>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            style={{
              position: "absolute",
              left: "-30vw",
              top: "calc(50% - 45px)",
              width: "160vw",
              height: 90,
              background: "var(--t5)",
              originX: 0.5,
              boxShadow: "0 0 80px rgba(210, 60, 47, 0.75)",
              rotate: -24,
            }}
          />
          {/* falling leaves */}
          {Array.from({ length: 22 }, (_, k) => (
            <motion.div
              key={k}
              initial={{ y: -80, x: `${rnd(k) * 100}vw`, rotate: 0, opacity: 0 }}
              animate={{ y: "105vh", rotate: 360 * (rnd(k + 5) > 0.5 ? 1 : -1), opacity: [0, 1, 1, 0.8] }}
              transition={{ delay: 0.2 + rnd(k + 9) * 0.8, duration: 2.2 + rnd(k + 2), ease: "easeIn" }}
              style={{ position: "absolute", top: 0, left: 0, width: 18, height: 18, borderRadius: "0 70% 0 70%", background: ["#d23c2f", "#e8742c", "#f3a531", "#6c9a4a"][k % 4] }}
            />
          ))}
          <div style={{ position: "relative", textAlign: "center", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              {critter && (
                <motion.div initial={{ x: -300, y: 80, rotate: -30 }} animate={{ x: 0, y: [80, -60, 0], rotate: 0 }} transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}>
                  <div style={{ background: "#fffaf0", borderRadius: "50%", padding: 18, boxShadow: "0 0 0 6px var(--t5)" }}>
                    <Critter kind={critter} color={color ?? "#d23c2f"} size={150} />
                  </div>
                </motion.div>
              )}
              <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.45, type: "spring", stiffness: 260, damping: 11 }}>
                <RouteSign outcome="scored" tier={5} size={150} animate={false} />
              </motion.div>
            </div>
            <motion.div
              initial={{ y: 40, opacity: 0, letterSpacing: "0.5em" }}
              animate={{ y: 0, opacity: 1, letterSpacing: "0.04em" }}
              transition={{ delay: 0.6, duration: 0.5 }}
              style={{ fontFamily: "Fredoka Variable, sans-serif", fontSize: 120, fontWeight: 700, lineHeight: 1, textShadow: "0 6px 0 #962a20" }}
            >
              {label.toUpperCase()}
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} style={{ fontSize: 40, fontFamily: "Fredoka Variable, sans-serif" }}>
              {name} · <span style={{ color: "#f6c9a8" }}>{answer}</span> · +100 km
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
