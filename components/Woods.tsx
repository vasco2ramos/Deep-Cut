"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { CountUp, tierColor } from "@/components/anim";
import { RouteSign } from "@/components/icons";
import { CottageG, Critter, CritterG, HutG, MushroomG, TreeG, type CritterKind } from "@/components/Critters";
import { rnd } from "@/lib/rnd";

export type Walker = {
  nickname: string;
  color: string;
  critter: CritterKind;
  from: number; // km before this round
  to: number; // km after this round
  tier?: number | null;
  outcome?: string;
};

type P = { x: number; y: number };

// ---- The map: one road, snaking up and down through the woods from home to Grandma's ----

const W = 1480;
const H = 590;
const LEGS = 9;
const GAP = 145;
const X0 = 140;
const TOP = 142;
const BOTTOM = 532;
const R = GAP / 2;
const BEND = Math.PI * R;
const STRAIGHT = BOTTOM - TOP - 2 * R;
const LENGTH = LEGS * STRAIGHT + (LEGS - 1) * BEND + 2 * R - 20;
const YARD = 175; // the stretch by the hut where everyone waits at 0 km

const INK = "#3b2a1e";
const FONT = { fontFamily: "Fredoka Variable, sans-serif" };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** The point `d` along the road, moved `side` pixels off its middle. */
function road(d: number, side = 0): P {
  d = clamp(d, 0, LENGTH);
  // The first leg starts R higher, by the hut; the last one runs on to the cottage.
  const first = STRAIGHT + R - 10;
  const bent = (x: number, y: number) => x + 8 * Math.sin((y + x) / 34) * clamp(Math.min(y - TOP - R, BOTTOM - R - y) / 50, 0, 1);
  if (d < first) return { x: bent(X0, TOP + 10 + d) + side, y: TOP + 10 + d };
  d -= first;
  const leg = Math.min(LEGS - 2, Math.floor(d / (BEND + STRAIGHT)));
  d -= leg * (BEND + STRAIGHT);
  const down = leg % 2 === 0; // arriving at the bottom
  const cx = X0 + leg * GAP + R;
  if (d < BEND) {
    const a = d / R;
    const y0 = down ? BOTTOM - R : TOP + R;
    const r = R + (down ? -side : side);
    return { x: cx - r * Math.cos(a), y: y0 + (down ? 1 : -1) * r * Math.sin(a) };
  }
  d -= BEND;
  const y = down ? BOTTOM - R - d : TOP + R + d;
  return { x: bent(cx + R, y) + (down ? -side : side), y };
}

const line = (pts: P[]) => pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("");
const ROAD = Array.from({ length: 401 }, (_, i) => road((i / 400) * LENGTH));
const ROAD_D = line(ROAD);

/** Would a tree at (x, y) cover this point on the ground? */
const covers = (t: { x: number; y: number; s: number }, p: P, half: number) => Math.abs(p.x - t.x) < 19 * t.s + half && p.y > t.y - 50 * t.s - half && p.y < t.y + 8 + half;

// As thick as the road allows.
const TREES = Array.from({ length: 15 }, (_, r) =>
  Array.from({ length: 42 }, (_, k) => ({
    x: 14 + k * 35.5 + (rnd(r * 50 + k) - 0.5) * 22,
    y: 48 + r * 38 + (rnd(r * 90 + k) - 0.5) * 22,
    s: 0.62 + rnd(r * 31 + k) * 0.42,
    kind: Math.floor(rnd(r * 7 + k * 3) * 5),
  })),
)
  .flat()
  .filter((t) => rnd(t.x + t.y) > 0.2)
  .filter((t) => ROAD.every((p) => !covers(t, p, 25)))
  .filter((t) => !(t.x < 118 && t.y > 70 && t.y < 262) && !(t.x > 1330 && t.y > 400))
  .sort((a, b) => a.y - b.y);

// ---- Who stands where ----

type Spot = { d: number; side: number };

/** Places animals by score, two abreast. Whoever is behind steps back a little rather than overlap. */
function spots(all: Walker[], km: (w: Walker) => number, goal: number, s: number): Map<string, Spot> {
  const px = (LENGTH - YARD - 10) / goal;
  const ahead = [Infinity, Infinity];
  let last = Infinity;
  const out = new Map<string, Spot>();
  for (const w of [...all].sort((a, b) => km(b) - km(a) || (a.nickname < b.nickname ? -1 : 1))) {
    const want = Math.min(YARD + km(w) * px, last - 30 * s);
    const room = Math.max(80 * s, tagWidth(w.nickname, all.length)) + 2;
    const free = [0, 1].map((l) => Math.min(want, ahead[l] - room));
    const lane = free[0] >= free[1] ? 0 : 1;
    ahead[lane] = last = free[lane];
    out.set(w.nickname, { d: free[lane], side: lane ? 17 : -17 });
  }
  // A big group at the start squeezes together outside the hut.
  const back = Math.min(...[...out.values()].map((p) => p.d));
  if (back < 12) for (const p of out.values()) if (p.d < YARD + 1) p.d = YARD - ((YARD - p.d) * (YARD - 12)) / (YARD - back);
  return out;
}

const tagWidth = (name: string, n: number) => name.length * (n > 8 ? 8.4 : 10) + 14;
const feet = (p: Spot): P => road(p.d, p.side);

// ---- How they get there ----

const LEAD = [0, 0, 0, 0.35, 0.6, 0.5]; // time to discover the shortcut before setting off
const RUN = [0.7, 1.9, 1.9, 1.3, 1.5, 1.5]; // the road winds, shortcuts go straight

type Trip = { w: Walker; tier: number; at: number; dur: number; pts: P[] };

/** Everyone with the same kind of answer travels together; the rarest go last. */
function plan(all: Walker[], goal: number, s: number) {
  const before = spots(all, (w) => w.from, goal, s);
  const after = spots(all, (w) => w.to, goal, s);
  const trips: Trip[] = [];
  const legs: { tier: number; at: number; names: string[] }[] = [];
  let t = 0.7;
  for (let tier = 0; tier <= 5; tier++) {
    const group = all.filter((w) => (w.to > w.from ? w.tier ?? 1 : 0) === tier);
    if (!group.length) continue;
    if (tier) legs.push({ tier, at: t, names: group.map((w) => w.nickname) });
    group.forEach((w, k) => {
      const a = before.get(w.nickname)!;
      const b = after.get(w.nickname)!;
      trips.push({ w, tier, at: t + LEAD[tier] + k * 0.16, dur: RUN[tier], pts: route(a, b, tier) });
    });
    t += LEAD[tier] + RUN[tier] + (group.length - 1) * 0.16 + (tier ? 0.45 : 0);
  }
  return { trips, legs, end: t };
}

function route(a: Spot, b: Spot, tier: number): P[] {
  const steps = Array.from({ length: 29 }, (_, i) => i / 28);
  if (tier < 3 || b.d - a.d < 60) return steps.map((u) => road(a.d + (b.d - a.d) * u, a.side + (b.side - a.side) * u));
  // Off the road, straight across the bends. Up or down one leg, it swings out into the trees instead.
  const A = feet(a);
  const B = feet(b);
  const upright = B.x - A.x < 70;
  const c = { x: (A.x + B.x) / 2 + (upright ? 130 : 0), y: (A.y + B.y) / 2 + (upright ? 0 : A.y > (TOP + BOTTOM) / 2 ? -34 : 34) };
  return steps.map((u) => {
    const v = 1 - u;
    return { x: v * v * A.x + 2 * v * u * c.x + u * u * B.x, y: v * v * A.y + 2 * v * u * c.y + u * u * B.y };
  });
}

const sizeFor = (n: number) => (n > 8 ? 0.7 : n > 5 ? 0.8 : 0.9);

/** Kilometres from home to Grandma's: a strong game gets there. In the last round the winner always arrives. */
export const goalOf = (all: Walker[], rounds: number, last: boolean) => {
  const best = Math.max(0, ...all.map((w) => w.to));
  return last && best > 0 ? Math.max(best, rounds * 20) : Math.max(rounds * 60, best);
};

/** Seconds until everyone has arrived. */
export const woodsDuration = (all: Walker[], goal: number) => plan(all, goal, sizeFor(all.length)).end;

/** Which kind of road is being travelled now, for the headline above the map. */
export function useLeg(all: Walker[], goal: number, on: boolean) {
  const [leg, setLeg] = useState<{ tier: number; names: string[] } | null>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!on) return;
    const { legs, end } = plan(all, goal, sizeFor(all.length));
    const ids = legs.map((l) => setTimeout(() => setLeg(l), l.at * 1000));
    ids.push(setTimeout(() => {
      setLeg(null);
      setDone(true);
    }, end * 1000));
    return () => ids.forEach(clearTimeout);
    // Plays once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);
  return { leg, done };
}

/**
 * The shared woodland map. The commoner the answer, the more it keeps to the
 * winding road; rarer ones leave it: a trail through the trees, a bridge over
 * the stream, and for a deep cut a tunnel straight through the bends.
 */
export function Woods({ all, goal, animate = true, labels, onSetOff, onArrive }: {
  all: Walker[];
  goal: number;
  animate?: boolean;
  labels: { start: string; finish: string };
  onSetOff?: (tier: number) => void;
  onArrive?: (tier: number) => void;
}) {
  const s = sizeFor(all.length);
  const [{ trips }] = useState(() => (animate ? plan(all, goal, s) : { trips: [] as Trip[] }));
  const [arrived, setArrived] = useState<Record<string, true>>({});

  useEffect(() => {
    const ids = trips.flatMap((t) => [
      ...(t.tier ? [setTimeout(() => onSetOff?.(t.tier), t.at * 1000)] : []),
      setTimeout(() => {
        setArrived((a) => ({ ...a, [t.w.nickname]: true }));
        if (t.tier) onArrive?.(t.tier);
      }, (t.at + (t.tier ? t.dur : 0)) * 1000),
    ]);
    return () => ids.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resting = animate ? null : spots(all, (w) => w.to, goal, s);
  const offRoad = trips.filter((t) => t.tier >= 3);
  // Shortcuts need a clearing, or the trees would hide them.
  const trees = TREES.filter((t) => offRoad.every((r) => r.pts.every((p) => !covers(t, r.tier === 5 ? { x: p.x, y: p.y - 20 } : p, r.tier === 5 ? 32 : 14))));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block" }} role="img" aria-label={all.map((w) => `${w.nickname} ${w.to} km`).join(", ")}>
      <rect width={W} height={H} fill="#c3d797" />
      {Array.from({ length: 30 }, (_, k) => (
        <ellipse key={k} cx={rnd(k) * W} cy={rnd(k + 60) * H} rx={60 + rnd(k + 9) * 90} ry={16 + rnd(k + 4) * 22} fill={k % 2 ? "#b5cc86" : "#cfe0a8"} />
      ))}

      <path d={ROAD_D} fill="none" stroke="#a98a58" strokeWidth="58" strokeLinecap="round" />
      <path d={ROAD_D} fill="none" stroke="#e3cb98" strokeWidth="51" strokeLinecap="round" />
      <path d={ROAD_D} fill="none" stroke="#cfb279" strokeWidth="3" strokeDasharray="14 22" strokeLinecap="round" />

      {offRoad.map((t) => <Shortcut key={t.w.nickname} trip={t} s={s} />)}

      <HutG x={62} y={168} s={1.2} />
      <Sign x={62} y={196} text={labels.start} />
      <CottageG x={1398} y={520} s={1.45} />
      <Sign x={1398} y={550} text={labels.finish} />

      {trees.map((t, k) => <TreeG key={k} x={t.x} y={t.y} s={t.s} kind={t.kind} />)}
      {Array.from({ length: 12 }, (_, k) => {
        const p = road(((k + 0.6) / 12) * LENGTH);
        return <MushroomG key={k} x={p.x + (k % 2 ? 36 : -36)} y={p.y} s={0.6} />;
      })}

      {/* this round's footprints, in each player's colour */}
      {trips.filter((t) => t.tier > 0 && t.tier < 5).map((t) => <Tracks key={t.w.nickname} trip={t} />)}

      {animate
        ? [...trips].sort((a, b) => a.pts[28].y - b.pts[28].y).map((t) => <Traveller key={t.w.nickname} trip={t} s={s} n={all.length} arrived={!!arrived[t.w.nickname]} />)
        : all
            .map((w) => ({ w, spot: resting!.get(w.nickname)! }))
            .sort((a, b) => feet(a.spot).y - feet(b.spot).y)
            .map(({ w, spot }, i) => (
              <motion.g key={w.nickname} initial={false} animate={feet(spot)}>
                <Idle i={i}><Body w={w} s={s} /></Idle>
                {(all.length <= 6 || w.to > 0) && <Tag name={w.nickname} s={s} n={all.length} />}
              </motion.g>
            ))}
    </svg>
  );
}

const Body = ({ w, s }: { w: Walker; s: number }) => (
  <g transform={`translate(0 ${-26 * s})`}><CritterG kind={w.critter} color={w.color} scale={s} /></g>
);

const Idle = ({ i, children }: { i: number; children: React.ReactNode }) => (
  <motion.g style={{ originX: 0.5, originY: 1 }} animate={{ scaleY: [1, 1.035, 1] }} transition={{ duration: 1.8 + rnd(i) * 0.6, repeat: Infinity, ease: "easeInOut" }}>
    {children}
  </motion.g>
);

function Tag({ name, s, n }: { name: string; s: number; n: number }) {
  const w = tagWidth(name, n);
  const big = n <= 8;
  return (
    <g transform={`translate(0 ${-60 * s - 9})`}>
      <rect x={-w / 2} y={big ? -11 : -9} width={w} height={big ? 22 : 18} rx={6} fill="#fffaf0" stroke={INK} strokeWidth="1.6" />
      <text y={big ? 5.5 : 5} textAnchor="middle" fontSize={big ? 17 : 14.5} fontWeight="700" fill="var(--text)" style={FONT} textLength={name.length > 3 ? w - 12 : undefined} lengthAdjust="spacingAndGlyphs">{name}</text>
    </g>
  );
}

const Sign = ({ x, y, text }: { x: number; y: number; text: string }) => (
  <text x={x} y={y} textAnchor="middle" fontSize="19" fontWeight="700" fill="var(--text)" stroke="#eef3d9" strokeWidth="5" paintOrder="stroke" style={FONT}>{text}</text>
);

/** Slow start and finish for the long runs, a steady plod on the road. */
const pace = (tier: number, u: number) => (tier < 3 ? u : u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u));

function Traveller({ trip: { w, tier, at, dur, pts }, s, n, arrived }: { trip: Trip; s: number; n: number; arrived: boolean }) {
  const last = pts.length - 1;
  const steps = Array.from({ length: last + 1 }, (_, i) => {
    const f = pace(tier, i / last) * last;
    const k = Math.min(last - 1, Math.floor(f));
    return { x: pts[k].x + (pts[k + 1].x - pts[k].x) * (f - k), y: pts[k].y + (pts[k + 1].y - pts[k].y) * (f - k) };
  });
  // Paws, not leaps: a few pixels up and down, quicker for the fast ones.
  const strides = tier === 0 ? 2 : tier === 1 ? 5 : tier === 2 ? 7 : 9;
  const move = { delay: at, duration: dur, ease: "linear" as const };
  const dig = tier === 5;
  const huddled = n > 6 && w.from === 0;
  const rise = Math.min(80 * s, pts[last].y - 48); // stays inside the picture
  return (
    <motion.g initial={{ x: steps[0].x, y: steps[0].y }} animate={{ x: steps.map((p) => p.x), y: steps.map((p) => p.y) }} transition={move}>
      {/* dust from quick feet */}
      {tier >= 2 && !dig && [0, 1, 2, 3].map((k) => (
        <motion.circle key={k} r={5 * s} cy={-3} fill="#d9c193" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.8, 0], cx: -22 * s + [0, -7, 5, -3][k], cy: [-3, -14 - k * 3], scale: [0.5, 1.5] }} transition={{ delay: at + 0.1 + k * 0.11, duration: 0.45, repeat: Math.max(1, Math.round(dur / 0.45) - 2) }} />
      ))}
        <motion.g
          style={{ originX: 0.5, originY: 1 }}
          initial={{ y: 0, rotate: 0 }}
          animate={{
            y: Array.from({ length: strides * 2 + 1 }, (_, k) => (k % 2 ? -5 * s : 0)),
            rotate: Array.from({ length: strides * 2 + 1 }, (_, k) => (k === 0 || k === strides * 2 ? 0 : (tier >= 3 ? 6 : 0) + (k % 2 ? -4 : 4))),
          }}
          transition={move}
        >
          <Body w={w} s={s} />
        </motion.g>
      {/* a crowd waiting at the hut goes without names; each gets one on setting off */}
      <motion.g initial={{ opacity: huddled ? 0 : 1 }} animate={huddled && !tier ? undefined : { opacity: [huddled ? 0 : 1, huddled ? 0 : 1, 1] }} transition={{ delay: at, duration: dur, times: [0, 0.4, 1] }}>
        <Tag name={w.nickname} s={s} n={n} />
      </motion.g>
      {arrived && w.outcome && (
        <motion.g initial={{ opacity: 0, y: -40 * s }} animate={{ opacity: [0, 1, 1, 0], y: [-50 * s, -rise, -rise, -rise - 6] }} transition={{ duration: 2.2, times: [0, 0.12, 0.8, 1] }}>
          <Gain w={w} tier={tier} />
        </motion.g>
      )}
    </motion.g>
  );
}

function Gain({ w, tier }: { w: Walker; tier: number }) {
  const text = tier ? `+${w.to - w.from}` : "";
  const total = 36 + (text ? text.length * 16 + 4 : 0);
  return (
    <g transform={`translate(${-total / 2} -30)`}>
      <foreignObject width={36} height={36}><RouteSign outcome={w.outcome as "scored"} tier={w.tier} size={36} animate={false} /></foreignObject>
      {text && <text x={40} y={27} fontSize="28" fontWeight="700" fill={tierColor(w.tier)} stroke="#fffaf0" strokeWidth="6" paintOrder="stroke" style={FONT}>{text}</text>}
    </g>
  );
}

function Tracks({ trip: { w, at, dur, pts, tier } }: { trip: Trip }) {
  const out: (P & { u: number })[] = [];
  let run = 0;
  for (let i = 1; i < pts.length; i++) {
    run += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (run >= 20) {
      out.push({ x: pts[i].x, y: pts[i].y + (out.length % 2 ? 3 : -3), u: i / pts.length });
      run = 0;
    }
  }
  return (
    <g fill={w.color} stroke="#fffaf0" strokeWidth="1">
      {out.map((p, k) => (
        <motion.ellipse key={k} cx={p.x} cy={p.y} rx={4.6} ry={3.4} initial={{ opacity: 0 }} animate={{ opacity: 0.85 }} transition={{ delay: at + dur * (tier < 3 ? p.u : Math.sqrt(p.u / 2) * (p.u < 0.5 ? 1 : 0) + (p.u < 0.5 ? 0 : 1 - Math.sqrt((1 - p.u) / 2))), duration: 0.15 }} />
      ))}
    </g>
  );
}

/** The part of the woods that only a rarer answer finds. */
function Shortcut({ trip: { w, tier, at, dur, pts }, s }: { trip: Trip; s: number }) {
  const d = line(pts);
  const n = pts.length - 1;
  const open = at - LEAD[tier];
  const A = pts[0];
  const B = pts[n];

  if (tier === 5) {
    // Seen from the side: the earth opens up just ahead of the runner.
    const y = -22 * s;
    const dug = { initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 }, transition: { pathLength: { delay: at - 0.12, duration: dur * 0.94, ease: "easeInOut" as const }, opacity: { delay: at - 0.12, duration: 0.01 } } };
    return (
      <g>
        {[A, B].map((p, i) => (
          <motion.g key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i ? at + dur * 0.86 : open, type: "spring", stiffness: 300, damping: 14 }} style={{ originX: 0.5, originY: 1 }}>
            <path d={`M${p.x - 58 * s} ${p.y + 8} Q${p.x - 48 * s} ${p.y - 62 * s} ${p.x} ${p.y - 64 * s} Q${p.x + 48 * s} ${p.y - 62 * s} ${p.x + 58 * s} ${p.y + 8} Z`} fill="#8a5f38" stroke={INK} strokeWidth="2.6" />
          </motion.g>
        ))}
        <g transform={`translate(0 ${y})`} fill="none" strokeLinecap="round">
          <motion.path d={d} stroke={INK} strokeWidth={62 * s} {...dug} />
          <motion.path d={d} stroke="#8a5f38" strokeWidth={56 * s} {...dug} />
          <motion.path d={d} stroke="#6d4a2c" strokeWidth={46 * s} {...dug} />
        </g>
        {/* roots and pebbles in the walls, earth flying out at the far end */}
        {pts.filter((_, i) => i % 3 === 1).map((p, i) => (
          <motion.circle key={i} cx={p.x + 6} cy={p.y + y + (i % 2 ? 25.5 : -25.5) * s} r={3.4} fill="#c79a66" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: at + dur * ((i * 3 + 1) / n) }} />
        ))}
        {Array.from({ length: 10 }, (_, k) => (
          <motion.circle key={k} cx={B.x} cy={B.y - 30 * s} r={4 + rnd(k) * 4} fill={k % 2 ? "#8a5f38" : "#6b4426"} initial={{ opacity: 0, x: 0, y: 0 }} animate={{ opacity: [0, 1, 0], x: (rnd(k + 3) - 0.5) * 150, y: [0, -40 - rnd(k + 8) * 30, 34] }} transition={{ delay: at + dur * 0.88, duration: 0.8 }} />
        ))}
      </g>
    );
  }

  const m = pts[n / 2];
  const turn = (Math.atan2(pts[n / 2 + 1].y - pts[n / 2 - 1].y, pts[n / 2 + 1].x - pts[n / 2 - 1].x) * 180) / Math.PI;
  return (
    <g>
      <motion.path d={d} fill="none" stroke="#a98a58" strokeWidth={24} strokeLinecap="round" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ pathLength: { delay: open, duration: LEAD[tier] + 0.5 }, opacity: { delay: open, duration: 0.01 } }} />
      <motion.path d={d} fill="none" stroke="#dcc48f" strokeWidth={18} strokeLinecap="round" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ pathLength: { delay: open, duration: LEAD[tier] + 0.5 }, opacity: { delay: open, duration: 0.01 } }} />
      {tier === 3 &&
        [0.3, 0.68].map((u, k) => {
          const p = pts[Math.round(u * n)];
          return (
            <g key={u} transform={`translate(${p.x} ${p.y + (k % 2 ? 30 : -14)})`}>
              <motion.g initial={{ scale: 0, rotate: 0 }} animate={{ scale: 1, rotate: [0, -12, 10, -6, 0] }} transition={{ scale: { delay: open + 0.1 * k, type: "spring", stiffness: 300, damping: 14 }, rotate: { delay: at + dur * u - 0.1, duration: 0.5 } }} style={{ originX: 0.5, originY: 1 }}>
                <path d="M-24 6 Q-32 -8 -18 -12 Q-14 -26 0 -21 Q14 -27 18 -12 Q32 -8 24 6 Z" fill={k % 2 ? "#5d8f43" : "#477a3d"} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
              </motion.g>
            </g>
          );
        })}
      {tier === 4 && (
        <g transform={`translate(${m.x} ${m.y}) rotate(${turn}) scale(0.72)`}>
          {/* the stream, across the way */}
          <motion.g initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: open, duration: 0.35, ease: "easeOut" }}>
            <path d="M-34 -62 Q-48 -30 -34 0 T-34 62 Q0 74 34 62 Q48 30 34 0 T34 -62 Q0 -74 -34 -62 Z" fill="#6fb7d6" stroke="#3f86a8" strokeWidth="3" />
            {[-44, -24, 26, 46].map((y, k) => (
              <motion.path key={y} d={`M-16 ${y} q8 -6 16 0 t16 0`} fill="none" stroke="#d8f0fa" strokeWidth="3" strokeLinecap="round" animate={{ x: [-4, 5, -4] }} transition={{ duration: 1.8, repeat: Infinity, delay: k * 0.3 }} />
            ))}
          </motion.g>
          {/* plank by plank */}
          {Array.from({ length: 9 }, (_, k) => (
            <motion.rect key={k} x={-63 + k * 14} y={-17} width={12} height={34} rx={3} fill={k % 2 ? "#b98149" : "#a97037"} stroke={INK} strokeWidth="2" initial={{ opacity: 0, y: -40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: open + 0.15 + k * 0.05, duration: 0.18 }} />
          ))}
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: open + 0.6 }} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round">
            {[-19, 19].map((y) => <path key={y} d={`M-66 ${y} H66 M-64 ${y - 6} v12 M64 ${y - 6} v12`} />)}
          </motion.g>
        </g>
      )}
      <title>{w.nickname}</title>
    </g>
  );
}

/** Everyone in order, under the map. Re-sorts once the round has been travelled. */
export function Ranks({ all, done }: { all: Walker[]; done: boolean }) {
  const km = (w: Walker) => (done ? w.to : w.from);
  const sorted = [...all].sort((a, b) => km(b) - km(a) || b.from - a.from || (a.nickname < b.nickname ? -1 : 1));
  const crowd = all.length > 8;
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: crowd ? 6 : 12 }}>
      {sorted.map((w) => {
        const place = 1 + all.filter((o) => km(o) > km(w)).length;
        return (
          <motion.div key={w.nickname} layout transition={{ type: "spring", stiffness: 200, damping: 24 }} className="rank" style={{ borderColor: done && place === 1 && w.to > 0 ? "#f3a531" : undefined, padding: crowd ? "6px 8px" : "8px 16px", gap: crowd ? 4 : 10 }}>
            <span className="display" style={{ fontSize: crowd ? 18 : 24, fontWeight: 700 }}>{place}</span>
            <Critter kind={w.critter} color={w.color} size={crowd ? 32 : 46} />
            <span style={{ minWidth: 0, lineHeight: 1.15 }}>
              <span className="muted" style={{ display: "block", fontSize: crowd ? 14 : 18, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{w.nickname}</span>
              <strong className="display" style={{ fontSize: crowd ? 19 : 25, whiteSpace: "nowrap" }}><CountUp value={km(w)} />{!crowd && " km"}</strong>
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

/** The headline above the map: which way this group is going. */
export function LegTitle({ leg, idle, ways }: { leg: { tier: number; names: string[] } | null; idle: string; ways: string[] }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div key={leg?.tier ?? "idle"} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ duration: 0.18 }} style={{ display: "flex", alignItems: "center", gap: 16, minHeight: 56, minWidth: 0 }}>
        {leg && <RouteSign outcome="scored" tier={leg.tier} size={54} animate={false} />}
        <h2 style={{ fontSize: 36, whiteSpace: "nowrap", color: leg ? tierColor(leg.tier) : undefined }}>{leg ? ways[leg.tier - 1] : idle}</h2>
        {leg && <span className="muted" style={{ fontSize: 24, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{leg.names.join(", ")}</span>}
      </motion.div>
    </AnimatePresence>
  );
}
