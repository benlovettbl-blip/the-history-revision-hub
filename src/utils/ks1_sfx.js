/**
 * Sensory-Friendly "Wooden Toybox" Web Audio SFX Engine (`src/utils/ks1_sfx.js`)
 *
 * Built specifically for UK Key Stage 1 (Ages 5–7) and SEND/autism-inclusive classrooms:
 *  - Zero external audio files; lazy-initialized Web Audio API oscillators
 *  - Warm organic acoustic envelopes (marimba/kalimba/wooden block — zero harsh buzzers)
 *  - Suppresses repeated error audio when wrongStreak > 1 to prevent frustration loops
 *  - Independent on/off preference persisted in localStorage (`historystep_ks1_sfx`)
 */

const STORAGE_KEY = 'historystep_ks1_sfx';

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch (_) {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isKs1SfxEnabled() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === '0' || raw === 'false') return false;
  } catch (_) {}
  return true;
}

export function setKs1SfxEnabled(enabled) {
  const next = Boolean(enabled);
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
  } catch (_) {}
  return next;
}

export function toggleKs1Sfx() {
  return setKs1SfxEnabled(!isKs1SfxEnabled());
}

function playTone(freq, startOffset, dur, vol, type = 'sine', slideTo = null) {
  if (!isKs1SfxEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const t = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.025);
  } catch (_) {}
}

/** Gentle wooden click (~55ms) for tactile UI confirmation. */
export function playKs1Tap() {
  playTone(520, 0, 0.055, 0.12, 'triangle', 380);
}

/** Warm 2-note ascending kalimba chime (C5 -> G5) for correct answers. */
export function playKs1Correct() {
  playTone(523.25, 0, 0.22, 0.17, 'sine');
  playTone(1046.5, 0, 0.12, 0.045, 'triangle');
  playTone(783.99, 0.11, 0.34, 0.19, 'sine');
  playTone(1567.98, 0.11, 0.18, 0.045, 'triangle');
}

/**
 * Soft, neutral wooden thock for incorrect answers ("registered — try another one").
 * Suppresses audio when wrongStreak > 1 so consecutive errors never trigger overload.
 */
export function playKs1SoftFail(wrongStreak = 1) {
  if (Number(wrongStreak) > 1) return;
  playTone(260, 0, 0.09, 0.12, 'sine', 210);
}

/** Cosy 4-note ascending glockenspiel/harp flourish (C5 -> E5 -> G5 -> C6). */
export function playKs1Complete() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => playTone(n, i * 0.11, 0.42, 0.15, 'sine'));
}
