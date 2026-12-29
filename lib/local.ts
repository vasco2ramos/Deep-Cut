import { isLang, type Lang } from "./i18n";

/** What this browser remembers. Kept apart from the game's client, so the home page needn't load that. */
export function store(key: string, value?: string): string | null {
  try {
    if (value !== undefined) localStorage.setItem(key, value);
    return localStorage.getItem(key);
  } catch {
    return value ?? null;
  }
}

/** Guest identity: a random id kept in this browser. */
export function playerId(): string {
  return store("dc.player") ?? store("dc.player", crypto.randomUUID())!;
}

export function getLang(): Lang {
  const saved = store("dc.lang");
  if (isLang(saved)) return saved;
  const nav = typeof navigator !== "undefined" ? navigator.language.slice(0, 2) : "en";
  return isLang(nav) ? nav : "en";
}

/** Tells the browser which language is on screen, so it has no reason to offer a translation. */
export function speak(lang: Lang) {
  document.documentElement.lang = lang;
}

export function setLang(lang: Lang) {
  store("dc.lang", lang);
}
