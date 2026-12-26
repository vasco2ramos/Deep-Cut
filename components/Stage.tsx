"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Building blocks for scenes that move without being redrawn. The scenery is a
 * picture; everything on top is its own small layer that only ever changes
 * position or opacity, which the graphics chip does by itself. That keeps a TV
 * smooth: no script, layout or painting per frame. Positions are percentages of
 * the stage, so a scene fits any size.
 */

/** The part of the forest a stage shows, in the forest's own units. */
export type Box = { x: number; y: number; w: number; h: number };

/** `translate()` to a point of the forest, for an element as large as the stage. */
export const to = (box: Box, x: number, y: number) => `translate(${(((x - box.x) / box.w) * 100).toFixed(3)}%, ${(((y - box.y) / box.h) * 100).toFixed(3)}%)`;

type Timing = { at?: number; dur: number; ease?: string; times?: number; loop?: boolean };

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Plays keyframes once per mount, off the main thread. Seconds, like the rest of the game. */
export function play(el: Element, frames: Keyframe[], { at = 0, dur, ease = "linear", times = 1, loop }: Timing) {
  const moves = frames.some((f) => "transform" in f);
  return el.animate(frames, {
    delay: at * 1000,
    // With "reduce motion" on, things appear where they belong instead of travelling there.
    duration: moves && reduced() ? 1 : dur * 1000,
    easing: ease,
    iterations: loop ? Infinity : times,
    fill: "both",
  });
}

export type Move = Timing & { frames: Keyframe[] };

/** An element with one or more animations of its own. */
export function Fx({ moves, className, style, children }: { moves: (Move | null | undefined | false)[]; className?: string; style?: React.CSSProperties; children?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const running = moves.flatMap((m) => (m ? [play(ref.current!, m.frames, m)] : []));
    return () => running.forEach((a) => a.cancel());
    // Plays once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <div ref={ref} className={className} style={style}>{children}</div>;
}

/** A small drawing whose origin sits at its parent's top left corner, for things that travel. */
export function Sprite({ box, view: [x, y, w, h], className, style, children }: { box: Box; view: [number, number, number, number]; className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  return (
    <svg
      viewBox={`${x} ${y} ${w} ${h}`}
      className={className}
      style={{ position: "absolute", overflow: "visible", left: `${(x / box.w) * 100}%`, top: `${(y / box.h) * 100}%`, width: `${(w / box.w) * 100}%`, height: `${(h / box.h) * 100}%`, ...style }}
      aria-hidden
    >
      {children}
    </svg>
  );
}

/** A still drawing of one region of the forest, in forest units. */
export function Region({ box, at: r = box, children }: { box: Box; at?: Box; children: React.ReactNode }) {
  return (
    <svg
      viewBox={`${r.x} ${r.y} ${r.w} ${r.h}`}
      style={{ position: "absolute", left: `${((r.x - box.x) / box.w) * 100}%`, top: `${((r.y - box.y) / box.h) * 100}%`, width: `${(r.w / box.w) * 100}%`, height: `${(r.h / box.h) * 100}%` }}
      aria-hidden
    >
      {children}
    </svg>
  );
}

/** Puffs of smoke over a chimney. */
export function Smoke({ box, x, y }: { box: Box; x: number; y: number }) {
  return (
    <div className="smoke" style={{ left: `${((x - box.x) / box.w) * 100}%`, top: `${((y - box.y) / box.h) * 100}%`, width: `${(14 / box.w) * 100}%` }} aria-hidden>
      <i /><i />
    </div>
  );
}
