"use client";

import { animate, motion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { CottageG, HutG, MushroomG, RedHoodG, TreeG } from "@/components/Critters";

const ROAD = "M24 96 C64 96 70 40 110 40 S150 100 190 96 S236 34 270 38 S310 92 336 80";
const W = 360;
const H = 132;

const LEAP = 30; // how high a shortcut arcs

type Pt = { x: number; y: number };

/** A point on the leap from a to b, t from 0 to 1. */
const leapAt = (a: Pt, b: Pt, t: number): Pt => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t - 4 * LEAP * t * (1 - t),
});

/**
 * A forest path from home to Grandma's cottage. Distance travelled = score.
 * When the latest answer was rare (tier >= 3) the traveller leaps straight
 * across instead of following the path, which is the whole idea of a "deep cut".
 * Movement is written straight to the SVG, so React doesn't render every frame.
 */
export function Journey({
  score,
  max,
  lastTier,
  labels,
}: {
  score: number;
  max: number;
  lastTier?: number | null;
  labels: { start: string; finish: string; shortcut: string };
}) {
  const pathRef = useRef<SVGPathElement>(null);
  const travellerRef = useRef<SVGGElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const prev = useRef<number | null>(null);
  const [cut, setCut] = useState<{ from: Pt; to: Pt; id: number } | null>(null);

  useLayoutEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const len = path.getTotalLength();
    const on = (f: number): Pt => path.getPointAtLength(Math.max(0, Math.min(1, f)) * len);
    const place = (p: Pt) => travellerRef.current?.setAttribute("transform", `translate(${p.x} ${p.y - 12})`);
    const paint = (f: number) => path.setAttribute("stroke-dasharray", `${f * len} ${len}`);

    const to = score / max;
    const from = prev.current ?? to;
    prev.current = to;
    const running: { stop: () => void }[] = [];

    if (to <= from) {
      // First render, no gain, or a new trip: no walking backwards.
      setCut(null);
      place(on(to));
      paint(to);
      return;
    }

    if ((lastTier ?? 0) >= 3) {
      const a = on(from);
      const b = on(to);
      setCut({ from: a, to: b, id: score });
      place(a);
      paint(from);
      running.push(
        animate(0, 1, {
          delay: 0.35,
          duration: 0.8,
          ease: "linear",
          onUpdate: (t) => place(leapAt(a, b, t)),
          // The trail catches up after landing, so the cut reads clearly against the path.
          onComplete: () => running.push(animate(from, to, { duration: 0.5, onUpdate: paint })),
        }),
      );
      if (bodyRef.current)
        running.push(
          animate(
            bodyRef.current,
            { scaleY: [1, 0.72, 1.16, 1, 0.74, 1], scaleX: [1, 1.18, 0.9, 1, 1.18, 1] },
            { duration: 1.4, times: [0, 0.2, 0.34, 0.6, 0.86, 1] },
          ),
        );
    } else {
      setCut(null);
      running.push(
        animate(from, to, {
          delay: 0.1,
          duration: 0.9,
          ease: "easeInOut",
          onUpdate: (f) => {
            place(on(f));
            paint(f);
          },
        }),
      );
    }
    return () => running.forEach((r) => r.stop());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [score, max]);

  const dots = cut ? Math.max(6, Math.round(Math.hypot(cut.to.x - cut.from.x, LEAP) / 7)) : 0;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", maxHeight: 150 }} role="img" aria-label={`${score} / ${max}`}>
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
        strokeDasharray="0 1000"
        opacity="0.9"
      />

      {/* shortcut: dotted in as the traveller flies */}
      {cut && (
        <g key={cut.id}>
          {Array.from({ length: dots + 1 }, (_, k) => {
            const p = leapAt(cut.from, cut.to, k / dots);
            return (
              <motion.circle
                key={k}
                cx={p.x}
                cy={p.y}
                r="1.9"
                fill="var(--t5)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35 + (0.8 * k) / dots, duration: 0.08 }}
              />
            );
          })}
          <motion.text
            // Beside the leap, on whichever side has room, so it never covers the traveller.
            x={cut.to.x < W / 2 ? cut.to.x + 58 : cut.from.x - 48}
            y={18}
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="var(--t5)"
            stroke="#fffaf0"
            strokeWidth="4"
            paintOrder="stroke"
            style={{ fontFamily: "Fredoka Variable, sans-serif" }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.1, 1, 1] }}
            transition={{ delay: 0.6, duration: 2, times: [0, 0.12, 0.8, 1] }}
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
      <g ref={travellerRef} transform="translate(24 84)">
        <motion.g animate={{ y: [0, -2.5, 0] }} transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }}>
          <g ref={bodyRef} style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>
            <RedHoodG scale={0.5} />
          </g>
        </motion.g>
      </g>
    </svg>
  );
}
