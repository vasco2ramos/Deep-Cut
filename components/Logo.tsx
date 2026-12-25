"use client";

import { motion } from "motion/react";

/**
 * The Deep Cut mark: a forest path from A to B with a straight shortcut
 * slicing across it. The cut draws itself on mount when `animate` is set.
 */
export function LogoMark({ size = 48, animate = false }: { size?: number; animate?: boolean }) {
  const draw = animate
    ? { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { delay: 0.25, duration: 0.6, ease: "easeOut" as const } }
    : {};
  const pop = animate
    ? { initial: { scale: 0 }, animate: { scale: 1 }, transition: { delay: 0.8, type: "spring" as const, stiffness: 500, damping: 14 } }
    : {};
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Deep Cut">
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#2f5d3a" stroke="#ecdcb4" strokeOpacity="0.55" strokeWidth="2" />
      {/* the long way round: up and over */}
      <path d="M15 49 V25 Q15 15 25 15 H49" fill="none" stroke="#ecdcb4" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 49 V25 Q15 15 25 15 H49" fill="none" stroke="#2f5d3a" strokeWidth="1.6" strokeDasharray="3 4" strokeLinecap="round" />
      {/* B */}
      <circle cx="49" cy="15" r="5.5" fill="#fffdf8" stroke="#ecdcb4" strokeWidth="3" />
      {/* the deep cut, straight from A to B */}
      <motion.path d="M15 49 L41 23" fill="none" stroke="#e0483a" strokeWidth="6" strokeLinecap="round" {...draw} />
      <motion.path d="M30 21 H43 V34" fill="none" stroke="#e0483a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" style={{ originX: "43px", originY: "21px" }} {...pop} />
      {/* A */}
      <circle cx="15" cy="49" r="5.5" fill="#fffdf8" stroke="#e0483a" strokeWidth="3" />
    </svg>
  );
}

/** Mark plus wordmark. "Cut" sits on a dashed shortcut line. */
export function Logo({ size = 44, animate = false }: { size?: number; animate?: boolean }) {
  const letters = (word: string, offset: number, color: string) =>
    word.split("").map((ch, i) => (
      <motion.span
        key={word + i}
        initial={animate ? { y: 14, opacity: 0, rotate: -8 } : false}
        animate={{ y: 0, opacity: 1, rotate: 0 }}
        transition={{ delay: 0.1 + (offset + i) * 0.05, type: "spring", stiffness: 420, damping: 16 }}
        style={{ display: "inline-block", color }}
      >
        {ch}
      </motion.span>
    ));
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: size * 0.28 }}>
      <LogoMark size={size} animate={animate} />
      <span
        className="wordmark"
        style={{ fontSize: size * 0.82, lineHeight: 1, position: "relative", whiteSpace: "nowrap" }}
      >
        {letters("Deep", 0, "var(--text)")}
        <span style={{ display: "inline-block", width: size * 0.2 }} />
        <span style={{ position: "relative", display: "inline-block" }}>
          {letters("Cut", 4, "var(--cut)")}
          <motion.svg
            viewBox="0 0 100 10"
            preserveAspectRatio="none"
            style={{ position: "absolute", left: 0, right: 0, bottom: -size * 0.12, width: "100%", height: size * 0.12 }}
            initial={animate ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            aria-hidden
          >
            <path d="M2 5 H98" stroke="var(--cut)" strokeWidth="5" strokeDasharray="10 8" strokeLinecap="round" />
          </motion.svg>
        </span>
      </span>
    </span>
  );
}
