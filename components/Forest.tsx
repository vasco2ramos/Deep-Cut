"use client";

import { motion } from "motion/react";
import { useEffect, useId, useState } from "react";
import { CountUp, tierColor } from "@/components/anim";
import { RouteSign } from "@/components/icons";
import { CritterG, LeafBurstG, MushroomG, type CritterKind } from "@/components/Critters";
import { rnd } from "@/lib/rnd";

export type Climber = {
  nickname: string;
  color: string;
  critter: CritterKind;
  from: number; // km before this round
  to: number; // km after this round
  tier?: number | null;
  outcome?: string;
};

const W = 1480;
const INK = "#3b2a1e";
const START = 0.7; // seconds before the first tree grows
const SETTLE = 0.45; // pause between the last tree and the shuffle
const SHUFFLE = 1.1;
const FONT = { fontFamily: "Fredoka Variable, sans-serif" };

const growOf = (r: Climber) => {
  const gain = r.to - r.from;
  const deep = r.outcome === "scored" && r.tier === 5;
  return { gain, deep, dur: gain <= 0 ? 0.35 : deep ? 1.3 : 0.55 + gain / 150 };
};

/** Smallest gain first, so the best move of the round comes last. Big groups go faster. */
function schedule(all: Climber[]) {
  const step = Math.min(0.8, 6 / Math.max(1, all.length));
  const at = new Map<string, number>();
  [...all].sort((a, b) => a.to - a.from - (b.to - b.from)).forEach((r, k) => at.set(r.nickname, START + k * step));
  return at;
}

const grownBy = (all: Climber[]) => {
  const at = schedule(all);
  return Math.max(0, ...all.map((r) => at.get(r.nickname)! + growOf(r).dur)) + SETTLE;
};

/** Seconds until every tree has grown and the forest is back in order. */
export const forestDuration = (all: Climber[]) => grownBy(all) + SHUFFLE;

/** Place in the ranking (ties share it) and position from the left. */
function ranking(all: Climber[], km: (r: Climber) => number) {
  const sorted = [...all].sort((a, b) => km(b) - km(a) || b.from - a.from || (a.nickname < b.nickname ? -1 : 1));
  return new Map(sorted.map((r, slot) => [r.nickname, { slot, place: 1 + all.filter((o) => km(o) > km(r)).length }]));
}

/**
 * One tree per player, tallest on the left. A round's points grow the tree, with
 * the new wood in the colour of the answer's rarity and the animal riding on top.
 * Then the trees move into the new order. Height is the score, always measured
 * against the leader, so differences show from the first round to the last.
 */
export function Forest({ all, animate = true, height = 640, label, onGrow, onDeep, onShuffle }: {
  all: Climber[];
  animate?: boolean;
  height?: number;
  label: string;
  onGrow?: (r: Climber) => void;
  onDeep?: (r: Climber) => void;
  onShuffle?: () => void;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [shuffled, setShuffled] = useState(!animate);
  const [grown, setGrown] = useState<Record<string, true>>({});
  const at = schedule(all);

  useEffect(() => {
    if (!animate) return;
    const ids = all.flatMap((r) => {
      const { gain, deep, dur } = growOf(r);
      const d = at.get(r.nickname)! * 1000;
      return [
        setTimeout(() => {
          setGrown((g) => ({ ...g, [r.nickname]: true }));
          if (gain > 0) onGrow?.(r);
        }, d),
        ...(deep ? [setTimeout(() => onDeep?.(r), d + dur * 700)] : []),
      ];
    });
    ids.push(setTimeout(() => {
      setShuffled(true);
      onShuffle?.();
    }, grownBy(all) * 1000));
    return () => ids.forEach(clearTimeout);
    // Plays once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate]);

  const before = ranking(all, (r) => r.from);
  const after = ranking(all, (r) => r.to);
  const now = shuffled ? after : before;

  const col = Math.min(230, (W - 60) / Math.max(1, all.length));
  const left = (W - col * all.length) / 2 + col / 2;
  const s = Math.min(1.25, col / 118) * (height < 400 ? 0.72 : 1);
  const small = col < 150;
  const ground = height - (small ? 82 : 88);
  const crownW = Math.min(col * 0.92, 150 * s);
  const trunkW = Math.min(46, col * 0.3) * (height < 400 ? 0.8 : 1);
  const stump = 34 * s;
  const lift = crownW * 0.17; // the leaves sit above the new wood, so all of it shows
  // Room above the tallest tree for its animal and what it scored.
  const tallest = ground - lift - crownW * 0.24 - 78 * s - (animate ? 62 : 6);
  const top = Math.max(100, ...all.map((r) => r.to));
  const h = (km: number) => stump + (km / top) * (tallest - stump);
  const leader = Math.max(...all.map((r) => r.to));
  const deepEnd = Math.max(-1, ...all.filter((r) => growOf(r).deep).map((r) => at.get(r.nickname)! + growOf(r).dur * 0.7));

  return (
    <motion.svg
      viewBox={`0 0 ${W} ${height}`}
      width="100%"
      style={{ display: "block", borderRadius: 24 }}
      role="img"
      aria-label={`${label}: ${[...all].sort((a, b) => b.to - a.to).map((r) => `${r.nickname} ${r.to} km`).join(", ")}`}
      animate={animate && deepEnd > 0 ? { y: [0, 7, -5, 3, 0] } : undefined}
      transition={{ delay: deepEnd, duration: 0.4 }}
    >
      <defs>
        <clipPath id={`${uid}g`}><rect x={-W} y={-400} width={W * 2} height={ground + 400} /></clipPath>
        <linearGradient id={`${uid}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdf3da" /><stop offset="1" stopColor="#e6eecb" />
        </linearGradient>
      </defs>

      {/* misty woods behind */}
      <rect width={W} height={height} fill={`url(#${uid}s)`} />
      {Array.from({ length: 26 }, (_, k) => {
        const x = (k + 0.5) * (W / 26) + (rnd(k) - 0.5) * 30;
        const t = (110 + rnd(k + 40) * 150) * (height / 640);
        return <path key={k} d={`M${x} ${ground - t} l${t * 0.26} ${t} h${-t * 0.52} z`} fill="#c9d9ab" opacity={0.35 + rnd(k + 9) * 0.3} />;
      })}
      <path d={`M0 ${ground - 8} Q${W * 0.25} ${ground - 26} ${W * 0.5} ${ground - 8} T${W} ${ground - 10} V${height} H0 Z`} fill="#b9cf90" />
      <rect y={ground} width={W} height={height - ground} fill="#fffaf0" />
      <path d={`M0 ${ground} H${W}`} stroke="#8fae62" strokeWidth="7" />

      {all.map((r, i) => {
        const { gain, deep, dur } = growOf(r);
        const d = at.get(r.nickname)!;
        const h0 = h(r.from);
        const h1 = h(r.to);
        const { slot, place } = now.get(r.nickname)!;
        const climbed = before.get(r.nickname)!.slot - after.get(r.nickname)!.slot;
        const isGrown = !animate || grown[r.nickname];
        const wood = tierColor(r.tier);
        const first = isGrown && shuffled && r.to === leader && leader > 0;
        return (
          <motion.g
            key={r.nickname}
            initial={false}
            animate={{ x: left + slot * col }}
            transition={{ type: "spring", stiffness: 90, damping: 16 }}
          >
            <g clipPath={`url(#${uid}g)`}>
              {/* new wood hangs from the crown and slides out from behind the old trunk */}
              <motion.g
                initial={{ y: ground - (animate ? h0 : h1) }}
                animate={{ y: ground - h1 }}
                transition={deep ? { delay: d, duration: dur, ease: [0.3, 1.6, 0.5, 1] } : { delay: d, duration: dur, ease: [0.3, 1.25, 0.5, 1] }}
              >
                {animate && gain > 0 && (
                  <g>
                    <rect x={-trunkW / 2} y={0} width={trunkW} height={h1 - h0 + 60} fill={wood} stroke={INK} strokeWidth="2.6" />
                    <rect x={-trunkW / 2 + 5} y={0} width={5} height={h1 - h0 + 60} fill="#fff" opacity="0.3" />
                  </g>
                )}
              </motion.g>
              <Trunk w={trunkW} h={animate ? h0 : h1} ground={ground} seed={i} />
              <motion.g
                initial={{ y: ground - (animate ? h0 : h1) }}
                animate={{ y: ground - h1 }}
                transition={deep ? { delay: d, duration: dur, ease: [0.3, 1.6, 0.5, 1] } : { delay: d, duration: dur, ease: [0.3, 1.25, 0.5, 1] }}
              >
                <g transform={`translate(0 ${-lift})`}>
                {deep && animate && (
                  <motion.g
                    initial={{ opacity: 0, scale: 0.3 }}
                    animate={{ opacity: [0, 1, 0], scale: [0.3, 1.7, 2.6], rotate: 50 }}
                    transition={{ delay: d + dur * 0.6, duration: 1.3, ease: "easeOut" }}
                  >
                    <LeafBurstG n={16} r={56} />
                  </motion.g>
                )}
                <motion.g
                  animate={animate && gain > 0 ? { scaleX: [1, 0.86, 1.12, 1], scaleY: [1, 1.12, 0.9, 1] } : undefined}
                  transition={{ delay: d, duration: dur + 0.25, times: [0, 0.35, 0.8, 1] }}
                >
                  <Crown w={crownW} seed={i} />
                </motion.g>
                <motion.g
                  initial={false}
                  animate={
                    animate && gain > 0
                      ? { y: [0, 5, deep ? -46 : -16, 0], rotate: deep ? [0, 0, 360, 360] : 0 }
                      : animate && isGrown && r.outcome === "duplicate"
                        ? { x: [0, -8, 8, -5, 5, 0] }
                        : { scaleY: [1, 1.04, 1] }
                  }
                  transition={
                    animate && gain > 0
                      ? { delay: d, duration: dur + 0.3, times: [0, 0.18, 0.72, 1], ease: "easeInOut" }
                      : animate && isGrown && r.outcome === "duplicate"
                        ? { duration: 0.5 }
                        : { duration: 1.9 + rnd(i) * 0.6, repeat: Infinity, ease: "easeInOut" }
                  }
                  style={{ originX: 0.5, originY: gain > 0 ? 0.5 : 1 }}
                >
                  <g transform={`translate(0 ${-crownW * 0.24 - 24 * s})`}>
                    <CritterG kind={r.critter} color={r.color} scale={s} shadow={false} />
                  </g>
                </motion.g>
                {animate && isGrown && r.outcome && (
                  <g transform={`translate(0 ${-crownW * 0.24 - 78 * s})`}>
                    <motion.g initial={{ opacity: 0, scale: 0.3, y: 14 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 380, damping: 15 }}>
                      <Gain r={r} gain={gain} deep={deep} />
                    </motion.g>
                  </g>
                )}
                </g>
              </motion.g>
            </g>
            <MushroomG x={trunkW / 2 + 14} y={ground - 5} s={0.55} />

            {/* place, name, score */}
            <g transform={`translate(0 ${ground})`}>
              <text y={small ? 32 : 36} textAnchor="middle" fontSize={small ? 21 : 27} fontWeight="600" fill="var(--text)" style={FONT} {...fitName(r.nickname, col, small)}>
                {r.nickname}
              </text>
              <foreignObject x={-col / 2} y={small ? 38 : 42} width={col} height={42}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, fontFamily: FONT.fontFamily, whiteSpace: "nowrap" }}>
                  <span style={{ minWidth: 26, height: 26, borderRadius: 13, display: "grid", placeItems: "center", fontSize: 17, fontWeight: 700, background: first ? "#f3a531" : "var(--line)", color: "var(--text)" }}>{place}</span>
                  <strong style={{ fontSize: small ? 23 : 28, color: "var(--text)" }}><CountUp value={isGrown ? r.to : r.from} duration={dur} /></strong>
                  {animate && shuffled && climbed > 0 && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5, type: "spring", stiffness: 400, damping: 14 }} style={{ color: "#3f7d35", fontSize: 19, fontWeight: 700 }}>
                      ▲{climbed}
                    </motion.span>
                  )}
                </div>
              </foreignObject>
            </g>
          </motion.g>
        );
      })}
    </motion.svg>
  );
}

/** Squeezes a long name into its column. */
const fitName = (name: string, col: number, small: boolean) =>
  name.length * (small ? 11.5 : 14.5) > col - 8 ? { textLength: col - 10, lengthAdjust: "spacingAndGlyphs" as const } : {};

function Gain({ r, gain, deep }: { r: Climber; gain: number; deep: boolean }) {
  const size = deep ? 50 : 40;
  const text = `+${gain}`;
  const total = size + (gain > 0 ? text.length * (deep ? 19 : 15) + 4 : 0);
  return (
    <g transform={`translate(${-total / 2} ${-size})`}>
      <foreignObject width={size} height={size}>
        <RouteSign outcome={r.outcome as "scored"} tier={r.tier} size={size} animate={false} />
      </foreignObject>
      {gain > 0 && (
        <text x={size + 4} y={size * 0.72} fontSize={deep ? 34 : 27} fontWeight="700" fill={tierColor(r.tier)} stroke="#fffaf0" strokeWidth="6" paintOrder="stroke" style={FONT}>{text}</text>
      )}
    </g>
  );
}

function Trunk({ w, h, ground, seed }: { w: number; h: number; ground: number; seed: number }) {
  const top = ground - h;
  return (
    <g stroke={INK} strokeWidth="2.6" strokeLinejoin="round">
      <path d={`M${-w / 2} ${top} V${ground - 12} Q${-w / 2 - 2} ${ground} ${-w / 2 - 12} ${ground + 4} H${w / 2 + 12} Q${w / 2 + 2} ${ground} ${w / 2} ${ground - 12} V${top} Z`} fill="#a97a4c" />
      {Array.from({ length: Math.floor(h / 46) }, (_, k) => {
        const y = ground - 28 - k * 46;
        const x = (rnd(seed * 13 + k) - 0.5) * w * 0.4;
        return y > top + 14 && <path key={k} d={`M${x - w * 0.16} ${y} q${w * 0.16} 7 ${w * 0.32} 0`} fill="none" stroke="#7d5531" strokeWidth="2.4" strokeLinecap="round" />;
      })}
      {/* a leafy twig here and there */}
      {Array.from({ length: Math.floor(h / 120) }, (_, k) => {
        const y = ground - 82 - k * 120;
        const side = (seed + k) % 2 ? 1 : -1;
        return y > top + 30 && (
          <g key={k} transform={`translate(${(side * w) / 2} ${y}) scale(${side} 1)`}>
            <path d="M0 4 q9 -2 14 -9" fill="none" strokeLinecap="round" />
            <ellipse cx="18" cy="-10" rx="9" ry="6" fill="#6c9a4a" strokeWidth="2" transform="rotate(-28 18 -10)" />
          </g>
        );
      })}
    </g>
  );
}

const GREENS = ["#5d8f43", "#4f8a3a", "#6c9a4a", "#477a3d"];

/** The leafy top, flat enough for an animal to stand on. Drawn around the top of the trunk. */
function Crown({ w, seed }: { w: number; seed: number }) {
  const u = w / 100;
  return (
    <g transform={`scale(${u})`} strokeLinejoin="round">
      <path d="M-46 8 Q-56 -8 -38 -14 Q-34 -28 -16 -24 Q0 -32 16 -24 Q34 -28 38 -14 Q56 -8 46 8 Q36 20 22 13 Q8 24 -8 14 Q-26 24 -46 8 Z" fill={GREENS[seed % 4]} stroke={INK} strokeWidth={2.6 / u} />
      <path d="M-30 -8 q8 -8 17 -3 M4 -12 q9 -7 18 0 M-12 5 q8 -6 16 0" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}
