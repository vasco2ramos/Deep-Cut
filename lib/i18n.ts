export const LANGS = ["en", "pt", "it"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_LABELS: Record<Lang, string> = {
  en: "English",
  pt: "Português",
  it: "Italiano",
};

// Tier 1 (most common, 10 pts) .. tier 5 (rarest, 100 pts)
export const TIER_POINTS = [10, 25, 50, 75, 100];

type Dict = {
  tagline: string;
  playDaily: string;
  party: string;
  comingSoon: string;
  language: string;
  howItWorks: string;
  rules: string[];
  loading: string;
  ready: (n: number, total: number) => string;
  start: string;
  answerPlaceholder: string;
  submit: string;
  secondsLeft: (s: number) => string;
  countedAs: (name: string) => string;
  noMatch: string;
  late: string;
  empty: string;
  deepCutExample: (name: string) => string;
  next: string;
  seeResults: string;
  yourScore: string;
  doneToday: string;
  share: string;
  copied: string;
  home: string;
  tiers: string[];
  error: string;
  retry: string;
};

export const T: Record<Lang, Dict> = {
  en: {
    tagline: "Every answer counts. The rare ones count more.",
    playDaily: "Play today's 7",
    party: "Party mode (TV)",
    comingSoon: "coming soon",
    language: "Language",
    howItWorks: "How it works",
    rules: [
      "7 prompts a day, 25 seconds each.",
      "Any correct answer scores. Rarer answers score more.",
      "Small typos are fine.",
    ],
    loading: "Loading…",
    ready: (n, total) => `Prompt ${n} of ${total}`,
    start: "Show the prompt",
    answerPlaceholder: "Type your answer",
    submit: "Submit",
    secondsLeft: (s) => `${s}s`,
    countedAs: (name) => `Counted as: ${name}`,
    noMatch: "Not on our list.",
    late: "Time's up.",
    empty: "No answer.",
    deepCutExample: (name) => `A deep cut for this one: ${name}`,
    next: "Next",
    seeResults: "See results",
    yourScore: "Your score",
    doneToday: "You've played today. Come back tomorrow for a new set.",
    share: "Copy result",
    copied: "Copied",
    home: "Home",
    tiers: ["Chart Topper", "Radio Hit", "Album Track", "B-Side", "Deep Cut"],
    error: "Something went wrong.",
    retry: "Try again",
  },
  pt: {
    tagline: "Todas as respostas contam. As raras contam mais.",
    playDaily: "Jogar os 7 de hoje",
    party: "Modo festa (TV)",
    comingSoon: "em breve",
    language: "Idioma",
    howItWorks: "Como funciona",
    rules: [
      "7 perguntas por dia, 25 segundos cada.",
      "Qualquer resposta certa pontua. As mais raras valem mais.",
      "Pequenos erros de escrita são aceites.",
    ],
    loading: "A carregar…",
    ready: (n, total) => `Pergunta ${n} de ${total}`,
    start: "Mostrar a pergunta",
    answerPlaceholder: "Escreve a tua resposta",
    submit: "Responder",
    secondsLeft: (s) => `${s}s`,
    countedAs: (name) => `Contou como: ${name}`,
    noMatch: "Não está na nossa lista.",
    late: "Acabou o tempo.",
    empty: "Sem resposta.",
    deepCutExample: (name) => `Uma resposta rara para esta: ${name}`,
    next: "Seguinte",
    seeResults: "Ver resultados",
    yourScore: "A tua pontuação",
    doneToday: "Já jogaste hoje. Volta amanhã para um novo conjunto.",
    share: "Copiar resultado",
    copied: "Copiado",
    home: "Início",
    tiers: ["Número 1", "Êxito da Rádio", "Faixa do Álbum", "Lado B", "Deep Cut"],
    error: "Algo correu mal.",
    retry: "Tentar outra vez",
  },
  it: {
    tagline: "Ogni risposta conta. Quelle rare contano di più.",
    playDaily: "Gioca i 7 di oggi",
    party: "Modalità festa (TV)",
    comingSoon: "in arrivo",
    language: "Lingua",
    howItWorks: "Come funziona",
    rules: [
      "7 domande al giorno, 25 secondi ciascuna.",
      "Ogni risposta giusta fa punti. Quelle più rare valgono di più.",
      "Piccoli errori di battitura vanno bene.",
    ],
    loading: "Caricamento…",
    ready: (n, total) => `Domanda ${n} di ${total}`,
    start: "Mostra la domanda",
    answerPlaceholder: "Scrivi la tua risposta",
    submit: "Invia",
    secondsLeft: (s) => `${s}s`,
    countedAs: (name) => `Contata come: ${name}`,
    noMatch: "Non è nella nostra lista.",
    late: "Tempo scaduto.",
    empty: "Nessuna risposta.",
    deepCutExample: (name) => `Una risposta rara per questa: ${name}`,
    next: "Avanti",
    seeResults: "Vedi i risultati",
    yourScore: "Il tuo punteggio",
    doneToday: "Hai già giocato oggi. Torna domani per un nuovo set.",
    share: "Copia il risultato",
    copied: "Copiato",
    home: "Home",
    tiers: ["Numero 1", "Hit Radiofonico", "Traccia dell'Album", "Lato B", "Deep Cut"],
    error: "Qualcosa è andato storto.",
    retry: "Riprova",
  },
};

export function isLang(v: unknown): v is Lang {
  return typeof v === "string" && (LANGS as readonly string[]).includes(v);
}
