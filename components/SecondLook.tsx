"use client";

import { motion } from "motion/react";
import { useEffect } from "react";
import { tierColor } from "@/components/anim";
import { Critter } from "@/components/Critters";
import { RouteSign } from "@/components/icons";
import { sound } from "@/lib/audio";
import type { Cast } from "@/lib/cast";
import type { SecondLook } from "@/lib/client";
import type { T, Lang } from "@/lib/i18n";

type Dict = (typeof T)[Lang];
const FIRST = 0.9;
const STEP = 1.1;

/** Seconds the TV needs to show every change. */
export const secondLookTime = (n: number) => FIRST + n * STEP + 2;

/** The owl referee, tilting its head while it thinks. */
export function Owl({ size = 150, thinking = false }: { size?: number; thinking?: boolean }) {
  return (
    <motion.div
      style={{ originY: 0.9 }}
      animate={thinking ? { rotate: [0, -12, -12, 12, 12, 0] } : { rotate: 0, y: [0, -8, 0] }}
      transition={{ duration: thinking ? 2.4 : 0.6, repeat: thinking ? Infinity : 0, ease: "easeInOut" }}
    >
      <Critter kind="owl" color="#d23c2f" size={size} />
    </motion.div>
  );
}

export function OwlChecking({ t }: { t: Dict }) {
  return (
    <div className="patient" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, padding: "60px 0" }}>
      <Owl thinking size={200} />
      <p className="display" style={{ fontSize: 30, fontWeight: 600, textAlign: "center" }}>{t.owl.checking}</p>
    </div>
  );
}

/** TV: accepted answers flip from crossed out to counted, one at a time, best last. */
export function TvSecondLook({ t, rows, cast }: { t: Dict; rows: SecondLook[]; cast: Cast }) {
  useEffect(() => {
    const ids = rows.map((r, i) => setTimeout(() => sound?.outcome(r.outcome, Math.min(r.tier, 4)), (FIRST + i * STEP) * 1000));
    return () => ids.forEach(clearTimeout);
  }, [rows]);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <Owl size={140} />
      <h2 className="tv-prompt" style={{ fontSize: 44 }}>{t.owl.title}</h2>
      <div className={`reveal-list${rows.length > 5 ? " dense" : ""}`}>
        {rows.map((r, i) => {
          const c = r.nickname ? cast.get(r.nickname) : undefined;
          return <Row key={i} t={t} row={r} delay={FIRST + i * STEP} avatar={c && <Critter kind={c.critter} color={c.color} size={56} />} />;
        })}
      </div>
    </div>
  );
}

/** Phone and solo: the same news in a small panel. */
export function SecondLookPanel({ t, rows }: { t: Dict; rows: SecondLook[] }) {
  if (!rows.length) return null;
  return (
    <motion.div className="panel" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={{ background: "#fff6dc" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Owl size={52} />
        <strong>{t.owl.title}</strong>
      </div>
      {rows.map((r, i) => (
        <div key={i} className="row">
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <RouteSign outcome={r.outcome} tier={r.tier} size={30} animate={false} />
            <span>
              <strong>{r.answer}</strong>
              <br />
              <span className="muted small">{r.outcome === "duplicate" ? t.owl.same : r.prompt ?? t.owl.counts}</span>
            </span>
          </span>
          <strong style={{ color: r.points ? tierColor(r.tier) : "var(--muted)", whiteSpace: "nowrap" }}>+{r.points} km</strong>
        </div>
      ))}
    </motion.div>
  );
}

function Row({ t, row: r, delay, avatar }: { t: Dict; row: SecondLook; delay: number; avatar?: React.ReactNode }) {
  const shown = { delay, type: "spring" as const, stiffness: 340, damping: 16 };
  return (
    <motion.div className="reveal-card" initial={{ opacity: 0, x: -60 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: delay - 0.6, duration: 0.35 }} style={{ borderColor: r.points ? tierColor(r.tier) : "var(--line)" }}>
      {avatar}
      <span className="muted" style={{ width: 110, flex: "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.nickname}</span>
      {/* the crossed-out answer they typed gives way to the accepted one */}
      <span style={{ flex: 1, minWidth: 0, display: "grid", fontSize: 27, fontWeight: 700, lineHeight: 1.15 }}>
        <span className="muted" style={{ gridArea: "2 / 1", fontSize: 16, fontWeight: 400 }}>{r.outcome === "duplicate" ? t.owl.same : r.tv ?? t.owl.counts}</span>
        <motion.span style={{ gridArea: "1 / 1", textDecoration: "line-through" }} initial={{ opacity: 0.5 }} animate={{ opacity: 0, y: -14 }} transition={{ delay, duration: 0.25 }}>{r.input}</motion.span>
        <motion.span style={{ gridArea: "1 / 1" }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={shown}>{r.answer}</motion.span>
      </span>
      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={shown}><RouteSign outcome={r.outcome} tier={r.tier} size={48} animate={false} /></motion.span>
      <motion.span className="display" style={{ width: 118, flex: "none", textAlign: "right", fontSize: 28, fontWeight: 650, color: r.points ? tierColor(r.tier) : "var(--muted)" }} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={shown}>+{r.points} km</motion.span>
    </motion.div>
  );
}
