"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getLang, setLang } from "@/lib/client";
import { LANGS, LANG_LABELS, T, type Lang } from "@/lib/i18n";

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
      <h1>Deep Cut</h1>
      <p className="muted">{t.tagline}</p>

      <div className="panel">
        <span className="small muted">{t.language}</span>
        <div className="langs">
          {LANGS.map((l) => (
            <button key={l} aria-pressed={l === lang} onClick={() => pick(l)}>
              {LANG_LABELS[l]}
            </button>
          ))}
        </div>
      </div>

      <Link className="btn" href="/daily">{t.playDaily}</Link>
      <button className="ghost" disabled>
        {t.party} · {t.comingSoon}
      </button>

      <div className="panel">
        <strong>{t.howItWorks}</strong>
        {t.rules.map((r) => (
          <p key={r} className="muted">{r}</p>
        ))}
        <div className="row small" style={{ flexWrap: "wrap", justifyContent: "flex-start" }}>
          {t.tiers.map((name, i) => (
            <span key={name} className={`tier tier-${i + 1}`}>{name}</span>
          ))}
        </div>
      </div>
    </>
  );
}
