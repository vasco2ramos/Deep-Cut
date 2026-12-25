"use client";

import { motion } from "motion/react";
import { useEffect, useId, useState } from "react";
import { CountUp } from "@/components/anim";
import { RouteSign } from "@/components/icons";
import { Critter, CritterG, CottageG, HutG, LeafBurstG, MushroomG, TreeG, type CritterKind } from "@/components/Critters";

export type Racer = {
  nickname: string;
  color: string;
  critter: CritterKind;
  from: number; // km before this round
  to: number; // km after this round
  tier?: number | null;
  outcome?: string;
};

const W = 1200;
const X0 = 90;
const X1 = 1080;
const START = 0.4; // seconds before the first animal moves
const CROUCH = 0.22; // wind-up before a leap
const FONT = { fontFamily: "Fredoka Variable, sans-serif" };

// The two halves of a real jump: slowing on the way up, speeding up on the way down.
const RISE = [1 / 3, 2 / 3, 2 / 3, 1] as const;
const FALL = [1 / 3, 0, 2 / 3, 1 / 3] as const;

// Deterministic pseudo-random so the scenery doesn't jump between renders.
export const rnd = (i: number) => {
  const x = Math.sin(i * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

const moveOf = (r: Racer) => {
  const gained = r.to > r.from;
  const tier = r.outcome === "scored" && gained ? r.tier ?? 0 : 0;
  const deep = tier === 5;
  const leap = tier >= 3;
  return { gained, deep, leap, dur: deep ? 1.35 : leap ? 1.0 : 0.95 };
};

/** When each lane moves: smallest gain first, so the best move lands last. Big groups go faster. */
function schedule(racers: Racer[]) {
  const step = Math.min(0.75, 6 / Math.max(1, racers.length));
  const at = new Map<string, number>();
  [...racers].sort((a, b) => a.to - a.from - (b.to - b.from)).forEach((r, k) => at.set(r.nickname, START + k * step));
  return at;
}

/** Seconds until every animal in a race has landed. */
export function raceDuration(racers: Racer[]) {
  const at = schedule(racers);
  return Math.max(0, ...racers.map((r) => at.get(r.nickname)! + moveOf(r).dur)) + 0.4;
}

/**
 * One forest trail per player, from the little hut to Grandma's cottage.
 * Animals hop along by their points. Shortcuts (tier 3-4) leap over the trees;
 * a deep cut (tier 5) is a huge leap that shakes the forest when it lands.
 */
export function RaceTrack({
  racers,
  max,
  animate = true,
  laneH = 96,
  labels,
  onJump,
  onLand,
}: {
  racers: Racer[];
  max: number;
  animate?: boolean;
  laneH?: number;
  labels: { start: string; finish: string; deepCut: string };
  onJump?: (r: Racer) => void;
  onLand?: (r: Racer, deep: boolean) => void;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const at = schedule(racers);

  useEffect(() => {
    if (!animate) return;
    const ids = racers.flatMap((r) => {
      const { leap, deep, dur } = moveOf(r);
      if (!leap) return [];
      const d = at.get(r.nickname)! * 1000;
      return [setTimeout(() => onJump?.(r), d), setTimeout(() => onLand?.(r, deep), d + dur * 1000)];
    });
    return () => ids.forEach(clearTimeout);
    // The race runs once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate]);

  const top = 64;
  const H = top + racers.length * laneH + 10;
  const x = (km: number) => X0 + Math.min(1, km / max) * (X1 - X0);
  // Short lanes: names go beside the animal, so it can stay big enough to recognise.
  const tight = laneH < 60;
  const scale = tight ? 0.62 : Math.min(1, laneH / 96) * 0.95;
  const trailW = Math.min(40, laneH * 0.42);
  const lastDeep = Math.max(-1, ...racers.filter((r) => moveOf(r).deep).map((r) => at.get(r.nickname)! + moveOf(r).dur));

  return (
    <motion.svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      style={{ display: "block", overflow: "visible" }}
      role="img"
      aria-label={racers.map((r) => `${r.nickname} ${r.to} km`).join(", ")}
      animate={animate && lastDeep > 0 ? { x: [0, -9, 8, -5, 3, 0], y: [0, 6, -4, 3, -1, 0] } : undefined}
      transition={{ delay: lastDeep, duration: 0.45 }}
    >
      <defs>
        {racers.map((r, i) => (
          <pattern key={i} id={`${uid}p${i}`} width="44" height="24" patternUnits="userSpaceOnUse" patternTransform={`translate(${X0 - 10} ${top + i * laneH + laneH / 2 + 4})`}>
            {[[10, 7], [32, 17]].map(([px, py]) => (
              <g key={px} fill={r.color}>
                <ellipse cx={px} cy={py} rx="4" ry="3.4" />
                <circle cx={px + 5.6} cy={py - 3.4} r="1.5" />
                <circle cx={px + 7} cy={py} r="1.5" />
                <circle cx={px + 5.6} cy={py + 3.4} r="1.5" />
              </g>
            ))}
          </pattern>
        ))}
      </defs>

      {/* meadow */}
      <rect x={0} y={top - 20} width={W} height={H - top + 20} rx={22} fill="#dfe8c4" />
      <HutG x={X0 - 40} y={top - 6} s={0.9} />
      <text x={X0 - 40} y={top + 14} textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--muted)" style={FONT}>{labels.start}</text>

      {/* picket fence at the finish */}
      {Array.from({ length: Math.max(0, Math.floor((H - top - 40) / 16)) }, (_, k) => (
        <path key={k} d={`M${X1 + 18} ${top + 34 + k * 16} l5 -5 l5 5 v12 h-10 z`} fill="#fffaf0" stroke="#3b2a1e" strokeWidth="1.5" />
      ))}
      <CottageG x={X1 + 62} y={top - 2} s={1.05} />
      <text x={X1 + 62} y={top + 18} textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--text)" style={FONT}>{labels.finish}</text>

      {racers.map((r, i) => {
        const y = top + i * laneH + laneH / 2 + 10;
        const fx = x(r.from);
        const tx = x(r.to);
        const { gained, leap, deep, dur } = moveOf(r);
        const arc = deep ? laneH * 1.4 : laneH * 0.75;
        const d = at.get(r.nickname)!;
        const trail = `M${X0 - 20} ${y + 6} C ${X0 + 250} ${y + 2}, ${X0 + 500} ${y + 12}, ${X1 + 10} ${y + 6}`;

        // One big parabola for a leap, several small ones for a walk.
        const hops = leap ? 1 : gained ? Math.max(2, Math.round((tx - fx) / 40)) : 0;
        const height = leap ? arc : 16 * scale;
        const ys = Array.from({ length: hops * 2 + 1 }, (_, k) => (k % 2 ? y - height : y));
        const eases = Array.from({ length: hops * 2 }, (_, k) => (k % 2 ? FALL : RISE));
        const moving = animate && hops > 0;

        // Crouch, stretch, land, settle. Times are fractions of the whole move.
        const total = CROUCH + dur + 0.35;
        const f = (s: number) => s / total;
        const body = leap
          ? {
              scaleY: [1, 0.72, 1.18, 1, 1.12, deep ? 0.6 : 0.72, 1.06, 1],
              scaleX: [1, 1.18, 0.88, 1, 0.92, deep ? 1.32 : 1.2, 0.97, 1],
              rotate: [0, 0, -16, 0, 14, 0, 0, 0],
            }
          : undefined;
        const bodyTimes = [0, f(CROUCH * 0.7), f(CROUCH + dur * 0.12), f(CROUCH + dur * 0.5), f(CROUCH + dur * 0.92), f(CROUCH + dur + 0.07), f(CROUCH + dur + 0.2), 1];

        // Near the finish, the result goes behind the animal so it stays on the track.
        const flip = tx > (deep ? 760 : 940);
        const dots = Math.max(6, Math.round((tx - fx) / 11));

        const tagW = r.nickname.length * 11.2 + 20;
        const tagRight = tight && tx < 260; // no room on the left yet
        const tagX = !tight ? 0 : (tagRight ? 1 : -1) * (tagW / 2 + 28);
        const tagY = tight ? -4 : -62 * scale - 6;
        // The result clears the name when both are on the same side.
        const gap = 44 + (tight && (flip || tagRight) ? tagW - 8 : 0);

        return (
          <g key={r.nickname}>
            <path d={trail} fill="none" stroke="#c9ad7d" strokeWidth={trailW + 4} strokeLinecap="round" />
            <path d={trail} fill="none" stroke="var(--road)" strokeWidth={trailW} strokeLinecap="round" />
            {Array.from({ length: 8 }, (_, k) => (
              <circle key={k} cx={X0 + rnd(i * 31 + k) * (X1 - X0)} cy={y + 2 + rnd(i * 17 + k) * 10} r={1.6 + rnd(k + i) * 1.4} fill="#b89a6a" opacity="0.6" />
            ))}
            {laneH >= 60 &&
              [0.22, 0.47, 0.71].map((at, k) => (
                <TreeG key={k} x={X0 + at * (X1 - X0) + rnd(i * 7 + k) * 40} y={y - laneH * 0.28} s={0.55 * scale + 0.2} kind={i + k} />
              ))}
            {laneH >= 60 && <MushroomG x={X0 + rnd(i + 99) * (X1 - X0)} y={y + laneH * 0.36} s={0.9} />}

            {/* paw prints over the ground covered so far */}
            <motion.rect
              x={X0 - 10}
              y={y - 6}
              height={24}
              fill={`url(#${uid}p${i})`}
              opacity={0.75}
              initial={{ width: fx - X0 + 10 }}
              animate={{ width: (animate ? tx : fx) - X0 + 10 }}
              transition={leap ? { delay: d + dur, duration: 0.45, ease: "easeOut" } : { delay: d, duration: dur, ease: "linear" }}
            />

            {/* the line of a leap, dotted in as the animal flies */}
            {moving && leap &&
              Array.from({ length: dots + 1 }, (_, k) => {
                const p = k / dots;
                return (
                  <motion.circle
                    key={k}
                    cx={fx + (tx - fx) * p}
                    cy={y - 14 * scale - 4 * arc * p * (1 - p)}
                    r={deep ? 3.6 : 2.8}
                    fill={deep ? "var(--t5)" : "var(--t4)"}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 1, 0.35] }}
                    transition={{ delay: d + dur * p, duration: 1.4, times: [0, 0.08, 0.6, 1] }}
                  />
                );
              })}

            {/* shadow stays on the ground */}
            <motion.g initial={{ x: fx }} animate={{ x: moving ? tx : fx }} transition={{ delay: d, duration: dur, ease: "linear" }}>
              <motion.ellipse
                cy={y + 9 * scale}
                rx={26 * scale}
                ry={4 * scale}
                fill="#000"
                initial={{ scale: 1, opacity: 0.14 }}
                animate={moving && leap ? { scale: [1, 0.45, 1], opacity: [0.14, 0.05, 0.14] } : undefined}
                transition={{ delay: d, duration: dur }}
              />
            </motion.g>

            {deep && animate && (
              <g transform={`translate(${tx} ${y})`}>
                <motion.ellipse
                  rx={70}
                  ry={16}
                  fill="none"
                  stroke="var(--t5)"
                  strokeWidth={5}
                  initial={{ scale: 0.2, opacity: 0 }}
                  animate={{ scale: [0.2, 2.6], opacity: [0.9, 0] }}
                  transition={{ delay: d + dur, duration: 0.7, ease: "easeOut" }}
                />
                <motion.g
                  initial={{ opacity: 0, scale: 0.3 }}
                  animate={{ opacity: [0, 1, 0], scale: [0.3, 1.6, 2.3], rotate: 40 }}
                  transition={{ delay: d + dur, duration: 1.1, ease: "easeOut" }}
                >
                  <LeafBurstG n={14} r={46} />
                </motion.g>
              </g>
            )}

            {/* the animal */}
            <motion.g
              initial={{ x: fx, y }}
              animate={moving ? { x: tx, y: ys } : { x: fx, y }}
              transition={{ x: { delay: d, duration: dur, ease: "linear" }, y: moving ? { delay: d, duration: dur, ease: eases } : { duration: 0.4, ease: "easeInOut" } }}
            >
              <motion.g
                style={{ originX: 0.5, originY: 1 }}
                animate={moving ? body : { scaleY: [1, 1.035, 1] }}
                transition={
                  moving
                    ? { delay: d - CROUCH, duration: total, times: bodyTimes, ease: "easeInOut" }
                    : { duration: 1.8 + rnd(i) * 0.6, repeat: Infinity, ease: "easeInOut", delay: rnd(i + 5) }
                }
              >
                <g transform="translate(0 -18)">
                  <CritterG kind={r.critter} color={r.color} scale={scale} shadow={false} />
                </g>
              </motion.g>
              <g transform={`translate(${tagX} ${tagY})`}>
                <rect x={-tagW / 2} y={-16} width={tagW} height={24} rx={7} fill="#fffaf0" stroke="#3b2a1e" strokeWidth="1.8" />
                <text y="2" textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--text)" style={FONT}>{r.nickname}</text>
              </g>
            </motion.g>

            {/* what they did this round */}
            {animate && r.outcome && (
              <g transform={`translate(${flip ? tx - gap : tx + gap} ${y - 6})`}>
                <motion.g
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: d + (hops ? dur : 0.1), type: "spring", stiffness: 400, damping: 14 }}
                >
                  <foreignObject x={flip ? -44 : 0} y={-22} width="44" height="44">
                    <div style={{ display: "grid", placeItems: "center", height: 44 }}>
                      <RouteSign outcome={r.outcome as "scored"} tier={r.tier} size={tight ? 34 : 44} animate={false} />
                    </div>
                  </foreignObject>
                  {gained && (
                    <text x={flip ? -52 : 52} y={9} textAnchor={flip ? "end" : "start"} fontSize={deep ? 30 : 24} fontWeight="700" fill={deep ? "var(--t5)" : "var(--text)"} stroke="#fffaf0" strokeWidth="5" paintOrder="stroke" style={FONT}>
                      +{r.to - r.from}{deep ? ` · ${labels.deepCut.toUpperCase()}` : ""}
                    </text>
                  )}
                </motion.g>
              </g>
            )}
          </g>
        );
      })}
    </motion.svg>
  );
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
  const dense = racers.length > 8;
  return (
    <div className="panel" style={{ gap: dense ? 2 : 6, minWidth: 260 }}>
      <strong style={{ fontSize: 22 }}>{title}</strong>
      {sorted.map((r, i) => (
        <motion.div key={r.nickname} layout transition={{ type: "spring", stiffness: 260, damping: 26 }} className="row" style={{ fontSize: dense ? 17 : 20 }}>
          <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span className="display" style={{ width: 22, fontWeight: 650 }}>{i + 1}</span>
            <Critter kind={r.critter} color={r.color} size={dense ? 32 : 40} />
            {r.nickname}
          </span>
          <strong style={{ whiteSpace: "nowrap" }}><CountUp value={km(r)} /> km</strong>
        </motion.div>
      ))}
    </div>
  );
}
