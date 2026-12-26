"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { RouteSign } from "@/components/icons";
import { RedHoodG } from "@/components/Critters";
import { Fx, Smoke, Sprite, play, to, type Box } from "@/components/Stage";
import { NewBridge, Standing, Tunnel, scamper, soloTrip } from "@/components/Woods";
import { H, W, ground } from "@/lib/terrain";

export type Step = { tier: number | null; points: number };

// The painted strip in public/forest-strip.webp, and how much of it shows at once.
const STRIP: Box = { x: 0, y: 180, w: W, h: H - 230 };
const VIEW = 720;
const SIZE = 1.15;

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
  const tier = trip?.tier ?? 0;

  // The camera glides from where it was to where the traveller is going.
  const strip = useRef<HTMLDivElement>(null);
  const looking = useRef<string | null>(null);
  useLayoutEffect(() => {
    const next = `translateX(${((-Math.min(W - VIEW, Math.max(0, x - VIEW * 0.42)) / W) * 100).toFixed(2)}%)`;
    const pan = play(strip.current!, [{ transform: looking.current ?? next }, { transform: next }], trip ? { at: trip.at, dur: trip.dur + 0.2, ease: "ease-in-out" } : { dur: 0.8, ease: "ease-in-out" });
    looking.current = next;
    return () => pan.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps.length, max]);

  return (
    <div className="journey" role="img" aria-label={`${score} / ${max} km`}>
      <div ref={strip} className="journey-strip" style={{ width: `${(W / VIEW) * 100}%`, aspectRatio: `${STRIP.w} / ${STRIP.h}` }}>
        <Smoke box={STRIP} x={42} y={ground(64) - 128} />
        <Smoke box={STRIP} x={1442} y={ground(1392) - 190} />
        <div key={steps.length}>
          <Standing box={STRIP} old={built.map((b) => ({ ...b, color: "#d23c2f" }))} labels={labels} />
          {trip && tier === 5 && <Tunnel box={STRIP} trip={trip} s={1.1} />}
          {trip && tier === 4 && <NewBridge box={STRIP} pts={trip.pts} at={trip.at - 0.8} />}
          <Fx className="mover" style={{ transform: to(STRIP, x, ground(x)) }} moves={[trip && { at: trip.at, dur: trip.dur, frames: trip.path.map((p) => ({ transform: to(STRIP, p.x, p.y) })) }]}>
            <Fx className="mover" moves={[trip && tier > 0 && { at: trip.at, dur: trip.dur, frames: scamper(6, 0, STRIP.h) }]}>
              <Sprite box={STRIP} view={[-30 * SIZE, -70 * SIZE, 60 * SIZE, 75 * SIZE]}>
                <g transform="translate(0 -31)"><RedHoodG scale={SIZE} /></g>
              </Sprite>
            </Fx>
          </Fx>
        </div>
      </div>
      {trip && tier >= 3 && (
        <Fx
          key={steps.length}
          className="journey-note"
          moves={[{ at: 0.2, dur: trip.at + trip.dur + 1, frames: [{ opacity: 0, transform: "translate(-50%, -14px)" }, { offset: 0.1, opacity: 1, transform: "translate(-50%, 0)" }, { offset: 0.9, opacity: 1, transform: "translate(-50%, 0)" }, { opacity: 0, transform: "translate(-50%, -6px)" }] }]}
        >
          <RouteSign outcome="scored" tier={tier} size={26} animate={false} /> {labels.shortcut}
        </Fx>
      )}
    </div>
  );
}
