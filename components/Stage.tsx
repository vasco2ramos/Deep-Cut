"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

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
  const still = moves && reduced();
  const going = el.animate(frames, {
    delay: at * 1000,
    // With "reduce motion" on, things appear where they belong instead of travelling there.
    duration: still && !loop ? 1 : dur * 1000,
    easing: ease,
    iterations: loop ? Infinity : times,
    fill: "both",
  });
  if (still && loop) going.pause();
  return going;
}

/** Paws, not leaps: a few steps' worth of bobbing for a drawing `tall` units high. */
export const scamper = (steps: number, tilt: number, tall: number): Keyframe[] =>
  Array.from({ length: steps * 2 + 1 }, (_, k) => ({
    transform: `translateY(${k % 2 ? ((-5 / tall) * 100).toFixed(2) : 0}%) rotate(${k === 0 || k === steps * 2 ? 0 : tilt + (k % 2 ? -4 : 4)}deg)`,
  }));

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

const LEAVE: Keyframe[] = [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-16px)" }];

/**
 * One screen at a time: when `id` changes, the old screen leaves and only then
 * the new one comes in. The old one is shown as it last was.
 */
export function Swap({ id, className = "rise", style, leave = 0.22, children }: { id: string; className?: string; style?: React.CSSProperties; leave?: number; children: React.ReactNode }) {
  const [shown, setShown] = useState(id);
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef(children);
  if (shown === id) last.current = children;
  useLayoutEffect(() => {
    if (shown === id) return;
    const going = play(ref.current!, LEAVE, { dur: leave, ease: "ease-in" });
    const timer = setTimeout(() => setShown(id), leave * 1000);
    return () => {
      clearTimeout(timer);
      going.cancel();
    };
  }, [id, shown, leave]);
  return <div key={shown} ref={ref} className={className} style={style}>{last.current}</div>;
}

/** Fades its content out before removing it. */
export function Presence({ show, leave = 0.4, children }: { show: boolean; leave?: number; children: React.ReactNode }) {
  const [there, setThere] = useState(show);
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef(children);
  if (show) last.current = children;
  useEffect(() => {
    if (show) return setThere(true);
    if (!ref.current) return;
    const going = play(ref.current, [{ opacity: 1 }, { opacity: 0 }], { dur: leave });
    const timer = setTimeout(() => setThere(false), leave * 1000);
    return () => {
      clearTimeout(timer);
      going.cancel();
    };
  }, [show, leave]);
  return show || there ? <div ref={ref}>{last.current}</div> : null;
}

/** Children with a `data-flip` name glide to their new place when their order changes. */
export function useFlip<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const was = useRef(new Map<string, [number, number]>());
  useLayoutEffect(() => {
    const now = new Map<string, [number, number]>();
    const all = [...(ref.current?.children ?? [])] as HTMLElement[];
    for (const el of all) if (el.dataset.flip) now.set(el.dataset.flip, [el.offsetLeft, el.offsetTop]);
    for (const el of all) {
      const from = was.current.get(el.dataset.flip ?? "");
      const to = now.get(el.dataset.flip ?? "");
      if (!from || !to || (from[0] === to[0] && from[1] === to[1])) continue;
      const glide = play(el, [{ transform: `translate(${from[0] - to[0]}px, ${from[1] - to[1]}px)` }, { transform: "none" }], { dur: 0.5, ease: "cubic-bezier(0.3, 1.2, 0.5, 1)" });
      glide.onfinish = () => glide.cancel();
    }
    was.current = now;
  });
  return ref;
}
