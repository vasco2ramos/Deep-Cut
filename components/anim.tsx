"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { TIER_POINTS } from "@/lib/i18n";

const TIER_COLORS = ["var(--t1)", "var(--t2)", "var(--t3)", "var(--t4)", "var(--t5)"];
// Plain values, because colours can only be animated between real colours, not CSS variables.
const RAW_TIERS = ["#a08f78", "#6c9a4a", "#2f7f8a", "#7b4fa0", "#d23c2f"];
export const tierColor = (tier: number | null | undefined) => (tier ? TIER_COLORS[tier - 1] : "var(--line)");

/** Number that counts up from its previous value. */
export function CountUp({ value, duration = 0.9, className }: { value: number; duration?: number; className?: string }) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => Math.round(v).toString());
  useEffect(() => {
    const controls = animate(mv, value, { duration, ease: [0.2, 0.8, 0.2, 1] as const });
    return () => controls.stop();
  }, [value, duration, mv]);
  return <motion.span className={className}>{rounded}</motion.span>;
}

/**
 * Circular countdown. The ring is painted straight to the DOM every frame and
 * React only renders when the number changes. Pulses in the last 5 seconds.
 */
export function TimerRing({ deadline, total, size = 96 }: { deadline: number; total: number; size?: number }) {
  const ring = useRef<SVGCircleElement>(null);
  const [secs, setSecs] = useState(() => Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
  const stroke = size * 0.09;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const left = Math.max(0, (deadline - Date.now()) / 1000);
      if (ring.current) ring.current.style.strokeDashoffset = String(c * (1 - Math.min(1, left / total)));
      setSecs(Math.ceil(left));
      if (left > 0) raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [deadline, total, c]);

  const urgent = secs <= 5;
  return (
    <div style={{ width: size, height: size, position: "relative", flexShrink: 0 }} role="timer">
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)", display: "block" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle
          ref={ring}
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={urgent ? "var(--bad)" : "var(--forest)"}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          style={{ transition: "stroke 0.3s" }}
        />
      </svg>
      <motion.span
        key={urgent ? secs : "calm"}
        className="display"
        initial={urgent && secs > 0 ? { scale: 1.5 } : false}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 420, damping: 18 }}
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          fontWeight: 650,
          fontSize: size * 0.36,
          color: urgent ? "var(--bad)" : "var(--text)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {secs}
      </motion.span>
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
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 320], opacity: [1, 1, 0], rotate: p.r }}
          transition={{ duration: p.d * 1.6, ease: "easeOut" }}
          style={{ position: "absolute", width: 13, height: 13, borderRadius: "0 75% 0 75%", background: p.c }}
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
        <motion.span
          key={i + w}
          initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: i * 0.06, duration: 0.3 }}
          style={{ display: "inline-block", marginRight: "0.28em" }}
        >
          {w}
        </motion.span>
      ))}
    </h2>
  );
}
