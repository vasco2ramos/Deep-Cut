"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Confetti, tierColor } from "@/components/anim";
import { Critter } from "@/components/Critters";
import { Race, race, type RaceData } from "@/components/Race";
import { Fx, type Move } from "@/components/Stage";
import { type Built, goalOf, type Walker } from "@/components/Woods";
import { RouteSign } from "@/components/icons";
import { sound } from "@/lib/audio";
import { byName, type Cast } from "@/lib/cast";
import type { Verdict } from "@/lib/client";
import type { Dict, Lang } from "@/lib/i18n";
import { OWL } from "@/lib/owlLines";
import { rnd } from "@/lib/rnd";

/**
 * The end-of-game show. The answers nobody could place go on stage one by one:
 * the owl reads it out, the drums roll, and the animal is either paid or dropped
 * through the trapdoor. The order is drawn anew for every show, so it gives nothing away.
 * Whoever is paid then travels on over the same map as in the game, and only when
 * the owl is through does the winner walk into Grandma's house.
 * All movement is position and opacity on its own layer, so it stays smooth on a TV.
 */

type Kind = "yes" | "no" | "twins";
type Case = { kind: Kind; players: string[]; input: string; answer: string; question: string; tier: number; points: number; tease: string; line: string; fake: "yes" | "no" | null; climb: [number, number] | null };
type Mood = "talk" | "tense" | "cheer" | "shame";

const FULL_NO = 3; // more rejections than this and the rest go in the quick round
const MOST = 8;
const INTRO = 3.6;
const DRUMS = 1.5; // when the drumroll starts
const VERDICT = 3.3;
const FAKE = 1.5; // extra time for a false verdict
const HOLD: Record<Kind, number> = { yes: 2.1, no: 3.1, twins: 3 };
const QUICK_ONE = 0.75;
const CLOSE = 1.6; // how long the winner enjoys the doorstep before the curtain

const fill = (line: string, name: string, answer: string) => line.replaceAll("{name}", name).replaceAll("{answer}", answer);

const one = <T,>(all: T[]): T | undefined => all[Math.floor(Math.random() * all.length)];
const shuffled = <T,>(all: T[]) => all.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);

/** Good and bad news in any order, without long rows of the same. The biggest win often comes last, but not always. */
function mix(bad: Verdict[][], good: Verdict[][], biggest: Verdict[] | null): Verdict[][] {
  const last = biggest && Math.random() < 0.6 ? [biggest] : [];
  const rest = [...bad, ...good].filter((g) => g !== last[0]);
  const row = (order: Verdict[][]) => {
    let long = 0, now = 0;
    order.forEach((g, i) => {
      now = i && (g[0].outcome === "scored") === (order[i - 1][0].outcome === "scored") ? now + 1 : 1;
      long = Math.max(long, now);
    });
    return long;
  };
  let best = [...shuffled(rest), ...last];
  for (let tries = 0; tries < 30 && row(best) > 2; tries++) {
    const next = [...shuffled(rest), ...last];
    if (row(next) < row(best)) best = next;
  }
  return best;
}

/** Decides who goes on, in which order, and what the owl says. */
export function programme(rows: Verdict[], before: Map<string, number>, lang: Lang): { quick: Verdict[]; quickAt: number; cases: Case[] } {
  const L = OWL[lang];
  const no = rows.filter((r) => r.outcome === "no_match");
  // The longest answers are the funniest ones to read out.
  const byLength = [...no].sort((a, b) => b.input.length - a.input.length);
  const onStage = new Set(byLength.slice(0, FULL_NO));
  const quick = no.filter((r) => !onStage.has(r)).slice(0, 12);

  const twins = new Map<string, Verdict[]>();
  for (const r of rows.filter((x) => x.outcome === "duplicate")) {
    const key = `${r.tv}|${r.answer}`;
    twins.set(key, [...(twins.get(key) ?? []), r]);
  }
  const wins = rows.filter((r) => r.outcome === "scored").sort((a, b) => a.points - b.points);
  const good: Verdict[][] = [...[...twins.values()], ...wins.map((w) => [w])].slice(-(MOST - onStage.size));
  const bad = [...onStage].map((r) => [r]);

  const biggest = wins.length ? good[good.length - 1] : null;
  const order = mix(bad, good, biggest);
  // One false "no" and one false "yes" at most, on anyone, and often none: nobody gets to relax.
  const any = (kind: Verdict["outcome"], chance: number) => (Math.random() < chance ? one(order.filter((g) => g[0].outcome === kind)) : undefined);
  const dread = any("scored", 0.6), cheat = any("no_match", 0.45);

  const score = new Map(before);
  const place = (name: string) => 1 + [...score.values()].filter((v) => v > (score.get(name) ?? 0)).length;
  // The lines start somewhere else every time, so regulars don't know them in order.
  const from = (lines: string[]) => Math.floor(Math.random() * lines.length);
  const picked = { yes: from(L.yes), no: from(L.no), deep: from(L.deep), tease: from(L.tease) };
  const cases = order.map((group, i): Case => {
    const r = group[0];
    const kind: Kind = r.outcome === "scored" ? "yes" : r.outcome === "duplicate" ? "twins" : "no";
    const names = group.map((g) => g.nickname);
    const name = names.join(` ${L.and} `);
    let climb: Case["climb"] = null;
    if (kind === "yes") {
      const from = place(r.nickname);
      score.set(r.nickname, (score.get(r.nickname) ?? 0) + r.points);
      const to = place(r.nickname);
      if (to < from) climb = [from, to];
    }
    const line = kind === "twins" ? L.twins : kind === "no" ? L.no[picked.no++ % L.no.length] : r.tier === 5 ? L.deep[picked.deep++ % L.deep.length] : L.yes[picked.yes++ % L.yes.length];
    return {
      kind,
      players: names,
      input: r.input,
      answer: r.answer ?? r.input,
      question: r.tv ?? "",
      tier: r.tier ?? 1,
      points: r.points,
      tease: fill(L.tease[(picked.tease + i) % L.tease.length], name, r.input),
      line: fill(line, name, r.answer ?? r.input),
      fake: group === dread ? "no" : group === cheat ? "yes" : null,
      climb,
    };
  });
  return { quick, quickAt: Math.floor(Math.random() * (cases.length + 1)), cases };
}

/** Every trip over the map: one for each win, then the winner's walk home with anything that wasn't on stage. */
function trips(rows: Verdict[], cases: Case[], before: Map<string, number>, final: Map<string, number>, cast: Cast, built: Built[], rounds: number) {
  const km = new Map(before);
  const everyone = [...final.keys()].filter((n) => cast.has(n)).sort(byName);
  const move = (to: Map<string, number>, tier: (name: string) => number | null): Walker[] =>
    everyone.map((nickname) => ({ nickname, ...cast.get(nickname)!, from: km.get(nickname) ?? 0, to: to.get(nickname) ?? 0, tier: tier(nickname) }));
  const goal = goalOf(move(final, () => null), rounds);
  let past = built;
  const go = (to: Map<string, number>, tier: (name: string) => number | null, home = false) => {
    const data = race(move(to, tier), goal, past, home);
    past = data.trip.built;
    to.forEach((v, k) => km.set(k, v));
    return data;
  };
  const wins = cases.map((c): RaceData | null => {
    if (c.kind !== "yes") return null;
    const [name] = c.players;
    return go(new Map(km).set(name, (km.get(name) ?? 0) + c.points), (n) => (n === name ? c.tier : null));
  });
  const best = (name: string) => Math.max(1, ...rows.filter((r) => r.nickname === name && r.outcome === "scored").map((r) => r.tier ?? 1));
  return { wins, home: go(new Map(final), best, true) };
}

type Step = { type: "intro" } | { type: "quick" } | { type: "case"; i: number } | { type: "race"; i: number } | { type: "outro" } | { type: "home" };

type Props = { t: Dict; rows: Verdict[]; before: Map<string, number>; final: Map<string, number>; cast: Cast; lang: Lang; built: Built[]; rounds: number; onDone: () => void };

export function OwlShow({ t, rows, before, final, cast, lang, built, rounds, onDone }: Props) {
  const L = OWL[lang];
  // Decided once, when the curtain goes up. Someone leaving or a refresh doesn't change the programme.
  const [{ quick, quickAt, cases, wins, home }] = useState(() => {
    const p = programme(rows, before, lang);
    return { ...p, ...trips(rows, p.cases, before, final, cast, built, rounds) };
  });
  const steps = useMemo<Step[]>(
    () => [
      { type: "intro" },
      ...[...cases, null].flatMap((c, i): Step[] => [
        ...(quick.length && i === quickAt ? [{ type: "quick" } as Step] : []),
        ...(c ? [{ type: "case", i } as Step] : []),
        ...(c?.kind === "yes" ? [{ type: "race", i } as Step] : []),
      ]),
      { type: "outro" },
      { type: "home" },
    ],
    [quick, quickAt, cases],
  );
  const [at, setAt] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;
  const step = steps[at];

  // The show has its own band. A case changes the music itself, as the verdict comes closer.
  useEffect(() => {
    if (step.type === "case") return;
    if (step.type === "race") return sound?.music("chase");
    if (step.type === "home") return sound?.music("home"); // the map plays the last chord at the door
    if (step.type !== "intro") return sound?.music("cabaret");
    sound?.music("off");
    sound?.overture();
    const id = setTimeout(() => sound?.music("cabaret"), 1750);
    return () => clearTimeout(id);
  }, [step]);
  // The usual band comes back for the podium.
  useEffect(() => () => sound?.music("reveal"), []);

  useEffect(() => {
    const secs = () => {
      if (step.type === "intro") return INTRO;
      if (step.type === "quick") return 2 + quick.length * QUICK_ONE;
      if (step.type === "race") return wins[step.i]!.trip.end + 1.9;
      if (step.type === "outro") return 2.4;
      if (step.type === "home") return home.trip.end + CLOSE + 0.9;
      const c = cases[step.i];
      return VERDICT + (c.fake ? FAKE : 0) + HOLD[c.kind] + (c.tier === 5 && c.kind === "yes" ? 0.8 : 0);
    };
    const id = setTimeout(() => (at + 1 < steps.length ? setAt(at + 1) : done.current()), secs() * 1000);
    return () => clearTimeout(id);
  }, [at, step, steps, cases, quick, wins, home]);

  const paid = step.type === "race" ? cases[step.i] : null;
  // Straight under the TV screen, so nothing that fades or slides around it moves the stage.
  return createPortal(
    <div className="owl-show">
      <Beams />
      <Marquee text={L.title} />
      {step.type === "intro" && <Scene key="intro" mood="talk" says={L.intro(rows.length)} enter />}
      {step.type === "quick" && <Quick key="quick" rows={quick} says={L.quick} cast={cast} />}
      {step.type === "case" && <CaseScene key={`c${step.i}`} c={cases[step.i]} cast={cast} lang={lang} />}
      {paid && (
        <Screen key={`r${at}`}>
          <Race data={wins[(step as { i: number }).i]!} t={t} before={`${paid.players[0]}: +${paid.points} km`} after={paid.climb?.[1] === 1 ? t.takesTheLead(paid.players[0]) : paid.climb ? `${paid.players[0]}: ${L.climbs(...paid.climb)}` : `${paid.players[0]}: +${paid.points} km`} />
        </Screen>
      )}
      {step.type === "outro" && <Scene key="outro" mood="cheer" says={L.outro} />}
      {step.type === "home" && (
        <Screen key="home">
          <Race data={home} t={t} before={t.finalScores} after={home.trip.winners.length ? t.madeItHome(home.trip.winners.join(" & ")) : t.finalScores} />
        </Screen>
      )}
      <Curtains key={step.type === "home" ? "close" : "open"} close={step.type === "home" ? home.trip.end + CLOSE : undefined} />
      <button className="ghost owl-skip" onClick={() => done.current()}>{L.skip}</button>
    </div>,
    document.querySelector(".tv") ?? document.body,
  );
}

/** The map comes down over the stage like scenery. */
function Screen({ children }: { children: React.ReactNode }) {
  return <Fx className="owl-screen" moves={[{ dur: 0.45, ease: "cubic-bezier(0.2, 0.9, 0.3, 1)", frames: [{ transform: "translateY(-900px)" }, { transform: "none" }] }]}>{children}</Fx>;
}

/** The host on its stump with whatever it is saying. */
function Scene({ mood, says, enter, children }: { mood: Mood; says: string; enter?: boolean; children?: React.ReactNode }) {
  useEffect(() => {
    if (enter) {
      const id = setTimeout(() => sound?.hoot(), 1300);
      return () => clearTimeout(id);
    }
  }, [enter]);
  return (
    <>
      <div className="owl-host">
        <Fx moves={[enter && { at: 0.7, dur: 0.7, ease: "cubic-bezier(0.3, 1.5, 0.6, 1)", frames: [{ transform: "translateY(-900px)" }, { transform: "none" }] }]}>
          <Host mood={mood} />
        </Fx>
        <div className="owl-stump"><i /></div>
      </div>
      <Bubble key={says} text={says} delay={enter ? 1.3 : 0} />
      {children}
    </>
  );
}

function Bubble({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <div className="owl-bubble pop" style={{ animationDelay: `${delay}s` }}>
      {text}
    </div>
  );
}

function CaseScene({ c, cast, lang }: { c: Case; cast: Cast; lang: Lang }) {
  const L = OWL[lang];
  const [phase, setPhase] = useState<"tease" | "drums" | "fake" | "verdict">("tease");
  const verdict = VERDICT + (c.fake ? FAKE : 0);

  useEffect(() => {
    const cue = (secs: number, fn: () => void) => setTimeout(fn, secs * 1000);
    sound?.music("cabaret");
    const ids = [
      cue(0.05, () => sound?.whoosh()),
      cue(DRUMS, () => {
        setPhase("drums");
        sound?.music("hush");
        sound?.drumroll(VERDICT - DRUMS);
      }),
      cue(verdict, () => {
        setPhase("verdict");
        sound?.music("off"); // the verdict has the floor to itself
        if (c.fake === "yes") sound?.scratch();
        if (c.kind === "no") sound?.trapdoor();
        else if (c.kind === "twins") sound?.bump();
        else if (c.tier === 5) sound?.deepCut();
        else sound?.fanfare();
      }),
    ];
    // The band picks it up again: off on the chase, or back to the cabaret. After a fall it lets the trombone finish.
    if (c.kind === "yes") ids.push(cue(verdict + (c.tier === 5 ? 1.7 : 1.2), () => sound?.music("chase")));
    if (c.kind === "twins") ids.push(cue(verdict + 0.9, () => sound?.music("cabaret")));
    if (c.fake) {
      ids.push(
        cue(VERDICT, () => {
          setPhase("fake");
          if (c.fake === "no") return sound?.buzzer();
          sound?.music("off");
          sound?.fanfare();
        }),
      );
    }
    return () => ids.forEach(clearTimeout);
  }, [c, verdict]);

  const over = phase === "verdict";
  const color = c.kind === "yes" ? tierColor(c.tier) : c.kind === "twins" ? "#c99a1e" : "#8d2f25";
  const says = phase === "tease" ? c.tease : phase === "drums" ? L.hold : phase === "fake" ? (c.fake === "yes" ? L.fakeYes : L.fake) : c.fake ? `${c.fake === "yes" ? L.oops : L.butWait} ${c.line}` : c.line;
  const mood: Mood = phase === "tease" ? "talk" : phase === "fake" ? (c.fake === "yes" ? "cheer" : "shame") : !over ? "tense" : c.kind === "yes" ? "cheer" : "shame";

  return (
    <Scene mood={mood} says={says}>
      {/* the house lights change with the verdict */}
      {over && <Fx className="owl-wash" style={{ background: `radial-gradient(circle at 66% 62%, ${color}, transparent 62%)` }} moves={[{ dur: 0.5, ease: "ease-out", frames: [{ opacity: 1 }, { opacity: 0.55 }] }]} />}
      {phase === "drums" && <Fx className="owl-dark" moves={[{ dur: VERDICT - DRUMS, frames: [{ opacity: 0 }, { opacity: 1 }] }]} />}

      <div className="owl-contest">
        <div
          className={over && c.kind === "no" ? "owl-card slapped" : "owl-card"}
          style={{ borderColor: over ? color : "var(--line)" }}
        >
          <span className="muted">{c.question}</span>
          <strong style={{ fontSize: c.input.length > 26 ? 38 : c.input.length > 15 ? 52 : 68 }}>“{over && c.kind !== "no" ? c.answer : c.input}”</strong>
          {phase === "fake" && <Stamp text={c.fake === "yes" ? L.stampYes : L.stampNo} color={c.fake === "yes" ? "#3f7d3a" : "#8d2f25"} />}
          {over && <Stamp text={c.kind === "yes" ? `+${c.points} km` : c.kind === "twins" ? L.stampTwin : L.stampNo} color={color} />}
          {over && c.kind === "yes" && (
            <span className="owl-sign pop" style={{ animationDelay: "0.15s" }}>
              <RouteSign outcome="scored" tier={c.tier} size={104} animate={false} />
            </span>
          )}
        </div>

        <div className="owl-floor">
          <div className="owl-spot" />
          {over && c.kind === "no" && <Fx className="owl-hole" moves={[{ dur: 0.18, frames: [{ transform: "scale(0)" }, { transform: "none" }] }, { at: 2.1, dur: 0.25, frames: [{ opacity: 1 }, { opacity: 0 }] }]} />}
          {/* cut off at the floor, so the animal vanishes into the hole */}
          <div className={over && c.kind === "no" ? "owl-players falling" : "owl-players"}>
            {c.players.map((name, i) => (
              <Player key={name} name={name} cast={cast} i={i} many={c.players.length} phase={phase} kind={c.kind} glad={phase === "fake" && c.fake === "yes"} />
            ))}
          </div>
          {over && c.kind === "yes" && <Confetti count={c.tier === 5 ? 70 : 36} spread={c.tier === 5 ? 1000 : 640} />}
          {over && c.kind === "no" && <Bye />}
        </div>
      </div>
    </Scene>
  );
}

const WALK: Move = { dur: 0.75, ease: "cubic-bezier(0.2, 0.8, 0.3, 1)", frames: [{ transform: "translateX(900px)" }, { transform: "none" }] };
// Ten wobbles in one go: restarting the animation every tenth of a second would wake the page each time.
const TREMBLE: Move = { dur: 1.1, loop: true, frames: Array.from({ length: 21 }, (_, k) => ({ transform: k % 2 ? "translateX(3px) rotate(1.5deg)" : "translateX(-3px) rotate(-1.5deg)" })) };
const JUMP: Move = { dur: 0.55, times: 5, ease: "cubic-bezier(0.3, 0, 0.6, 1)", frames: [{ transform: "none" }, { transform: "translateY(-95px) rotate(-7deg)", easing: "ease-in" }, { transform: "none" }] };
// It hangs in the air for a moment, looks down, and goes.
const FALL: Move = { dur: 1.25, frames: [{ transform: "none" }, { transform: "translateY(-16px)", offset: 0.3 }, { transform: "translateY(-16px)", offset: 0.52, easing: "ease-in" }, { transform: "translateY(520px) rotate(80deg)" }] };
const DROOP: Move = { dur: 0.6, ease: "ease-out", frames: [{ transform: "none" }, { transform: "translateY(18px) scale(1.06, 0.84)" }] };

function Player({ name, cast, i, many, phase, kind, glad }: { name: string; cast: Cast; i: number; many: number; phase: string; kind: Kind; glad: boolean }) {
  const p = cast.get(name);
  const over = phase === "verdict";
  const act = over ? (kind === "yes" ? JUMP : kind === "no" ? FALL : DROOP) : phase === "tease" ? null : glad ? JUMP : TREMBLE;
  return (
    <Fx className="owl-player" moves={[{ ...WALK, at: i * 0.15 }]}>
      <Fx key={over ? "over" : phase} moves={[act]}>
        {p && <Critter kind={p.critter} color={p.color} size={many > 2 ? 150 : many > 1 ? 185 : 255} />}
        {(phase === "drums" || (phase === "fake" && !glad)) && <Drops />}
        {over && kind === "twins" && <Drops tears />}
      </Fx>
      <span className="display owl-name">{name}</span>
    </Fx>
  );
}

/** Beads of sweat, or tears. */
function Drops({ tears }: { tears?: boolean }) {
  return (
    <>
      {[0, 1, 2, 3].map((k) => (
        <Fx
          key={k}
          className="owl-drop"
          style={{ left: tears ? `${k % 2 ? 62 : 44}%` : `${k % 2 ? 78 : 14}%`, top: tears ? "38%" : "16%" }}
          moves={[{ at: k * 0.22, dur: 0.8, loop: true, ease: "ease-in", frames: [{ transform: "none", opacity: 1 }, { transform: tears ? `translate(${k % 2 ? 26 : -26}px, 110px)` : `translate(${k % 2 ? 50 : -50}px, 60px)`, opacity: 0 }] }]}
        />
      ))}
    </>
  );
}

/** A small white flag comes back up out of the hole. */
function Bye() {
  return (
    <div className="owl-flag">
      <Fx moves={[{ at: 1.5, dur: 0.35, ease: "ease-out", frames: [{ transform: "translateY(130px)" }, { transform: "none" }] }]}>
        <Fx moves={[{ at: 1.8, dur: 0.35, times: 4, frames: [{ transform: "rotate(-14deg)" }, { transform: "rotate(14deg)" }, { transform: "rotate(-14deg)" }] }]} style={{ transformOrigin: "50% 100%" }}>
          <svg width="70" height="110" viewBox="0 0 70 110" aria-hidden>
            <path d="M12 6 V110" stroke="#6b4a2f" strokeWidth="7" strokeLinecap="round" />
            <path d="M14 8 Q34 0 62 12 Q48 26 62 44 Q36 34 14 44 Z" fill="#fffaf0" stroke="#2b2118" strokeWidth="4" strokeLinejoin="round" />
          </svg>
        </Fx>
      </Fx>
    </div>
  );
}

function Stamp({ text, color }: { text: string; color: string }) {
  return (
    <Fx className="owl-stamp" style={{ color, borderColor: color }} moves={[{ dur: 0.22, ease: "ease-in", frames: [{ transform: "rotate(-9deg) scale(4)", opacity: 0 }, { transform: "rotate(-9deg) scale(1)", opacity: 1 }] }]}>
      {text}
    </Fx>
  );
}

/** The hopeless ones, one buzzer each. */
function Quick({ rows, says, cast }: { rows: Verdict[]; says: string; cast: Cast }) {
  useEffect(() => {
    const ids = rows.map((_, i) => setTimeout(() => sound?.buzzer(), (1.1 + i * QUICK_ONE) * 1000));
    return () => ids.forEach(clearTimeout);
  }, [rows]);
  return (
    <Scene mood="shame" says={says}>
      <div className={`owl-quick${rows.length > 6 ? " two" : ""}`}>
        {rows.map((r, i) => {
          const p = cast.get(r.nickname);
          const at = 1.1 + i * QUICK_ONE;
          return (
            <Fx key={i} className="reveal-card" style={{ padding: "8px 18px", gap: 14 }} moves={[{ at: at - 0.45, dur: 0.3, ease: "ease-out", frames: [{ transform: "translateX(700px)" }, { transform: "none" }] }]}>
              {p && <Critter kind={p.critter} color={p.color} size={56} />}
              <span style={{ flex: 1, minWidth: 0 }}>
                <strong style={{ fontSize: 26, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>“{r.input}”</strong>
                <span className="muted" style={{ fontSize: 16 }}>{r.nickname} · {r.tv}</span>
              </span>
              <Fx style={{ fontSize: 46, fontWeight: 900, color: "#b3382b", lineHeight: 1 }} moves={[{ at, dur: 0.18, ease: "ease-in", frames: [{ transform: "scale(4)", opacity: 0 }, { transform: "none", opacity: 1 }] }]}>✗</Fx>
            </Fx>
          );
        })}
      </div>
    </Scene>
  );
}

/** Two spotlights sweeping the stage: a picture each, so swinging them costs nothing. */
function Beams() {
  return (
    <>
      {[0, 1].map((k) => (
        <Fx key={k} className="owl-beam" style={{ left: k ? "62%" : "16%" }} moves={[{ dur: 5 + k * 1.4, loop: true, ease: "ease-in-out", frames: [{ transform: `rotate(${k ? 16 : -16}deg)` }, { transform: `rotate(${k ? -12 : 14}deg)` }, { transform: `rotate(${k ? 16 : -16}deg)` }] }]}>
          <svg viewBox="0 0 330 1200" aria-hidden>
            <linearGradient id={`beam${k}`} x2="0" y2="1"><stop stopColor="#ffecaa" stopOpacity="0.34" /><stop offset="0.85" stopColor="#ffecaa" stopOpacity="0.02" /></linearGradient>
            <path d="M152 0 H178 L330 1200 H0 Z" fill={`url(#beam${k})`} />
          </svg>
        </Fx>
      ))}
    </>
  );
}

/** The sign over the stage, with bulbs that chase each other. */
function Marquee({ text }: { text: string }) {
  const bulbs = Array.from({ length: 34 }, (_, k) => {
    const top = k < 15, bottom = k >= 17 && k < 32;
    return { left: top ? `${(k / 14) * 100}%` : bottom ? `${((k - 17) / 14) * 100}%` : k % 2 ? "0%" : "100%", top: top ? "0%" : bottom ? "100%" : "50%", };
  });
  return (
    <Fx className="owl-marquee" moves={[{ at: 0.35, dur: 0.6, ease: "cubic-bezier(0.3, 1.4, 0.6, 1)", frames: [{ transform: "translate(-50%, -260px)" }, { transform: "translate(-50%, 0)" }] }]}>
      <span className="display">{text}</span>
      {/* every other bulb blinks together, so that's two layers instead of 34 */}
      {[0, 1].map((odd) => <div key={odd} className={odd ? "bulbs odd" : "bulbs"}>{bulbs.map((b, k) => k % 2 === odd && <i key={k} style={b} />)}</div>)}
    </Fx>
  );
}

/** Red velvet. Opens the show, and closes it so the podium can be set up behind. */
function Curtains({ close }: { close?: number }) {
  return (
    <>
      {[-90, 90].map((x) => {
        const away = { transform: `translateX(${x}%)` }, shut = { transform: "none" };
        return <Fx key={x} className="owl-curtain" style={x < 0 ? { left: 0 } : { right: 0 }} moves={[{ at: close ?? 0.45, dur: close ? 0.8 : 1.1, ease: "cubic-bezier(0.6, 0, 0.3, 1)", frames: close ? [away, shut] : [shut, away] }]} />;
      })}
    </>
  );
}

/** The owl in its show jacket, with a microphone. */
function Host({ mood }: { mood: Mood }) {
  const ink = "#2b2118";
  const up = mood === "cheer";
  // The glitter and the beak keep moving, so they are drawings of their own: the owl underneath isn't drawn again.
  const part = { viewBox: "-80 -100 160 190", width: 330, height: 392 };
  return (
    <div className={`owl-body ${mood}`}>
    <svg {...part} aria-label="owl">
      <g stroke={ink} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <path d="M-14 74 l-8 10 M-14 74 v11 M-14 74 l8 10 M14 74 l-8 10 M14 74 v11 M14 74 l8 10" fill="none" />
        {/* far wing */}
        <g style={{ transform: up ? "rotate(118deg)" : mood === "shame" ? "rotate(-12deg)" : "rotate(8deg)", transformOrigin: "-36px 4px", transition: "transform 0.25s" }}>
          <path d="M-36 -2 Q-62 20 -46 52 Q-30 34 -30 10 Z" fill="#7d5434" />
        </g>
        <path d="M-40 -34 L-34 -80 L-10 -56 L10 -56 L34 -80 L40 -34 Q56 40 0 76 Q-56 40 -40 -34 Z" fill="#9a6b45" />
        {/* jacket */}
        <path d="M-45 -2 Q-46 44 0 76 Q46 44 45 -2 Q24 12 0 34 Q-24 12 -45 -2 Z" fill="#c8362b" />
        <path d="M-22 8 L0 34 L22 8 Q0 18 -22 8 Z" fill="#fffaf0" />
        <path d="M-45 -2 L-22 8 L-6 46 L-30 22 Z M45 -2 L22 8 L6 46 L30 22 Z" fill="#e2b13c" />
        <circle cx={0} cy={50} r={2.6} fill="#ffe9a8" />
        {/* bow tie */}
        <path d="M0 10 L-17 1 V19 Z M0 10 L17 1 V19 Z" fill="#2b2118" />
        <circle cx={0} cy={10} r={4} fill="#e2b13c" />
        {/* face */}
        <circle cx={-17} cy={-30} r={17} fill="#fff8e6" />
        <circle cx={17} cy={-30} r={17} fill="#fff8e6" />
        <g className="owl-pupils" fill={ink} stroke="none">
          <circle cx={-14} cy={-29} r={mood === "tense" ? 5 : 8} />
          <circle cx={20} cy={-29} r={mood === "tense" ? 5 : 8} />
          <circle cx={-11} cy={-32} r={2.4} fill="#fff" />
          <circle cx={23} cy={-32} r={2.4} fill="#fff" />
        </g>
        {/* eyelids: half shut when disappointed */}
        {mood === "shame" && <path d="M-34 -31 A17 17 0 0 1 0 -31 Z M0 -31 A17 17 0 0 1 34 -31 Z" fill="#7d5434" />}
        {mood === "tense" && <path d="M-34 -52 L-8 -45 M34 -52 L8 -45" fill="none" strokeWidth={5} />}
        <path d="M-6 -20 H8 L1 -8 Z" fill="#f3a531" />
        {/* near wing with the microphone */}
        <g style={{ transform: up ? "rotate(-70deg)" : "none", transformOrigin: "36px 6px", transition: "transform 0.25s" }}>
          <path d="M40 0 Q64 14 40 32 Q30 26 28 14 Z" fill="#7d5434" />
          <path d="M36 28 L18 2" stroke="#2b2118" strokeWidth={7} />
          <circle cx={15} cy={-2} r={8} fill="#8f9aa3" />
        </g>
      </g>
    </svg>
    {[0, 1, 2].map((n) => (
      <svg key={n} {...part} className="glint" style={{ animationDelay: `${n * -0.6}s` }} aria-hidden>
        {[n, n + 3].map((k) => <path key={k} d={`M${-22 + rnd(k) * 44} ${32 + rnd(k + 7) * 16} l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2z`} fill="#ffe9a8" />)}
      </svg>
    ))}
    <svg {...part} className="owl-jaw" aria-hidden><path d="M-4 -12 H6 L1 -3 Z" fill="#d9822b" stroke={ink} strokeWidth={3} strokeLinejoin="round" /></svg>
    </div>
  );
}

/** Points before the owl looked, for "up from 3rd to 1st". */
export function scoresBefore(players: { nickname: string; score: number }[], rows: Verdict[]) {
  const paid = new Map<string, number>();
  for (const r of rows) paid.set(r.nickname, (paid.get(r.nickname) ?? 0) + r.points);
  return new Map([...players].sort((a, b) => byName(a.nickname, b.nickname)).map((p) => [p.nickname, p.score - (paid.get(p.nickname) ?? 0)]));
}
