"use client";

import { motion } from "motion/react";

type Outcome = "scored" | "no_match" | "late" | "empty" | "duplicate";

const TIER_FILL = ["var(--t1)", "var(--t2)", "var(--t3)", "var(--t4)", "var(--t5)"];

/**
 * A road sign for each kind of answer: five route types for scored answers
 * (main road up to deep cut) and four for misses.
 */
export function RouteSign({ outcome, tier, size = 56, animate = true }: { outcome: Outcome; tier?: number | null; size?: number; animate?: boolean }) {
  const s = size;
  const sign = (() => {
    if (outcome === "scored" && tier) {
      const fill = TIER_FILL[tier - 1];
      switch (tier) {
        case 1: // main road: plain rectangle, straight arrow
          return (
            <g>
              <rect x="6" y="6" width="52" height="52" rx="8" fill={fill} />
              <path d="M32 46V20M22 30l10-10 10 10" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        case 2: // side street: turn right
          return (
            <g>
              <rect x="6" y="6" width="52" height="52" rx="14" fill={fill} />
              <path d="M24 48V32c0-6 4-10 10-10h8M36 14l8 8-8 8" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        case 3: // back alley: zigzag
          return (
            <g>
              <circle cx="32" cy="32" r="27" fill={fill} />
              <path d="M20 46l12-8-8-8 14-10M34 14h6v6" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        case 4: // secret path: diamond, dotted curve
          return (
            <g>
              <rect x="12" y="12" width="40" height="40" rx="6" transform="rotate(45 32 32)" fill={fill} />
              <path d="M20 42c6-16 18-18 24-22" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="2 7" />
              <path d="M38 16l7 4-3 7" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        default: // deep cut: burst with a straight cut through
          return (
            <g>
              <path d="M32 3l6 9 10-4 1 11 11 2-5 10 7 8-10 5 2 11-11-1-4 10-7-8-7 8-4-10-11 1 2-11-10-5 7-8-5-10 11-2 1-11 10 4z" fill={fill} />
              <path d="M18 46L46 18" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
              <path d="M34 18h12v12" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
      }
    }
    switch (outcome) {
      case "duplicate": // traffic jam: warning triangle, two cars
        return (
          <g>
            <path d="M32 6l28 50H4z" fill="#f5b400" stroke="#1d2b3a" strokeWidth="3" strokeLinejoin="round" />
            <rect x="15" y="36" width="15" height="9" rx="3" fill="#1d2b3a" />
            <rect x="33" y="36" width="15" height="9" rx="3" fill="#1d2b3a" />
            <circle cx="19" cy="46" r="2.5" fill="#1d2b3a" /><circle cx="44" cy="46" r="2.5" fill="#1d2b3a" />
          </g>
        );
      case "late": // missed the train: clock
        return (
          <g>
            <circle cx="32" cy="32" r="27" fill="#fff" stroke="#1d2b3a" strokeWidth="4" />
            <path d="M32 16v16l10 7" stroke="var(--bad)" strokeWidth="5" fill="none" strokeLinecap="round" />
          </g>
        );
      case "empty": // stalled: pause in a grey square
        return (
          <g>
            <rect x="6" y="6" width="52" height="52" rx="10" fill="var(--t1)" />
            <rect x="22" y="20" width="7" height="24" rx="2" fill="#fff" />
            <rect x="35" y="20" width="7" height="24" rx="2" fill="#fff" />
          </g>
        );
      default: // dead end: T sign
        return (
          <g>
            <rect x="6" y="6" width="52" height="52" rx="8" fill="var(--bad)" />
            <path d="M32 50V22M18 20h28" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
          </g>
        );
    }
  })();

  return (
    <motion.svg
      width={s}
      height={s}
      viewBox="0 0 64 64"
      aria-hidden
      initial={animate ? { scale: 0, rotate: -20 } : false}
      animate={animate ? { scale: 1, rotate: 0 } : undefined}
      transition={{ type: "spring", stiffness: 380, damping: 14 }}
    >
      {sign}
    </motion.svg>
  );
}

const CAT_PATHS: Record<string, React.ReactNode> = {
  geography: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </>
  ),
  capitals: <path d="M4 21V10l4-3 4 3V5l4-2 4 2v16M4 21h16M8 14h0M16 9h0M16 13h0M16 17h0" />,
  elements: <path d="M9 3h6M10 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7 15h10" />,
  planets: (
    <>
      <circle cx="12" cy="12" r="5" />
      <path d="M3.5 15.5c-1.5 2.5 6 1 11-2s7.5-7 6-9c-1-1.2-3.7-.6-6.5.7" />
    </>
  ),
  zodiac: <path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.8z" />,
  greek: <path d="M5 20h4v-2a7 7 0 1 1 6 0v2h4" />,
  languages: (
    <>
      <path d="M4 5h10v8H9l-3 3v-3H4z" />
      <path d="M14 9h6v8h-2v3l-3-3h-3v-2" />
    </>
  ),
  olympic_sports: (
    <>
      <circle cx="7" cy="10" r="3.5" /><circle cx="12" cy="10" r="3.5" /><circle cx="17" cy="10" r="3.5" />
      <circle cx="9.5" cy="14" r="3.5" /><circle cx="14.5" cy="14" r="3.5" />
    </>
  ),
};

export function CategoryIcon({ category, size = 20 }: { category: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {CAT_PATHS[category] ?? CAT_PATHS.geography}
    </svg>
  );
}
