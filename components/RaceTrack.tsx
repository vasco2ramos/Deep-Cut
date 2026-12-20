"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { CountUp } from "@/components/anim";
import { RouteSign } from "@/components/icons";

export const PLAYER_COLORS = [
  "#3b74f0", "#22a59a", "#e5484d", "#8b5cf6", "#f5a400", "#0e9f6e",
  "#d946ef", "#0891b2", "#ea580c", "#1d2b3a", "#84cc16", "#64748b",
];

export type Racer = {
  nickname: string;
  color: string;
  from: number; // km before this round
  to: number; // km after this round
  tier?: number | null;
  outcome?: string;
};

const W = 1200;
const X0 = 70;
const X1 = 1110;

/**
 * One lane per player on a straight road from A to B. Cars drive from `from`
 * to `to`. Shortcuts (tier 3-4) jump in an arc; a deep cut (tier 5) flies high
 * with a glowing trail and leaves an orange slash on the lane.
 * Lanes animate one after another, lowest gain first, so the best move lands last.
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
  // Fire a callback as each shortcut car takes off (used for sound).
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
  const H = 46 + racers.length * laneH;
  const x = (km: number) => X0 + Math.min(1, km / max) * (X1 - X0);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", overflow: "visible" }} role="img" aria-label="race">
      {/* finish line */}
      <g>
        {Array.from({ length: Math.ceil((H - 30) / 12) }, (_, k) => (
          <rect key={k} x={X1 + (k % 2 ? 6 : 0)} y={24 + k * 12} width="6" height="12" fill="#1d2b3a" opacity="0.85" />
        ))}
        <text x={X1 + 6} y={18} textAnchor="middle" fontSize="20" fontWeight="700" fill="var(--text)">🏁 {labels.finish}</text>
        <text x={X0} y={18} textAnchor="middle" fontSize="20" fontWeight="700" fill="var(--muted)">A · {labels.start}</text>
      </g>

      {racers.map((r, i) => {
        const y = 40 + i * laneH + laneH / 2;
        const fx = x(r.from);
        const tx = x(r.to);
        const tier = r.outcome === "scored" ? r.tier ?? 0 : 0;
        const jump = tier >= 3 && r.to > r.from;
        const deep = tier === 5 && r.to > r.from;
        const arc = deep ? laneH * 1.25 : laneH * 0.6;
        const d = delayOf.get(i) ?? 0;
        const dur = deep ? 1.6 : jump ? 1.1 : 0.9;
        return (
          <g key={r.nickname}>
            {/* lane */}
            <rect x={X0 - 20} y={y - 18} width={X1 - X0 + 40} height="36" rx="18" fill="var(--road)" opacity="0.55" />
            <line x1={X0} y1={y} x2={X1} y2={y} stroke="#fff" strokeWidth="2" strokeDasharray="10 12" opacity="0.9" />

            {animate && deep && (
              <motion.rect
                x={X0 - 20}
                y={y - 26}
                width={X1 - X0 + 40}
                height="52"
                rx="26"
                fill="var(--t5)"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.35, 0, 0.25, 0] }}
                transition={{ delay: d + dur * 0.9, duration: 1.2 }}
              />
            )}
            {/* distance already travelled */}
            <motion.rect
              x={X0 - 20}
              y={y - 18}
              height="36"
              rx="18"
              fill={r.color}
              opacity="0.22"
              initial={{ width: fx - X0 + 30 }}
              animate={{ width: (animate ? tx : fx) - X0 + 30 }}
              transition={{ delay: d + (jump ? dur * 0.85 : 0), duration: jump ? 0.35 : dur }}
            />

            {/* shortcut arc */}
            {animate && jump && (
              <motion.path
                d={`M${fx} ${y} Q${(fx + tx) / 2} ${y - arc * 1.6} ${tx} ${y}`}
                fill="none"
                stroke={deep ? "var(--t5)" : "var(--t4)"}
                strokeWidth={deep ? 5 : 3.5}
                strokeDasharray="8 8"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: [0, 1, 1, 0.5] }}
                transition={{ delay: d, duration: dur, ease: "easeOut" }}
              />
            )}
            {animate && deep && (
              <motion.g initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: d + dur * 0.9, type: "spring", stiffness: 300, damping: 12 }}>
                <path d={`M${(fx + tx) / 2 - 22} ${y + 20} L${(fx + tx) / 2 + 22} ${y - 20}`} stroke="var(--t5)" strokeWidth="7" strokeLinecap="round" />
              </motion.g>
            )}

            {/* car */}
            <motion.g
              initial={{ x: fx, y }}
              animate={animate ? { x: [fx, tx], y: jump ? [y, y - arc, y] : y } : { x: fx, y }}
              transition={{ delay: d, duration: dur, ease: jump ? "easeInOut" : [0.3, 0.7, 0.2, 1] }}
            >
              {deep && animate && (
                <motion.circle
                  r="34"
                  fill="var(--t5)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.35, 0], scale: [0.6, 1.6, 2.2] }}
                  transition={{ delay: d + dur, duration: 0.9 }}
                />
              )}
              <rect x="-34" y="-17" width="68" height="34" rx="12" fill={r.color} stroke="#fff" strokeWidth="3.5" />
              <rect x="-4" y="-12" width="20" height="12" rx="3" fill="#fff" opacity="0.85" />
              <circle cx="-18" cy="17" r="6.5" fill="#1d2b3a" />
              <circle cx="18" cy="17" r="6.5" fill="#1d2b3a" />
              <text x="0" y="-27" textAnchor="middle" fontSize="24" fontWeight="700" fill="var(--text)" style={{ fontFamily: "Fredoka Variable, sans-serif" }}>
                {r.nickname}
              </text>
            </motion.g>

            {/* what they did this round */}
            {animate && r.outcome && (
              <motion.g
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: d + dur, type: "spring", stiffness: 400, damping: 14 }}
                style={{ originX: `${tx + 48}px`, originY: `${y}px` }}
              >
                <foreignObject x={tx + 40} y={y - 24} width="48" height="48">
                  <RouteSign outcome={r.outcome as "scored"} tier={r.tier} size={44} animate={false} />
                </foreignObject>
                {r.to > r.from && (
                  <text x={tx + 96} y={y + 9} fontSize={deep ? 32 : 26} fontWeight="800" fill={deep ? "var(--t5)" : "var(--text)"} style={{ fontFamily: "Fredoka Variable, sans-serif" }}>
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

/** Seconds until every car in a race has landed. */
export function raceDuration(racers: Racer[], startDelay = 0.3) {
  return startDelay + Math.max(0, racers.length - 1) * 0.75 + 1.6 + 0.3;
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
    <div className="panel" style={{ gap: 8, minWidth: 260 }}>
      <strong style={{ fontSize: 22 }}>{title}</strong>
      {sorted.map((r, i) => (
        <motion.div key={r.nickname} layout transition={{ type: "spring", stiffness: 260, damping: 26 }} className="row" style={{ fontSize: 20 }}>
          <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <span style={{ width: 22, fontWeight: 800 }}>{i + 1}</span>
            <span style={{ width: 14, height: 14, borderRadius: 4, background: r.color, display: "inline-block" }} />
            {r.nickname}
          </span>
          <strong><CountUp value={km(r)} /> km</strong>
        </motion.div>
      ))}
    </div>
  );
}

/**
 * Full-screen moment for a deep cut: the screen dims, an orange slash cuts
 * across it, and the player's name and answer land in the middle.
 */
export function DeepCutMoment({ show, name, answer, label }: { show: boolean; name: string; answer: string; label: string }) {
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
            background: "rgba(16, 24, 33, 0.92)",
            display: "grid",
            placeItems: "center",
            overflow: "hidden",
          }}
        >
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
              boxShadow: "0 0 80px rgba(255, 90, 54, 0.7)",
              rotate: -24,
            }}
          />
          <div style={{ position: "relative", textAlign: "center", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.25, type: "spring", stiffness: 260, damping: 11 }}>
              <RouteSign outcome="scored" tier={5} size={180} animate={false} />
            </motion.div>
            <motion.div
              initial={{ y: 40, opacity: 0, letterSpacing: "0.5em" }}
              animate={{ y: 0, opacity: 1, letterSpacing: "0.04em" }}
              transition={{ delay: 0.5, duration: 0.5 }}
              style={{ fontFamily: "Fredoka Variable, sans-serif", fontSize: 120, fontWeight: 700, lineHeight: 1, textShadow: "0 6px 0 #c9381a" }}
            >
              {label.toUpperCase()}
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} style={{ fontSize: 40, fontFamily: "Fredoka Variable, sans-serif" }}>
              {name} · <span style={{ color: "#ffb39f" }}>{answer}</span> · +100 km
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
