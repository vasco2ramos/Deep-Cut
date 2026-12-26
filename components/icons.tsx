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
      case "duplicate": // same path: two sets of paw prints on one trail
        return (
          <g>
            <path d="M32 6l28 50H4z" fill="#f3c04a" stroke="#2b2118" strokeWidth="3" strokeLinejoin="round" />
            {[[22, 44], [40, 44]].map(([x, y], i) => (
              <g key={i} fill="#2b2118">
                <ellipse cx={x} cy={y} rx="4.2" ry="3.4" />
                <circle cx={x - 4} cy={y - 5} r="1.7" /><circle cx={x} cy={y - 6.5} r="1.7" /><circle cx={x + 4} cy={y - 5} r="1.7" />
              </g>
            ))}
          </g>
        );
      case "late": // nightfall: moon and stars
        return (
          <g>
            <circle cx="32" cy="32" r="27" fill="#2a3352" stroke="#2b2118" strokeWidth="3" />
            <path d="M38 16a14 14 0 1 0 8 22a11 11 0 1 1 -8 -22z" fill="#f6dd8a" />
            <circle cx="20" cy="20" r="1.8" fill="#fff" /><circle cx="18" cy="40" r="1.4" fill="#fff" /><circle cx="46" cy="47" r="1.6" fill="#fff" />
          </g>
        );
      case "empty": // fell asleep: Zzz
        return (
          <g>
            <rect x="6" y="6" width="52" height="52" rx="12" fill="var(--t1)" />
            <path d="M18 24h10l-10 12h10M32 18h8l-8 9h8M42 34h7l-7 8h7" stroke="#fff" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      default: // lost in the woods: tangled trees and a question mark
        return (
          <g>
            <rect x="6" y="6" width="52" height="52" rx="10" fill="var(--forest)" />
            <path d="M16 46l7-14h-4l6-12 6 12h-4l7 14z" fill="#6c9a4a" />
            <path d="M38 22c0-5 10-5 10 0c0 4-5 4-5 8M43 36v1" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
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

CAT_PATHS.places = <path d="M3 20l6-10 4 6 3-4 5 8zM15 6a2 2 0 1 0 0.01 0" />;
CAT_PATHS.nature = (
  <>
    <path d="M12 3l6 9h-3l4 6H5l4-6H6z" />
    <path d="M12 18v3" />
  </>
);
CAT_PATHS.food = (
  <>
    <path d="M12 7c-4-3-9 0-8 6 1 5 5 8 8 6 3 2 7-1 8-6 1-6-4-9-8-6z" />
    <path d="M12 7c0-2 1-4 3-4" />
  </>
);
CAT_PATHS.arts = (
  <>
    <path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-1-2 0-3 2-3h2a3.5 3.5 0 0 0 3.5-3.5C21 7 17 3 12 3z" />
    <circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7" r="1" /><circle cx="15" cy="7.5" r="1" />
  </>
);
CAT_PATHS.myth = <path d="M13 2L4 14h7l-1 8 9-12h-7z" />;
CAT_PATHS.science = (
  <>
    <circle cx="12" cy="12" r="1.5" />
    <ellipse cx="12" cy="12" rx="9" ry="3.5" />
    <ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(60 12 12)" />
    <ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(120 12 12)" />
  </>
);
CAT_PATHS.sport = (
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7l4 3-1.5 5h-5L8 10zM12 3v4M21 10l-5 0M3 10h5M7 20l2.5-5M17 20l-2.5-5" />
  </>
);

CAT_PATHS.fashion = <path d="M8 3l4 3 4-3 5 4-3 4-2-1v11H8V10l-2 1-3-4z" />;
CAT_PATHS.brands = (
  <>
    <path d="M12 3h8v8l-9 9-8-8z" />
    <circle cx="16" cy="8" r="1.4" />
  </>
);

CAT_PATHS.screen = <path d="M3 10h18v10H3zM3 10l-.6-3.5L19.8 3l.7 3.6L3 10M8 5.8l2.5 3M13.5 4.6l2.5 3" />;
CAT_PATHS.pop = <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.7l-5.4 3 1.1-6.1L3.2 9.4l6.1-.8z" />;
CAT_PATHS.words = <path d="M4 5h16v11H11l-4 4v-4H4zM8 9h8M8 12h5" />;

export function CategoryIcon({ category, size = 20 }: { category: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {CAT_PATHS[category] ?? CAT_PATHS.geography}
    </svg>
  );
}
