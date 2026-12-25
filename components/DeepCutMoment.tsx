"use client";

import { AnimatePresence, motion } from "motion/react";
import { Critter, type CritterKind } from "@/components/Critters";
import { RouteSign } from "@/components/icons";
import { rnd } from "@/components/RaceTrack";

/**
 * Full-screen moment for a deep cut: the forest goes dark, a red trail slashes
 * through it, leaves fly, and the player's animal and answer land in the middle.
 */
export function DeepCutMoment({ show, name, answer, label, critter, color }: { show: boolean; name: string; answer: string; label: string; critter?: CritterKind; color?: string }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4 } }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            background: "radial-gradient(circle at 50% 50%, rgba(47, 93, 58, 0.94), rgba(20, 32, 22, 0.97))",
            display: "grid",
            placeItems: "center",
            overflow: "hidden",
          }}
        >
          {/* silhouettes of trees around the edge */}
          <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden>
            {Array.from({ length: 14 }, (_, k) => {
              const left = k < 7;
              const tx = left ? 40 + (k % 7) * 70 * rnd(k) : 1560 - (k % 7) * 70 * rnd(k);
              const ty = 300 + rnd(k + 3) * 600;
              return <path key={k} d={`M${tx} ${ty - 260} l90 180 h-50 l80 160 h-240 l80 -160 h-50 z`} fill="#142016" opacity={0.75} />;
            })}
          </svg>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            style={{
              position: "absolute",
              left: "-30%",
              top: "calc(50% - 45px)",
              width: "160%",
              height: 90,
              background: "var(--t5)",
              originX: 0.5,
              boxShadow: "0 0 80px rgba(210, 60, 47, 0.75)",
              rotate: -24,
            }}
          />
          {/* falling leaves */}
          {Array.from({ length: 22 }, (_, k) => (
            <motion.div
              key={k}
              initial={{ top: "-8%", rotate: 0, opacity: 0 }}
              animate={{ top: "105%", rotate: 360 * (rnd(k + 5) > 0.5 ? 1 : -1), opacity: [0, 1, 1, 0.8] }}
              transition={{ delay: 0.2 + rnd(k + 9) * 0.8, duration: 2.2 + rnd(k + 2), ease: "easeIn" }}
              style={{ position: "absolute", left: `${rnd(k) * 100}%`, width: 18, height: 18, borderRadius: "0 70% 0 70%", background: ["#d23c2f", "#e8742c", "#f3a531", "#6c9a4a"][k % 4] }}
            />
          ))}
          <div style={{ position: "relative", textAlign: "center", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              {critter && (
                <motion.div initial={{ x: -300, y: 80, rotate: -30 }} animate={{ x: 0, y: [80, -60, 0], rotate: 0 }} transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}>
                  <div style={{ background: "#fffaf0", borderRadius: "50%", padding: 18, boxShadow: "0 0 0 6px var(--t5)" }}>
                    <Critter kind={critter} color={color ?? "#d23c2f"} size={150} />
                  </div>
                </motion.div>
              )}
              <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.45, type: "spring", stiffness: 260, damping: 11 }}>
                <RouteSign outcome="scored" tier={5} size={150} animate={false} />
              </motion.div>
            </div>
            <motion.div
              initial={{ y: 40, opacity: 0, letterSpacing: "0.5em" }}
              animate={{ y: 0, opacity: 1, letterSpacing: "0.04em" }}
              transition={{ delay: 0.6, duration: 0.5 }}
              style={{ fontFamily: "Fredoka Variable, sans-serif", fontSize: 120, fontWeight: 700, lineHeight: 1, textShadow: "0 6px 0 #962a20" }}
            >
              {label.toUpperCase()}
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} style={{ fontSize: 40, fontFamily: "Fredoka Variable, sans-serif" }}>
              {name} · <span style={{ color: "#f6c9a8" }}>{answer}</span> · +100 km
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
