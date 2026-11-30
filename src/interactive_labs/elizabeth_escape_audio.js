/**
 * Procedural Tudor Web Audio + Studio British Voiceover Engine for
 * "The Cipher of Fotheringhay: Escape of Mary, Queen of Scots (1568–1587)"
 *
 * Includes strict DOM-disconnect & route-change self-termination so zero
 * lute oscillators, timers, or MP3 voiceovers ever bleed outside the game.
 */

import { resolveAudioUrl } from '../engine/assets.js';

export class ElizabethEscapeAudio {
  constructor(isAliveFn = null) {
    this.ctx = null;
    this.muted = false;
    this.destroyed = false;
    this.mode = 'silent';
    this.loopTimer = null;
    this.stepIdx = 0;
    this.voiceEl = null;
    this.lastVoiceClipId = '';
    this.isAliveFn = typeof isAliveFn === 'function' ? isAliveFn : null;
    this.activeOscs = new Set();
    this.pendingTimers = new Set();
  }

  checkAlive() {
    if (this.destroyed) return false;
    if (this.isAliveFn && !this.isAliveFn()) {
      this.destroy();
      return false;
    }
    return true;
  }

  setTrackedTimeout(fn, delayMs) {
    if (!this.checkAlive()) return null;
    const id = setTimeout(() => {
      this.pendingTimers.delete(id);
      if (!this.checkAlive()) return;
      fn();
    }, delayMs);
    this.pendingTimers.add(id);
    return id;
  }

  clearPendingTimers() {
    this.pendingTimers.forEach((id) => clearTimeout(id));
    this.pendingTimers.clear();
  }

  stopActiveOscillators() {
    this.activeOscs.forEach((osc) => {
      try {
        osc.onended = null;
        osc.stop();
      } catch (_) {}
      try {
        osc.disconnect();
      } catch (_) {}
    });
    this.activeOscs.clear();
  }

  trackOscillator(osc) {
    this.activeOscs.add(osc);
    osc.onended = () => {
      this.activeOscs.delete(osc);
      try {
        osc.disconnect();
      } catch (_) {}
    };
  }

  ensureCtx() {
    if (this.muted || !this.checkAlive() || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtx();
      window.__hhRegisterAudioCtx?.(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    if (this.muted) {
      this.stopMusic();
      this.stopVoice();
    } else if (this.mode !== 'silent' && this.checkAlive()) {
      this.startMusic(this.mode);
    }
  }

  stopVoice() {
    if (this.voiceEl) {
      try {
        this.voiceEl.onended = null;
        this.voiceEl.pause();
        this.voiceEl.currentTime = 0;
        this.voiceEl.removeAttribute('src');
        this.voiceEl.load();
      } catch (_) {}
      this.voiceEl = null;
    }
  }

  playVoice(clipId, onEnded = null) {
    this.stopVoice();
    if (!clipId || !this.checkAlive()) return;
    this.lastVoiceClipId = clipId;
    if (this.muted || typeof Audio === 'undefined') return;
    const el = new Audio(resolveAudioUrl(`/audio/labs/elizabeth_mary_escape/${clipId}.mp3`));
    el.preload = 'auto';
    el.volume = 0.96;
    if (typeof onEnded === 'function') {
      el.onended = () => {
        if (this.voiceEl === el && this.checkAlive()) {
          onEnded();
        }
      };
    }
    this.voiceEl = el;
    el.play().catch(() => {});
  }

  replayVoice() {
    if (this.lastVoiceClipId && this.checkAlive()) {
      this.playVoice(this.lastVoiceClipId);
    }
  }

  stopMusic() {
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    this.clearPendingTimers();
    this.stopActiveOscillators();
  }

  startMusic(mode = 'prologue') {
    this.mode = mode;
    this.stopMusic();
    if (this.muted || mode === 'silent' || !this.checkAlive()) return;

    const PROLOGUE_NOTES = [146.83, 220.0, 261.63, 293.66, 261.63, 220.0, 174.61, 164.81];
    const TENSION_NOTES = [146.83, 155.56, 220.0, 146.83, 174.61, 164.81, 130.81, 146.83];
    const FINALE_NOTES = [110.0, 146.83, 130.81, 110.0];

    const intervalMs = mode === 'finale' ? 2600 : mode === 'tension' ? 980 : 1350;

    const tick = () => {
      if (!this.checkAlive() || this.muted) return;
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const seq =
        mode === 'finale' ? FINALE_NOTES : mode === 'tension' ? TENSION_NOTES : PROLOGUE_NOTES;
      const freq = seq[this.stepIdx % seq.length];
      this.stepIdx += 1;

      const duck = this.voiceEl && !this.voiceEl.paused ? 0.34 : 1.0;

      if (mode === 'finale') {
        this.playBellTone(freq, 2.2, 0.062 * duck);
        return;
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = mode === 'tension' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const peak = (mode === 'tension' ? 0.034 : 0.042) * duck;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (mode === 'tension' ? 0.78 : 1.15));

      osc.connect(gain);
      gain.connect(ctx.destination);
      this.trackOscillator(osc);
      osc.start(now);
      osc.stop(now + 1.25);

      if (this.stepIdx % 4 === 1) {
        const bass = ctx.createOscillator();
        const bGain = ctx.createGain();
        bass.type = 'sine';
        bass.frequency.setValueAtTime(73.42, now);
        bGain.gain.setValueAtTime(0.0001, now);
        bGain.gain.exponentialRampToValueAtTime(0.036 * duck, now + 0.25);
        bGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
        bass.connect(bGain);
        bGain.connect(ctx.destination);
        this.trackOscillator(bass);
        bass.start(now);
        bass.stop(now + 2.9);
      }
    };

    tick();
    this.loopTimer = setInterval(tick, intervalMs);
  }

  playBellTone(baseFreq = 110, dur = 2.6, volume = 0.1) {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    [
      { ratio: 1, amp: volume },
      { ratio: 2.0, amp: volume * 0.45 },
      { ratio: 2.756, amp: volume * 0.22 },
    ].forEach(({ ratio, amp }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * ratio, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(amp, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      this.trackOscillator(osc);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    });
  }

  lockClick() {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.06);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g);
    g.connect(ctx.destination);
    this.trackOscillator(osc);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  unlockChime() {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    [293.66, 369.99, 440.0, 587.33].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      g.gain.setValueAtTime(0.001, now + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.09, now + i * 0.09 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.42);
      osc.connect(g);
      g.connect(ctx.destination);
      this.trackOscillator(osc);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.45);
    });
  }

  wrongBuzzer() {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.linearRampToValueAtTime(115, now + 0.22);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(ctx.destination);
    this.trackOscillator(osc);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  waxSealSlam() {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.42);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    osc.connect(g);
    g.connect(ctx.destination);
    this.trackOscillator(osc);
    osc.start(now);
    osc.stop(now + 0.5);
    this.setTrackedTimeout(() => this.playBellTone(98, 2.8, 0.12), 380);
  }

  destroy() {
    this.destroyed = true;
    this.mode = 'silent';
    this.stopVoice();
    this.stopMusic();
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch (_) {}
      this.ctx = null;
    }
  }
}
