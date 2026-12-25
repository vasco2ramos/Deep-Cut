"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { RouteSign } from "@/components/icons";
import { RedHoodG } from "@/components/Critters";
import { Board, Flag, RopeBridge, Tunnels, soloTrip } from "@/components/Woods";
import { H, W, ground } from "@/components/ForestArt";

export type Step = { tier: number | null; points: number };

// The painted strip in public/forest-strip.webp, and how much of it shows at once.
const TOP = 180;
const TALL = H - 230;
const VIEW = 720;

/**
 * One traveller's trip through the forest, home to Grandma's: the same place as
 * on the TV, seen closer, with the camera walking along. Common answers stay on
 * the road; rare ones take the ridge, a bridge or a tunnel. What was built on
 * the way stays there until the trip is over.
 */
export function Journey({ steps, max, labels }: {
  steps: Step[]; // every answer so far
  max: number;
  labels: { start: string; finish: string; shortcut: string };
}) {
  // Only an answer that comes in while watching is travelled; the rest has already happened.
  const seen = useRef(steps.length);
  const fresh = steps.length === seen.current + 1;
  useEffect(() => {
    seen.current = steps.length;
  }, [steps.length]);
  const [playing, setPlaying] = useState(0);
  const now = fresh || playing === steps.length;
  useEffect(() => {
    if (fresh) setPlaying(steps.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps.length]);

  const { trip, built, x } = soloTrip(steps, max, now && steps.length > 0);
  const score = steps.reduce((a, s) => a + s.points, 0);
  const look = (at: number) => `${((-Math.min(W - VIEW, Math.max(0, at - VIEW * 0.42)) / W) * 100).toFixed(2)}%`;
  const tier = trip?.tier ?? 0;
  const from = trip ? trip.pts[0] : { x, y: ground(x) };

  return (
    <div className="journey" role="img" aria-label={`${score} / ${max} km`}>
      <motion.div
        className="journey-strip"
        style={{ width: `${(W / VIEW) * 100}%`, aspectRatio: `${W} / ${TALL}` }}
        initial={false}
        animate={{ x: look(x) }}
        transition={trip ? { delay: trip.at, duration: trip.dur + 0.2, ease: "easeInOut" } : { duration: 0.8 }}
      >
        <svg key={steps.length} viewBox={`0 ${TOP} ${W} ${TALL}`} width="100%" height="100%" style={{ display: "block" }}>
          <Board x={64} y={ground(64) + 48} text={labels.start} />
          <Board x={1392} y={ground(1392) + 48} text={labels.finish} />
          <Tunnels id="solo" old={built.filter((b) => b.tier === 5).map((b) => b.pts)} now={trip && tier === 5 ? [trip] : []} s={1.1} />
          {built.filter((b) => b.tier === 4).map((b, i) => <RopeBridge key={i} pts={b.pts} />)}
          {built.map((b, i) => <Flag key={i} x={b.pts[b.pts.length - 1].x} color="#d23c2f" />)}
          {trip && tier === 4 && <RopeBridge pts={trip.pts} at={trip.at - 0.8} />}

          <motion.g
            initial={{ x: from.x, y: from.y }}
            animate={trip ? { x: trip.path.map((p) => p.x), y: trip.path.map((p) => p.y) } : { x, y: ground(x) }}
            transition={trip ? { delay: trip.at, duration: trip.dur, ease: "linear" } : { duration: 0 }}
          >
            <motion.g
              style={{ originX: 0.5, originY: 1 }}
              animate={trip && trip.pts[0].x !== x ? { rotate: [0, ...Array.from({ length: 12 }, (_, k) => (k % 2 ? -5 : 5)), 0], y: [0, ...Array.from({ length: 12 }, (_, k) => (k % 2 ? 0 : -5)), 0] } : undefined}
              transition={trip ? { delay: trip.at, duration: trip.dur, ease: "linear" } : undefined}
            >
              <g transform="translate(0 -31)"><RedHoodG scale={1.15} /></g>
            </motion.g>
          </motion.g>
        </svg>
      </motion.div>
      <AnimatePresence>
        {trip && tier >= 3 && (
          <motion.span
            key={steps.length}
            className="journey-note"
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: [0, 1, 1, 0], y: [-14, 0, 0, -6] }}
            transition={{ delay: 0.2, duration: trip.at + trip.dur + 1, times: [0, 0.1, 0.9, 1] }}
          >
            <RouteSign outcome="scored" tier={tier} size={26} animate={false} /> {labels.shortcut}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
