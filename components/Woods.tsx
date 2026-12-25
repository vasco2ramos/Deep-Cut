"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useState } from "react";
import { CountUp, tierColor } from "@/components/anim";
import { RouteSign } from "@/components/icons";
import { Behind, Front, GrandmasCottage, H, INK, Land, Middle, StumpHouse, W, ground, ridge } from "@/components/ForestArt";
import { Critter, CritterG, type CritterKind } from "@/components/Critters";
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

/** A bridge or tunnel somebody made. They stay in the forest until the game ends. */
export type Built = { tier: 4 | 5; x0: number; x1: number; depth: 0 | 1; color: string };

// Kilometres run left to right on one fixed picture, so a place in the forest always means the same score.
const X0 = 196; // 0 km, outside the stump house
const X1 = 1268; // the goal, at Grandma's gate
const DOOR = 1392;
const DEPTHS = [512, 570]; // two layers of tunnels, so they needn't run into each other
const N = 40;
const FONT = { fontFamily: "Fredoka Variable, sans-serif" };
const steps = Array.from({ length: N + 1 }, (_, i) => i / N);
const smooth = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const line = (pts: P[]) => pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("");

// ---- Who stands where ----

type Spot = { x: number; side: number };

const BACK = -11; // further from the viewer, so the name goes a line higher
const isBack = (p: P) => p.y < ground(p.x);

const tagWidth = (name: string, n: number) => name.length * (n > 8 ? 8.4 : 10) + 14;

/** Places animals by score, two deep. Whoever is behind steps back a little rather than overlap. */
function spots(all: Walker[], km: (w: Walker) => number, goal: number, s: number): Map<string, Spot> {
  const ahead = [Infinity, Infinity];
  let last = Infinity;
  const out = new Map<string, Spot>();
  for (const w of [...all].sort((a, b) => km(b) - km(a) || (a.nickname < b.nickname ? -1 : 1))) {
    const want = Math.min(X0 + (km(w) / goal) * (X1 - X0), last - (all.length > 6 ? 30 : 44) * s);
    const room = Math.max(62 * s, tagWidth(w.nickname, all.length)) + 2;
    const free = [0, 1].map((l) => Math.min(want, ahead[l] - room));
    const lane = free[1] >= free[0] ? 1 : 0;
    ahead[lane] = last = free[lane];
    out.set(w.nickname, { x: free[lane], side: lane ? 9 : BACK });
  }
  // A big group at the start squeezes together outside the house.
  const back = Math.min(...[...out.values()].map((p) => p.x));
  if (back < 120) for (const p of out.values()) if (p.x < X0 + 1) p.x = X0 - ((X0 - p.x) * (X0 - 120)) / (X0 - back);
  return out;
}

const feet = (p: Spot): P => ({ x: p.x, y: ground(p.x) + p.side });

// ---- How they get there ----

const LEAD = [0, 0, 0, 0.2, 0.8, 0.35]; // time to make the bridge or open the ground
const RUN = [0.6, 1.5, 1.6, 1.5, 1.6, 1.7]; // about the same time for ever more distance

type Trip = { w: Walker; tier: number; at: number; dur: number; pts: P[]; depth: 0 | 1 };

/** Everyone with the same kind of answer travels together; the rarest go last. */
function plan(all: Walker[], goal: number, past: Built[], last: boolean) {
  const s = sizeFor(all.length);
  const before = spots(all, (w) => w.from, goal, s);
  const after = spots(all, (w) => w.to, goal, s);
  const trips: Trip[] = [];
  const legs: { tier: number; at: number; names: string[] }[] = [];
  const built = [...past];
  let t = 0.7;
  for (let tier = 0; tier <= 5; tier++) {
    const group = all.filter((w) => (w.to > w.from ? w.tier ?? 1 : 0) === tier);
    if (!group.length) continue;
    if (tier) legs.push({ tier, at: t, names: group.map((w) => w.nickname) });
    group.forEach((w, k) => {
      const a = before.get(w.nickname)!;
      const b = after.get(w.nickname)!;
      const depth = tier === 5 ? depthFor(built, a.x, b.x) : 0;
      if (tier === 4 || tier === 5) built.push({ tier, x0: a.x, x1: b.x, depth, color: w.color });
      trips.push({ w, tier, at: t + LEAD[tier] + k * 0.16, dur: RUN[tier], depth, pts: route(a, b, tier, depth) });
    });
    t += LEAD[tier] + RUN[tier] + (group.length - 1) * 0.16 + (tier ? 0.45 : 0);
  }
  const best = Math.max(0, ...all.map((w) => w.to));
  const winners = last && best > 0 ? all.filter((w) => w.to === best).map((w) => w.nickname) : [];
  return { trips, legs, built, winners, homeAt: t, end: t + (winners.length ? 2.4 : 0) };
}

/** The layer with the least in the way. A tunnel between the same two places is simply used again. */
function depthFor(built: Built[], x0: number, x1: number): 0 | 1 {
  const dug = built.filter((b) => b.tier === 5);
  const same = dug.find((b) => Math.abs(b.x0 - x0) < 45 && Math.abs(b.x1 - x1) < 45);
  if (same) return same.depth;
  const clash = ([0, 1] as const).map((d) => dug.filter((b) => b.depth === d).reduce((n, b) => n + Math.max(0, Math.min(b.x1, x1) - Math.max(b.x0, x0) + 30), 0));
  return clash[1] < clash[0] ? 1 : 0;
}

/** The way through a tunnel or over a bridge, from road to road. */
function via(tier: number, a: P, b: P, depth: 0 | 1): P[] {
  const len = Math.max(1, b.x - a.x);
  const ramp = Math.min(tier === 5 ? 0.36 : 0.32, (tier === 5 ? 96 : 88) / len);
  const top = Math.min(...steps.map((u) => ground(a.x + len * u))) - 60;
  return steps.map((u) => {
    const x = a.x + len * u;
    const mid = tier === 5 ? DEPTHS[depth] + 3 * Math.sin(x / 26) : tier === 4 ? top + 15 * Math.sin(Math.PI * u) : ridge(x) + 5;
    const away = Math.min(smooth(u / ramp), smooth((1 - u) / ramp));
    const near = u < 0.5 ? a.y + (ground(x) - ground(a.x)) : b.y + (ground(x) - ground(b.x));
    return { x, y: near + (mid - near) * away };
  });
}

function route(a: Spot, b: Spot, tier: number, depth: 0 | 1): P[] {
  if (tier >= 3 && b.x - a.x > 50) return via(tier, feet(a), feet(b), depth);
  return steps.map((u) => feet({ x: a.x + (b.x - a.x) * u, side: a.side + (b.side - a.side) * u }));
}

const sizeFor = (n: number) => (n > 8 ? 0.72 : n > 5 ? 0.86 : 0.98);

/** Kilometres from home to Grandma's. The same all game, unless someone is so good that they'd run past the house. */
export const goalOf = (all: Walker[], rounds: number) => Math.max(rounds * 50, ...all.map((w) => w.to));

/** A single player's trip so far, for solo games: what stands in the forest, and the latest answer's way through it. */
export function soloTrip(answers: { tier: number | null; points: number }[], max: number, play: boolean) {
  const at = (km: number) => X0 + (Math.min(km, max) / max) * (X1 - X0);
  const made: Built[] = [];
  const built: { tier: 4 | 5; pts: P[] }[] = [];
  let km = 0;
  let trip: (Omit<Trip, "w"> & { path: P[] }) | null = null;
  answers.forEach((a, i) => {
    const x0 = at(km);
    const x1 = at((km += a.points));
    const tier = a.points > 0 ? a.tier ?? 1 : 0;
    const depth = tier === 5 ? depthFor(made, x0, x1) : 0;
    const pts = route({ x: x0, side: 0 }, { x: x1, side: 0 }, tier, depth);
    if (play && i === answers.length - 1) trip = { tier, at: 0.35 + LEAD[tier], dur: RUN[tier], pts, depth, path: paced(pts, tier) };
    else if (tier === 4 || tier === 5) built.push({ tier, pts });
    if (tier === 4 || tier === 5) made.push({ tier, x0, x1, depth, color: "" });
  });
  return { trip: trip as (Omit<Trip, "w"> & { path: P[] }) | null, built, x: at(km) };
}

export type Journey = ReturnType<typeof plan>;
export const journey = plan;

/** Which kind of way is being travelled now, for the headline above the map. */
export function useLeg({ legs, homeAt, end }: Journey, on: boolean) {
  const [leg, setLeg] = useState<Journey["legs"][number] | null>(null);
  const [arrived, setArrived] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!on) return;
    const ids = legs.map((l) => setTimeout(() => setLeg(l), l.at * 1000));
    ids.push(setTimeout(() => {
      setLeg(null);
      setArrived(true);
    }, homeAt * 1000));
    ids.push(setTimeout(() => setDone(true), end * 1000));
    return () => ids.forEach(clearTimeout);
    // Plays once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);
  return { leg, arrived, done };
}

/**
 * The forest everyone travels through. The commoner the answer, the more it
 * keeps to the road over the hills. Rarer ones find another way: the trail on
 * the ridge behind, a rope bridge over the dips, or a tunnel underneath it all.
 */
export function Woods({ all, goal, past, trip, labels, onSetOff, onArrive }: {
  all: Walker[];
  goal: number;
  past: Built[];
  trip?: Journey; // leave out to show everyone standing still
  labels: { start: string; finish: string };
  onSetOff?: (tier: number) => void;
  onArrive?: (tier: number) => void;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const s = sizeFor(all.length);
  const [play] = useState(trip);
  const trips = play?.trips ?? [];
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

  const resting = play ? null : spots(all, (w) => w.to, goal, s);
  const bridges = trips.filter((t) => t.tier === 4 && isShortcut(t));
  const tunnels = trips.filter((t) => t.tier === 5 && isShortcut(t));
  // An old bridge makes room when a new one needs the same stretch.
  const oldBridges = past.filter((b, i) => b.tier === 4 && ![...past.slice(i + 1).filter((o) => o.tier === 4), ...bridges.map((t) => ({ x0: t.pts[0].x, x1: t.pts[N].x }))].some((o) => o.x0 < b.x1 && o.x1 > b.x0));
  const oldTunnels = past.filter((b) => b.tier === 5);
  const wayOf = (b: Built) => via(b.tier, { x: b.x0, y: ground(b.x0) }, { x: b.x1, y: ground(b.x1) }, b.depth);

  return (
    <svg viewBox={`0 6 ${W} ${H - 12}`} width="100%" style={{ display: "block" }} role="img" aria-label={all.map((w) => `${w.nickname} ${w.to} km`).join(", ")}>
      <Behind id={id} />
      {/* seen between the trunks while on the ridge */}
      {trips.filter((t) => t.tier === 3 && isShortcut(t)).map((t) => <Traveller key={t.w.nickname} trip={t} s={s * 0.86} n={all.length} arrived={false} behind />)}
      <Middle id={id} />
      <StumpHouse x={64} y={ground(64) - 12} id={id} />
      <GrandmasCottage x={DOOR} y={ground(DOOR) - 12} id={id} />
      <Land id={id} />
      <Board x={64} y={ground(64) + 48} text={labels.start} />
      <Board x={DOOR} y={ground(DOOR) + 48} text={labels.finish} />

      <Tunnels id={id} old={oldTunnels.map(wayOf)} now={tunnels} s={s} />
      {oldTunnels.map((b, i) => <Flag key={i} x={b.x1} color={b.color} />)}
      {oldBridges.map((b, i) => <RopeBridge key={i} pts={wayOf(b)} />)}
      {oldBridges.map((b, i) => <Flag key={i} x={b.x1} color={b.color} />)}
      {bridges.map((t) => <RopeBridge key={t.w.nickname} pts={t.pts} at={t.at - LEAD[4]} />)}

      {play
        ? [...trips].sort((a, b) => a.pts[N].y - ground(a.pts[N].x) - (b.pts[N].y - ground(b.pts[N].x))).map((t) => (
            <Traveller key={t.w.nickname} trip={t} s={s} n={all.length} arrived={!!arrived[t.w.nickname]} homeAt={play.winners.includes(t.w.nickname) ? play.homeAt : undefined} />
          ))
        : all
            .map((w) => ({ w, spot: resting!.get(w.nickname)! }))
            .sort((a, b) => a.spot.side - b.spot.side)
            .map(({ w, spot }, i) => (
              <motion.g key={w.nickname} initial={false} animate={feet(spot)}>
                <Idle i={i}><Body w={w} s={s} /></Idle>
                {(all.length <= 6 || w.to > 0) && <Tag name={w.nickname} s={s} n={all.length} high={spot.side < 0} />}
              </motion.g>
            ))}
      <Front />
    </svg>
  );
}

const isShortcut = (t: Trip) => t.pts[N].x - t.pts[0].x > 50;

const Body = ({ w, s }: { w: Walker; s: number }) => (
  <g transform={`translate(0 ${-26 * s})`}><CritterG kind={w.critter} color={w.color} scale={s} /></g>
);

const Idle = ({ i, children }: { i: number; children: React.ReactNode }) => (
  <motion.g style={{ originX: 0.5, originY: 1 }} animate={{ scaleY: [1, 1.035, 1] }} transition={{ duration: 1.8 + rnd(i) * 0.6, repeat: Infinity, ease: "easeInOut" }}>
    {children}
  </motion.g>
);

function Tag({ name, s, n, high }: { name: string; s: number; n: number; high: boolean }) {
  const w = tagWidth(name, n);
  const big = n <= 8;
  return (
    <g transform={`translate(0 ${-60 * s - (high ? (n <= 8 ? 32 : 27) : 9)})`}>
      <rect x={-w / 2} y={big ? -11 : -9} width={w} height={big ? 22 : 18} rx={7} fill="#fffaf0" stroke={INK} strokeWidth="1.6" />
      <text y={big ? 5.5 : 5} textAnchor="middle" fontSize={big ? 17 : 14.5} fontWeight="700" fill="var(--text)" style={FONT} textLength={name.length > 3 ? w - 12 : undefined} lengthAdjust="spacingAndGlyphs">{name}</text>
    </g>
  );
}

/** A little wooden sign in the earth under each house. */
export function Board({ x, y, text }: { x: number; y: number; text: string }) {
  const w = text.length * 10.5 + 26;
  return (
    <g transform={`translate(${x} ${y}) rotate(-2)`}>
      <rect x={-w / 2} y={-15} width={w} height={29} rx={7} fill="#7a5233" />
      <rect x={-w / 2 + 2.5} y={-12.5} width={w - 5} height={22} rx={5} fill="#c4935a" />
      <text y={4.5} textAnchor="middle" fontSize="18" fontWeight="700" fill="#38241a" style={FONT}>{text}</text>
    </g>
  );
}

/** Marks who made an old shortcut, in their scarf colour. */
export const Flag = ({ x, color }: { x: number; color: string }) => (
  <g transform={`translate(${x} ${ground(x) - 14})`}>
    <path d="M0 6 V-28" stroke="#5a3d28" strokeWidth="3" strokeLinecap="round" />
    <path d="M1 -28 Q10 -32 21 -25 Q13 -21 20 -14 Q10 -17 1 -13 Z" fill={color} />
  </g>
);

/** Slow start and finish for the long runs, a steady plod on the road. */
const pace = (tier: number, u: number) => (tier < 3 ? u : u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u));
const unpace = (tier: number, p: number) => (tier < 3 ? p : p < 0.5 ? Math.sqrt(p / 2) : 1 - Math.sqrt((1 - p) / 2));

/** The same way, with the points where the traveller is at even moments. */
function paced(pts: P[], tier: number): P[] {
  return steps.map((u) => {
    const f = pace(tier, u) * N;
    const k = Math.min(N - 1, Math.floor(f));
    return { x: pts[k].x + (pts[k + 1].x - pts[k].x) * (f - k), y: pts[k].y + (pts[k + 1].y - pts[k].y) * (f - k) };
  });
}

function Traveller({ trip: { w, tier, at, dur, pts }, s, n, arrived, behind = false, homeAt }: { trip: Trip; s: number; n: number; arrived: boolean; behind?: boolean; homeAt?: number }) {
  const path = paced(pts, tier);
  const end = pts[N];
  // Paws, not leaps: a few pixels up and down, quicker for the fast ones.
  const strides = tier === 0 ? 1 : tier === 1 ? 4 : tier === 2 ? 7 : 9;
  const move = { delay: at, duration: dur, ease: "linear" as const };
  const rise = 82 * s + (isBack(end) ? 23 : 0);
  const ridgeway = tier === 3 && end.x - pts[0].x > 50;
  const huddled = n > 6 && w.from === 0;
  const home = homeAt === undefined ? null : steps.map((u) => ({ x: (DOOR - end.x) * u, y: ground(end.x + (DOOR - end.x) * u) - end.y }));
  const bob = (count: number, tilt: number) => ({
    y: Array.from({ length: count * 2 + 1 }, (_, k) => (k % 2 ? -5 * s : 0)),
    rotate: Array.from({ length: count * 2 + 1 }, (_, k) => (k === 0 || k === count * 2 ? 0 : tilt + (k % 2 ? -4 : 4))),
  });
  return (
    <motion.g initial={{ x: 0, y: 0 }} animate={home ? { x: home.map((p) => p.x), y: home.map((p) => p.y) } : undefined} transition={{ delay: homeAt, duration: 1.8, ease: "linear" }}>
      <motion.g
        initial={{ x: path[0].x, y: path[0].y, opacity: behind ? 0 : 1 }}
        animate={{ x: path.map((p) => p.x), y: path.map((p) => p.y), ...(ridgeway ? { opacity: behind ? [0, 0, 1, 1, 0, 0] : [1, 1, 0, 0, 1, 1] } : {}) }}
        transition={{ ...move, opacity: { delay: at, duration: dur, times: [0, 0.24, 0.27, 0.73, 0.76, 1], ease: "linear" } }}
      >
        {/* dust from quick feet */}
        {tier >= 2 && tier < 5 && [0, 1, 2, 3].map((k) => (
          <motion.circle key={k} r={5 * s} fill="#e9d6a8" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.8, 0], cx: (-22 - [0, 7, -5, 3][k]) * s, cy: [-3, -14 - k * 3], scale: [0.5, 1.5] }} transition={{ delay: at + 0.1 + k * 0.11, duration: 0.45, repeat: Math.max(1, Math.round(dur / 0.45) - 2) }} />
        ))}
        <motion.g style={{ originX: 0.5, originY: 1 }} initial={{ y: 0, rotate: 0 }} animate={bob(strides, tier >= 3 ? 5 : 0)} transition={move}>
          {home ? (
            <motion.g style={{ originX: 0.5, originY: 1 }} animate={bob(6, 0)} transition={{ delay: homeAt, duration: 1.8, ease: "linear" }}><Body w={w} s={s} /></motion.g>
          ) : (
            <Body w={w} s={s} />
          )}
        </motion.g>
        {/* a crowd waiting at the house goes without names; each gets one on setting off */}
        <motion.g initial={{ opacity: huddled ? 0 : 1 }} animate={huddled && !tier ? undefined : { opacity: [huddled ? 0 : 1, huddled ? 0 : 1, 1] }} transition={{ delay: at, duration: dur, times: [0, 0.4, 1] }}>
          <Tag name={w.nickname} s={s} n={n} high={isBack(end)} />
        </motion.g>
        {arrived && w.outcome && (
          <motion.g initial={{ opacity: 0, y: -40 * s }} animate={{ opacity: [0, 1, 1, 0], y: [-50 * s, -rise, -rise, -rise - 7] }} transition={{ duration: 2.2, times: [0, 0.12, 0.8, 1] }}>
            <Gain w={w} tier={tier} />
          </motion.g>
        )}
      </motion.g>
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

/**
 * This round's tunnels, and what is left of the earlier ones. Drawn wall by wall
 * rather than one by one, so where two meet they open into each other like a real burrow.
 */
export function Tunnels({ id, old, now, s }: { id: string; old: P[][]; now: (Omit<Trip, "w"> & { w?: Walker })[]; s: number }) {
  const up = -24 * s;
  const wide = 60 * s;
  const lift = (pts: P[]) => line(pts.map((p) => ({ x: p.x, y: p.y + up })));
  // Slightly ahead of the runner, at the runner's own pace.
  const dig = (t: Omit<Trip, "w">) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: steps.map((u) => Math.min(1, pace(5, u) + 0.05)), opacity: 1 },
    transition: { pathLength: { delay: t.at - 0.1, duration: t.dur, ease: "linear" as const }, opacity: { delay: t.at - 0.1, duration: 0.01 } },
  });
  const under = (dy: number) => `${line(Array.from({ length: 75 }, (_, i) => ({ x: i * 20, y: ground(i * 20) + dy })))} L${W} ${H} L0 ${H} Z`;
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <clipPath id={`${id}earth`}><path d={under(-15)} /></clipPath>
        <clipPath id={`${id}deep`}><path d={under(27)} /></clipPath>
      </defs>
      {/* old burrows: half filled in, and the road has grown back over them */}
      <g clipPath={`url(#${id}deep)`}>
        {[[27, "#8b6440"], [22, "#3b281c"], [7, "#5b4230"]].map(([w, c]) => (
          <g key={w} strokeWidth={w} stroke={c as string}>{old.map((pts, i) => <path key={i} d={line(pts.map((p) => ({ x: p.x, y: p.y + (w === 7 ? -5 : -13) })))} />)}</g>
        ))}
      </g>
      <g clipPath={`url(#${id}earth)`}>
      {[[wide + 9, "#2a1a11"], [wide + 4, "#a87a4c"], [wide - 5, "#3a261a"]].map(([w, c]) => (
        <g key={w} strokeWidth={w} stroke={c as string}>
          {now.map((t, i) => <motion.path key={i} d={lift(t.pts)} {...dig(t)} />)}
        </g>
      ))}
      {now.map((t, i) => (
        <g key={i}>
          <motion.path d={line(t.pts.map((p) => ({ x: p.x, y: p.y + 1 })))} stroke="#7d5a3e" strokeWidth="6" strokeLinecap="round" {...dig(t)} />
          {/* lanterns light up as the runner passes */}
          {t.pts.filter((_, i) => i % 8 === 4).map((p, i) => (
            <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: t.at + t.dur * unpace(5, (i * 8 + 4) / N), duration: 0.15 }}>
              <circle cx={p.x} cy={p.y + up - wide * 0.22} r={wide * 0.52} fill="#ffc65a" opacity="0.24" />
              <circle cx={p.x} cy={p.y + up - wide * 0.22} r={wide * 0.26} fill="#ffd98a" opacity="0.4" />
              <path d={`M${p.x} ${p.y + up - wide * 0.46} v7`} stroke="#8a6545" strokeWidth="2.4" />
              <rect x={p.x - 4.5} y={p.y + up - wide * 0.46 + 7} width="9" height="11" rx="3" fill="#ffe9a8" stroke="#8a6545" strokeWidth="2" />
            </motion.g>
          ))}
          {Array.from({ length: 10 }, (_, k) => (
            <motion.circle key={k} cx={t.pts[N].x} cy={t.pts[N].y} r={3 + rnd(k) * 4} fill={k % 2 ? "#8a5f38" : "#b58a5a"} stroke="none" initial={{ opacity: 0, x: 0, y: 0 }} animate={{ opacity: [0, 1, 0], x: (rnd(k + 3) - 0.5) * 130, y: [0, -12 - rnd(k + 8) * 10, 8] }} transition={{ delay: t.at + t.dur * 0.9, duration: 0.6 }} />
          ))}
        </g>
      ))}
      </g>
    </g>
  );
}

/** A rope bridge hung from the trees. With `at`, it puts itself together plank by plank. */
export function RopeBridge({ pts, at }: { pts: P[]; at?: number }) {
  const posts = pts.filter((_, i) => i % 5 === 0);
  const rail = line(pts.map((p) => ({ x: p.x, y: p.y - 33 })));
  const show = (u: number) => (at === undefined ? { initial: false as const } : { initial: { opacity: 0, y: -26 }, animate: { opacity: 1, y: 0 }, transition: { delay: at + u * 0.6, duration: 0.2 } });
  return (
    <g fill="none" strokeLinecap="round" opacity={at === undefined ? 0.8 : 1}>
      {[8, 20, 32].map((i) => <motion.path key={i} d={`M${pts[i].x} ${pts[i].y - 33} Q${pts[i].x + 5} ${pts[i].y / 2} ${pts[i].x - 4} 30`} stroke="#b99a6a" strokeWidth="3" {...show(0)} />)}
      <motion.path d={rail} stroke="#5a3d28" strokeWidth="6" {...show(0.1)} />
      <motion.path d={rail} stroke="#c9a873" strokeWidth="3.4" {...show(0.1)} />
      {posts.map((p, i) => <motion.path key={i} d={`M${p.x} ${p.y} V${p.y - 34}`} stroke="#c9a873" strokeWidth="3" {...show(i / posts.length)} />)}
      {pts.slice(1).map((p, i) => (
        <motion.g key={i} {...show(i / N)}>
          <path d={`M${pts[i].x} ${pts[i].y + 5}L${p.x} ${p.y + 5}`} stroke="#4a3121" strokeWidth="12" />
          <path d={`M${pts[i].x + 0.8} ${pts[i].y + 4}L${p.x - 0.8} ${p.y + 4}`} stroke={i % 2 ? "#c08a50" : "#a97440"} strokeWidth="7" strokeLinecap="butt" />
        </motion.g>
      ))}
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
      <motion.div key={leg?.tier ?? "idle"} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ duration: 0.18 }} className="plate" style={{ gap: 16 }}>
        {leg && <RouteSign outcome="scored" tier={leg.tier} size={48} animate={false} />}
        <h2 style={{ fontSize: 34, whiteSpace: "nowrap", color: leg ? tierColor(leg.tier) : undefined }}>{leg ? ways[leg.tier - 1] : idle}</h2>
        {leg && <span className="muted" style={{ fontSize: 24, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{leg.names.join(", ")}</span>}
      </motion.div>
    </AnimatePresence>
  );
}
