/**
 * THE FRONTIER CHRONICLE (1849–1890) — 6-Movement Period Chamber Score & Tactile Foley Engine
 *
 * Procedurally composes era-authentic 19th-century American West music via WebAudio + wooden chamber reverb:
 *  1. `gold_fever`     (Cover & Opening): 1848 Gold Fever Reel — Plucked 5-string Appalachian banjo & warm campfire fiddle.
 *  2. `overland_trail` (Act 1 — 1849):    Overland Wagon Cadence — Wooden wheel pulse, fingerpicked guitar & prairie harmonica.
 *  3. `railhead_saloon`(Act 2 — 1869):    Kansas Pacific & Cow Town — Brushed steam-train rhythm, walking bass & upright tack-piano.
 *  4. `paha_sapa`      (Act 3 — 1876):    Pahá Sápa Chamber Nocturne — Dignified bowed cello, low heartbeat drum & muted horn.
 *  5. `winter_plains`  (Act 4 — 1887–90): High-Plains Winter Wind — Soft prairie wind shimmer, bowed bass & sparse felt piano.
 *  6. `two_wests`      (Finale/Mastery):  1890 Two Wests Chorale — Warm Copland-inspired open-fifths Americana brass & strings.
 *
 * Zero external audio bloat, auto-ducks under speech, pauses on tab hide, and self-terminates on DOM disconnect.
 */

const STORAGE_MUTE_KEY = 'hh_aw_frontier_muted_v1';

const N = {
  D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.0, A2: 110.0, Bb2: 116.54, C3: 130.81,
  D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, A4: 440.0,
  Bb4: 466.16, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
};

export const FRONTIER_TRACK_LABELS = {
  gold_fever: '1848 Gold Fever Banjo & Fiddle',
  overland_trail: '1849 Overland Wagon Trail',
  railhead_saloon: '1869 Railhead & Abilene Piano',
  paha_sapa: '1876 Pahá Sápa Cello & Drum',
  winter_plains: '1887 High-Plains Winter Nocturne',
  two_wests: '1890 Two Wests Chorale',
};

// 1. 1848 GOLD FEVER (G Major pentatonic banjo roll + lyrical campfire fiddle, 16 steps)
const GOLD_BASS = [N.G2, 0, N.D3, 0, N.G2, 0, N.D3, 0, N.C3, 0, N.G2, 0, N.D3, 0, N.G2, 0];
const GOLD_BANJO = [
  N.G4, N.B3, N.D4, N.G4, N.B4, N.D4, N.G4, N.E4,
  N.C4, N.E4, N.G4, N.C5, N.A4, N.Fs4, N.D4, N.B3,
];
const GOLD_FIDDLE = [
  { s: 0, f: N.D5, d: 0.42 }, { s: 2, f: N.B4, d: 0.36 }, { s: 4, f: N.G4, d: 0.44 },
  { s: 6, f: N.A4, d: 0.24 }, { s: 7, f: N.B4, d: 0.24 },
  { s: 8, f: N.C5, d: 0.42 }, { s: 10, f: N.B4, d: 0.36 }, { s: 12, f: N.A4, d: 0.42 },
  { s: 14, f: N.G4, d: 0.48 },
];

// 2. 1849 OVERLAND TRAIL (D Mixolydian steady wagon-wheel pulse + guitar + harmonica, 16 steps)
const TRAIL_BASS = [N.D2, 0, 0, 0, N.A2, 0, 0, 0, N.C3, 0, 0, 0, N.G2, 0, N.A2, 0];
const TRAIL_GUITAR = [
  N.D3, N.A3, N.Fs4, N.A3, N.D3, N.A3, N.E4, N.A3,
  N.C3, N.G3, N.E4, N.G3, N.G3, N.B3, N.D4, N.A3,
];
const TRAIL_HARMONICA = [
  { s: 0, f: N.A4, d: 0.85 }, { s: 3, f: N.Fs4, d: 0.5 }, { s: 5, f: N.D4, d: 0.9 },
  { s: 8, f: N.G4, d: 0.85 }, { s: 11, f: N.E4, d: 0.55 }, { s: 13, f: N.D4, d: 0.95 },
];

// 3. 1869 RAILHEAD & COW TOWN (C Major steam-train brush + ragtime-precursor tack piano, 16 steps)
const RAIL_BASS = [N.C2, 0, N.G2, 0, N.A2, 0, N.E2, 0, N.F2, 0, N.C3, 0, N.G2, 0, N.D2, 0];
const RAIL_CHORDS = [0, N.E4, 0, N.G4, 0, N.C4, 0, N.E4, 0, N.F4, 0, N.A4, 0, N.D4, 0, N.B3];
const RAIL_MELODY = [
  N.G4, 0, N.A4, N.C5, 0, N.E5, N.D5, N.C5,
  N.A4, 0, N.C5, N.A4, N.G4, 0, N.E4, N.D4,
];

// 4. 1876 PAHÁ SÁPA (D Minor solemn cello drone + low heartbeat drum + muted horn, 16 steps)
const PAHA_DRUM = [1, 0, 0, 0.55, 0, 0, 0, 0, 1, 0, 0, 0.55, 0, 0, 0, 0];
const PAHA_CELLO = [
  { s: 0, f: N.D3, d: 1.9 }, { s: 4, f: N.A2, d: 1.9 },
  { s: 8, f: N.Bb2, d: 1.9 }, { s: 12, f: N.A2, d: 1.9 },
];
const PAHA_HORN = [
  { s: 2, f: N.A3, d: 1.1 }, { s: 5, f: N.D4, d: 0.9 }, { s: 7, f: N.C4, d: 0.8 },
  { s: 10, f: N.F4, d: 1.1 }, { s: 13, f: N.E4, d: 0.7 }, { s: 14, f: N.D4, d: 1.1 },
];

// 5. 1887 HIGH-PLAINS WINTER (A Minor sparse felt piano + bowed double bass + wind, 16 steps)
const WINTER_BASS = [
  { s: 0, f: N.A2, d: 2.3 }, { s: 6, f: N.F2, d: 1.7 },
  { s: 9, f: N.D2, d: 2.0 }, { s: 13, f: N.E2, d: 1.7 },
];
const WINTER_PIANO = [
  { s: 1, f: N.E4 }, { s: 3, f: N.C5 }, { s: 5, f: N.B4 },
  { s: 8, f: N.A4 }, { s: 11, f: N.F4 }, { s: 14, f: N.E4 },
];

// 6. 1890 TWO WESTS CHORALE (F Major / D Minor open-fifths Americana brass & strings, 16 steps)
const CHORALE_CHORDS = [
  { s: 0, notes: [N.F2, N.C3, N.A3, N.C4], d: 1.9 },
  { s: 4, notes: [N.D2, N.A2, N.F3, N.D4], d: 1.9 },
  { s: 8, notes: [N.Bb2, N.F3, N.D4, N.F4], d: 1.9 },
  { s: 12, notes: [N.C3, N.G3, N.C4, N.E4], d: 1.9 },
];
const CHORALE_LEAD = [
  { s: 0, f: N.C5, d: 1.1 }, { s: 3, f: N.A4, d: 0.7 },
  { s: 4, f: N.F4, d: 1.2 }, { s: 7, f: N.G4, d: 0.6 },
  { s: 8, f: N.A4, d: 1.1 }, { s: 11, f: N.F4, d: 0.7 },
  { s: 12, f: N.G4, d: 1.6 },
];

export class FrontierMusicEngine {
  constructor(isAliveFn = null) {
    this.isAliveFn = typeof isAliveFn === 'function' ? isAliveFn : () => true;
    this.ctx = null;
    this.masterGain = null;
    this.musicBus = null;
    this.sfxBus = null;
    this.windNodes = null;
    this.noiseBuf = null;
    this.mode = 'gold_fever';
    this.step = 0;
    this.loopTimer = null;
    this.isPlaying = false;
    this.ducked = false;
    this.destroyed = false;
    this.muted = false;
    try {
      this.muted = localStorage.getItem(STORAGE_MUTE_KEY) === 'true';
    } catch (_) {}

    this._onVis = () => this.handleVisibility();
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this._onVis);
    }
  }

  checkAlive() {
    if (this.destroyed) return false;
    if (!this.isAliveFn()) {
      this.destroy();
      return false;
    }
    return true;
  }

  handleVisibility() {
    if (!this.ctx || typeof document === 'undefined') return;
    if (document.hidden) {
      if (this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
    } else if (!this.muted && this.isPlaying && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  createReverb(ctx, sec = 1.45, decay = 2.5) {
    const len = Math.floor(ctx.sampleRate * sec);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let prev = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        prev = prev * 0.78 + w * 0.22;
        d[i] = prev * Math.pow(1 - i / len, decay);
      }
    }
    const conv = ctx.createConvolver();
    conv.buffer = buf;
    return conv;
  }

  getNoiseBuffer(ctx) {
    if (this.noiseBuf) return this.noiseBuf;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
    return buf;
  }

  ensureCtx() {
    if (!this.checkAlive() || typeof window === 'undefined') return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AC();
      window.__hhRegisterAudioCtx?.(this.ctx);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0.0001 : 0.88;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = this.targetMusicGain();

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.88;

      const rev = this.createReverb(this.ctx);
      const wet = this.ctx.createGain();
      wet.gain.value = 0.32;
      const dry = this.ctx.createGain();
      dry.gain.value = 0.76;

      this.musicBus.connect(dry);
      this.musicBus.connect(rev);
      rev.connect(wet);
      dry.connect(this.masterGain);
      wet.connect(this.masterGain);
      this.sfxBus.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (!this.muted && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  targetMusicGain() {
    if (this.muted) return 0.0001;
    let base = 0.23;
    if (this.mode === 'paha_sapa' || this.mode === 'winter_plains') base = 0.2;
    if (this.mode === 'two_wests') base = 0.24;
    return this.ducked ? base * 0.26 : base;
  }

  syncGains() {
    if (!this.ctx || !this.masterGain || !this.musicBus) return;
    const t = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(t);
    this.masterGain.gain.setTargetAtTime(this.muted ? 0.0001 : 0.88, t, 0.06);
    this.musicBus.gain.cancelScheduledValues(t);
    this.musicBus.gain.setTargetAtTime(this.targetMusicGain(), t, 0.16);
  }

  syncWindAmbience() {
    const wantWind = !this.muted && this.isPlaying && this.mode === 'winter_plains' && this.ctx;
    if (wantWind && !this.windNodes) {
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 430;
      bp.Q.value = 2.8;
      const g = ctx.createGain();
      g.gain.value = 0.035;
      src.connect(bp).connect(g).connect(this.musicBus);
      src.start();
      this.windNodes = { src, g };
    } else if (!wantWind && this.windNodes) {
      try {
        this.windNodes.src.stop();
        this.windNodes.src.disconnect();
      } catch (_) {}
      this.windNodes = null;
    }
  }

  getTrackLabel() {
    return this.muted ? 'Muted' : FRONTIER_TRACK_LABELS[this.mode] || FRONTIER_TRACK_LABELS.gold_fever;
  }

  wake(preferredMode = null) {
    if (!this.checkAlive()) return;
    if (preferredMode && preferredMode !== this.mode) {
      this.mode = preferredMode;
      this.step = 0;
    }
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (!this.muted && !this.isPlaying) {
      this.isPlaying = true;
      this.syncWindAmbience();
      this.syncGains();
      this.tick();
    } else {
      this.syncWindAmbience();
      this.syncGains();
    }
  }

  setMode(nextMode) {
    if (!nextMode || !this.checkAlive()) return;
    if (this.mode !== nextMode) {
      this.mode = nextMode;
      this.step = 0;
    }
    this.syncWindAmbience();
    this.syncGains();
    if (!this.isPlaying && !this.muted && this.ctx) {
      this.isPlaying = true;
      this.tick();
    }
  }

  setDucked(flag) {
    this.ducked = Boolean(flag);
    this.syncGains();
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    try {
      localStorage.setItem(STORAGE_MUTE_KEY, String(this.muted));
    } catch (_) {}
    if (this.muted) {
      this.syncWindAmbience();
      this.syncGains();
    } else {
      this.wake(this.mode);
    }
  }

  // --------------------------------------------------- INSTRUMENTS
  pluck(freq, dur = 0.24, bright = 1800, gain = 0.16, type = 'triangle') {
    const ctx = this.ctx;
    if (!ctx || !freq) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(bright, t);
    flt.frequency.exponentialRampToValueAtTime(Math.max(260, bright * 0.28), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(flt).connect(g).connect(this.musicBus);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  bowed(freq, dur = 0.8, cutoff = 950, gain = 0.12, vibrato = true) {
    const ctx = this.ctx;
    if (!ctx || !freq) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    if (vibrato) {
      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      lfo.frequency.value = 5.2;
      lfoG.gain.value = freq * 0.008;
      lfo.connect(lfoG).connect(osc.frequency);
      lfo.start(t);
      lfo.stop(t + dur + 0.05);
    }
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(cutoff, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + Math.min(0.14, dur * 0.3));
    g.gain.setValueAtTime(gain * 0.85, t + dur * 0.72);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(flt).connect(g).connect(this.musicBus);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  tackPiano(freq, dur = 0.28, gain = 0.14) {
    const ctx = this.ctx;
    if (!ctx || !freq) return;
    const t = ctx.currentTime;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o1.type = 'triangle';
    o2.type = 'sawtooth';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 1.003, t);
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(2400, t);
    flt.frequency.exponentialRampToValueAtTime(520, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o1.connect(flt);
    o2.connect(flt);
    flt.connect(g).connect(this.musicBus);
    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.03);
    o2.stop(t + dur + 0.03);
  }

  brush(dur = 0.07, freq = 1800, gain = 0.045) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(g).connect(this.musicBus);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  frameDrum(strength = 1) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92, t);
    osc.frequency.exponentialRampToValueAtTime(46, t + 0.28);
    g.gain.setValueAtTime(0.2 * strength, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
    osc.connect(g).connect(this.musicBus);
    osc.start(t);
    osc.stop(t + 0.36);
  }

  // --------------------------------------------------- SEQUENCER
  stepMs() {
    switch (this.mode) {
      case 'gold_fever': return 195;
      case 'overland_trail': return 255;
      case 'railhead_saloon': return 205;
      case 'paha_sapa': return 340;
      case 'winter_plains': return 390;
      case 'two_wests': return 360;
      default: return 230;
    }
  }

  tick() {
    if (this.loopTimer) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    if (!this.checkAlive() || !this.isPlaying) return;

    if (!this.muted && this.ctx && this.ctx.state === 'running') {
      const s = this.step % 16;
      if (this.mode === 'gold_fever') {
        if (GOLD_BASS[s]) this.pluck(GOLD_BASS[s], 0.32, 650, 0.17, 'triangle');
        if (GOLD_BANJO[s]) this.pluck(GOLD_BANJO[s], 0.19, 2600, 0.11, 'sawtooth');
        const fid = GOLD_FIDDLE.find((n) => n.s === s);
        if (fid) this.bowed(fid.f, fid.d, 1550, 0.095, true);
      } else if (this.mode === 'overland_trail') {
        if (s % 4 === 0) this.brush(0.06, 900, 0.035);
        if (TRAIL_BASS[s]) this.pluck(TRAIL_BASS[s], 0.48, 520, 0.16, 'triangle');
        if (TRAIL_GUITAR[s]) this.pluck(TRAIL_GUITAR[s], 0.28, 1500, 0.11, 'triangle');
        const hm = TRAIL_HARMONICA.find((n) => n.s === s);
        if (hm) this.bowed(hm.f, hm.d, 1300, 0.085, true);
      } else if (this.mode === 'railhead_saloon') {
        this.brush(s % 2 === 0 ? 0.055 : 0.085, s % 2 === 0 ? 2200 : 1500, s % 4 === 2 ? 0.055 : 0.03);
        if (RAIL_BASS[s]) this.pluck(RAIL_BASS[s], 0.28, 680, 0.17, 'triangle');
        if (RAIL_CHORDS[s]) this.tackPiano(RAIL_CHORDS[s], 0.18, 0.09);
        if (RAIL_MELODY[s]) this.tackPiano(RAIL_MELODY[s], 0.24, 0.12);
      } else if (this.mode === 'paha_sapa') {
        if (PAHA_DRUM[s]) this.frameDrum(PAHA_DRUM[s]);
        const cel = PAHA_CELLO.find((n) => n.s === s);
        if (cel) this.bowed(cel.f, cel.d, 540, 0.13, false);
        const hn = PAHA_HORN.find((n) => n.s === s);
        if (hn) this.bowed(hn.f, hn.d, 780, 0.095, true);
      } else if (this.mode === 'winter_plains') {
        const wb = WINTER_BASS.find((n) => n.s === s);
        if (wb) this.bowed(wb.f, wb.d, 440, 0.12, false);
        const wp = WINTER_PIANO.find((n) => n.s === s);
        if (wp) this.pluck(wp.f, 0.9, 900, 0.11, 'sine');
      } else if (this.mode === 'two_wests') {
        const ch = CHORALE_CHORDS.find((n) => n.s === s);
        if (ch) ch.notes.forEach((f) => this.bowed(f, ch.d, 820, 0.06, false));
        const ld = CHORALE_LEAD.find((n) => n.s === s);
        if (ld) this.bowed(ld.f, ld.d, 1200, 0.095, true);
      }
      this.step = (this.step + 1) % 16;
    }

    this.loopTimer = setTimeout(() => this.tick(), this.stepMs());
  }

  // --------------------------------------------------- FOLEY SFX
  toneSfx(freq, dur = 0.12, type = 'sine', gain = 0.1, slideTo = null) {
    if (this.muted || !this.checkAlive()) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  noiseSfx(dur = 0.25, bpFreq = 800, q = 1.5, gain = 0.12) {
    if (this.muted || !this.checkAlive()) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(bpFreq, t);
    bp.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(g).connect(this.sfxBus);
    src.start(t);
    src.stop(t + dur + 0.03);
  }

  click() { this.toneSfx(620, 0.055, 'triangle', 0.07); }
  creak() {
    this.toneSfx(190, 0.18, 'sawtooth', 0.065, 125);
    setTimeout(() => this.toneSfx(145, 0.14, 'triangle', 0.055, 110), 70);
  }
  blizzard() {
    this.noiseSfx(0.75, 620, 2.4, 0.18);
    this.toneSfx(210, 0.45, 'sawtooth', 0.06, 130);
  }
  wagonSuccess() {
    [N.D4, N.Fs4, N.A4, N.D5].forEach((f, i) => setTimeout(() => this.toneSfx(f, 0.22, 'triangle', 0.11), i * 95));
  }
  dialClick() {
    this.toneSfx(980, 0.035, 'square', 0.05, 540);
  }
  safeOpen() {
    this.toneSfx(135, 0.16, 'triangle', 0.16, 78);
    setTimeout(() => this.toneSfx(523.25, 0.18, 'sine', 0.11), 130);
    setTimeout(() => this.toneSfx(659.25, 0.26, 'sine', 0.11), 240);
  }
  buildThud() {
    this.toneSfx(115, 0.15, 'sine', 0.18, 58);
    this.noiseSfx(0.09, 420, 1.2, 0.09);
  }
  windSpin() {
    this.noiseSfx(0.38, 950, 2.2, 0.09);
    this.toneSfx(587.33, 0.2, 'sine', 0.09, 783.99);
  }
  wireTwang() {
    this.toneSfx(330, 0.34, 'sawtooth', 0.09, 415);
  }
  dominoCascade() {
    [0, 110, 220, 330].forEach((ms, i) => {
      setTimeout(() => {
        this.toneSfx(440 + i * 95, 0.08, 'triangle', 0.11);
        this.noiseSfx(0.045, 1600, 2.0, 0.07);
      }, ms);
    });
  }
  stampThud() {
    this.toneSfx(96, 0.16, 'sine', 0.22, 48);
    this.noiseSfx(0.11, 520, 1.1, 0.14);
  }
  chime() {
    [N.C5, N.E5, N.G5].forEach((f, i) => setTimeout(() => this.toneSfx(f, 0.24, 'sine', 0.11), i * 105));
  }
  wrong() {
    this.toneSfx(165, 0.24, 'sawtooth', 0.07, 122);
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.isPlaying = false;
    if (this.loopTimer) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    this.syncWindAmbience();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._onVis);
    }
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch (_) {}
      this.ctx = null;
    }
  }
}
