"use client";

import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Fx } from "@/components/Stage";
import { TIER_POINTS } from "@/lib/i18n";

const TIER_COLORS = ["var(--t1)", "var(--t2)", "var(--t3)", "var(--t4)", "var(--t5)"];
// Plain values, because colours can only be animated between real colours, not CSS variables.
const RAW_TIERS = ["#a08f78", "#6c9a4a", "#2f7f8a", "#7b4fa0", "#d23c2f"];
export const tierColor = (tier: number | null | undefined) => (tier ? TIER_COLORS[tier - 1] : "var(--line)");

/** Number that counts up from its previous value, about 20 steps a second: enough for the eye, light on a TV. */
export function CountUp({ value, from = 0, duration = 0.9, className }: { value: number; from?: number; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(from);
  useEffect(() => {
    const start = shown.current;
    if (start === value) return;
    const t0 = performance.now();
    const id = setInterval(() => {
      const u = Math.min(1, (performance.now() - t0) / (duration * 1000));
      shown.current = u === 1 ? value : start + (value - start) * (1 - Math.pow(1 - u, 4));
      if (ref.current) ref.current.textContent = String(Math.round(shown.current));
      if (u === 1) clearInterval(id);
    }, 50);
    return () => clearInterval(id);
  }, [value, duration]);
  // React writes the first number only; the timer owns the text after that.
  const [first] = useState(from);
  return <span ref={ref} className={className}>{first}</span>;
}

/**
 * Circular countdown. Two half rings turn behind two windows, so the ring moves
 * without being redrawn. React only renders when the number changes. Pulses in
 * the last 5 seconds.
 */
export function TimerRing({ deadline, total, size = 96 }: { deadline: number; total: number; size?: number }) {
  const left = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const [secs, setSecs] = useState(() => Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));

  useEffect(() => {
    const ms = total * 1000;
    const gone = Math.max(0, ms - (deadline - Date.now()));
    // The left half empties during the first half of the time, then the right one.
    const turning = [left, right].map((r, i) => {
      const a = r.current!.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(-180deg)" }], { delay: (i * ms) / 2, duration: ms / 2, fill: "both" });
      a.currentTime = gone;
      return a;
    });
    const tick = () => setSecs(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 100);
    return () => {
      clearInterval(id);
      turning.forEach((a) => a.cancel());
    };
  }, [deadline, total]);

  const urgent = secs <= 5;
  const color = urgent ? "var(--bad)" : "var(--forest)";
  const half = (sweep: 0 | 1) => (
    <svg viewBox="0 0 100 100" aria-hidden><path d={`M50 4.5 A45.5 45.5 0 0 ${sweep} 50 95.5`} fill="none" stroke={color} strokeWidth="9" /></svg>
  );
  return (
    <div className="ring" style={{ width: size, height: size }} role="timer">
      <svg viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r="45.5" fill="none" stroke="var(--line)" strokeWidth="9" /></svg>
      <div className="ring-half" style={{ left: 0 }}><div ref={left} style={{ left: 0 }}>{half(0)}</div></div>
      <div className="ring-half" style={{ left: "50%" }}><div ref={right} style={{ left: "-100%" }}>{half(1)}</div></div>
      <span key={urgent ? secs : "calm"} className={`ring-number display${urgent && secs > 0 ? " urgent" : ""}`} style={{ fontSize: size * 0.36, color: urgent ? "var(--bad)" : "var(--text)" }}>{secs}</span>
    </div>
  );
}

/**
 * Five stacked tiers, bottom (most common) to top (rarest). Lights up one tier
 * at a time until it reaches the answer's tier, then calls onDone.
 */
export function RarityMeter({
  tier,
  names,
  onDone,
  compact = false,
}: {
  tier: number | null;
  names: string[];
  onDone?: () => void;
  compact?: boolean;
}) {
  const [lit, setLit] = useState(0);
  const target = tier ?? 0;

  useEffect(() => {
    setLit(0);
    if (!target) {
      const t = setTimeout(() => onDone?.(), 400);
      return () => clearTimeout(t);
    }
    let i = 0;
    let landed: ReturnType<typeof setTimeout>;
    const id = setInterval(() => {
      i += 1;
      setLit(i);
      if (i >= target) {
        clearInterval(id);
        landed = setTimeout(() => onDone?.(), 250);
      }
    }, 260);
    return () => {
      clearInterval(id);
      clearTimeout(landed);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  const h = compact ? 22 : 34;
  return (
    <div style={{ display: "flex", flexDirection: "column-reverse", gap: 6 }}>
      {names.map((name, idx) => {
        const n = idx + 1;
        const on = n <= lit;
        const landed = n === target && lit >= target;
        return (
          <motion.div
            key={name}
            animate={{
              backgroundColor: on ? RAW_TIERS[idx] : "#f3e9d2",
              scale: landed ? [1, 1.06, 1] : 1,
            }}
            transition={{ duration: landed ? 0.4 : 0.18 }}
            style={{
              height: h,
              borderRadius: 8,
              border: "1px solid var(--line)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 12px",
              fontSize: compact ? 12 : 14,
              fontWeight: landed ? 800 : 600,
              color: on ? "#ffffff" : "var(--muted)",
            }}
          >
            <span>{name}</span>
            <span style={{ opacity: on ? 1 : 0.5 }}>{TIER_POINTS[idx]}</span>
          </motion.div>
        );
      })}
    </div>
  );
}

/** How many accepted answers sit in each tier, with the player's tier highlighted. */
export function TierBars({ counts, tier, caption }: { counts: number[]; tier: number | null; caption?: string }) {
  const max = Math.max(1, ...counts);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 72 }}>
        {counts.map((n, i) => (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: (n / max) * 44 + 4 }}
              transition={{ delay: 0.1 + i * 0.07, duration: 0.5, ease: "easeOut" }}
              style={{
                width: "100%",
                borderRadius: 4,
                background: tierColor(i + 1),
                opacity: tier === i + 1 ? 1 : 0.35,
                outline: tier === i + 1 ? "2px solid var(--text)" : "none",
              }}
            />
            <span style={{ fontSize: 11, fontWeight: 800, color: tier === i + 1 ? tierColor(i + 1) : "var(--muted)" }}>
              {TIER_POINTS[i]}
            </span>
          </div>
        ))}
      </div>
      {caption && <p className="small muted">{caption}</p>}
    </div>
  );
}

/** Burst of leaves for rare answers. */
export function Confetti({ count = 28, spread = 360 }: { count?: number; spread?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * spread,
        y: -120 - Math.random() * 200,
        r: (Math.random() - 0.5) * 540,
        c: TIER_COLORS[i % 5],
        d: 0.9 + Math.random() * 0.6,
      })),
    [count, spread],
  );
  return (
    <div style={{ position: "absolute", left: "50%", top: "40%", pointerEvents: "none", zIndex: 5 }}>
      {pieces.map((p) => (
        <Fx
          key={p.id}
          className="leaf"
          style={{ background: p.c }}
          moves={[{ dur: p.d * 1.6, ease: "ease-out", frames: [{ transform: "translate(0, 0)", opacity: 1 }, { transform: `translate(${p.x / 2}px, ${p.y}px) rotate(${p.r / 2}deg)`, opacity: 1 }, { transform: `translate(${p.x}px, ${p.y + 320}px) rotate(${p.r}deg)`, opacity: 0 }] }]}
        />
      ))}
    </div>
  );
}

/** Reveals a sentence word by word. */
export function WordReveal({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <h2 className={className} aria-label={text}>
      {words.map((w, i) => (
<span key={i + w} className="word" style={{ animationDelay: `${i * 0.06}s` }}>{w}</span>
      ))}
    </h2>
  );
}
