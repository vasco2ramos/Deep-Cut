"use client";

import { AnimatePresence, motion } from "motion/react";
import { memo, useEffect, useId, useState } from "react";
import { CountUp, tierColor } from "@/components/anim";
import { RouteSign } from "@/components/icons";
import { Fx, Region, Smoke, Sprite, to, type Box } from "@/components/Stage";
import { H, INK, W, ground, ridge } from "@/lib/terrain";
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
const MAP: Box = { x: 0, y: 6, w: W, h: H - 12 }; // what public/map-back.webp and map-near.webp show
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

/**
 * Everyone with the same kind of answer travels together; the rarest go last.
 * `last` sends whoever is in front into the house. `solo`: the rest just make room, nobody waits for them.
 */
function plan(all: Walker[], goal: number, past: Built[], last: boolean, solo = false) {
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
      trips.push({ w, tier, at: t + LEAD[tier] + (solo && !tier ? 0 : k * 0.16), dur: RUN[tier], depth, pts: route(a, b, tier, depth) });
    });
    if (tier || !solo) t += LEAD[tier] + RUN[tier] + (group.length - 1) * 0.16 + (tier ? 0.45 : 0);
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

type WoodsProps = {
  all: Walker[];
  goal: number;
  past: Built[];
  trip?: Journey; // leave out to show everyone standing still
  labels: { start: string; finish: string };
  onSetOff?: (tier: number) => void;
  onArrive?: (tier: number) => void;
};

/**
 * The forest everyone travels through. The commoner the answer, the more it
 * keeps to the road over the hills. Rarer ones find another way: the trail on
 * the ridge behind, a rope bridge over the dips, or a tunnel underneath it all.
 */
export const Woods = memo(
  function Woods({ all, goal, past, trip, labels, onSetOff, onArrive }: WoodsProps) {
    const s = sizeFor(all.length);
    const [play] = useState(trip);
    const trips = play?.trips ?? [];

    // Only for the sounds and leaves around the map: the animals move by themselves.
    useEffect(() => {
      const ids = trips.filter((t) => t.tier).flatMap((t) => [
        setTimeout(() => onSetOff?.(t.tier), t.at * 1000),
        setTimeout(() => onArrive?.(t.tier), (t.at + t.dur) * 1000),
      ]);
      return () => ids.forEach(clearTimeout);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const resting = play ? null : spots(all, (w) => w.to, goal, s);
    const bridges = trips.filter((t) => t.tier === 4 && isShortcut(t));
    const tunnels = trips.filter((t) => t.tier === 5 && isShortcut(t));
    // An old bridge makes room when a new one needs the same stretch.
    const oldBridges = past.filter((b, i) => b.tier === 4 && ![...past.slice(i + 1).filter((o) => o.tier === 4), ...bridges.map((t) => ({ x0: t.pts[0].x, x1: t.pts[N].x }))].some((o) => o.x0 < b.x1 && o.x1 > b.x0));
    const old = [...past.filter((b) => b.tier === 5), ...oldBridges].map((b) => ({ tier: b.tier, color: b.color, pts: via(b.tier, { x: b.x0, y: ground(b.x0) }, { x: b.x1, y: ground(b.x1) }, b.depth) }));

    return (
      <div className="stage" style={{ aspectRatio: `${MAP.w} / ${MAP.h}` }} role="img" aria-label={all.map((w) => `${w.nickname} ${w.to} km`).join(", ")}>
        <img src="/map-back.webp" alt="" />
        {/* seen between the trunks while on the ridge */}
        {trips.filter((t) => t.tier === 3 && isShortcut(t)).map((t) => <Traveller key={t.w.nickname} trip={t} s={s * 0.86} n={all.length} behind />)}
        <img src="/map-near.webp" alt="" />
        <Smoke box={MAP} x={42} y={ground(64) - 128} />
        <Smoke box={MAP} x={DOOR + 50} y={ground(DOOR) - 190} />
        <Standing box={MAP} old={old} labels={labels} />
        {tunnels.map((t) => <Tunnel key={t.w.nickname} box={MAP} trip={t} s={s} />)}
        {bridges.map((t) => <NewBridge key={t.w.nickname} box={MAP} pts={t.pts} at={t.at - LEAD[4]} />)}

        {play
          ? [...trips].sort((a, b) => a.pts[N].y - ground(a.pts[N].x) - (b.pts[N].y - ground(b.pts[N].x))).map((t) => (
              <Traveller key={t.w.nickname} trip={t} s={s} n={all.length} homeAt={play.winners.includes(t.w.nickname) ? play.homeAt : undefined} />
            ))
          : all
              .map((w) => ({ w, spot: resting!.get(w.nickname)! }))
              .sort((a, b) => a.spot.side - b.spot.side)
              .map(({ w, spot }) => (
                <div key={w.nickname} className="mover" style={{ transform: to(MAP, feet(spot).x, feet(spot).y), transition: "transform 0.6s ease-out" }}>
                  <Body w={w} s={s} className="breathe" />
                  {(all.length <= 6 || w.to > 0) && <Tag name={w.nickname} s={s} n={all.length} high={spot.side < 0} />}
                </div>
              ))}
      </div>
    );
  },
  // A journey plays once from start to finish. Standing still, only new places or players matter.
  (a, b) => (b.trip ? !!a.trip : !a.trip && a.goal === b.goal && a.labels.start === b.labels.start && placesOf(a.all) === placesOf(b.all)),
);

const placesOf = (all: Walker[]) => all.map((w) => `${w.nickname}:${w.to}:${w.critter}`).join();

const isShortcut = (t: Trip) => t.pts[N].x - t.pts[0].x > 50;

// The animals' drawing, feet at the origin.
const BODY: [number, number, number, number] = [-46, -66, 92, 72];
const FEET = "50% 91.7%";
const scaled = ([x, y, w, h]: typeof BODY, s: number) => ({ box: { x: 0, y: 0, w: MAP.w / s, h: MAP.h / s }, view: [x, y, w, h] as typeof BODY });

const Body = ({ w, s, className }: { w: Walker; s: number; className?: string }) => (
  <Sprite {...scaled(BODY, s)} className={className} style={{ transformOrigin: FEET }}>
    <g transform="translate(0 -26)"><CritterG kind={w.critter} color={w.color} /></g>
  </Sprite>
);

function Tag({ name, s, n, high }: { name: string; s: number; n: number; high: boolean }) {
  const w = tagWidth(name, n);
  const big = n <= 8;
  const h = big ? 22 : 18;
  const y = -60 * s - (high ? (big ? 32 : 27) : 9);
  return (
    <Sprite box={MAP} view={[-w / 2 - 2, y - h / 2 - 2, w + 4, h + 4]}>
      <g transform={`translate(0 ${y})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={7} fill="#fffaf0" stroke={INK} strokeWidth="1.6" />
        <text y={big ? 5.5 : 5} textAnchor="middle" fontSize={big ? 17 : 14.5} fontWeight="700" fill="var(--text)" style={FONT} textLength={name.length > 3 ? w - 12 : undefined} lengthAdjust="spacingAndGlyphs">{name}</text>
      </g>
    </Sprite>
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

/** Paws, not leaps: a few steps' worth of bobbing for a drawing `tall` units high. */
export const scamper = (steps: number, tilt: number, tall = BODY[3]): Keyframe[] =>
  Array.from({ length: steps * 2 + 1 }, (_, k) => ({
    transform: `translateY(${k % 2 ? ((-5 / tall) * 100).toFixed(2) : 0}%) rotate(${k === 0 || k === steps * 2 ? 0 : tilt + (k % 2 ? -4 : 4)}deg)`,
  }));
const fade = (...o: number[]): Keyframe[] => o.map((opacity) => ({ opacity }));

function Traveller({ trip: { w, tier, at, dur, pts }, s, n, behind = false, homeAt }: { trip: Trip; s: number; n: number; behind?: boolean; homeAt?: number }) {
  const path = paced(pts, tier);
  const end = pts[N];
  // Quicker feet for the fast ones.
  const strides = tier === 0 ? 1 : tier === 1 ? 4 : tier === 2 ? 7 : 9;
  const rise = 82 * s + (isBack(end) ? 23 : 0);
  const ridgeway = tier === 3 && end.x - pts[0].x > 50;
  const huddled = n > 6 && w.from === 0;
  const here = { x: 0, y: 0, w: MAP.w, h: MAP.h };
  const homeward = homeAt !== undefined && { at: homeAt, dur: 1.8, frames: steps.map((u) => ({ transform: to(here, (DOOR - end.x) * u, ground(end.x + (DOOR - end.x) * u) - end.y) })) };
  const body = (
    <Fx className="mover" moves={[{ at, dur, frames: scamper(strides, tier >= 3 ? 5 : 0, MAP.h / s) }]}>
      <Body w={w} s={s} />
    </Fx>
  );
  return (
    <Fx className="mover" moves={[homeward]}>
      <Fx
        className="mover"
        moves={[
          { at, dur, frames: path.map((p) => ({ transform: to(MAP, p.x, p.y) })) },
          ridgeway && { at, dur, frames: [0, 0.24, 0.27, 0.73, 0.76, 1].map((offset, i) => ({ offset, opacity: (i === 2 || i === 3) === behind ? 1 : 0 })) },
        ]}
      >
        {/* dust from quick feet */}
        {tier >= 2 && tier < 5 && [0, 1, 2].map((k) => (
          <Fx
            key={k}
            className="dust"
            style={{ width: `${((10 * s) / MAP.w) * 100}%`, left: `${((-20 - k * 4) * s * 100) / MAP.w}%` }}
            moves={[{ at: at + 0.1 + k * 0.15, dur: 0.45, times: Math.max(1, Math.round(dur / 0.45) - 1), frames: [{ transform: "translateY(-60%) scale(0.5)", opacity: 0 }, { transform: "translateY(-120%) scale(1)", opacity: 0.8 }, { transform: "translateY(-190%) scale(1.5)", opacity: 0 }] }]}
          />
        ))}
        {homeAt === undefined ? body : <Fx className="mover" moves={[{ at: homeAt, dur: 1.8, frames: scamper(6, 0, MAP.h / s) }]}>{body}</Fx>}
        {/* a crowd waiting at the house goes without names; each gets one on setting off */}
        <Fx className="mover" moves={[huddled && (tier ? { at, dur, frames: fade(0, 0, 1) } : { dur: 0.01, frames: fade(0, 0) })]}>
          <Tag name={w.nickname} s={s} n={n} high={isBack(end)} />
        </Fx>
        {w.outcome && !behind && (
          <Fx
            className="mover"
            moves={[{ at: at + (tier ? dur : 0), dur: 2.2, frames: [[0, -50 * s, 0], [0.12, -rise, 1], [0.8, -rise, 1], [1, -rise - 7, 0]].map(([offset, y, opacity]) => ({ offset, opacity, transform: to(here, 0, y) })) }]}
          >
            <Gain w={w} tier={tier} />
          </Fx>
        )}
      </Fx>
    </Fx>
  );
}

function Gain({ w, tier }: { w: Walker; tier: number }) {
  const text = tier ? `+${w.to - w.from}` : "";
  const total = 36 + (text ? text.length * 16 + 4 : 0);
  return (
    <Sprite box={MAP} view={[-total / 2 - 4, -34, total + 8, 44]}>
      <g transform={`translate(${-total / 2} -30)`}>
        <foreignObject width={36} height={36}><RouteSign outcome={w.outcome as "scored"} tier={w.tier} size={36} animate={false} /></foreignObject>
        {text && <text x={40} y={27} fontSize="28" fontWeight="700" fill={tierColor(w.tier)} stroke="#fffaf0" strokeWidth="6" paintOrder="stroke" style={FONT}>{text}</text>}
      </g>
    </Sprite>
  );
}

const under = (dy: number) => `${line(Array.from({ length: 75 }, (_, i) => ({ x: i * 20, y: ground(i * 20) + dy })))} L${W} ${H} L0 ${H} Z`;

/**
 * Everything that stays put: the signs, and what earlier rounds built. Old
 * burrows are half filled in, and the road has grown back over them. Drawn wall
 * by wall rather than one by one, so where two meet they open into each other.
 */
export const Standing = memo(function Standing({ box, old, labels }: { box: Box; old: { tier: 4 | 5; pts: P[]; color: string }[]; labels: { start: string; finish: string } }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const burrows = old.filter((b) => b.tier === 5);
  return (
    <Region box={box}>
      <Board x={64} y={ground(64) + 48} text={labels.start} />
      <Board x={DOOR} y={ground(DOOR) + 48} text={labels.finish} />
      <defs><clipPath id={`${id}deep`}><path d={under(27)} /></clipPath></defs>
      <g clipPath={`url(#${id}deep)`} fill="none" strokeLinejoin="round" strokeLinecap="round">
        {[[27, "#8b6440"], [22, "#3b281c"], [7, "#5b4230"]].map(([w, c]) => (
          <g key={w} strokeWidth={w} stroke={c as string}>{burrows.map((b, i) => <path key={i} d={line(b.pts.map((p) => ({ x: p.x, y: p.y + (w === 7 ? -5 : -13) })))} />)}</g>
        ))}
      </g>
      {old.filter((b) => b.tier === 4).map((b, i) => <g key={i} opacity="0.8"><RopeBridge pts={b.pts} /></g>)}
      {old.map((b, i) => <Flag key={i} x={b.pts[N].x} color={b.color} />)}
    </Region>
  );
});

/**
 * A tunnel being dug. It is drawn once, whole and lit, behind a window that opens
 * from left to right just ahead of the runner: the window slides one way and the
 * drawing the other, so the tunnel itself stands still.
 */
export function Tunnel({ box, trip: t, s }: { box: Box; trip: Omit<Trip, "w">; s: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const up = -24 * s;
  const wide = 60 * s;
  const a = t.pts[0];
  const b = t.pts[N];
  const edge = wide / 2 + 6;
  const r: Box = { x: a.x - edge, y: 330, w: b.x - a.x + edge * 2, h: H - 330 };
  const lifted = line(t.pts.map((p) => ({ x: p.x, y: p.y + up })));
  const lamps = t.pts.filter((_, i) => i % 8 === 4);
  const walk = paced(t.pts, 5);
  // The last bit opens as the runner comes out.
  const front = walk.map((p, i) => Math.min(b.x + edge, p.x + 14 + Math.max(0, i - N + 6) * (edge / 6)));
  const open = front.map((x) => ((x - r.x) / r.w) * 100);
  const walls: [number, string][] = [[wide + 9, "#2a1a11"], [wide + 4, "#a87a4c"], [wide - 5, "#3a261a"]];
  const place = { left: `${((r.x - box.x) / box.w) * 100}%`, top: `${((r.y - box.y) / box.h) * 100}%`, width: `${(r.w / box.w) * 100}%`, height: `${(r.h / box.h) * 100}%` };
  const dig = { at: t.at, dur: t.dur };
  return (
    <>
      {/* the round end of the digging, under the open part */}
      <Fx className="mover" moves={[{ ...dig, frames: walk.map((p, i) => ({ transform: to(box, Math.min(front[i], b.x), heightAt(t.pts, front[i]) + up) })) }, { ...dig, frames: [0, 0.2, 0.24, 0.76, 0.8, 1].map((offset, i) => ({ offset, opacity: i === 2 || i === 3 ? 1 : 0 })) }]}>
        <Sprite box={box} view={[-wide / 2 - 6, -wide / 2 - 6, wide + 12, wide + 12]}>
          {walls.map(([w, c]) => <circle key={w} r={w / 2} fill={c} />)}
        </Sprite>
      </Fx>
      <Fx className="window" style={place} moves={[{ ...dig, frames: open.map((o) => ({ transform: `translateX(${(o - 100).toFixed(3)}%)` })) }]}>
        <Fx className="mover" moves={[{ ...dig, frames: open.map((o) => ({ transform: `translateX(${(100 - o).toFixed(3)}%)` })) }]}>
          <svg viewBox={`${r.x} ${r.y} ${r.w} ${r.h}`} width="100%" height="100%" style={{ display: "block" }} aria-hidden>
            <defs><clipPath id={`${id}earth`}><path d={under(-15)} /></clipPath></defs>
            <g clipPath={`url(#${id}earth)`} fill="none" strokeLinejoin="round" strokeLinecap="round">
              {walls.map(([w, c]) => <path key={w} d={lifted} strokeWidth={w} stroke={c} />)}
              <path d={line(t.pts.map((p) => ({ x: p.x, y: p.y + 1 })))} stroke="#7d5a3e" strokeWidth="6" />
              {lamps.map((p, i) => {
                const y = p.y + up - wide * 0.22;
                return (
                  <g key={i}>
                    <circle cx={p.x} cy={y} r={wide * 0.52} fill="#ffc65a" opacity="0.24" />
                    <circle cx={p.x} cy={y} r={wide * 0.26} fill="#ffd98a" opacity="0.4" />
                    <path d={`M${p.x} ${y - wide * 0.24} v7`} stroke="#8a6545" strokeWidth="2.4" />
                    <rect x={p.x - 4.5} y={y - wide * 0.24 + 7} width="9" height="11" rx="3" fill="#ffe9a8" stroke="#8a6545" strokeWidth="2" />
                  </g>
                );
              })}
            </g>
          </svg>
        </Fx>
      </Fx>
      {/* earth flying out at the far end */}
      {Array.from({ length: 6 }, (_, k) => {
        const dx = (rnd(k + 3) - 0.5) * 130;
        return (
          <Fx key={k} className="mover" moves={[{ at: t.at + t.dur * 0.9, dur: 0.6, frames: [[0, 0, 0], [0.5, -16, 1], [1, 8, 0]].map(([u, y, opacity]) => ({ opacity, transform: to(box, b.x + dx * u, b.y + y) })) }]}>
            <Sprite box={box} view={[-7, -7, 14, 14]}><circle r={3 + rnd(k) * 4} fill={k % 2 ? "#8a5f38" : "#b58a5a"} /></Sprite>
          </Fx>
        );
      })}
    </>
  );
}

function heightAt(pts: P[], x: number) {
  const i = pts.findIndex((p) => p.x >= x);
  if (i <= 0) return pts[i < 0 ? N : 0].y;
  const u = (x - pts[i - 1].x) / Math.max(0.001, pts[i].x - pts[i - 1].x);
  return pts[i - 1].y + (pts[i].y - pts[i - 1].y) * u;
}

/** A rope bridge hung from the trees. */
export function RopeBridge({ pts }: { pts: P[] }) {
  return (
    <g fill="none" strokeLinecap="round">
      <Ropes pts={pts} />
      <Planks pts={pts} from={1} to={N} />
    </g>
  );
}

function Ropes({ pts }: { pts: P[] }) {
  const rail = line(pts.map((p) => ({ x: p.x, y: p.y - 33 })));
  return (
    <>
      {[8, 20, 32].map((i) => <path key={i} d={`M${pts[i].x} ${pts[i].y - 33} Q${pts[i].x + 5} ${pts[i].y / 2} ${pts[i].x - 4} 30`} stroke="#b99a6a" strokeWidth="3" />)}
      <path d={rail} stroke="#5a3d28" strokeWidth="6" />
      <path d={rail} stroke="#c9a873" strokeWidth="3.4" />
      <path d={pts.filter((_, i) => i % 5 === 0).map((p) => `M${p.x} ${p.y} V${p.y - 34}`).join("")} stroke="#c9a873" strokeWidth="3" />
    </>
  );
}

const Planks = ({ pts, from, to: last }: { pts: P[]; from: number; to: number }) => (
  <>
    {pts.slice(from, last + 1).map((p, k) => {
      const q = pts[from + k - 1];
      return (
        <g key={k}>
          <path d={`M${q.x} ${q.y + 5}L${p.x} ${p.y + 5}`} stroke="#4a3121" strokeWidth="12" />
          <path d={`M${q.x + 0.8} ${q.y + 4}L${p.x - 0.8} ${p.y + 4}`} stroke={(from + k) % 2 ? "#a97440" : "#c08a50"} strokeWidth="7" strokeLinecap="butt" />
        </g>
      );
    })}
  </>
);

/** The same bridge putting itself together: ropes first, then the planks drop in, a few at a time. */
export function NewBridge({ box, pts, at }: { box: Box; pts: P[]; at: number }) {
  const drop = (u: number, box2: Box): { at: number; dur: number; ease: string; frames: Keyframe[] }[] => [{ at: at + u * 0.55, dur: 0.22, ease: "ease-out", frames: [{ opacity: 0, transform: to(box2, 0, -26) }, { opacity: 1, transform: to(box2, 0, 0) }] }];
  const here: Box = { x: 0, y: 0, w: box.w, h: box.h };
  const area = (part: P[], above: number): Box => {
    const x = Math.min(...part.map((p) => p.x)) - 8;
    const y = Math.max(box.y, Math.min(...part.map((p) => p.y)) - above);
    return { x, y, w: Math.max(...part.map((p) => p.x)) + 8 - x, h: Math.max(...part.map((p) => p.y)) + 14 - y };
  };
  const parts = Array.from({ length: 8 }, (_, k) => [k * 5 + 1, k * 5 + 5]);
  return (
    <>
      <Fx className="mover" moves={drop(0, here)}>
        <Region box={box} at={area(pts, 400)}><g fill="none" strokeLinecap="round"><Ropes pts={pts} /></g></Region>
      </Fx>
      {parts.map(([from, last], k) => (
        <Fx key={k} className="mover" moves={drop((k + 1) / parts.length, here)}>
          <Region box={box} at={area(pts.slice(from - 1, last + 1), 10)}><g fill="none" strokeLinecap="round"><Planks pts={pts} from={from} to={last} /></g></Region>
        </Fx>
      ))}
    </>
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
              <strong className="display" style={{ fontSize: crowd ? 19 : 25, whiteSpace: "nowrap" }}><CountUp value={km(w)} from={w.from} />{!crowd && " km"}</strong>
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
