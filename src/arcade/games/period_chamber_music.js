/**
 * Reusable Multi-Era Period Chamber Music Engine for GCSE Showcase Games
 * - Weimar Crisis Desk (4 movements): 1919 Berlin March, 1923 Cabaret, 1926 Golden Swing, 1933 Cello Nocturne
 * - Quacks & Cures (5 movements): 1348 Abbey Lute, 1665 Royal Harpsichord, 1865 Victorian Strings, 1917 RAMC Cello, 1948 NHS Chorale
 *
 * Auto-ducks under Studio voiceovers, pauses on tab hide, and self-terminates on DOM disconnect (zero bleed).
 */

const P = {
  C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.0, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25,
};

export const PERIOD_TRACK_LABELS = {
  // Weimar (1918-1933)
  weimar_1918: '1919 Berlin Republic March',
  weimar_1923: '1923 Hyperinflation Cabaret',
  weimar_golden: '1926 Golden Twenties Café',
  weimar_1933: '1933 Chancellery Nocturne',
  // Medicine (c.1250-Present)
  med_medieval: '1348 Abbey Lute & Drone',
  med_renaissance: '1665 Royal Society Harpsichord',
  med_industrial: '1865 Victorian Ward Strings',
  med_ww1: '1917 Western Front Cello',
  med_nhs: '1948 NHS Optimism Chorale',
};

const SCORE_PATTERNS = {
  weimar_1918: {
    ms: 235,
    bass: [P.D2, 0, P.A2, 0, P.Bb2, 0, P.A2, 0, P.G2, 0, P.D2, 0, P.A2, 0, P.D2, 0],
    lead: [P.D4, 0, P.F4, P.E4, P.D4, 0, P.A3, 0, P.Bb3, 0, P.A3, P.G3, P.A3, 0, P.D4, 0],
    leadStyle: 'bowed',
    snare: true,
  },
  weimar_1923: {
    ms: 195,
    bass: [P.C3, 0, P.G2, 0, P.Ab3, 0, P.G2, 0, P.F2, 0, P.C3, 0, P.G2, 0, P.B2, 0],
    lead: [P.Eb4, P.D4, P.C4, 0, P.G4, P.F4, P.Eb4, 0, P.D4, P.C4, P.B3, 0, P.G4, 0, P.Eb4, 0],
    leadStyle: 'piano',
    snare: false,
  },
  weimar_golden: {
    ms: 210,
    bass: [P.F2, 0, P.C3, 0, P.D2, 0, P.A2, 0, P.Bb2, 0, P.F2, 0, P.C3, 0, P.G2, 0],
    lead: [P.A4, 0, P.C5, P.A4, P.F4, 0, P.G4, P.A4, P.Bb4, 0, P.A4, P.G4, P.C5, 0, P.A4, 0],
    leadStyle: 'piano',
    snare: false,
  },
  weimar_1933: {
    ms: 360,
    bass: [P.D2, 0, 0, 0, P.Bb2, 0, 0, 0, P.G2, 0, 0, 0, P.A2, 0, 0, 0],
    lead: [P.A3, 0, P.F4, 0, P.E4, 0, P.D4, 0, P.C4, 0, P.Bb3, 0, P.A3, 0, 0, 0],
    leadStyle: 'bowed',
    snare: false,
  },
  med_medieval: {
    ms: 310,
    bass: [P.D2, 0, 0, 0, P.A2, 0, 0, 0, P.D2, 0, 0, 0, P.C3, 0, P.A2, 0],
    lead: [P.D4, 0, P.F4, P.G4, P.A4, 0, P.G4, P.F4, P.E4, 0, P.D4, P.C4, P.D4, 0, 0, 0],
    leadStyle: 'lute',
    snare: false,
  },
  med_renaissance: {
    ms: 205,
    bass: [P.G2, 0, P.D3, 0, P.E2, 0, P.B2, 0, P.C3, 0, P.G2, 0, P.D3, 0, P.G2, 0],
    lead: [P.B4, P.G4, P.D4, P.G4, P.B4, P.E4, P.G4, P.B4, P.C5, P.G4, P.E4, P.G4, P.Fs4, P.D4, P.A4, P.G4],
    leadStyle: 'harpsichord',
    snare: false,
  },
  med_industrial: {
    ms: 220,
    bass: [P.A2, 0, P.E2, 0, P.F2, 0, P.C3, 0, P.D2, 0, P.A2, 0, P.E2, 0, P.A2, 0],
    lead: [P.E4, 0, P.A4, P.B4, P.C5, 0, P.A4, 0, P.F4, 0, P.A4, P.G4, P.E4, 0, 0, 0],
    leadStyle: 'bowed',
    snare: true,
  },
  med_ww1: {
    ms: 340,
    bass: [P.E2, 0, 0, 0, P.C2, 0, 0, 0, P.G2, 0, 0, 0, P.B2, 0, 0, 0],
    lead: [P.B3, 0, P.E4, 0, P.G4, 0, P.Fs4, 0, P.E4, 0, P.D4, 0, P.B3, 0, 0, 0],
    leadStyle: 'bowed',
    snare: false,
  },
  med_nhs: {
    ms: 260,
    bass: [P.C2, 0, P.G2, 0, P.A2, 0, P.E2, 0, P.F2, 0, P.C3, 0, P.G2, 0, P.C2, 0],
    lead: [P.G4, 0, P.C5, 0, P.E5, P.D5, P.C5, 0, P.A4, 0, P.C5, P.A4, P.G4, 0, P.C5, 0],
    leadStyle: 'piano',
    snare: false,
  },
};

export class PeriodChamberMusic {
  constructor(initialMode = 'weimar_1918', isAliveFn = null) {
    this.isAliveFn = typeof isAliveFn === 'function' ? isAliveFn : () => true;
    this.mode = initialMode;
    this.ctx = null;
    this.master = null;
    this.bus = null;
    this.noiseBuf = null;
    this.step = 0;
    this.timer = null;
    this.playing = false;
    this.muted = false;
    this.ducked = false;
    this.destroyed = false;

    this._onVis = () => {
      if (!this.ctx || typeof document === 'undefined') return;
      if (document.hidden) {
        if (this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
      } else if (!this.muted && this.playing && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    };
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this._onVis);
  }

  alive() {
    if (this.destroyed) return false;
    if (!this.isAliveFn()) {
      this.destroy();
      return false;
    }
    return true;
  }

  ensureCtx() {
    if (!this.alive() || typeof window === 'undefined') return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AC();
      window.__hhRegisterAudioCtx?.(this.ctx);
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0.0001 : 0.84;
      this.bus = this.ctx.createGain();
      this.bus.gain.value = this.targetGain();
      this.bus.connect(this.master).connect(this.ctx.destination);
    }
    if (!this.muted && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  targetGain() {
    if (this.muted) return 0.0001;
    return this.ducked ? 0.055 : 0.19;
  }

  syncGain() {
    if (!this.ctx || !this.master || !this.bus) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.muted ? 0.0001 : 0.84, t, 0.06);
    this.bus.gain.setTargetAtTime(this.targetGain(), t, 0.15);
  }

  getTrackLabel() {
    return this.muted ? 'Muted' : PERIOD_TRACK_LABELS[this.mode] || 'Period Score';
  }

  wake(nextMode = null) {
    if (!this.alive()) return;
    if (nextMode && nextMode !== this.mode) {
      this.mode = nextMode;
      this.step = 0;
    }
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (!this.muted && !this.playing) {
      this.playing = true;
      this.syncGain();
      this.tick();
    } else {
      this.syncGain();
    }
  }

  setMode(nextMode) {
    if (!nextMode || !this.alive()) return;
    if (this.mode !== nextMode) {
      this.mode = nextMode;
      this.step = 0;
    }
    this.syncGain();
    if (!this.playing && !this.muted && this.ctx) {
      this.playing = true;
      this.tick();
    }
  }

  setDucked(flag) {
    this.ducked = Boolean(flag);
    this.syncGain();
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    if (this.muted) this.syncGain();
    else this.wake(this.mode);
  }

  note(freq, dur, style) {
    const ctx = this.ctx;
    if (!ctx || !freq) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    if (style === 'harpsichord') {
      osc.type = 'sawtooth';
      flt.frequency.setValueAtTime(2400, t);
      flt.frequency.exponentialRampToValueAtTime(520, t + dur);
    } else if (style === 'lute') {
      osc.type = 'triangle';
      flt.frequency.setValueAtTime(1400, t);
      flt.frequency.exponentialRampToValueAtTime(340, t + dur);
    } else if (style === 'bowed') {
      osc.type = 'sawtooth';
      flt.frequency.setValueAtTime(860, t);
    } else {
      osc.type = 'triangle';
      flt.frequency.setValueAtTime(1800, t);
      flt.frequency.exponentialRampToValueAtTime(480, t + dur);
    }
    flt.type = 'lowpass';
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(style === 'bowed' ? 0.11 : 0.14, t + (style === 'bowed' ? 0.08 : 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(flt).connect(g).connect(this.bus);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  brush() {
    const ctx = this.ctx;
    if (!ctx) return;
    if (!this.noiseBuf) {
      const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    }
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1600;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.04, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    src.connect(bp).connect(g).connect(this.bus);
    src.start(t);
    src.stop(t + 0.08);
  }

  tick() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (!this.alive() || !this.playing) return;
    const pat = SCORE_PATTERNS[this.mode] || SCORE_PATTERNS.weimar_1918;
    if (!this.muted && this.ctx && this.ctx.state === 'running') {
      const s = this.step % 16;
      if (pat.snare && s % 4 === 2) this.brush();
      if (pat.bass[s]) this.note(pat.bass[s], (pat.ms / 1000) * 1.9, 'lute');
      if (pat.lead[s]) this.note(pat.lead[s], (pat.ms / 1000) * (pat.leadStyle === 'bowed' ? 2.4 : 1.4), pat.leadStyle);
      this.step = (this.step + 1) % 16;
    }
    this.timer = setTimeout(() => this.tick(), pat.ms);
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.playing = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', this._onVis);
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch (_) {}
      this.ctx = null;
    }
  }
}
