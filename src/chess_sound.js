/**
 * Pure Web Audio API sound effects for Solo Chess & Physical Room Club Mode.
 * Zero external audio assets or network calls.
 */
export function playClubSound(kind = 'tap') {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window.__chessSharedAudioCtx || window.__chessSharedAudioCtx.state === 'closed') {
      window.__chessSharedAudioCtx = new AudioCtx();
    }
    const ctx = window.__chessSharedAudioCtx;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const tone = (freq, start, dur, type = 'triangle', vol = 0.22) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.04);
    };

    if (kind === 'tick') {
      tone(520, 0, 0.05, 'sine', 0.12);
    } else if (kind === 'win' || kind === 'bounty') {
      tone(523.25, 0, 0.16, 'triangle', 0.25);
      tone(659.25, 0.12, 0.16, 'triangle', 0.25);
      tone(783.99, 0.24, 0.18, 'triangle', 0.26);
      tone(1046.5, 0.38, 0.45, 'triangle', 0.3);
    } else if (kind === 'gong') {
      tone(220, 0, 0.9, 'sawtooth', 0.28);
      tone(440, 0, 0.7, 'triangle', 0.25);
      tone(880, 0.25, 0.35, 'square', 0.18);
      tone(660, 0.55, 0.35, 'square', 0.18);
      tone(880, 0.85, 0.55, 'triangle', 0.28);
    } else if (kind === 'check') {
      tone(880, 0, 0.11, 'triangle', 0.26);
      tone(659.25, 0.09, 0.18, 'triangle', 0.26);
      tone(987.77, 0.2, 0.22, 'sine', 0.22);
    } else if (kind === 'draw') {
      tone(523.25, 0, 0.14, 'triangle', 0.2);
      tone(440, 0.13, 0.16, 'triangle', 0.2);
      tone(523.25, 0.28, 0.28, 'sine', 0.2);
    } else if (kind === 'premove') {
      tone(740, 0, 0.045, 'sine', 0.14);
    } else if (kind === 'capture') {
      tone(420, 0, 0.06, 'triangle', 0.2);
      tone(300, 0.035, 0.07, 'sine', 0.18);
    } else if (kind === 'wrong') {
      tone(240, 0, 0.18, 'sawtooth', 0.2);
      tone(180, 0.15, 0.28, 'sawtooth', 0.2);
    } else if (kind === 'move') {
      tone(600, 0, 0.06, 'sine', 0.15);
    }
  } catch (_) {}
}
