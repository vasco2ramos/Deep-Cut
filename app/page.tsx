"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { CategoryIcon, RouteSign } from "@/components/icons";
import { Journey } from "@/components/Journey";
import { Logo } from "@/components/Logo";
import { api, getLang, setLang } from "@/lib/client";
import { LANGS, LANG_LABELS, T, TIER_POINTS, type Lang } from "@/lib/i18n";

const item = (i: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.05 + i * 0.06, duration: 0.35 },
});

// A looping demo trip for the hero: a few steps with a shortcut thrown in.
const DEMO = [
  { add: 25, tier: 2 },
  { add: 10, tier: 1 },
  { add: 100, tier: 5 },
  { add: 50, tier: 3 },
  { add: 75, tier: 4 },
  { add: 10, tier: 1 },
];

function useDemoTrip() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStep((s) => (s + 1) % (DEMO.length + 1)), 1900);
    return () => clearInterval(id);
  }, []);
  const score = DEMO.slice(0, step).reduce((a, d) => a + d.add, 0);
  return { score, tier: step ? DEMO[step - 1].tier : null };
}

export default function Home() {
  const [lang, setLangState] = useState<Lang>("en");
  const [cats, setCats] = useState<{ category: string; prompts: number }[]>([]);
  const demo = useDemoTrip();
  useEffect(() => {
    setLangState(getLang());
    api.categories().then(setCats).catch(() => {});
  }, []);
  const t = T[lang];

  function pick(l: Lang) {
    setLang(l);
    setLangState(l);
  }

  return (
    <>
      <motion.div {...item(0)}>
        <h1 style={{ margin: 0 }}><Logo size={56} animate /></h1>
        <p className="muted" style={{ marginTop: 14 }}>{t.tagline}</p>
      </motion.div>

      <motion.div {...item(1)} className="panel" style={{ padding: "8px 10px 4px" }}>
        <Journey score={demo.score} max={300} lastTier={demo.tier} labels={{ start: t.startLabel, finish: t.finish, shortcut: t.shortcut }} />
      </motion.div>

      <motion.div {...item(2)} className="langs">
        {LANGS.map((l) => (
          <button key={l} aria-pressed={l === lang} onClick={() => pick(l)}>{LANG_LABELS[l]}</button>
        ))}
      </motion.div>

      <motion.div {...item(3)} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <Link className="btn" href="/daily" style={{ fontSize: 19, padding: 18 }}>{t.todaysTrip} →</Link>
      </motion.div>

      <motion.div {...item(4)} className="panel">
        <div className="row">
          <strong style={{ whiteSpace: "nowrap", fontSize: 19 }}>{t.randomTrip}</strong>
          <span className="small muted" style={{ textAlign: "right" }}>{t.randomIntro}</span>
        </div>
        <div className="pills">
          <Link className="pill" href="/trip" style={{ textDecoration: "none", borderColor: "var(--text)" }}>
            🎲 {t.allCategories}
          </Link>
          {cats.map((c) => (
            <Link key={c.category} className="pill" href={`/trip?cat=${c.category}`} style={{ textDecoration: "none" }}>
              <CategoryIcon category={c.category} size={16} /> {t.categories[c.category] ?? c.category}
            </Link>
          ))}
        </div>
      </motion.div>

      <motion.div {...item(5)} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <Link className="btn dark" href="/host">📺 {t.partyHost}</Link>
        <Link className="btn ghost" href="/join">📱 {t.partyJoin}</Link>
      </motion.div>

      <motion.div {...item(6)} className="panel">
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
      </motion.div>
    </>
  );
}
