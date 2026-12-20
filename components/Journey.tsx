"use client";

import { animate, motion, useMotionValue } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const ROAD = "M24 96 C64 96 70 40 110 40 S150 100 190 96 S236 34 270 38 S310 92 336 80";
const W = 360;
const H = 132;

type Pt = { x: number; y: number };

/**
 * A winding road from A to B. Distance travelled = score. When the latest answer
 * was rare (tier >= 3) the traveller takes a straight dashed shortcut instead of
 * following the road, which is the whole idea of a "deep cut".
 */
export function Journey({
  score,
  max,
  lastTier,
  labels,
  compact = false,
}: {
  score: number;
  max: number;
  lastTier?: number | null;
  labels: { start: string; finish: string; shortcut: string };
  compact?: boolean;
}) {
  const pathRef = useRef<SVGPathElement>(null);
  const [len, setLen] = useState(0);
  const prev = useRef(score);
  const progress = useMotionValue(score / max);
  const [pos, setPos] = useState<Pt>({ x: 24, y: 96 });
  const [cut, setCut] = useState<{ from: Pt; to: Pt } | null>(null);
  const [trail, setTrail] = useState(score / max);

  useLayoutEffect(() => {
    if (pathRef.current) setLen(pathRef.current.getTotalLength());
  }, []);

  const at = (f: number): Pt => {
    const p = pathRef.current;
    if (!p || !len) return { x: 24, y: 96 };
    const pt = p.getPointAtLength(Math.max(0, Math.min(1, f)) * len);
    return { x: pt.x, y: pt.y };
  };

  useEffect(() => {
    if (!len) return;
    const from = prev.current / max;
    const to = score / max;
    prev.current = score;
    const shortcut = (lastTier ?? 0) >= 3 && to > from;
    const a = at(from);
    const b = at(to);
    if (shortcut) setCut({ from: a, to: b });

    const controls = animate(progress, [from, to], {
      duration: shortcut ? 1.1 : 0.9,
      delay: shortcut ? 0.45 : 0.1,
      ease: [0.3, 0.7, 0.2, 1],
      onUpdate: (f) => {
        // On a shortcut the trail stays put while the traveller flies across,
        // then catches up, so the cut reads clearly against the road.
        if (!shortcut) setTrail(f);
        if (shortcut) {
          const t = to === from ? 1 : (f - from) / (to - from);
          setPos({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * 26 });
        } else {
          setPos(at(f));
        }
      },
      onComplete: () => {
        setPos(at(to));
        if (shortcut) animate(from, to, { duration: 0.6, onUpdate: setTrail });
      },
    });
    if (!shortcut) setCut(null);
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [score, len]);

  useEffect(() => {
    if (len) setPos(at(score / max));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [len]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", maxHeight: compact ? 110 : 150 }} role="img" aria-label={`${score} / ${max}`}>
      {/* scenery */}
      <g opacity="0.9">
        <path d="M166 54l14-22 14 22z" fill="#d9ceb7" />
        <path d="M180 54l10-15 10 15z" fill="#cbbfa5" />
        <path d="M290 118l12-18 12 18z" fill="#d9ceb7" />
        {[[60, 60], [84, 118], [232, 110], [316, 46], [226, 26]].map(([x, y], i) => (
          <g key={i}>
            <rect x={x - 1.5} y={y} width="3" height="7" fill="#b9a789" />
            <circle cx={x} cy={y - 3} r="7" fill={i % 2 ? "#9fd3b4" : "#b7dfc4"} />
          </g>
        ))}
        <path d="M0 124 Q90 108 180 122 T360 116 V132 H0z" fill="#cfe6f2" />
      </g>

      {/* road */}
      <path d={ROAD} fill="none" stroke="var(--road)" strokeWidth="14" strokeLinecap="round" />
      <path d={ROAD} fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="6 7" strokeLinecap="round" />
      <path
        ref={pathRef}
        d={ROAD}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={len ? `${trail * len} ${len}` : undefined}
        style={{ opacity: len ? 0.9 : 0 }}
      />

      {/* shortcut */}
      {cut && (
        <g>
          <motion.line
            x1={cut.from.x}
            y1={cut.from.y}
            x2={cut.to.x}
            y2={cut.to.y}
            stroke="var(--t5)"
            strokeWidth="3.5"
            strokeDasharray="5 6"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.45 }}
          />
          <motion.text
            x={(cut.from.x + cut.to.x) / 2}
            y={Math.min(cut.from.y, cut.to.y) - 10}
            textAnchor="middle"
            fontSize="12"
            fontWeight="900"
            fill="var(--t5)"
            initial={{ opacity: 0, y: Math.min(cut.from.y, cut.to.y) }}
            animate={{ opacity: [0, 1, 1, 0], y: Math.min(cut.from.y, cut.to.y) - 14 }}
            transition={{ duration: 2.2, times: [0, 0.2, 0.8, 1] }}
          >
            {labels.shortcut}
          </motion.text>
        </g>
      )}

      {/* A and B */}
      <g>
        <circle cx="24" cy="96" r="11" fill="var(--text)" />
        <text x="24" y="100.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">A</text>
        <text x="24" y="122" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--muted)">{labels.start}</text>
      </g>
      <g>
        <path d="M336 80V54" stroke="var(--text)" strokeWidth="2.5" />
        <path d="M337 54h16l-4 6 4 6h-16z" fill="var(--accent)" />
        <circle cx="336" cy="80" r="11" fill="var(--text)" />
        <text x="336" y="84.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">B</text>
        <text x="336" y="106" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--muted)">{labels.finish}</text>
      </g>

      {/* traveller */}
      <g transform={`translate(${pos.x} ${pos.y})`}>
        <motion.circle r="13" fill="var(--accent)" opacity="0.25" animate={{ r: [10, 16, 10] }} transition={{ duration: 1.6, repeat: Infinity }} />
        <circle r="8.5" fill="#fff" stroke="var(--text)" strokeWidth="3" />
        <circle r="3" fill="var(--accent)" />
      </g>
    </svg>
  );
}
