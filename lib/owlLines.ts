import type { Lang } from "./i18n";

/** What the owl says on its show. {name} is the player, {answer} what they typed. */
type Lines = {
  title: string;
  intro: (n: number) => string;
  tease: string[];
  hold: string;
  fake: string;
  butWait: string;
  fakeYes: string;
  oops: string;
  yes: string[];
  deep: string[];
  no: string[];
  twins: string;
  quick: string;
  outro: string;
  stampYes: string;
  stampNo: string;
  stampTwin: string;
  climbs: (from: number, to: number) => string;
  skip: string;
  and: string;
};

export const OWL: Record<Lang, Lines> = {
  en: {
    title: "The Owl's Verdict",
    intro: (n) => (n === 1 ? "One answer nobody could place. One very nervous animal." : `${n} answers nobody could place. Somebody's getting paid. Somebody's going home on foot.`),
    tease: [
      "{name} looked me in the eye and said “{answer}”.",
      "“{answer}”. {name} wrote that. On purpose.",
      "I've read every book in this forest. “{answer}”, {name}?",
      "{name} went with “{answer}”. Bold. Let's see.",
      "My beak dropped at this one. “{answer}”.",
      "{name}, darling, “{answer}”. Do you want to tell them or shall I?",
    ],
    hold: "The verdict is…",
    fake: "It's a no. I'm so sorry, it's…",
    butWait: "…WAIT. It's a YES!",
    fakeYes: "YES! It counts! Congratulations! Oh, I'm so…",
    oops: "…hang on. Wrong page. It's a NO.",
    yes: ["It's REAL! Pay the animal!", "Correct! I had to look it up. Twice.", "Yes! Who IS this creature?", "It counts! Apologise to {name}, everyone.", "Oh, that's good. That's very good."],
    deep: ["A DEEP CUT! Nobody knows this! NOBODY!", "Hoot! A deep cut! I've got feathers standing up!"],
    no: [
      "That is not a thing. Goodbye, {name}.",
      "No. No, no, no. Trapdoor.",
      "I admired the confidence. That's all I admired.",
      "Somewhere, a teacher just started crying.",
      "It's a beautiful answer. To another question.",
      "Mind the gap, {name}.",
      "We asked the whole forest. The forest laughed.",
    ],
    twins: "It's right! But you BOTH said it. So nobody gets anything.",
    quick: "Time for the quick ones. No. No. And no.",
    outro: "That's the show! Off to Grandma's!",
    stampYes: "It counts!",
    stampNo: "Nope!",
    stampTwin: "Same answer!",
    climbs: (from, to) => `Up from ${from} to ${to}!`,
    skip: "Skip the show",
    and: "and",
  },
  pt: {
    title: "O Veredito da Coruja",
    intro: (n) => (n === 1 ? "Uma resposta que ninguém conhecia. Um animal muito nervoso." : `${n} respostas que ninguém conhecia. Alguém vai receber. Alguém vai para casa a pé.`),
    tease: [
      "{name} olhou-me nos olhos e disse “{answer}”.",
      "“{answer}”. Foi {name} que escreveu isto. De propósito.",
      "Já li todos os livros desta floresta. “{answer}”, {name}?",
      "{name} foi com “{answer}”. Que coragem. Vamos ver.",
      "Até me caiu o bico. “{answer}”.",
      "{name}, meu amor, “{answer}”. Contas tu ou conto eu?",
    ],
    hold: "O veredito é…",
    fake: "É um não. Lamento imenso, é…",
    butWait: "…ESPERA. É um SIM!",
    fakeYes: "SIM! Conta! Muitos parabéns! Ai, estou tão…",
    oops: "…esperem. Página errada. É um NÃO.",
    yes: ["EXISTE! Paguem ao animal!", "Certo! Tive de ir ver. Duas vezes.", "Sim! Mas quem É esta criatura?", "Conta! Peçam desculpa a {name}, todos.", "Ai, que boa. Que boa resposta."],
    deep: ["UM DEEP CUT! Ninguém sabe isto! NINGUÉM!", "Uh-uh! Um deep cut! Até fiquei com as penas em pé!"],
    no: [
      "Isso não existe. Adeus, {name}.",
      "Não. Não, não e não. Alçapão.",
      "Admirei a confiança. Mais nada.",
      "Algures, um professor começou a chorar.",
      "É uma bela resposta. Para outra pergunta.",
      "Cuidado com o degrau, {name}.",
      "Perguntámos à floresta toda. A floresta riu-se.",
    ],
    twins: "Está certo! Mas disseram OS DOIS o mesmo. Ninguém leva nada.",
    quick: "Agora, as rápidas. Não. Não. E não.",
    outro: "E é tudo! Vamos para casa da avó!",
    stampYes: "Conta!",
    stampNo: "Nem pensar!",
    stampTwin: "Repetida!",
    climbs: (from, to) => `Sobe do ${from}.º para o ${to}.º!`,
    skip: "Saltar o programa",
    and: "e",
  },
  it: {
    title: "Il Verdetto del Gufo",
    intro: (n) => (n === 1 ? "Una risposta che nessuno conosceva. Un animale molto nervoso." : `${n} risposte che nessuno conosceva. Qualcuno incassa. Qualcuno torna a casa a piedi.`),
    tease: [
      "{name} mi ha guardato negli occhi e ha detto “{answer}”.",
      "“{answer}”. L'ha scritto {name}. Apposta.",
      "Ho letto tutti i libri di questo bosco. “{answer}”, {name}?",
      "{name} ha scelto “{answer}”. Che coraggio. Vediamo.",
      "Mi è cascato il becco. “{answer}”.",
      "{name}, tesoro, “{answer}”. Glielo dici tu o glielo dico io?",
    ],
    hold: "Il verdetto è…",
    fake: "È un no. Mi dispiace tanto, è…",
    butWait: "…ASPETTA. È un SÌ!",
    fakeYes: "SÌ! Vale! Complimenti! Oh, sono così…",
    oops: "…un momento. Pagina sbagliata. È un NO.",
    yes: ["ESISTE! Pagate l'animale!", "Giusto! Ho dovuto controllare. Due volte.", "Sì! Ma chi È questa creatura?", "Vale! Chiedete scusa a {name}, tutti.", "Oh, questa è bella. Molto bella."],
    deep: ["UN DEEP CUT! Non lo sa nessuno! NESSUNO!", "Uh-uh! Un deep cut! Mi si sono drizzate le piume!"],
    no: [
      "Non esiste. Addio, {name}.",
      "No. No, no e no. Botola.",
      "Ho ammirato la sicurezza. Nient'altro.",
      "Da qualche parte, un professore sta piangendo.",
      "Bellissima risposta. A un'altra domanda.",
      "Attenzione al gradino, {name}.",
      "Abbiamo chiesto a tutto il bosco. Il bosco ha riso.",
    ],
    twins: "È giusta! Ma l'avete detta IN DUE. Quindi niente a nessuno.",
    quick: "E ora quelle veloci. No. No. E no.",
    outro: "È tutto! Si va dalla nonna!",
    stampYes: "Vale!",
    stampNo: "Ma va'!",
    stampTwin: "Doppione!",
    climbs: (from, to) => `Dal ${from}° al ${to}° posto!`,
    skip: "Salta lo show",
    and: "e",
  },
};
