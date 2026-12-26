import { memo } from "react";
import { rnd } from "@/lib/rnd";
import { H, W, circles, ground, range, ridge, xy } from "@/lib/terrain";
import { Toadstool } from "@/components/Houses";

/**
 * The forest, seen from the side: far trees in the mist, a back ridge, the big
 * trunks, the road over the hills and the earth below it. Nothing here moves or
 * changes during a game, so players learn the place.
 */

const along = (f: (x: number) => number, dy = 0) => range(W / 10 + 3).map((i) => [i * 10 - 10, f(i * 10 - 10) + dy]);
const below = (f: (x: number) => number, dy = 0) => `${xy(along(f, dy))} L${W + 20} ${H + 10} L-10 ${H + 10} Z`;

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
      <defs>
        <linearGradient id={`${id}bark`} x1="0" x2="1"><stop offset="0" stopColor="#2c2019" /><stop offset=".45" stopColor="#4d392b" /><stop offset=".78" stopColor="#7a5b40" /><stop offset="1" stopColor="#3b2a20" /></linearGradient>
      </defs>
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
