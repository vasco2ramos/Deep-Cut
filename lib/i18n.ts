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
  rarityCaption: (n: number, total: number) => string;
  partyHost: string;
  partyJoin: string;
  hostIntro: string;
  rounds: string;
  createRoom: string;
  joinAt: string;
  waitingPlayers: string;
  startGame: string;
  round: (n: number, total: number) => string;
  answered: (a: number, n: number) => string;
  revealNow: string;
  nextRound: (s: number) => string;
  finalScores: string;
  newGame: string;
  duplicate: string;
  nobodySaid: (name: string) => string;
  yourName: string;
  roomCode: string;
  join: string;
  lookAtTv: string;
  lockedIn: (x: string) => string;
  roomNotFound: string;
  youPlaced: (rank: number, n: number) => string;
  scores: string;
  todaysTrip: string;
  randomTrip: string;
  randomIntro: string;
  allCategories: string;
  categories: Record<string, string>;
  km: (n: number) => string;
  traveled: (n: number, max: number) => string;
  startLabel: string;
  finish: string;
  shortcut: string;
  outcomeTitle: Record<"no_match" | "late" | "empty" | "duplicate", string>;
  anotherTrip: string;
};

export const T: Record<Lang, Dict> = {
  en: {
    tagline: "Get from A to B. Obvious answers take the main road. Rare ones are shortcuts.",
    playDaily: "Play today's 7",
    party: "Party mode (TV)",
    comingSoon: "TV + phones",
    language: "Language",
    howItWorks: "How it works",
    rules: [
      "7 prompts a day, 25 seconds each.",
      "Every correct answer moves you along. Rarer answers are shortcuts that cover more ground.",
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
    tiers: ["Main Road", "Side Street", "Back Alley", "Secret Path", "Deep Cut"],
    error: "Something went wrong.",
    retry: "Try again",
    rarityCaption: (n, total) => `${n} of ${total} accepted answers are in this tier`,
    partyHost: "Host on this screen (TV)",
    partyJoin: "Join a game",
    hostIntro: "Put this screen on the TV. Everyone joins from their phone and answers in their own language.",
    rounds: "Rounds",
    createRoom: "Create room",
    joinAt: "Join on your phone",
    waitingPlayers: "Waiting for players…",
    startGame: "Start game",
    round: (n, total) => `Round ${n} of ${total}`,
    answered: (a, n) => `${a} of ${n} answered`,
    revealNow: "Reveal now",
    nextRound: (s) => `Next round in ${s}s`,
    finalScores: "Final scores",
    newGame: "New game",
    duplicate: "Duplicate",
    nobodySaid: (name) => `Nobody said: ${name}`,
    yourName: "Your name",
    roomCode: "Room code",
    join: "Join",
    lookAtTv: "Look at the TV",
    lockedIn: (x) => `Locked in: ${x}`,
    roomNotFound: "Room not found. Check the code on the TV.",
    youPlaced: (rank, n) => `You placed ${rank} of ${n}`,
    scores: "Scores",
    todaysTrip: "Today's trip",
    randomTrip: "Random trip",
    randomIntro: "7 random prompts, as many trips as you like",
    allCategories: "Everything",
    categories: { geography: "Geography", capitals: "Capitals", elements: "Elements", planets: "Space", zodiac: "Zodiac", greek: "Greek letters", languages: "Languages", olympic_sports: "Sport" },
    km: (n) => `${n} km`,
    traveled: (n, max) => `${n} of ${max} km`,
    startLabel: "Start",
    finish: "Finish",
    shortcut: "Shortcut!",
    outcomeTitle: { no_match: "Dead end", late: "Missed the train", empty: "Stalled", duplicate: "Traffic jam" },
    anotherTrip: "Another trip",
  },
  pt: {
    tagline: "Vai de A a B. Respostas óbvias seguem pela estrada principal. As raras são atalhos.",
    playDaily: "Jogar os 7 de hoje",
    party: "Modo festa (TV)",
    comingSoon: "TV + telemóveis",
    language: "Idioma",
    howItWorks: "Como funciona",
    rules: [
      "7 perguntas por dia, 25 segundos cada.",
      "Cada resposta certa faz-te avançar. As mais raras são atalhos e levam-te mais longe.",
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
    tiers: ["Estrada Principal", "Rua Lateral", "Travessa", "Atalho Secreto", "Deep Cut"],
    error: "Algo correu mal.",
    retry: "Tentar outra vez",
    rarityCaption: (n, total) => `${n} de ${total} respostas aceites estão neste nível`,
    partyHost: "Organizar neste ecrã (TV)",
    partyJoin: "Entrar num jogo",
    hostIntro: "Põe este ecrã na TV. Todos entram pelo telemóvel e respondem na sua língua.",
    rounds: "Rondas",
    createRoom: "Criar sala",
    joinAt: "Entra pelo telemóvel",
    waitingPlayers: "À espera de jogadores…",
    startGame: "Começar",
    round: (n, total) => `Ronda ${n} de ${total}`,
    answered: (a, n) => `${a} de ${n} responderam`,
    revealNow: "Revelar já",
    nextRound: (s) => `Próxima ronda em ${s}s`,
    finalScores: "Pontuação final",
    newGame: "Novo jogo",
    duplicate: "Repetida",
    nobodySaid: (name) => `Ninguém disse: ${name}`,
    yourName: "O teu nome",
    roomCode: "Código da sala",
    join: "Entrar",
    lookAtTv: "Olha para a TV",
    lockedIn: (x) => `Resposta: ${x}`,
    roomNotFound: "Sala não encontrada. Confirma o código na TV.",
    youPlaced: (rank, n) => `Ficaste em ${rank}.º de ${n}`,
    scores: "Pontuação",
    todaysTrip: "Viagem de hoje",
    randomTrip: "Viagem aleatória",
    randomIntro: "7 perguntas ao acaso, quantas viagens quiseres",
    allCategories: "Tudo",
    categories: { geography: "Geografia", capitals: "Capitais", elements: "Elementos", planets: "Espaço", zodiac: "Zodíaco", greek: "Letras gregas", languages: "Línguas", olympic_sports: "Desporto" },
    km: (n) => `${n} km`,
    traveled: (n, max) => `${n} de ${max} km`,
    startLabel: "Partida",
    finish: "Chegada",
    shortcut: "Atalho!",
    outcomeTitle: { no_match: "Beco sem saída", late: "Perdeste o comboio", empty: "Ficaste parado", duplicate: "Engarrafamento" },
    anotherTrip: "Outra viagem",
  },
  it: {
    tagline: "Vai da A a B. Le risposte ovvie prendono la strada principale. Quelle rare sono scorciatoie.",
    playDaily: "Gioca i 7 di oggi",
    party: "Modalità festa (TV)",
    comingSoon: "TV + telefoni",
    language: "Lingua",
    howItWorks: "Come funziona",
    rules: [
      "7 domande al giorno, 25 secondi ciascuna.",
      "Ogni risposta giusta ti fa avanzare. Quelle più rare sono scorciatoie e ti portano più lontano.",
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
    tiers: ["Strada Principale", "Via Laterale", "Stradina", "Sentiero Segreto", "Deep Cut"],
    error: "Qualcosa è andato storto.",
    retry: "Riprova",
    rarityCaption: (n, total) => `${n} su ${total} risposte accettate sono in questo livello`,
    partyHost: "Ospita su questo schermo (TV)",
    partyJoin: "Entra in una partita",
    hostIntro: "Metti questo schermo sulla TV. Tutti entrano dal telefono e rispondono nella propria lingua.",
    rounds: "Round",
    createRoom: "Crea stanza",
    joinAt: "Entra dal telefono",
    waitingPlayers: "In attesa dei giocatori…",
    startGame: "Inizia",
    round: (n, total) => `Round ${n} di ${total}`,
    answered: (a, n) => `${a} su ${n} hanno risposto`,
    revealNow: "Rivela ora",
    nextRound: (s) => `Prossimo round tra ${s}s`,
    finalScores: "Classifica finale",
    newGame: "Nuova partita",
    duplicate: "Doppione",
    nobodySaid: (name) => `Nessuno ha detto: ${name}`,
    yourName: "Il tuo nome",
    roomCode: "Codice stanza",
    join: "Entra",
    lookAtTv: "Guarda la TV",
    lockedIn: (x) => `Risposta: ${x}`,
    roomNotFound: "Stanza non trovata. Controlla il codice sulla TV.",
    youPlaced: (rank, n) => `Sei arrivato ${rank}° su ${n}`,
    scores: "Punteggi",
    todaysTrip: "Viaggio di oggi",
    randomTrip: "Viaggio a caso",
    randomIntro: "7 domande a caso, tutti i viaggi che vuoi",
    allCategories: "Tutto",
    categories: { geography: "Geografia", capitals: "Capitali", elements: "Elementi", planets: "Spazio", zodiac: "Zodiaco", greek: "Lettere greche", languages: "Lingue", olympic_sports: "Sport" },
    km: (n) => `${n} km`,
    traveled: (n, max) => `${n} di ${max} km`,
    startLabel: "Partenza",
    finish: "Arrivo",
    shortcut: "Scorciatoia!",
    outcomeTitle: { no_match: "Vicolo cieco", late: "Hai perso il treno", empty: "Sei rimasto fermo", duplicate: "Ingorgo" },
    anotherTrip: "Un altro viaggio",
  },
};

export function isLang(v: unknown): v is Lang {
  return typeof v === "string" && (LANGS as readonly string[]).includes(v);
}
