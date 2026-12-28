"use client";

import { tierColor } from "@/components/anim";
import { Critter } from "@/components/Critters";
import { RouteSign } from "@/components/icons";
import type { SecondLook } from "@/lib/client";
import type { Dict } from "@/lib/i18n";

/** The owl referee, tilting its head while it thinks. */
export function Owl({ size = 150, thinking = false }: { size?: number; thinking?: boolean }) {
  return (
    <div className={thinking ? "thinking" : "hop"}>
      <Critter kind="owl" color="#d23c2f" size={size} />
    </div>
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

/** Phone: the same news in a small panel. */
export function SecondLookPanel({ t, rows }: { t: Dict; rows: SecondLook[] }) {
  if (!rows.length) return null;
  return (
    <div className="panel rise" style={{ background: "#fff6dc" }}>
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
    </div>
  );
}
