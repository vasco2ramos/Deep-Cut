"use client";

import { motion } from "motion/react";
import { tierColor } from "@/components/anim";
import { Critter } from "@/components/Critters";
import { RouteSign } from "@/components/icons";
import type { SecondLook } from "@/lib/client";
import type { T, Lang } from "@/lib/i18n";

type Dict = (typeof T)[Lang];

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
