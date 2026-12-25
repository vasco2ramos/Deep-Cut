"use client";

/**
 * Storybook woodland cast. Every critter is drawn around (0,0), roughly 70 wide,
 * feet at y=26, facing right, with the same ink outline so they read as one set.
 */

const INK = "#3b2a1e";
const sw = 2.6;

export type CritterKind =
  | "fox" | "rabbit" | "bear" | "owl" | "hedgehog" | "deer"
  | "wolf" | "squirrel" | "badger" | "frog" | "mouse" | "raccoon";

export const CRITTERS: CritterKind[] = [
  "fox", "rabbit", "bear", "owl", "hedgehog", "deer", "wolf", "squirrel", "badger", "frog", "mouse", "raccoon",
];

export const CRITTER_NAMES: Record<string, Record<CritterKind, string>> = {
  en: { fox: "Fox", rabbit: "Rabbit", bear: "Bear", owl: "Owl", hedgehog: "Hedgehog", deer: "Deer", wolf: "Wolf", squirrel: "Squirrel", badger: "Badger", frog: "Frog", mouse: "Mouse", raccoon: "Raccoon" },
  pt: { fox: "Raposa", rabbit: "Coelho", bear: "Urso", owl: "Coruja", hedgehog: "Ouriço", deer: "Veado", wolf: "Lobo", squirrel: "Esquilo", badger: "Texugo", frog: "Rã", mouse: "Rato", raccoon: "Guaxinim" },
  it: { fox: "Volpe", rabbit: "Coniglio", bear: "Orso", owl: "Gufo", hedgehog: "Riccio", deer: "Cervo", wolf: "Lupo", squirrel: "Scoiattolo", badger: "Tasso", frog: "Rana", mouse: "Topo", raccoon: "Procione" },
};

/** A scarf in the player's colour ties each animal to their lane and score. */
function Scarf({ color, x = 4, y = 4 }: { color: string; x?: number; y?: number }) {
  return (
    <g>
      <path d={`M${x - 13} ${y - 2} Q${x} ${y + 5} ${x + 13} ${y - 2} L${x + 12} ${y + 4} Q${x} ${y + 11} ${x - 12} ${y + 4} Z`} fill={color} stroke={INK} strokeWidth={2} />
      <path d={`M${x - 10} ${y + 5} l-9 9 l5 2 l6 -9`} fill={color} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
    </g>
  );
}

function Eye({ x, y, r = 2.6 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={INK} />
      <circle cx={x + r * 0.35} cy={y - r * 0.35} r={r * 0.35} fill="#fff" />
    </g>
  );
}

function Legs({ c, y = 18 }: { c: string; y?: number }) {
  return (
    <g stroke={INK} strokeWidth={sw} strokeLinecap="round">
      <line x1={-12} y1={y} x2={-13} y2={26} />
      <line x1={10} y1={y} x2={11} y2={26} />
      <ellipse cx={-13} cy={26} rx={4} ry={2} fill={c} />
      <ellipse cx={11} cy={26} rx={4} ry={2} fill={c} />
    </g>
  );
}

function Body({ kind, color }: { kind: CritterKind; color: string }) {
  switch (kind) {
    case "fox":
      return (
        <g stroke={INK} strokeWidth={sw} strokeLinejoin="round">
          <path d="M-20 8 Q-42 0 -38 -16 Q-30 -4 -18 0 Z" fill="#e8742c" />
          <path d="M-38 -16 Q-34 -9 -28 -8" fill="none" />
          <path d="M-35 -13 Q-36 -17 -38 -16 Q-36 -10 -31 -9 Z" fill="#fff" stroke="none" />
          <Legs c="#3b2a1e" />
          <ellipse cx={-2} cy={8} rx={20} ry={13} fill="#e8742c" />
          <ellipse cx={4} cy={12} rx={9} ry={7} fill="#fff4e6" stroke="none" />
          <Scarf color={color} x={10} y={-2} />
          <path d="M2 -12 L4 -32 L14 -18 L24 -32 L26 -10 Q34 -4 38 -2 Q30 6 18 6 Q4 6 2 -12 Z" fill="#e8742c" />
          <path d="M18 6 Q30 6 38 -2 Q30 -2 24 0 Z" fill="#fff4e6" />
          <circle cx={38} cy={-2} r={2.6} fill={INK} />
          <Eye x={18} y={-12} />
        </g>
      );
    case "rabbit":
      return (
        <g stroke={INK} strokeWidth={sw} strokeLinejoin="round">
          <circle cx={-20} cy={8} r={6} fill="#fff" />
          <Legs c="#cfc2b0" />
          <ellipse cx={-2} cy={8} rx={18} ry={14} fill="#cfc2b0" />
          <Scarf color={color} x={10} y={-2} />
          <ellipse cx={10} cy={-30} rx={4.5} ry={15} fill="#cfc2b0" transform="rotate(-12 10 -30)" />
          <ellipse cx={20} cy={-30} rx={4.5} ry={15} fill="#cfc2b0" transform="rotate(10 20 -30)" />
          <ellipse cx={10} cy={-30} rx={1.8} ry={10} fill="#f2a7a7" stroke="none" transform="rotate(-12 10 -30)" />
          <circle cx={16} cy={-10} r={12} fill="#cfc2b0" />
          <circle cx={27} cy={-8} r={2.4} fill="#e57d7d" />
          <Eye x={20} y={-13} />
        </g>
      );
    case "bear":
      return (
        <g stroke={INK} strokeWidth={sw} strokeLinejoin="round">
          <Legs c="#7a4b2a" y={16} />
          <ellipse cx={-2} cy={6} rx={22} ry={17} fill="#7a4b2a" />
          <Scarf color={color} x={10} y={-6} />
          <circle cx={6} cy={-26} r={6} fill="#7a4b2a" />
          <circle cx={26} cy={-26} r={6} fill="#7a4b2a" />
          <circle cx={16} cy={-14} r={15} fill="#7a4b2a" />
          <ellipse cx={24} cy={-9} rx={8} ry={6} fill="#d9b48c" />
          <circle cx={29} cy={-11} r={2.6} fill={INK} />
          <Eye x={17} y={-19} />
        </g>
      );
    case "owl":
      return (
        <g stroke={INK} strokeWidth={sw} strokeLinejoin="round">
          <g stroke={INK} strokeWidth={2.2}>
            <path d="M-6 24 l-3 4 M-6 24 l0 4 M-6 24 l3 4 M6 24 l-3 4 M6 24 l0 4 M6 24 l3 4" fill="none" />
          </g>
          <path d="M-18 -18 L-14 -32 L-4 -22 L4 -22 L14 -32 L18 -18 Q24 6 0 24 Q-24 6 -18 -18 Z" fill="#9a6b45" />
          <ellipse cx={0} cy={10} rx={12} ry={11} fill="#e8d2b0" />
          <path d="M-6 6 q3 3 6 0 q3 3 6 0 M-6 12 q3 3 6 0 q3 3 6 0" fill="none" strokeWidth={1.6} />
          <path d="M-20 -4 Q-30 8 -16 16 Z" fill="#7d5434" />
          <circle cx={-7} cy={-14} r={7} fill="#fff8e6" />
          <circle cx={7} cy={-14} r={7} fill="#fff8e6" />
          <Eye x={-6} y={-14} r={3.2} />
          <Eye x={8} y={-14} r={3.2} />
          <path d="M-2 -8 L4 -8 L1 -3 Z" fill="#f3a531" />
          <path d="M-16 0 Q0 7 16 0" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    case "hedgehog":
      return (
        <g stroke={INK} strokeWidth={sw} strokeLinejoin="round">
          <Legs c="#d8b98f" y={18} />
          <path d="M-26 12 L-30 2 L-24 0 L-28 -8 L-20 -8 L-20 -18 L-12 -14 L-8 -24 L-2 -16 L4 -24 L8 -14 L14 -18 L14 -8 Q22 -6 30 6 Q20 20 0 20 Q-20 20 -26 12 Z" fill="#6e4f36" />
          <path d="M10 -6 Q24 -6 32 6 Q24 14 12 12 Z" fill="#d8b98f" />
          <circle cx={33} cy={6} r={2.6} fill={INK} />
          <Eye x={20} y={0} />
          <Scarf color={color} x={6} y={6} />
        </g>
      );
    case "deer":
      return (
        <g stroke={INK} strokeWidth={sw} strokeLinejoin="round">
          <Legs c="#3b2a1e" />
          <ellipse cx={-4} cy={6} rx={22} ry={12} fill="#b97a45" />
          <circle cx={-12} cy={2} r={2} fill="#fff4e6" stroke="none" />
          <circle cx={-4} cy={0} r={2} fill="#fff4e6" stroke="none" />
          <circle cx={-14} cy={10} r={2} fill="#fff4e6" stroke="none" />
          <path d="M8 2 L14 -14 L22 -12 L18 4 Z" fill="#b97a45" />
          <Scarf color={color} x={14} y={-6} />
          <path d="M14 -30 l-6 -10 M14 -30 l-2 -12 M14 -30 l4 -6 M26 -30 l2 -12 M26 -30 l6 -10 M26 -30 l-4 -6" fill="none" stroke="#6e4f36" strokeWidth={3} strokeLinecap="round" />
          <ellipse cx={10} cy={-24} rx={6} ry={3} fill="#b97a45" transform="rotate(-20 10 -24)" />
          <path d="M14 -28 Q26 -32 30 -22 L36 -16 Q34 -10 26 -12 Q16 -12 14 -28 Z" fill="#b97a45" />
          <circle cx={36} cy={-16} r={2.4} fill={INK} />
          <Eye x={23} y={-23} />
        </g>
      );
    case "wolf":
      return (
        <g stroke={INK} strokeWidth={sw} strokeLinejoin="round">
          <path d="M-20 4 Q-40 6 -40 -8 Q-30 -2 -20 -4 Z" fill="#8a93a0" />
          <Legs c="#5d6672" />
          <ellipse cx={-2} cy={6} rx={21} ry={13} fill="#8a93a0" />
          <ellipse cx={6} cy={12} rx={10} ry={6} fill="#dfe3e8" stroke="none" />
          <Scarf color={color} x={10} y={-4} />
          <path d="M4 -14 L6 -34 L15 -22 L22 -34 L26 -12 L40 -6 Q36 4 22 4 Q6 4 4 -14 Z" fill="#8a93a0" />
          <path d="M22 4 Q36 4 40 -6 L30 -4 Z" fill="#dfe3e8" />
          <circle cx={40} cy={-6} r={2.8} fill={INK} />
          <Eye x={19} y={-14} />
          <path d="M14 -19 l7 2" stroke={INK} strokeWidth={2} />
        </g>
      );
    case "squirrel":
      return (
        <g stroke={INK} strokeWidth={sw} strokeLinejoin="round">
          <path d="M-12 14 Q-40 10 -34 -16 Q-28 -36 -12 -28 Q-24 -20 -20 -8 Q-16 4 -12 14 Z" fill="#c4622d" />
          <Legs c="#c4622d" y={18} />
          <ellipse cx={2} cy={8} rx={14} ry={13} fill="#c4622d" />
          <ellipse cx={6} cy={12} rx={7} ry={7} fill="#f3dcc0" stroke="none" />
          <Scarf color={color} x={8} y={-2} />
          <path d="M8 -20 L10 -30 L16 -22 Z" fill="#c4622d" />
          <circle cx={14} cy={-12} r={11} fill="#c4622d" />
          <circle cx={24} cy={-10} r={2.2} fill={INK} />
          <Eye x={17} y={-14} />
          <circle cx={22} cy={10} r={4} fill="#8a5a2b" />
        </g>
      );
    case "badger":
      return (
        <g stroke={INK} strokeWidth={sw} strokeLinejoin="round">
          <Legs c="#2e2a28" />
          <ellipse cx={-4} cy={8} rx={24} ry={13} fill="#8d8d8d" />
          <Scarf color={color} x={10} y={-2} />
          <path d="M2 -6 Q8 -22 22 -18 L38 -4 Q30 6 14 6 Q2 6 2 -6 Z" fill="#f4f1ea" />
          <path d="M8 -18 Q20 -14 37 -5 L33 -2 Q20 -10 6 -12 Z" fill="#2e2a28" />
          <circle cx={10} cy={-20} r={4} fill="#2e2a28" />
          <circle cx={38} cy={-4} r={2.6} fill={INK} />
          <circle cx={21} cy={-11} r={2} fill="#fff" stroke="none" />
        </g>
      );
    case "frog":
      return (
        <g stroke={INK} strokeWidth={sw} strokeLinejoin="round">
          <path d="M-24 22 Q-30 10 -16 8 L-6 22 Z" fill="#5f9e3c" />
          <path d="M20 22 Q28 10 14 8 L6 22 Z" fill="#5f9e3c" />
          <ellipse cx={0} cy={8} rx={22} ry={15} fill="#6fb345" />
          <ellipse cx={0} cy={14} rx={13} ry={8} fill="#d6eaa0" stroke="none" />
          <circle cx={-10} cy={-8} r={8} fill="#6fb345" />
          <circle cx={10} cy={-8} r={8} fill="#6fb345" />
          <circle cx={-10} cy={-9} r={4.5} fill="#fff" />
          <circle cx={10} cy={-9} r={4.5} fill="#fff" />
          <Eye x={-9} y={-9} />
          <Eye x={11} y={-9} />
          <path d="M-10 4 Q0 10 10 4" fill="none" />
          <path d="M-14 0 Q0 6 14 0" fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" />
        </g>
      );
    case "mouse":
      return (
        <g stroke={INK} strokeWidth={sw} strokeLinejoin="round">
          <path d="M-16 12 Q-36 18 -38 2 Q-38 -8 -30 -6" fill="none" stroke="#e8a0a0" strokeWidth={3} strokeLinecap="round" />
          <Legs c="#e8a0a0" y={18} />
          <ellipse cx={0} cy={10} rx={17} ry={12} fill="#a9a29a" />
          <Scarf color={color} x={8} y={2} />
          <circle cx={6} cy={-16} r={9} fill="#a9a29a" />
          <circle cx={6} cy={-16} r={5} fill="#f2b6b6" stroke="none" />
          <path d="M8 -6 Q14 -18 24 -8 L32 -2 Q28 4 18 4 Q8 4 8 -6 Z" fill="#a9a29a" />
          <circle cx={32} cy={-2} r={2.4} fill="#e57d7d" />
          <Eye x={20} y={-6} />
          <path d="M28 2 l8 -2 M28 3 l8 3" stroke={INK} strokeWidth={1.4} />
        </g>
      );
    case "raccoon":
      return (
        <g stroke={INK} strokeWidth={sw} strokeLinejoin="round">
          <path d="M-18 6 Q-38 4 -38 -10 L-30 -6 L-32 -14 L-24 -8 Q-22 0 -18 0 Z" fill="#8a8580" />
          <path d="M-36 -8 l4 3 M-32 -13 l4 4" stroke={INK} strokeWidth={3.5} />
          <Legs c="#3b3632" />
          <ellipse cx={-2} cy={8} rx={20} ry={13} fill="#8a8580" />
          <Scarf color={color} x={10} y={-4} />
          <path d="M4 -16 L6 -30 L14 -22 L22 -30 L26 -14 L38 -6 Q34 4 20 4 Q4 4 4 -16 Z" fill="#8a8580" />
          <path d="M8 -14 Q18 -20 30 -12 Q28 -6 20 -8 Q14 -6 8 -10 Z" fill="#3b3632" />
          <path d="M20 4 Q34 4 38 -6 L28 -4 Z" fill="#efebe5" />
          <circle cx={38} cy={-6} r={2.6} fill={INK} />
          <circle cx={20} cy={-13} r={2.2} fill="#fff" stroke="none" />
        </g>
      );
  }
}

export function Critter({ kind, color, size = 70 }: { kind: CritterKind; color: string; size?: number }) {
  return (
    <svg viewBox="-44 -44 88 76" width={size} height={(size * 76) / 88} style={{ overflow: "visible", display: "block" }} aria-label={kind}>
      <ellipse cx={0} cy={28} rx={26} ry={4} fill="#000" opacity={0.12} />
      <Body kind={kind} color={color} />
    </svg>
  );
}

/** Use inside an existing <svg>: draws at the current origin. */
export function CritterG({ kind, color, scale = 1, shadow = true }: { kind: CritterKind; color: string; scale?: number; shadow?: boolean }) {
  return (
    <g transform={`scale(${scale})`}>
      {shadow && <ellipse cx={0} cy={28} rx={26} ry={4} fill="#000" opacity={0.12} />}
      <Body kind={kind} color={color} />
    </g>
  );
}

/** The solo traveller: a small figure in a red hood with a basket. */
export function RedHoodG({ scale = 1 }: { scale?: number }) {
  return (
    <g transform={`scale(${scale})`} stroke={INK} strokeWidth={sw} strokeLinejoin="round">
      <ellipse cx={0} cy={28} rx={18} ry={3.5} fill="#000" opacity={0.12} stroke="none" />
      <line x1={-5} y1={18} x2={-6} y2={27} strokeLinecap="round" />
      <line x1={5} y1={18} x2={6} y2={27} strokeLinecap="round" />
      <path d="M-14 22 Q-16 -2 0 -8 Q16 -2 14 22 Z" fill="#d23c2f" />
      <path d="M-12 -14 Q-14 -32 0 -32 Q14 -32 12 -14 Q14 0 18 8 L12 6 Q6 -4 0 -4 Q-6 -4 -12 6 L-18 8 Q-14 0 -12 -14 Z" fill="#d23c2f" />
      <circle cx={2} cy={-16} r={8} fill="#f6d2b0" />
      <Eye x={5} y={-17} r={1.8} />
      <circle cx={8} cy={-12} r={2} fill="#f19b8a" stroke="none" />
      <path d="M10 6 h14 l-2 10 h-10 Z" fill="#c89a5c" />
      <path d="M12 6 Q17 -2 22 6" fill="none" />
      <circle cx={14} cy={4} r={2.2} fill="#e5484d" stroke={INK} strokeWidth={1.4} />
      <circle cx={19} cy={4} r={2.2} fill="#e5484d" stroke={INK} strokeWidth={1.4} />
    </g>
  );
}

export function TreeG({ x, y, s = 1, kind = 0 }: { x: number; y: number; s?: number; kind?: number }) {
  const t = `translate(${x} ${y}) scale(${s})`;
  if (kind % 3 === 0)
    return (
      <g transform={t} stroke={INK} strokeWidth={2.2} strokeLinejoin="round">
        <rect x={-4} y={-6} width={8} height={14} fill="#7a5233" />
        <path d="M0 -50 L18 -18 L10 -18 L22 0 L-22 0 L-10 -18 L-18 -18 Z" fill="#2f5d3a" />
      </g>
    );
  if (kind % 3 === 1)
    return (
      <g transform={t} stroke={INK} strokeWidth={2.2}>
        <rect x={-4} y={-10} width={8} height={18} fill="#7a5233" />
        <circle cx={0} cy={-24} r={18} fill="#4d8a4a" />
        <circle cx={-6} cy={-28} r={3} fill="#e5484d" stroke="none" />
        <circle cx={7} cy={-20} r={3} fill="#e5484d" stroke="none" />
      </g>
    );
  return (
    <g transform={t} stroke={INK} strokeWidth={2.2}>
      <path d="M-14 6 Q-16 -6 -6 -6 Q-8 -16 4 -14 Q14 -14 12 -4 Q20 0 14 6 Z" fill="#6c9a4a" />
    </g>
  );
}

export function MushroomG({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={2}>
      <rect x={-3} y={-6} width={6} height={8} rx={2} fill="#f4ecdc" />
      <path d="M-10 -5 Q0 -18 10 -5 Z" fill="#d23c2f" />
      <circle cx={-3} cy={-9} r={1.6} fill="#fff" stroke="none" />
      <circle cx={4} cy={-8} r={1.4} fill="#fff" stroke="none" />
    </g>
  );
}

/** Grandma's cottage: the finish line of every trip. */
export function CottageG({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round">
      <rect x={14} y={-56} width={9} height={18} fill="#9a6b45" />
      <rect x={-26} y={-30} width={52} height={36} fill="#f2e3c4" />
      <path d="M-34 -28 L0 -58 L34 -28 Z" fill="#a8432f" />
      <rect x={-7} y={-14} width={14} height={20} rx={7} fill="#7a5233" />
      <rect x={-21} y={-22} width={10} height={10} fill="#ffd77a" />
      <rect x={11} y={-22} width={10} height={10} fill="#ffd77a" />
      <circle cx={4} cy={-3} r={1.4} fill={INK} />
    </g>
  );
}

/** The little house you start from. */
export function HutG({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round">
      <rect x={-18} y={-22} width={36} height={28} fill="#d9c09a" />
      <path d="M-24 -20 L0 -42 L24 -20 Z" fill="#6c9a4a" />
      <rect x={-5} y={-10} width={10} height={16} rx={5} fill="#7a5233" />
    </g>
  );
}

export function LeafBurstG({ n = 8, r = 40 }: { n?: number; r?: number }) {
  const colors = ["#d23c2f", "#e8742c", "#f3a531", "#6c9a4a", "#2f5d3a"];
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        return (
          <path
            key={i}
            d="M0 -6 Q6 0 0 6 Q-6 0 0 -6 Z"
            fill={colors[i % colors.length]}
            transform={`translate(${Math.cos(a) * r} ${Math.sin(a) * r}) rotate(${(a * 180) / Math.PI})`}
          />
        );
      })}
    </g>
  );
}

/** Winner's crown, drawn so it looks the same on every TV. */
export function Crown({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 64 48" stroke={INK} strokeWidth={3} strokeLinejoin="round" style={{ display: "block" }} aria-hidden>
      <path d="M8 40 L4 14 L20 26 L32 6 L44 26 L60 14 L56 40 Z" fill="#f6c33c" />
      <circle cx={32} cy={33} r={3.6} fill="#d23c2f" strokeWidth={2} />
      <circle cx={18} cy={34} r={2.6} fill="#2f7f8a" strokeWidth={2} />
      <circle cx={46} cy={34} r={2.6} fill="#2f7f8a" strokeWidth={2} />
    </svg>
  );
}
