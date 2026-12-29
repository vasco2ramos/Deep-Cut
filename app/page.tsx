"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HomeRace } from "@/components/HomeRace";
import { RouteSign } from "@/components/icons";
import { Logo } from "@/components/Logo";
import { LANGS, LANG_LABELS, T, TIER_POINTS, type Lang } from "@/lib/i18n";
import { getLang, setLang, speak } from "@/lib/local";

const after = (i: number) => ({ animationDelay: `${0.05 + i * 0.06}s` });

export default function Home() {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => setLangState(getLang()), []);
  useEffect(() => speak(lang), [lang]);
  const t = T[lang];

  function pick(l: Lang) {
    setLang(l);
    setLangState(l);
  }

  return (
    <>
      <div className="rise" style={after(0)}>
        <h1 style={{ margin: 0 }}><Logo size={56} animate /></h1>
        <p className="muted" style={{ marginTop: 14 }}>{t.tagline}</p>
      </div>

      <div className="rise" style={after(1)}><HomeRace /></div>

      <div className="langs rise" style={after(2)}>
        {LANGS.map((l) => (
          <button key={l} aria-pressed={l === lang} onClick={() => pick(l)}>{LANG_LABELS[l]}</button>
        ))}
      </div>

      <div className="rise" style={{ ...after(3), display: "flex", flexDirection: "column", gap: 12 }}>
        <Link className="btn" href="/join" style={{ fontSize: 20, padding: 18 }}>📱 {t.partyJoin}</Link>
        <Link className="btn dark" href="/host" style={{ fontSize: 20, padding: 18 }}>📺 {t.partyHost}</Link>
      </div>

      <div className="panel rise" style={after(4)}>
        <strong>{t.howItWorks}</strong>
        {t.rules.map((r) => (
          <p key={r} className="muted small">{r}</p>
        ))}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, textAlign: "center" }}>
          {t.tiers.map((name, i) => (
            <div key={name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <RouteSign outcome="scored" tier={i + 1} size={40} />
              <span style={{ fontSize: 11, fontWeight: 800, lineHeight: 1.1 }}>{name}</span>
              <span className="muted" style={{ fontSize: 11 }}>{TIER_POINTS[i]} km</span>
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, textAlign: "center", marginTop: 4 }}>
          {(["no_match", "duplicate", "late", "empty"] as const).map((o) => (
            <div key={o} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <RouteSign outcome={o} size={30} />
              <span className="muted" style={{ fontSize: 11, lineHeight: 1.1 }}>{t.outcomeTitle[o]}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
