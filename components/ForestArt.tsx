"use client";

import { memo } from "react";
import { motion } from "motion/react";
import { rnd } from "@/lib/rnd";

/**
 * The forest, seen from the side: far trees in the mist, a back ridge, the big
 * trunks, the road over the hills and the earth below it. Nothing here moves or
 * changes during a game, so players learn the place.
 */

export const W = 1480;
export const H = 600;
const INK = "#2f2118";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const xy = (p: number[][]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

/** Height of the road at x. */
export const ground = (x: number) => 392 - 30 * Math.sin(x / 128 - 0.9) - 12 * Math.sin(x / 57 + 1);
/** Height of the trail along the ridge behind. */
export const ridge = (x: number) => 322 - 16 * Math.sin(x / 170 + 1.4) - 6 * Math.sin(x / 60);

const along = (f: (x: number) => number, dy = 0) => range(W / 10 + 3).map((i) => [i * 10 - 10, f(i * 10 - 10) + dy]);
const below = (f: (x: number) => number, dy = 0) => `${xy(along(f, dy))} L${W + 20} ${H + 10} L-10 ${H + 10} Z`;
const circles = (list: number[][]) => list.map(([x, y, r]) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 1 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 1 ${(-2 * r).toFixed(1)} 0`).join("");

/** Leaves overhead: big clumps with a fringe of small ones. */
const leaves = (y: number, r: number, seed: number) =>
  `M0 -10H${W}V${y - r * 0.6}H0Z` +
  circles(range(24).flatMap((i) => {
    const cx = i * 64 + (rnd(seed + i) - 0.5) * 44;
    const cy = y - r * 0.6 + (rnd(seed + i * 3) - 0.5) * 40;
    const R = r * (0.62 + rnd(seed + i * 7) * 0.45);
    return [[cx, cy, R], ...range(8).map((k) => {
      const a = 0.15 + (k / 7) * 2.85;
      return [cx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.96, 9 + rnd(seed + i * 11 + k) * 11];
    })];
  }));

const trunkPath = (x: number, w: number, y: number, seed: number) => {
  const lean = (rnd(seed) - 0.5) * 26;
  const f = w * 0.62;
  return `M${x - w / 2 - f} ${y + 12} Q${x - w / 2 - 2} ${y + 2} ${x - w / 2 + 3} ${y - 62} C${x - w * 0.4} ${y - 190} ${x - w * 0.42 + lean} ${y - 300} ${x - w * 0.46 + lean} -20 H${x + w * 0.42 + lean} C${x + w * 0.38 + lean} ${y - 300} ${x + w * 0.4} ${y - 190} ${x + w / 2 - 3} ${y - 62} Q${x + w / 2 + 2} ${y + 2} ${x + w / 2 + f} ${y + 12} Q${x + w * 0.5} ${y + 4} ${x + w * 0.24} ${y + 13} Q${x} ${y} ${x - w * 0.2} ${y + 13} Q${x - w * 0.5} ${y + 4} ${x - w / 2 - f} ${y + 12}Z`;
};

const pine = (x: number, y: number, s: number) =>
  `M${x} ${y - 170 * s}` +
  [[20, 128, 9], [31, 92, 14], [42, 54, 19], [52, 14, 0]].map(([a, b, c]) => `Q${x + a * 0.45 * s} ${y - (b + 14) * s} ${x + a * s} ${y - b * s}Q${x + (a * 0.6 + c * 0.4) * s} ${y - (b - 7) * s} ${x + c * s} ${y - (b - 3) * s}`).join("") +
  [[52, 14, 19], [42, 54, 14], [31, 92, 9], [20, 128, 0]].map(([a, b, c], i) => `${i ? "" : `L${x} ${y - 11 * s}`}Q${x - (a * 0.6) * s} ${y - (b - 9) * s} ${x - a * s} ${y - b * s}Q${x - a * 0.45 * s} ${y - (b + 14) * s} ${x - c * s} ${y - (i === 3 ? 170 : b + 37) * s}`).join("") + "Z";

/** A fern: arching fronds with paired leaflets, as one path. */
const fernPath = (x: number, y: number, s: number, seed: number) =>
  range(7).map((k) => {
    const a = -1.25 + (k / 6) * 2.5 + (rnd(seed + k) - 0.5) * 0.25;
    const len = (52 + rnd(seed + k * 5) * 20) * s * (1 - Math.abs(a) * 0.12);
    const pt = (u: number) => [x + Math.sin(a) * len * u, y - Math.cos(a) * len * u + Math.abs(a) * len * 0.42 * u * u];
    return range(9).map((i) => {
      const u = 0.14 + i * 0.105;
      const [px, py] = pt(u);
      const [qx, qy] = pt(u + 0.04);
      const l = (1 - u) * 15 * s + 2.5 * s;
      const dx = qx - px;
      const dy = qy - py;
      const n = Math.hypot(dx, dy) || 1;
      const [tx, ty] = [dx / n, dy / n];
      return [1, -1].map((sd) => {
        const ex = px + (-ty * sd * 0.86 + tx * 0.5) * l;
        const ey = py + (tx * sd * 0.86 + ty * 0.5) * l;
        return `M${px.toFixed(1)} ${py.toFixed(1)}Q${((px + ex) / 2 + tx * 3.4 * s).toFixed(1)} ${((py + ey) / 2 + ty * 3.4 * s).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}Q${((px + ex) / 2 - tx * 2.2 * s).toFixed(1)} ${((py + ey) / 2 - ty * 2.2 * s).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
      }).join("");
    }).join("");
  }).join("");

const grass = (seed: number, n: number, f: (x: number) => number, dy: number, h: number) =>
  range(n).map((i) => {
    const x = (i + rnd(seed + i)) * (W / n);
    const y = f(x) + dy;
    const t = h * (0.6 + rnd(seed + i * 3) * 0.8);
    const b = (rnd(seed + i * 5) - 0.5) * 12;
    return `M${(x - 2.6).toFixed(1)} ${y.toFixed(1)}Q${(x + b * 0.3).toFixed(1)} ${(y - t * 0.6).toFixed(1)} ${(x + b).toFixed(1)} ${(y - t).toFixed(1)}Q${(x + b * 0.4 + 2).toFixed(1)} ${(y - t * 0.5).toFixed(1)} ${(x + 2.6).toFixed(1)} ${y.toFixed(1)}`;
  }).join("");

const TRUNKS = [172, 352, 508, 706, 868, 1046, 1204];

export const Behind = memo(function Behind({ id }: { id: string }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${id}sky`} cx=".64" cy=".4" r=".8"><stop offset="0" stopColor="#fbf4c6" /><stop offset=".38" stopColor="#bfdba3" /><stop offset=".75" stopColor="#6fa98a" /><stop offset="1" stopColor="#3f7a68" /></radialGradient>
        <linearGradient id={`${id}ray`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbd8" stopOpacity=".6" /><stop offset=".6" stopColor="#fff8cf" stopOpacity=".18" /><stop offset="1" stopColor="#fff8cf" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}mist`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eaf5cf" stopOpacity="0" /><stop offset=".75" stopColor="#eaf5cf" stopOpacity=".75" /><stop offset="1" stopColor="#eaf5cf" stopOpacity=".5" /></linearGradient>
        <linearGradient id={`${id}bark`} x1="0" x2="1"><stop offset="0" stopColor="#2c2019" /><stop offset=".45" stopColor="#4d392b" /><stop offset=".78" stopColor="#7a5b40" /><stop offset="1" stopColor="#3b2a20" /></linearGradient>
        <linearGradient id={`${id}ridge`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fa257" /><stop offset=".5" stopColor="#3f7347" /><stop offset="1" stopColor="#2f5c3c" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}sky)`} />
      <path d={range(20).map((i) => trunkPath(i * 78 + rnd(i) * 44, 13 + rnd(i + 5) * 10, 330, i)).join("")} fill="#a5cda0" opacity=".7" />
      <path d={range(18).map((i) => pine(i * 88 + rnd(i + 30) * 50, 340, 0.7 + rnd(i + 11) * 0.5)).join("")} fill="#8dbd96" opacity=".75" />
      <rect y="120" width={W} height="230" fill={`url(#${id}mist)`} />
      <path d={range(13).map((i) => trunkPath(i * 122 + 20 + rnd(i + 70) * 60, 24 + rnd(i + 8) * 12, 335, i + 9)).join("")} fill="#5f9b80" />
      <path d={range(11).map((i) => pine(i * 142 + 40 + rnd(i + 130) * 60, 345, 0.62 + rnd(i + 21) * 0.36)).join("")} fill="#4f8b70" />
      <path d={leaves(104, 58, 4)} fill="#4b8871" />
      {[210, 520, 850, 1120].map((x, i) => <path key={x} d={`M${x} -10 h${54 + i * 12} l-170 420 h-${120 + i * 12} Z`} fill={`url(#${id}ray)`} />)}

      {/* the ridge behind, with its trail */}
      <path d={below(ridge, 6)} fill={`url(#${id}ridge)`} />
      <path d={xy(along(ridge, 7))} fill="none" stroke="#c9b27c" strokeWidth="13" strokeLinecap="round" />
      <path d={xy(along(ridge, 4))} fill="none" stroke="#e2cf9a" strokeWidth="5" strokeLinecap="round" />
      <path d={grass(300, 150, ridge, 16, 13)} fill="#83b563" />
    </g>
  );
});

export const Middle = memo(function Middle({ id }: { id: string }) {
  return (
    <g>
      <path d={range(12).map((i) => fernPath(40 + i * 126 + rnd(i) * 40, ground(40 + i * 126) - 10, 0.72 + rnd(i + 4) * 0.3, i * 9)).join("")} fill="#2f6b41" />
      {TRUNKS.map((x, i) => {
        const w = 40 + rnd(i + 3) * 16;
        const y = ground(x) - 12;
        return (
          <g key={x}>
            <path d={trunkPath(x, w, y, i + 20)} fill={`url(#${id}bark)`} />
            <g fill="none" strokeLinecap="round" strokeWidth="2.6">
              <path d={range(7).map((k) => `M${x - w * 0.3 + rnd(i * 9 + k) * w * 0.62} ${y - 34 - k * 44} q${(rnd(k + i) - 0.5) * 8} -16 1 -${22 + rnd(k * 3 + i) * 20}`).join("")} stroke="#2a1d16" opacity=".55" />
              <path d={range(6).map((k) => `M${x + w * 0.12 + rnd(i * 5 + k) * w * 0.2} ${y - 58 - k * 46} q3 -12 0 -26`).join("")} stroke="#a58362" opacity=".5" />
            </g>
            {i % 2 === 0 && <g><ellipse cx={x + 3} cy={y - 150} rx="8" ry="12" fill="#241812" /><ellipse cx={x + 3} cy={y - 150} rx="12" ry="17" fill="none" stroke="#6b4f39" strokeWidth="3" /></g>}
            {/* moss up the shady side */}
            <path d={circles(range(16).map((k) => [x - w * 0.36 + rnd(k + i) * 9, y + 2 - k * 5, 9 - k * 0.42]))} fill="#6b9c48" />
            {i % 3 === 1 && [0, 1, 2].map((k) => <g key={k}><path d={`M${x + w * 0.29} ${y - 74 - k * 17} q${17 - k * 3} -11 ${21 - k * 3} 2 z`} fill="#e79a4c" /><path d={`M${x + w * 0.29} ${y - 74 - k * 17} h${21 - k * 3}`} stroke="#ffdfae" strokeWidth="3" /></g>)}
          </g>
        );
      })}
      <path d={leaves(58, 56, 40)} fill="#2f6452" />
      <path d={leaves(30, 46, 90)} fill="#1d463b" />
      <path d={circles(range(40).map((i) => [rnd(i) * W, 52 + rnd(i + 60) * 44, 4 + rnd(i + 9) * 5]))} fill="#8cc07a" opacity=".35" />
    </g>
  );
});

export const Land = memo(function Land({ id }: { id: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}soil`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7b5636" /><stop offset=".45" stopColor="#5d3f28" /><stop offset="1" stopColor="#38251a" /></linearGradient>
        <linearGradient id={`${id}road`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f0d7a0" /><stop offset="1" stopColor="#cfa76a" /></linearGradient>
      </defs>
      <path d={below(ground, 10)} fill={`url(#${id}soil)`} />
      <path d={below((x) => ground(x) * 0.55 + 268 + 6 * Math.sin(x / 40))} fill="#4a3121" opacity=".55" />
      <path d={below((x) => ground(x) * 0.3 + 432 + 5 * Math.sin(x / 31 + 2))} fill="#2c1c14" opacity=".45" />
      {/* roots reaching down from the big trees, pebbles, a bone someone buried */}
      <path d={TRUNKS.map((x, i) => `M${x - 8} ${ground(x) + 20} q-14 26 -8 52 q-14 14 -22 34 M${x + 8} ${ground(x) + 20} q16 22 10 50 q14 16 ${16 + i * 2} 28`).join("")} fill="none" stroke="#8a6545" strokeWidth="4.5" strokeLinecap="round" opacity=".7" />
      {range(46).map((i) => {
        const x = rnd(i + 400) * W;
        const y = ground(x) + 52 + rnd(i + 500) * (H - ground(x) - 60);
        const r = 5 + rnd(i + 600) * 9;
        return <g key={i} transform={`translate(${x} ${y}) rotate(${rnd(i) * 40 - 20})`}><ellipse rx={r} ry={r * 0.62} fill="#8c735c" /><ellipse cx={-r * 0.2} cy={-r * 0.2} rx={r * 0.55} ry={r * 0.24} fill="#b59b7e" /></g>;
      })}
      <g transform="translate(436 566) rotate(-18)" fill="#e9dcc0"><rect x="-16" y="-3.5" width="32" height="7" rx="3" /><circle cx="-17" cy="-4" r="5" /><circle cx="-17" cy="4" r="5" /><circle cx="17" cy="-4" r="5" /><circle cx="17" cy="4" r="5" /></g>

      {/* road and its grassy edges */}
      <path d={xy(along(ground, 25))} fill="none" stroke="#3d6b34" strokeWidth="17" />
      <path d={xy(along(ground, 20))} fill="none" stroke="#6da04a" strokeWidth="14" />
      <path d={xy(along(ground, 2))} fill="none" stroke="#a57f4b" strokeWidth="33" />
      <path d={xy(along(ground, 0))} fill="none" stroke="#e5c78c" strokeWidth="29" />
      <path d={xy(along(ground, -8))} fill="none" stroke="#f3dda9" strokeWidth="9" opacity=".8" />
      <path d={circles(range(80).map((i) => { const x = rnd(i + 40) * W; return [x, ground(x) - 9 + rnd(i + 90) * 18, 1.3 + rnd(i) * 2]; }))} fill="#b58f59" />
      <path d={grass(20, 190, ground, -12, 12)} fill="#5c9444" />
      <path d={range(190).map((i) => { const x = (i + rnd(i)) * (W / 190); const y = ground(x) + 17; const l = 9 + rnd(i + 7) * 13; return `M${x - 3} ${y}Q${x - 1} ${y + l * 0.7} ${x + (rnd(i + 3) - 0.5) * 8} ${y + l}Q${x + 3} ${y + l * 0.5} ${x + 4} ${y}`; }).join("")} fill="#6da04a" />
      {range(15).map((i) => {
        const x = 60 + i * 93 + rnd(i + 50) * 40;
        const y = ground(x) + 21;
        return i % 3 === 0 ? <Toadstool key={i} x={x} y={y} s={0.8 + rnd(i) * 0.4} /> : (
          <g key={i} transform={`translate(${x} ${y})`}>{[0, 1, 2].map((k) => <g key={k} transform={`translate(${k * 9 - 9} ${(k % 2) * 4})`}><path d="M0 0 v-9" stroke="#4d8038" strokeWidth="2" />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-13.6" rx="2.2" ry="3.4" transform={`rotate(${a} 0 -10)`} fill={["#fff3d6", "#f3a7b8", "#c9b3ee"][i % 3]} />)}<circle cy="-10" r="1.8" fill="#f3b83f" /></g>)}</g>
        );
      })}
    </g>
  );
});

/** Dark leaves close to the viewer, framing the picture. */
export const Front = memo(function Front() {
  return (
    <g>
      <path d={circles(range(14).flatMap((i) => [[i * 16 - 20, 10 + rnd(i) * 34 - i * 2, 22 - i], [W + 20 - i * 16, 8 + rnd(i + 20) * 34 - i * 2, 22 - i]]))} fill="#122d26" />
    </g>
  );
});

function Toadstool({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-4 1 Q-3 -9 -4 -14 H4 Q3 -9 5 1 Z" fill="#fbf0d9" /><path d="M1 -14 H4 Q3 -9 5 1 H1 Z" fill="#dcc6a0" />
      <path d="M-14 -12 Q-12 -28 0 -28 Q12 -28 14 -12 Q0 -7 -14 -12 Z" fill="#cf3b2e" /><path d="M4 -27 Q12 -25 14 -12 Q9 -10 5 -10 Q9 -18 4 -27 Z" fill="#a22a22" />
      <circle cx="-5" cy="-19" r="2.6" fill="#fff6e6" /><circle cx="3" cy="-23" r="1.9" fill="#fff6e6" /><circle cx="6" cy="-15" r="2.1" fill="#fff6e6" />
    </g>
  );
}

const Smoke = ({ x, y }: { x: number; y: number }) => (
  <g>{[0, 1, 2].map((k) => <motion.circle key={k} cx={x} cy={y} r="7" fill="#f7f3e4" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.65, 0], x: [0, 7, 20], y: [0, -26, -56], scale: [0.5, 1.2, 2] }} transition={{ duration: 4.2, delay: k * 1.4, repeat: Infinity, ease: "easeOut" }} />)}</g>
);

/** Grandma's cottage: shingled roof, stone foot, lit windows and a garden. Its foot is at (x, y). */
export function GrandmasCottage({ x, y, id }: { x: number; y: number; id: string }) {
  const roof = "M-88 -64 C-66 -72 -54 -100 -36 -134 C-20 -160 24 -164 42 -136 C58 -104 68 -74 92 -62 C94 -54 84 -50 74 -52 C28 -62 -26 -62 -70 -52 C-82 -50 -92 -56 -88 -64 Z";
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <radialGradient id={`${id}halo`}><stop offset="0" stopColor="#ffe9a3" stopOpacity=".75" /><stop offset="1" stopColor="#ffe9a3" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}wall`} x1="0" x2="1"><stop offset="0" stopColor="#fbeecb" /><stop offset="1" stopColor="#d8b888" /></linearGradient>
        <linearGradient id={`${id}roof`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d0634a" /><stop offset="1" stopColor="#84302a" /></linearGradient>
        <radialGradient id={`${id}lit`}><stop offset="0" stopColor="#fff6c9" /><stop offset="1" stopColor="#ffbf4d" /></radialGradient>
        <clipPath id={`${id}rc`}><path d={roof} /></clipPath>
      </defs>
      <ellipse cy="-60" rx="150" ry="120" fill={`url(#${id}halo)`} />
      <Smoke x={50} y={-170} />
      <g><path d="M36 -166 h27 v62 h-27 z" fill="#8d8172" /><path d="M54 -166 h9 v62 h-9 z" fill="#6c6156" /><path d="M32 -172 h35 v9 h-35 z" fill="#a69a89" />{range(8).map((k) => <rect key={k} x={38 + (k % 2) * 12} y={-158 + Math.floor(k / 2) * 12} width="10" height="7" rx="2.5" fill="#b3a793" opacity=".75" />)}</g>
      <path d="M-68 0 L-64 -66 H66 L70 0 Z" fill={`url(#${id}wall)`} />
      <path d="M-66 -58 H67 V-44 Q0 -54 -66 -42 Z" fill="#7a5a3c" opacity=".35" />
      {/* timbers and stone foot */}
      <path d="M-63 -64 h8 l-3 64 h-9 z M56 -64 h8 l4 64 h-9 z M-60 -36 h30 v5 h-30 z M32 -36 h32 v5 h-32 z" fill="#74492c" />
      {range(12).map((k) => <ellipse key={k} cx={-62 + k * 11.4} cy={-3 - (k % 2) * 3} rx="7.2" ry="6" fill={["#a3988a", "#8d8275", "#b5ab9b"][k % 3]} />)}
      {/* roof */}
      <path d={roof} fill={`url(#${id}roof)`} />
      <g clipPath={`url(#${id}rc)`}>
        {range(9).map((r) => <path key={r} d={range(16).map((k) => `M${-104 + k * 14 + (r % 2) * 7} ${-150 + r * 12} q7 12 14 0`).join("")} fill="none" stroke="#6b231f" strokeOpacity=".6" strokeWidth="2.2" />)}
        {range(16).map((k) => <path key={k} d={`M${-88 + rnd(k) * 150} ${-140 + rnd(k + 9) * 76} q6 10 13 0 l0 -8 h-13 z`} fill={k % 2 ? "#e58264" : "#9c3b30"} opacity=".55" />)}
        <path d="M-36 -134 C-20 -160 24 -164 42 -136 L36 -128 C16 -148 -12 -146 -30 -126 Z" fill="#f0a27f" opacity=".5" />
      </g>
      <path d="M-88 -62 C-60 -56 -28 -65 2 -65 C32 -65 62 -56 92 -62" fill="none" stroke="#5a1f1b" strokeWidth="5" strokeLinecap="round" />
      <path d={circles([[-80, -62, 7], [-70, -66, 8], [-60, -72, 6], [-74, -56, 5], [-66, -57, 6]])} fill="#6fa04b" />
      {/* attic window */}
      <circle cy="-104" r="16" fill="#74492c" /><circle cy="-104" r="11.5" fill={`url(#${id}lit)`} /><path d="M0 -116 v24 M-12 -104 h24" stroke="#74492c" strokeWidth="3" />
      {/* door */}
      <path d="M-19 0 V-28 Q-19 -48 0 -48 Q19 -48 19 0 Z" fill="#5b3820" /><path d="M-14.5 0 V-27 Q-14.5 -43 0 -43 Q14.5 -43 14.5 -27 V0 Z" fill="#4f8a72" />
      <path d="M-5 0 V-42 M5 0 V-42" stroke="#36685a" strokeWidth="1.8" /><circle cy="-29" r="5.2" fill={`url(#${id}lit)`} stroke="#36685a" strokeWidth="2" /><circle cx="9.5" cy="-15" r="2.2" fill="#f5c95c" />
      <path d="M-24 0 h48 v6 h-48 z" fill="#b5ab9b" />
      {/* windows with shutters and flower boxes */}
      {[-42, 43].map((wx) => (
        <g key={wx} transform={`translate(${wx} -19)`}>
          <path d="M-20 -13 h8 v25 h-8 z M12 -13 h8 v25 h-8 z" fill="#4f8a72" />
          <path d="M-12 12 V-7 Q-12 -17 0 -17 Q12 -17 12 -7 V12 Z" fill="#74492c" /><path d="M-9 10 V-6 Q-9 -14 0 -14 Q9 -14 9 -6 V10 Z" fill={`url(#${id}lit)`} /><path d="M0 -14 V10 M-9 -2 H9" stroke="#74492c" strokeWidth="2.4" />
          <rect x="-15" y="11" width="30" height="6" rx="2" fill="#8a5a36" />
          <path d={circles([[-11, 10, 4], [-4, 8, 4.5], [4, 9, 4], [11, 9, 4.5]])} fill="#6fa04b" /><path d={circles([[-10, 7, 2.4], [-2, 5, 2.4], [5, 6, 2.4], [11, 6, 2.4]])} fill="#f08aa0" />
        </g>
      ))}
      <path d={circles([[-74, -4, 12], [-86, 1, 9], [-64, 1, 8], [78, -3, 12], [90, 2, 9]])} fill="#4d8540" /><path d={circles([[-78, -8, 5], [-68, -4, 4], [82, -7, 5], [73, -2, 3.5]])} fill="#8abb5c" />
      <path d={circles([[-82, -4, 2.4], [-72, -10, 2.4], [-66, -2, 2.2], [76, -10, 2.4], [88, -2, 2.4]])} fill="#fff0c9" />
    </g>
  );
}

/** Where everyone starts: a snug house in an old stump. */
export function StumpHouse({ x, y, id }: { x: number; y: number; id: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <linearGradient id={`${id}stump`} x1="0" x2="1"><stop offset="0" stopColor="#6d4c33" /><stop offset=".5" stopColor="#a87b52" /><stop offset="1" stopColor="#5a3d29" /></linearGradient>
        <linearGradient id={`${id}cap`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8cc05f" /><stop offset="1" stopColor="#3f7a3e" /></linearGradient>
      </defs>
      <Smoke x={-22} y={-108} />
      <path d="M-28 -104 h12 v26 h-12 z" fill="#8d8172" />
      <path d="M-58 6 Q-40 -2 -40 -30 L-37 -66 H37 L40 -30 Q40 -2 58 6 Q36 2 26 8 Q0 0 -24 8 Q-36 2 -58 6 Z" fill={`url(#${id}stump)`} />
      <path d="M-29 -10 q-4 -22 0 -46 M29 -8 q4 -20 1 -46 M-22 -52 q-2 -4 0 -9 M23 -20 q3 -8 1 -18" fill="none" stroke="#4a3121" strokeWidth="2.6" strokeLinecap="round" opacity=".6" />
      <path d="M-56 -62 Q-54 -100 0 -102 Q54 -100 56 -62 Q42 -52 28 -60 Q14 -50 0 -59 Q-14 -50 -28 -60 Q-42 -52 -56 -62 Z" fill={`url(#${id}cap)`} />
      <path d="M-40 -78 q8 -12 22 -14 M6 -92 q16 0 26 9" fill="none" stroke="#c6e59a" strokeWidth="4" strokeLinecap="round" opacity=".7" />
      <path d="M-14 4 V-20 Q-14 -36 0 -36 Q14 -36 14 -20 V4 Z" fill="#3f2a1c" /><path d="M-10 4 V-20 Q-10 -32 0 -32 Q10 -32 10 -20 V4 Z" fill="#c4583f" /><circle cx="6" cy="-13" r="2" fill="#f5c95c" />
      <circle cx="25" cy="-38" r="8" fill="#3f2a1c" /><circle cx="25" cy="-38" r="5.4" fill="#ffd36b" /><path d="M25 -44 v12 M19 -38 h12" stroke="#3f2a1c" strokeWidth="1.8" />
      <Toadstool x={-46} y={8} s={0.8} /><Toadstool x={50} y={9} s={0.6} />
    </g>
  );
}

export { INK };
