"use client";

/**
 * All sound is synthesised with the Web Audio API: an original travelling loop
 * and short effects. No files, no licensing. Browsers only allow audio after a
 * user gesture, so call `sound.unlock()` from a click handler first.
 */

type Mode = "off" | "lobby" | "round" | "reveal";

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
    this.mode = mode;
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
      this.playStep(this.step, this.nextTime);
      this.step = (this.step + 1) % 128;
      this.nextTime += STEP;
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

  private kick(t: number) {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.7, t);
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
