"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

const TIER_COLORS = ["var(--t1)", "var(--t2)", "var(--t3)", "var(--t4)", "var(--t5)"];
export const tierColor = (tier: number | null | undefined) => (tier ? TIER_COLORS[tier - 1] : "var(--line)");

/** Number that counts up from its previous value. */
export function CountUp({ value, duration = 0.9, className }: { value: number; duration?: number; className?: string }) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => Math.round(v).toString());
  const prev = useRef(0);
  useEffect(() => {
    const controls = animate(mv, value, { duration, ease: [0.2, 0.8, 0.2, 1] as const, from: prev.current });
    prev.current = value;
    return () => controls.stop();
  }, [value, duration, mv]);
  return <motion.span className={className}>{rounded}</motion.span>;
}

/** Circular countdown. Turns red and pulses in the last 5 seconds. */
export function TimerRing({ deadline, total, size = 96 }: { deadline: number; total: number; size?: number }) {
  const [left, setLeft] = useState(Math.max(0, (deadline - Date.now()) / 1000));
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setLeft(Math.max(0, (deadline - Date.now()) / 1000));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [deadline]);

  const stroke = size * 0.09;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const frac = Math.min(1, left / total);
  const urgent = left <= 5;

  return (
    <motion.div
      style={{ width: size, height: size, position: "relative" }}
      animate={urgent && left > 0 ? { scale: [1, 1.08, 1] } : { scale: 1 }}
      transition={urgent ? { duration: 1, repeat: Infinity } : undefined}
    >
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={urgent ? "var(--bad)" : "var(--accent)"}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
          style={{ transition: "stroke 0.3s" }}
        />
      </svg>
      <span
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          fontWeight: 800,
          fontSize: size * 0.34,
          color: urgent ? "var(--bad)" : "var(--text)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {Math.ceil(left)}
      </span>
    </motion.div>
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
    const id = setInterval(() => {
      i += 1;
      setLit(i);
      if (i >= target) {
        clearInterval(id);
        setTimeout(() => onDone?.(), 250);
      }
    }, 260);
    return () => clearInterval(id);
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
              backgroundColor: on ? tierColor(n) : "rgba(255,255,255,0.04)",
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
              color: on ? "#140c06" : "var(--muted)",
            }}
          >
            <span>{name}</span>
            <span style={{ opacity: on ? 1 : 0.5 }}>{[10, 25, 50, 75, 100][idx]}</span>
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
              {[10, 25, 50, 75, 100][i]}
            </span>
          </div>
        ))}
      </div>
      {caption && <p className="small muted">{caption}</p>}
    </div>
  );
}

/** Burst of confetti for rare answers. */
export function Confetti({ count = 28 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * 360,
        y: -120 - Math.random() * 200,
        r: (Math.random() - 0.5) * 540,
        c: TIER_COLORS[i % 5],
        d: 0.9 + Math.random() * 0.6,
      })),
    [count],
  );
  return (
    <div style={{ position: "absolute", left: "50%", top: "40%", pointerEvents: "none", zIndex: 5 }}>
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 320], opacity: [1, 1, 0], rotate: p.r }}
          transition={{ duration: p.d * 1.6, ease: "easeOut" }}
          style={{ position: "absolute", width: 8, height: 14, borderRadius: 2, background: p.c }}
        />
      ))}
    </div>
  );
}

/** Compass, the game's mark. Named Vinyl for backwards compatibility. */
export function Vinyl({ size = 72, spinning = true }: { size?: number; spinning?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <circle cx="50" cy="50" r="46" fill="var(--panel)" stroke="var(--text)" strokeWidth="5" />
      <circle cx="50" cy="50" r="36" fill="none" stroke="var(--line)" strokeWidth="2" strokeDasharray="3 5" />
      <motion.g
        style={{ originX: "50px", originY: "50px" }}
        animate={spinning ? { rotate: [0, 25, -15, 360] } : { rotate: 0 }}
        transition={spinning ? { duration: 4, repeat: Infinity, ease: "easeInOut" } : undefined}
      >
        <path d="M50 12 L60 50 L50 50z" fill="var(--accent)" />
        <path d="M50 12 L40 50 L50 50z" fill="#ff8a6c" />
        <path d="M50 88 L40 50 L50 50z" fill="var(--text)" />
        <path d="M50 88 L60 50 L50 50z" fill="#4a5a6c" />
      </motion.g>
      <circle cx="50" cy="50" r="5" fill="var(--panel)" stroke="var(--text)" strokeWidth="3" />
    </svg>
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
