"use client";

/**
 * All sound is synthesised with the Web Audio API: an original travelling loop
 * and short effects. No files, no licensing. Browsers only allow audio after a
 * user gesture, so call `sound.unlock()` from a click handler first.
 */

type Mode = "off" | "lobby" | "round" | "reveal" | Show;
/** The owl's show: cabaret while it talks · hush before a verdict · chase over the map · home for the winner's walk */
type Show = "cabaret" | "hush" | "chase" | "home";

const BPM = 104;
const BEAT = 60 / BPM;
const STEP = BEAT / 4; // 16th notes

// I - V - vi - IV in D major, one bar each
const CHORDS = [
  [62, 66, 69], // D
  [57, 61, 64], // A
  [59, 62, 66], // Bm
  [55, 59, 62], // G
];
const BASS = [38, 33, 35, 31];
const MELODY: (number | null)[] = [
  74, null, 76, null, 78, null, 76, 74, null, null, 71, null, 73, null, 74, null,
  76, null, 73, null, 69, null, 71, 73, null, null, 76, null, 78, null, 76, null,
];

// ---------- the owl's show: four tunes of their own ----------

/** How long a step lasts, how many make a bar, and how many bars before it starts over. */
const TUNES: Record<Show, { step: number; bar: number; bars: number }> = {
  cabaret: { step: 60 / 138 / 3, bar: 12, bars: 16 }, // three to the beat, so it swings
  hush: { step: 60 / 126 / 2, bar: 8, bars: 4 },
  chase: { step: 60 / 152 / 4, bar: 8, bars: 16 },
  home: { step: 60 / 112 / 4, bar: 16, bars: 8 },
};

// Cabaret, in D minor: a sneaking bass, finger snaps and a clarinet that a muted trumpet answers.
const SNEAK = [
  [38, 41, 45, 44], [38, 45, 47, 48], [43, 46, 50, 48], [45, 43, 40, 37],
  [38, 41, 45, 50], [46, 50, 53, 50], [45, 49, 52, 49], [38, 45, 38, 37],
];
const SMOKE = [[65, 69, 71], [65, 69, 72], [65, 70, 74], [64, 67, 73], [65, 69, 71], [65, 68, 74], [64, 67, 73], [65, 69, 74]];
// [step in the eight bars, note, length in steps]
const CLARINET = [
  [0, 74, 2], [2, 73, 1], [3, 74, 3], [8, 77, 1], [9, 76, 3], [12, 74, 5], [20, 69, 1], [21, 72, 2], [23, 71, 1],
  [24, 70, 5], [32, 74, 1], [33, 79, 3], [36, 76, 2], [38, 73, 1], [39, 69, 6],
  [48, 74, 2], [50, 73, 1], [51, 74, 2], [53, 77, 1], [54, 81, 5], [60, 80, 2], [62, 77, 1], [63, 74, 5],
  [72, 76, 2], [74, 73, 1], [75, 76, 2], [77, 79, 1], [78, 76, 3], [84, 74, 8],
];
const TRUMPET = [[6, 69, 1], [8, 72, 1], [9, 69, 2], [18, 72, 1], [20, 74, 3], [30, 74, 1], [32, 70, 1], [33, 74, 2], [42, 73, 1], [44, 76, 3], [54, 74, 1], [56, 77, 1], [57, 74, 2], [66, 80, 2], [69, 77, 2], [78, 73, 1], [80, 76, 1], [81, 79, 3], [87, 74, 1], [89, 74, 1], [90, 74, 3]];

// Chase, in D major: oom-pah and a xylophone that never stops for breath.
const RUN_BASS = [[38, 45], [38, 45], [40, 45], [37, 45], [43, 38], [38, 45], [45, 40], [38, 45]];
const RUN_CHORDS = [[62, 66, 69], [62, 66, 69], [61, 64, 67], [61, 64, 67], [59, 62, 67], [62, 66, 69], [61, 64, 67], [62, 66, 69]];
const XYLOPHONE = [
  74, 0, 78, 74, 81, 0, 78, 0, 79, 78, 76, 78, 74, 0, 69, 0, 73, 0, 76, 73, 79, 0, 76, 0, 78, 76, 74, 76, 73, 0, 69, 0,
  71, 0, 74, 71, 79, 0, 74, 0, 78, 79, 81, 78, 74, 0, 78, 0, 76, 78, 79, 76, 73, 74, 76, 73, 74, 0, 81, 0, 86, 0, 0, 0,
];

// Home: the game's own four chords as a march, with church bells.
const BELLS: (number | null)[] = [
  74, null, null, null, 78, null, null, 76, 74, null, null, null, 81, null, null, null,
  76, null, null, null, 73, null, null, 76, 81, null, null, null, 79, null, 76, null,
  78, null, null, null, 74, null, null, 78, 83, null, null, null, 81, null, 78, null,
  79, null, null, 78, 76, null, 74, null, 76, null, null, null, 81, null, null, null,
];

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private mode: Mode = "off";
  private step = 0;
  private nextTime = 0;
  /** Where each tune was left, so the cabaret carries on after an interruption instead of starting over. */
  private left: Partial<Record<Show, number>> = {};
  private timer: ReturnType<typeof setInterval> | null = null;
  muted = false;

  constructor() {
    try {
      this.muted = localStorage.getItem("dc.muted") === "1";
    } catch {
      /* ignore */
    }
  }

  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.8;
      this.master.connect(this.ctx.destination);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.32;
      this.musicBus.connect(this.master);
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.7;
      this.sfxBus.connect(this.master);
      const len = this.ctx.sampleRate;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    this.startLoop(); // music asked for before the first tap starts now
  }

  /** True once a tap has let the browser play audio. */
  get unlocked() {
    return !!this.ctx;
  }

  private get tune() {
    return this.mode in TUNES ? TUNES[this.mode as Show] : null;
  }

  private startLoop() {
    if (!this.ctx || this.timer || this.mode === "off") return;
    this.nextTime = this.ctx.currentTime + 0.05;
    this.timer = setInterval(() => this.schedule(), 50);
  }

  setMuted(m: boolean) {
    this.muted = m;
    try {
      localStorage.setItem("dc.muted", m ? "1" : "0");
    } catch {
      /* ignore */
    }
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.05);
  }

  /** lobby: chill groove · round: full band, faster hats · reveal: bass and drums only · off: silence */
  music(mode: Mode) {
    if (mode === this.mode) return;
    const was = this.tune;
    if (was) this.left[this.mode as Show] = (Math.ceil(this.step / was.bar) % was.bars) * was.bar;
    this.mode = mode;
    const now = this.tune;
    // A new tune comes in at once, on the first beat of a bar.
    if (now || was) {
      this.step = now && mode === "cabaret" ? (this.left.cabaret ?? 0) : 0;
      if (this.ctx) this.nextTime = this.ctx.currentTime + 0.03;
      // The show plays a little louder than the game.
      if (this.ctx && this.musicBus && mode !== "off") this.musicBus.gain.setTargetAtTime(now && mode !== "home" ? 0.44 : now ? 0.36 : 0.32, this.ctx.currentTime, 0.02);
    }
    if (mode === "off") {
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
      return;
    }
    this.startLoop();
  }

  private schedule() {
    const ctx = this.ctx;
    if (!ctx) return;
    // Background tabs pause timers. Skip what was missed instead of playing it all at once.
    if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + 0.02;
    while (this.nextTime < ctx.currentTime + 0.15) {
      const tune = this.tune;
      if (tune) this[this.mode as Show](this.step, this.nextTime);
      else this.playStep(this.step, this.nextTime);
      this.step = (this.step + 1) % (tune ? tune.bar * tune.bars : 128);
      this.nextTime += tune?.step ?? STEP;
    }
  }

  private playStep(step: number, t: number) {
    const bar = Math.floor(step / 16) % 4;
    const s = step % 16;
    const m = this.mode;
    // drums
    if (s === 0 || s === 8 || (m === "round" && s === 10)) this.kick(t);
    if (s === 4 || s === 12) this.snare(t, m === "lobby" ? 0.12 : 0.2);
    if (m === "round" ? true : s % 2 === 0) this.hat(t, s % 4 === 2 ? 0.07 : 0.035);
    // bass
    if (s === 0 || s === 6 || s === 10) this.tone(hz(BASS[bar]), t, STEP * 3, "triangle", 0.35, this.musicBus);
    if (m === "reveal") return;
    // offbeat chord stabs
    if (s === 2 || s === 6 || s === 10 || s === 14) {
      for (const n of CHORDS[bar]) this.tone(hz(n), t, STEP * 1.2, "sawtooth", 0.045, this.musicBus, 1800);
    }
    // melody on the second half of the loop, in rounds only
    if (m === "round" && Math.floor(step / 64) === 1) {
      const n = MELODY[step % 32];
      if (n) this.tone(hz(n), t, STEP * 1.6, "square", 0.05, this.musicBus, 2600);
    }
  }

  private cabaret(step: number, t: number) {
    const { step: len, bar } = TUNES.cabaret;
    const s = step % bar, b = Math.floor(step / bar), at = step % (bar * 8);
    const bus = this.musicBus;
    if (s % 3 === 0) this.tone(hz(SNEAK[b % 8][s / 3]), t, len * 2.6, "triangle", 0.5, bus);
    // ride cymbal: ding, ding-a-ding; brushes and a snap on two and four
    if (s % 3 === 0 || s === 5 || s === 11) this.noiseHit(t, 0.07, s % 3 ? 0.05 : 0.08, "highpass", 8000, bus);
    if (s === 3 || s === 9) {
      this.noiseHit(t, 0.05, 0.5, "bandpass", 2600, bus);
      this.noiseHit(t, 0.16, 0.12, "bandpass", 1400, bus);
    }
    if (s === 0) this.kick(t, 0.35);
    // the band pushes the beat, and only answers every other bar
    if (s === 5 || (b % 2 === 1 && s === 11)) for (const n of SMOKE[b % 8]) this.tone(hz(n), t, len * 1.6, "sawtooth", 0.07, bus, 1500);
    const lead = b < 8 ? CLARINET : TRUMPET;
    for (const [when, n, long] of lead) if (when === at) this.tone(hz(n), t, long * len * 0.95, b < 8 ? "square" : "sawtooth", b < 8 ? 0.11 : 0.12, bus, b < 8 ? 1700 : 1300);
  }

  /** Under the drumroll: a heartbeat, and strings creeping up by semitones. */
  private hush(step: number, t: number) {
    const { step: len } = TUNES.hush;
    const bus = this.musicBus;
    if (step % 4 === 0) this.kick(t, 0.6);
    if (step % 4 === 1) this.kick(t, 0.35);
    for (const n of [62, 68]) this.tone(hz(n + step), t, len * 0.9, "sawtooth", 0.05 + step * 0.002, bus, 1400);
    if (step % 2) this.noiseHit(t, 0.03, 0.12, "highpass", 6000, bus);
  }

  private chase(step: number, t: number) {
    const { step: len, bar } = TUNES.chase;
    const s = step % bar, b = Math.floor(step / bar) % 8;
    const bus = this.musicBus;
    if (s === 0 || s === 4) this.tone(hz(RUN_BASS[b][s / 4]), t, len * 1.8, "triangle", 0.55, bus);
    if (s === 2 || s === 6) {
      for (const n of RUN_CHORDS[b]) this.tone(hz(n), t, len * 1.1, "sawtooth", 0.06, bus, 1700);
      this.snare(t, 0.13);
    }
    if (s === 0) this.kick(t, 0.6);
    this.hat(t, s % 2 ? 0.02 : 0.045); // hooves
    const n = XYLOPHONE[step % 64];
    if (!n) return;
    // second time round, an octave of piccolo on top
    this.tone(hz(n), t, 0.11, "triangle", 0.26, bus);
    if (step >= 64) this.tone(hz(n + 12), t, 0.07, "square", 0.03, bus, 5000);
  }

  private home(step: number, t: number) {
    const { step: len, bar } = TUNES.home;
    const s = step % bar, b = Math.floor(step / bar) % 4;
    const bus = this.musicBus;
    if (s % 8 === 0) {
      this.kick(t, 0.6);
      this.tone(hz(BASS[b]), t, len * 6, "triangle", 0.45, bus);
    }
    if (s === 4 || s === 12) this.snare(t, 0.2);
    if (s === 14 || s === 15 || s === 7) this.snare(t, 0.07);
    if (s === 0 || s === 6 || s === 12) for (const n of CHORDS[b]) this.tone(hz(n), t, len * (s === 12 ? 3.5 : 5), "sawtooth", 0.07, bus, 1500);
    const n = BELLS[step % 64];
    if (!n) return;
    this.tone(hz(n), t, 0.9, "sine", 0.24, bus);
    this.tone(hz(n + 12), t, 0.5, "sine", 0.09, bus);
    this.tone(hz(n + 19), t, 0.25, "sine", 0.05, bus);
  }

  private tone(freq: number, t: number, dur: number, type: OscillatorType, vol: number, bus: GainNode | null, cutoff?: number) {
    const ctx = this.ctx;
    if (!ctx || !bus) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node: AudioNode = o;
    if (cutoff) {
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = cutoff;
      o.connect(f);
      node = f;
    }
    node.connect(g);
    g.connect(bus);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private noiseHit(t: number, dur: number, vol: number, type: BiquadFilterType, freq: number, bus: GainNode | null) {
    const ctx = this.ctx;
    if (!ctx || !this.noise || !bus) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(bus);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  private kick(t: number, vol = 0.7) {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g);
    g.connect(this.musicBus);
    o.start(t);
    o.stop(t + 0.22);
  }

  private snare(t: number, vol: number) {
    this.noiseHit(t, 0.14, vol * 2, "bandpass", 1800, this.musicBus);
  }

  private hat(t: number, vol: number) {
    this.noiseHit(t, 0.04, vol * 2, "highpass", 7000, this.musicBus);
  }

  // ---------- effects ----------

  private now() {
    return this.ctx ? this.ctx.currentTime + 0.01 : 0;
  }

  /** Countdown tick for the last seconds. */
  tick(urgent = false) {
    this.tone(urgent ? 1320 : 990, this.now(), 0.05, "square", 0.12, this.sfxBus);
  }

  /** A correct answer: bright two-note chime, higher for rarer tiers. */
  score(tier: number) {
    const t = this.now();
    const base = 72 + tier * 2;
    this.tone(hz(base), t, 0.12, "triangle", 0.3, this.sfxBus);
    this.tone(hz(base + 7), t + 0.08, 0.2, "triangle", 0.3, this.sfxBus);
  }

  /** Shortcut: a quick rising whoosh. */
  whoosh() {
    const ctx = this.ctx;
    if (!ctx || !this.noise || !this.sfxBus) return;
    const t = this.now();
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 3;
    f.frequency.setValueAtTime(400, t);
    f.frequency.exponentialRampToValueAtTime(4000, t + 0.45);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    src.connect(f);
    f.connect(g);
    g.connect(this.sfxBus);
    src.start(t);
    src.stop(t + 0.6);
  }

  /** Deep cut: rising arpeggio, then a big chord with a crash. */
  deepCut() {
    const t = this.now();
    [62, 66, 69, 74, 78, 81].forEach((n, i) => this.tone(hz(n), t + i * 0.06, 0.22, "square", 0.12, this.sfxBus, 4000));
    const hit = t + 0.42;
    for (const n of [62, 69, 74, 78, 86]) this.tone(hz(n), hit, 1.4, "sawtooth", 0.08, this.sfxBus, 3000);
    this.tone(hz(38), hit, 1.2, "triangle", 0.5, this.sfxBus);
    this.noiseHit(hit, 1.2, 0.35, "highpass", 3000, this.sfxBus);
  }

  /** A pitched note that slides, for the cartoon sounds. */
  private slide(from: number, to: number, t: number, dur: number, vol: number) {
    const ctx = this.ctx;
    if (!ctx || !this.sfxBus) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.sfxBus);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  /** Same path: two animals bump into each other. */
  bump() {
    const t = this.now();
    this.slide(300, 520, t, 0.12, 0.3);
    this.slide(330, 560, t + 0.07, 0.12, 0.3);
    this.noiseHit(t + 0.2, 0.08, 0.4, "lowpass", 500, this.sfxBus);
    this.slide(420, 150, t + 0.22, 0.35, 0.3);
  }

  /** Paws touching down after a leap. A deep cut lands harder. */
  land(big = false) {
    const t = this.now();
    this.slide(big ? 150 : 190, big ? 40 : 80, t, big ? 0.4 : 0.16, big ? 0.7 : 0.35);
    this.noiseHit(t, big ? 0.35 : 0.1, big ? 0.35 : 0.15, "lowpass", big ? 900 : 1400, this.sfxBus);
  }

  /** Lost, late or empty: a low thud. */
  miss() {
    const t = this.now();
    this.tone(196, t, 0.18, "triangle", 0.3, this.sfxBus);
    this.tone(147, t + 0.12, 0.3, "triangle", 0.3, this.sfxBus);
  }

  // ---------- the owl's show ----------

  /** The curtain goes up: a cymbal swells and the band lands on one big chord. */
  overture() {
    const ctx = this.ctx;
    if (!ctx || !this.noise || !this.sfxBus) return;
    const t = this.now();
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = this.noise;
    f.type = "highpass";
    f.frequency.value = 3500;
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.28, t + 0.95);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
    src.connect(f).connect(g).connect(this.sfxBus);
    src.loop = true;
    src.start(t);
    src.stop(t + 1.95);
    [57, 61, 64, 67, 69, 73].forEach((n, i) => this.tone(hz(n), t + 0.35 + i * 0.1, 0.12, "sawtooth", 0.07, this.sfxBus, 2200));
    for (const n of [50, 62, 65, 69, 74]) this.tone(hz(n), t + 0.97, 0.75, "sawtooth", 0.08, this.sfxBus, 2400);
    this.tone(hz(38), t + 0.97, 0.7, "triangle", 0.45, this.sfxBus);
  }

  /** The winner is through the door: the last two chords of the night. */
  curtain() {
    this.music("off");
    const t = this.now();
    const chord = (at: number, notes: number[], dur: number) => notes.forEach((n) => this.tone(hz(n), t + at, dur, "sawtooth", 0.08, this.sfxBus, 2600));
    chord(0, [57, 61, 64, 69, 73], 0.22);
    chord(0.27, [57, 61, 64, 67, 73], 0.22);
    chord(0.54, [50, 62, 66, 69, 74, 78], 2.2);
    this.tone(hz(38), t + 0.54, 1.9, "triangle", 0.5, this.sfxBus);
    this.noiseHit(t + 0.54, 1.2, 0.25, "highpass", 4000, this.sfxBus);
    [86, 90, 93, 98].forEach((n, i) => this.tone(hz(n), t + 0.6 + i * 0.07, 0.5, "sine", 0.12, this.sfxBus));
    // applause until the curtain is shut
    for (let x = 0.7; x < 2.9; x += 0.03) this.noiseHit(t + x + Math.random() * 0.03, 0.05, 0.16 * (1 - x / 3.4) * (0.5 + Math.random()), "bandpass", 1100 + Math.random() * 1400, this.sfxBus);
  }

  /** A drumroll that grows for `dur` seconds, with a cymbal at the end. */
  drumroll(dur: number) {
    const t = this.now();
    for (let x = 0; x < dur; x += 0.045) this.noiseHit(t + x, 0.06, 0.08 + 0.3 * (x / dur) ** 2, "bandpass", 260 + (Math.round(x / 0.045) % 2) * 60, this.sfxBus);
    for (let x = 0; x < dur; x += 0.42) this.tone(hz(38), t + x, 0.25, "triangle", 0.15 + 0.25 * (x / dur), this.sfxBus);
  }

  /** "It counts": brass and a cheering crowd. */
  fanfare() {
    const t = this.now();
    [[62, 0], [62, 0.12], [62, 0.24], [69, 0.36]].forEach(([n, at]) => {
      for (const up of [0, 4, 7]) this.tone(hz(n + up), t + at, at === 0.36 ? 0.8 : 0.1, "sawtooth", 0.09, this.sfxBus, 2600);
    });
    this.noiseHit(t + 0.36, 1.3, 0.22, "bandpass", 1500, this.sfxBus);
    this.noiseHit(t + 0.36, 0.7, 0.25, "highpass", 4000, this.sfxBus);
  }

  /** "Nope": a buzzer, a long fall, a thud and the saddest trombone. */
  trapdoor() {
    const t = this.now();
    for (const n of [43, 44]) this.tone(hz(n), t, 0.45, "sawtooth", 0.2, this.sfxBus, 900);
    this.slide(900, 120, t + 0.45, 0.75, 0.25);
    this.noiseHit(t + 1.2, 0.25, 0.4, "lowpass", 300, this.sfxBus);
    [58, 57, 56].forEach((n, i) => this.tone(hz(n), t + 1.45 + i * 0.28, 0.26, "sawtooth", 0.14, this.sfxBus, 1100));
    const ctx = this.ctx;
    if (!ctx || !this.sfxBus) return;
    // the last note wobbles
    const o = ctx.createOscillator(), lfo = ctx.createOscillator(), depth = ctx.createGain(), low = ctx.createBiquadFilter(), g = ctx.createGain();
    const at = t + 2.29;
    o.type = "sawtooth";
    o.frequency.value = hz(55);
    lfo.frequency.value = 6;
    depth.gain.value = 7;
    low.type = "lowpass";
    low.frequency.value = 1000;
    g.gain.setValueAtTime(0.14, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 1);
    lfo.connect(depth).connect(o.frequency);
    o.connect(low).connect(g).connect(this.sfxBus);
    [o, lfo].forEach((x) => {
      x.start(at);
      x.stop(at + 1.02);
    });
  }

  buzzer() {
    const t = this.now();
    for (const n of [43, 44]) this.tone(hz(n), t, 0.3, "sawtooth", 0.18, this.sfxBus, 900);
  }

  /** A needle dragged off a record. */
  scratch() {
    const t = this.now();
    this.slide(1400, 260, t, 0.16, 0.3);
    this.slide(300, 1100, t + 0.13, 0.12, 0.22);
    this.noiseHit(t, 0.28, 0.4, "bandpass", 2400, this.sfxBus);
  }

  /** The host clears its throat. */
  hoot() {
    const t = this.now();
    this.slide(420, 360, t, 0.18, 0.35);
    this.slide(440, 330, t + 0.26, 0.42, 0.35);
  }

  /** Whatever happened to an answer, play the matching effect. */
  outcome(outcome: string, tier?: number | null) {
    if (outcome === "scored" && tier === 5) return this.deepCut();
    if (outcome === "scored") return this.score(tier ?? 1);
    if (outcome === "duplicate") return this.bump();
    return this.miss();
  }
}

export const sound = typeof window !== "undefined" ? new Sound() : (null as unknown as Sound);
