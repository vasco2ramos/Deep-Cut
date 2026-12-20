"use client";

import { animate, motion, useMotionValue } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CottageG, HutG, MushroomG, RedHoodG, TreeG } from "@/components/Critters";

const ROAD = "M24 96 C64 96 70 40 110 40 S150 100 190 96 S236 34 270 38 S310 92 336 80";
const W = 360;
const H = 132;

type Pt = { x: number; y: number };

/**
 * A forest path from home to Grandma's cottage. Distance travelled = score. When the latest answer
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
      {/* scenery: a little forest the path winds through */}
      <g>
        <path d="M0 124 Q90 110 180 122 T360 116 V132 H0z" fill="#cfe2b3" />
        {[[70, 66, 0], [150, 70, 1], [206, 64, 0], [128, 128, 2], [250, 128, 1], [300, 60, 2], [104, 30, 1], [236, 30, 0]].map(([x, y, k], i) => (
          <TreeG key={i} x={x} y={y} s={0.42} kind={k} />
        ))}
        <MushroomG x={60} y={120} s={0.7} />
        <MushroomG x={318} y={124} s={0.6} />
      </g>

      {/* road */}
      <path d={ROAD} fill="none" stroke="#c9ad7d" strokeWidth="16" strokeLinecap="round" />
      <path d={ROAD} fill="none" stroke="var(--road)" strokeWidth="13" strokeLinecap="round" />
      <path
        ref={pathRef}
        d={ROAD}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="4"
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

      {/* home and Grandma's cottage */}
      <g>
        <HutG x={24} y={92} s={0.55} />
        <text x="24" y="122" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--muted)">{labels.start}</text>
      </g>
      <g>
        <CottageG x={338} y={78} s={0.5} />
        <text x="338" y="102" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--text)">{labels.finish}</text>
      </g>

      {/* traveller: a little red hood with a basket */}
      <g transform={`translate(${pos.x} ${pos.y - 12})`}>
        <motion.g animate={{ y: [0, -2.5, 0] }} transition={{ duration: 0.5, repeat: Infinity }}>
          <RedHoodG scale={0.5} />
        </motion.g>
      </g>
    </svg>
  );
}
