"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Vinyl } from "@/components/anim";
import { getLang, setLang } from "@/lib/client";
import { LANGS, LANG_LABELS, T, type Lang } from "@/lib/i18n";

const item = (i: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.1 + i * 0.07, duration: 0.35 },
});

export default function Home() {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => setLangState(getLang()), []);
  const t = T[lang];

  function pick(l: Lang) {
    setLang(l);
    setLangState(l);
  }

  return (
    <>
      <motion.div {...item(0)} style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Vinyl size={64} />
        <h1>Deep Cut</h1>
      </motion.div>
      <motion.p {...item(1)} className="muted">{t.tagline}</motion.p>

      <motion.div {...item(2)} className="panel">
        <span className="small muted">{t.language}</span>
        <div className="langs">
          {LANGS.map((l) => (
            <button key={l} aria-pressed={l === lang} onClick={() => pick(l)}>
              {LANG_LABELS[l]}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div {...item(3)} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <Link className="btn" href="/daily">{t.playDaily}</Link>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <Link className="btn ghost" href="/host">{t.partyHost}</Link>
          <Link className="btn ghost" href="/join">{t.partyJoin}</Link>
        </div>
      </motion.div>

      <motion.div {...item(4)} className="panel">
        <strong>{t.howItWorks}</strong>
        {t.rules.map((r) => (
          <p key={r} className="muted">{r}</p>
        ))}
        <div className="row small" style={{ flexWrap: "wrap", justifyContent: "flex-start" }}>
          {t.tiers.map((name, i) => (
            <motion.span
              key={name}
              className={`tier tier-${i + 1}`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5 + i * 0.08, type: "spring", stiffness: 400, damping: 18 }}
            >
              {name}
            </motion.span>
          ))}
        </div>
      </motion.div>
    </>
  );
}
