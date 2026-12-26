import { rnd } from "@/lib/rnd";
import { circles, range } from "@/lib/terrain";

export function Toadstool({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-4 1 Q-3 -9 -4 -14 H4 Q3 -9 5 1 Z" fill="#fbf0d9" /><path d="M1 -14 H4 Q3 -9 5 1 H1 Z" fill="#dcc6a0" />
      <path d="M-14 -12 Q-12 -28 0 -28 Q12 -28 14 -12 Q0 -7 -14 -12 Z" fill="#cf3b2e" /><path d="M4 -27 Q12 -25 14 -12 Q9 -10 5 -10 Q9 -18 4 -27 Z" fill="#a22a22" />
      <circle cx="-5" cy="-19" r="2.6" fill="#fff6e6" /><circle cx="3" cy="-23" r="1.9" fill="#fff6e6" /><circle cx="6" cy="-15" r="2.1" fill="#fff6e6" />
    </g>
  );
}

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
