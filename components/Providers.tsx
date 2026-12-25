"use client";

import { MotionConfig } from "motion/react";

/** Honours the device's "reduce motion" setting across the whole game. */
export function Providers({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
