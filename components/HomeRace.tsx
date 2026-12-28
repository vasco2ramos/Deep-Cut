"use client";

import { CritterG, type CritterKind } from "@/components/Critters";
import { Fx, Smoke, Sprite, scamper, to, type Box } from "@/components/Stage";
import { H, W, ground } from "@/lib/terrain";

// What public/forest-strip.webp shows.
const STRIP: Box = { x: 0, y: 180, w: W, h: H - 230 };
const SIZE = 1.9;
const FROM = 150;
const TO = 1370;
const RUNNERS: { kind: CritterKind; color: string; secs: number; start: number }[] = [
  { kind: "bear", color: "#7b4fa0", secs: 15, start: 0.78 },
  { kind: "rabbit", color: "#2f7f8a", secs: 11, start: 0.12 },
  { kind: "frog", color: "#e26d9c", secs: 13.5, start: 0.36 },
  { kind: "fox", color: "#f3a531", secs: 12, start: 0.58 },
];

/** The race to Grandma's on the front page. Loops by itself, one small layer per animal. */
export function HomeRace() {
  const way = Array.from({ length: 41 }, (_, i) => FROM + ((TO - FROM) * i) / 40);
  return (
    <div className="home-race" style={{ aspectRatio: `${STRIP.w} / ${STRIP.h}` }} aria-hidden>
      <Smoke box={STRIP} x={42} y={ground(64) - 128} />
      <Smoke box={STRIP} x={1442} y={ground(1392) - 190} />
      {RUNNERS.map(({ kind, color, secs, start }) => (
        <Fx
          key={kind}
          className="mover"
          style={{ opacity: 0 }}
          moves={[{ at: -start * secs, dur: secs, loop: true, frames: way.map((x, i) => ({ transform: to(STRIP, x, ground(x) + 6), opacity: i === 0 || i === 40 ? 0 : 1 })) }]}
        >
          <Fx className="mover" moves={[{ dur: secs / 14, loop: true, frames: scamper(1, 0, STRIP.h) }]}>
            <Sprite box={STRIP} view={[-46 * SIZE, -72 * SIZE, 92 * SIZE, 78 * SIZE]}>
              <g transform={`translate(0 ${-28 * SIZE})`}><CritterG kind={kind} color={color} scale={SIZE} /></g>
            </Sprite>
          </Fx>
        </Fx>
      ))}
    </div>
  );
}
