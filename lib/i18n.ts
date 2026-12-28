export const LANGS = ["en", "pt", "it"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_LABELS: Record<Lang, string> = {
  en: "English",
  pt: "Português",
  it: "Italiano",
};

// Tier 1 (most common, 10 pts) .. tier 5 (rarest, 100 pts)
export const TIER_POINTS = [10, 25, 50, 75, 100];

export type Dict = {
  tagline: string;
  language: string;
  howItWorks: string;
  rules: string[];
  loading: string;
  answerPlaceholder: string;
  submit: string;
  countedAs: (name: string) => string;
  noMatch: string;
  late: string;
  nameTaken: string;
  roomFull: string;
  empty: string;
  home: string;
  tiers: string[];
  error: string;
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
  nextRound: (s: number) => string;
  finalScores: string;
  nobodySaid: (name: string) => string;
  yourName: string;
  roomCode: string;
  join: string;
  lookAtTv: string;
  lockedIn: (x: string) => string;
  roomNotFound: string;
  youPlaced: (rank: number, n: number) => string;
  scores: string;
  takesTheLead: (name: string) => string;
  madeItHome: (name: string) => string;
  lastWord: string;
  ways: string[]; // what each rarity looks like on the TV map
  startLabel: string;
  finish: string;
  outcomeTitle: Record<"no_match" | "late" | "empty" | "duplicate", string>;
  finale: string;
  seeFinale: (s: number) => string;
  awards: string;
  award: Record<"deep" | "shortcuts" | "steady" | "herd" | "lost", { title: string; line: (n: number) => string }>;
  bestAnswer: string;
  playAgain: string;
  owl: { checking: string; title: string; counts: string; same: string };
  pickAnimal: string;
  skipWait: string;
  remove: (name: string) => string;
  leave: string;
  removed: string;
  stats: { deep: string; shortcuts: string; dupes: string; misses: string };
  youAre: (animal: string) => string;
};

export const T: Record<Lang, Dict> = {
  en: {
    tagline: "Get through the woods to Grandma's house. Obvious answers keep to the main road. Rare ones cut through the forest.",
    language: "Language",
    howItWorks: "How it works",
    rules: [
      "Open the game on a TV or laptop. Everyone plays from their phone, in their own language.",
      "Every correct answer moves you along. Rarer answers are shortcuts that cover more ground.",
      "Small typos are fine.",
    ],
    loading: "Loading…",
    answerPlaceholder: "Type your answer",
    submit: "Submit",
    countedAs: (name) => `Counted as: ${name}`,
    noMatch: "Not on our list.",
    late: "Time's up.",
    nameTaken: "Someone in this room already has that name.",
    roomFull: "This room is full.",
    empty: "No answer.",
    home: "Home",
    tiers: ["Main Road", "Country Lane", "Forest Trail", "Hidden Path", "Deep Cut"],
    error: "Something went wrong.",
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
    nextRound: (s) => `Next round in ${s}s`,
    finalScores: "Final scores",
    nobodySaid: (name) => `Nobody said: ${name}`,
    yourName: "Your name",
    roomCode: "Room code",
    join: "Join",
    lookAtTv: "Look at the TV",
    lockedIn: (x) => `Locked in: ${x}`,
    roomNotFound: "Room not found. Check the code on the TV.",
    youPlaced: (rank, n) => `You placed ${rank} of ${n}`,
    scores: "Scores",
    takesTheLead: (n) => `${n} takes the lead!`,
    madeItHome: (n) => `${n} made it to Grandma's!`,
    lastWord: "Almost home! But the owl has the last word…",
    ways: ["Slow and steady on the main road", "Trotting down the country lane", "A trail behind the trees!", "Someone found a bridge!", "Deep cut! A tunnel under the hills"],
    startLabel: "Home",
    finish: "Grandma's",
    outcomeTitle: { no_match: "Lost in the woods", late: "Nightfall", empty: "Fell asleep", duplicate: "Same path" },
    finale: "Grandma's house!",
    seeFinale: (s) => `Final results in ${s}s`,
    awards: "Awards",
    award: {
      deep: { title: "Deepest cutter", line: (n) => `${n} deep cut${n === 1 ? "" : "s"}` },
      shortcuts: { title: "Trailblazer", line: (n) => `${n} shortcut${n === 1 ? "" : "s"}` },
      steady: { title: "Steady paws", line: (n) => `scored in ${n} rounds` },
      herd: { title: "Follows the herd", line: (n) => `${n} same answer${n === 1 ? "" : "s"} as someone else` },
      lost: { title: "Lost in the woods", line: (n) => `${n} round${n === 1 ? "" : "s"} wandering` },
    },
    bestAnswer: "Best answer",
    playAgain: "Play again",
    owl: { checking: "The owl is checking the answers we didn't know…", title: "The owl took a second look", counts: "It counts!", same: "Right, but someone else said it too" },
    pickAnimal: "Pick your animal",
    skipWait: "Don't wait, reveal now",
    remove: (n) => `Remove ${n}`,
    leave: "Leave game",
    removed: "You're out of the game. Join again any time, your score is kept.",
    stats: { deep: "Deep cuts", shortcuts: "Shortcuts", dupes: "Same path", misses: "Lost" },
    youAre: (a) => `You're the ${a}`,
  },
  pt: {
    tagline: "Atravessa a floresta até à casa da avó. Respostas óbvias seguem pela estrada principal. As raras cortam pelo bosque.",
    language: "Idioma",
    howItWorks: "Como funciona",
    rules: [
      "Abre o jogo numa TV ou num portátil. Cada um joga no seu telemóvel, na sua língua.",
      "Cada resposta certa faz-te avançar. As mais raras são atalhos e levam-te mais longe.",
      "Pequenos erros de escrita são aceites.",
    ],
    loading: "A carregar…",
    answerPlaceholder: "Escreve a tua resposta",
    submit: "Responder",
    countedAs: (name) => `Contou como: ${name}`,
    noMatch: "Não está na nossa lista.",
    late: "Acabou o tempo.",
    nameTaken: "Já há alguém nesta sala com esse nome.",
    roomFull: "Esta sala está cheia.",
    empty: "Sem resposta.",
    home: "Início",
    tiers: ["Estrada Principal", "Caminho Rural", "Trilho da Floresta", "Atalho Escondido", "Deep Cut"],
    error: "Algo correu mal.",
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
    nextRound: (s) => `Próxima ronda em ${s}s`,
    finalScores: "Pontuação final",
    nobodySaid: (name) => `Ninguém disse: ${name}`,
    yourName: "O teu nome",
    roomCode: "Código da sala",
    join: "Entrar",
    lookAtTv: "Olha para a TV",
    lockedIn: (x) => `Resposta: ${x}`,
    roomNotFound: "Sala não encontrada. Confirma o código na TV.",
    youPlaced: (rank, n) => `Ficaste em ${rank}.º de ${n}`,
    scores: "Pontuação",
    takesTheLead: (n) => `${n} passa para a frente!`,
    madeItHome: (n) => `${n} chegou a casa da avó!`,
    lastWord: "Quase em casa! Mas a coruja tem a última palavra…",
    ways: ["Devagar e sempre pela estrada", "A trote pelo caminho rural", "Um trilho por trás das árvores!", "Alguém encontrou uma ponte!", "Deep cut! Um túnel por baixo dos montes"],
    startLabel: "Casa",
    finish: "Avó",
    outcomeTitle: { no_match: "Perdido na floresta", late: "Caiu a noite", empty: "Adormeceu", duplicate: "Mesmo caminho" },
    finale: "Casa da avó!",
    seeFinale: (s) => `Resultados finais em ${s}s`,
    awards: "Prémios",
    award: {
      deep: { title: "Rei dos atalhos", line: (n) => `${n} deep cut${n === 1 ? "" : "s"}` },
      shortcuts: { title: "Desbravador", line: (n) => `${n} atalho${n === 1 ? "" : "s"}` },
      steady: { title: "Passo certo", line: (n) => `pontuou em ${n} rondas` },
      herd: { title: "Vai com a manada", line: (n) => `${n} resposta${n === 1 ? "" : "s"} repetida${n === 1 ? "" : "s"}` },
      lost: { title: "Perdido na floresta", line: (n) => `${n} ronda${n === 1 ? "" : "s"} às voltas` },
    },
    bestAnswer: "Melhor resposta",
    playAgain: "Jogar outra vez",
    owl: { checking: "A coruja está a verificar as respostas que não conhecíamos…", title: "A coruja reviu as respostas", counts: "Conta!", same: "Certo, mas alguém disse o mesmo" },
    pickAnimal: "Escolhe o teu animal",
    skipWait: "Não esperar, revelar já",
    remove: (n) => `Remover ${n}`,
    leave: "Sair do jogo",
    removed: "Saíste do jogo. Podes voltar a entrar, a tua pontuação fica guardada.",
    stats: { deep: "Deep cuts", shortcuts: "Atalhos", dupes: "Repetidas", misses: "Perdido" },
    youAre: (a) => `És: ${a}`,
  },
  it: {
    tagline: "Attraversa il bosco fino alla casa della nonna. Le risposte ovvie restano sulla strada maestra. Quelle rare tagliano per il bosco.",
    language: "Lingua",
    howItWorks: "Come funziona",
    rules: [
      "Apri il gioco su una TV o un portatile. Ognuno gioca dal proprio telefono, nella propria lingua.",
      "Ogni risposta giusta ti fa avanzare. Quelle più rare sono scorciatoie e ti portano più lontano.",
      "Piccoli errori di battitura vanno bene.",
    ],
    loading: "Caricamento…",
    answerPlaceholder: "Scrivi la tua risposta",
    submit: "Invia",
    countedAs: (name) => `Contata come: ${name}`,
    noMatch: "Non è nella nostra lista.",
    late: "Tempo scaduto.",
    nameTaken: "Qualcuno in questa stanza ha già questo nome.",
    roomFull: "Questa stanza è piena.",
    empty: "Nessuna risposta.",
    home: "Home",
    tiers: ["Strada Maestra", "Viottolo", "Sentiero nel Bosco", "Passaggio Segreto", "Deep Cut"],
    error: "Qualcosa è andato storto.",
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
    nextRound: (s) => `Prossimo round tra ${s}s`,
    finalScores: "Classifica finale",
    nobodySaid: (name) => `Nessuno ha detto: ${name}`,
    yourName: "Il tuo nome",
    roomCode: "Codice stanza",
    join: "Entra",
    lookAtTv: "Guarda la TV",
    lockedIn: (x) => `Risposta: ${x}`,
    roomNotFound: "Stanza non trovata. Controlla il codice sulla TV.",
    youPlaced: (rank, n) => `Sei arrivato ${rank}° su ${n}`,
    scores: "Punteggi",
    takesTheLead: (n) => `${n} passa in testa!`,
    madeItHome: (n) => `${n} a casa della nonna!`,
    lastWord: "Quasi a casa! Ma l'ultima parola spetta al gufo…",
    ways: ["Piano piano sulla strada maestra", "Al trotto sul viottolo", "Un sentiero dietro gli alberi!", "Qualcuno ha trovato un ponte!", "Deep cut! Un tunnel sotto le colline"],
    startLabel: "Casa",
    finish: "Nonna",
    outcomeTitle: { no_match: "Perso nel bosco", late: "È calata la notte", empty: "Si è addormentato", duplicate: "Stesso sentiero" },
    finale: "Dalla nonna!",
    seeFinale: (s) => `Risultati finali tra ${s}s`,
    awards: "Premi",
    award: {
      deep: { title: "Re delle scorciatoie", line: (n) => `${n} deep cut` },
      shortcuts: { title: "Esploratore", line: (n) => `${n} scorciatoi${n === 1 ? "a" : "e"}` },
      steady: { title: "Passo sicuro", line: (n) => `a segno in ${n} round` },
      herd: { title: "Segue il gregge", line: (n) => `${n} rispost${n === 1 ? "a uguale" : "e uguali"} a qualcun altro` },
      lost: { title: "Perso nel bosco", line: (n) => `${n} round a vagare` },
    },
    bestAnswer: "Risposta migliore",
    playAgain: "Gioca ancora",
    owl: { checking: "Il gufo controlla le risposte che non conoscevamo…", title: "Il gufo ha ricontrollato", counts: "Vale!", same: "Giusto, ma l'ha detto anche qualcun altro" },
    pickAnimal: "Scegli il tuo animale",
    skipWait: "Non aspettare, rivela ora",
    remove: (n) => `Rimuovi ${n}`,
    leave: "Esci dal gioco",
    removed: "Sei fuori dal gioco. Puoi rientrare quando vuoi, il punteggio resta.",
    stats: { deep: "Deep cut", shortcuts: "Scorciatoie", dupes: "Doppioni", misses: "Perso" },
    youAre: (a) => `Sei: ${a}`,
  },
};

export function isLang(v: unknown): v is Lang {
  return typeof v === "string" && (LANGS as readonly string[]).includes(v);
}
