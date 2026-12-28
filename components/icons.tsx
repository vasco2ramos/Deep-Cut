"use client";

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
    <svg
      width={s}
      height={s}
      viewBox="0 0 64 64"
      aria-hidden
      className={animate ? "pop" : undefined}
    >
      {sign}
    </svg>
  );
}
