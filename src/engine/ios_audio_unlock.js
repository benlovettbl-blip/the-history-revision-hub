/**
 * iOS Safari Audio Session & First-Gesture WebAudio Unlocker
 * 1. Sets navigator.audioSession.type = 'playback' (iOS 17+) so the physical side silent switch
 *    does not mute educational narration, Story Cards, or Arcade sound effects.
 * 2. Resumes any registered WebAudio contexts on the first user pointer/touch/key gesture.
 */

const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

const registeredContexts = new Set();
let unlockedOnce = false;
let initialized = false;

export function isIosOrAppleWebKit() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/i.test(ua)) return true;
  if (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1) return true;
  return /Safari/i.test(ua) && !/Chrome|CriOS|FxiOS|Edg|OPR|Android/i.test(ua);
}

export function tryConfigureIosPlaybackSession() {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.audioSession &&
      navigator.audioSession.type !== 'playback'
    ) {
      navigator.audioSession.type = 'playback';
    }
  } catch (e) {}
}

/**
 * Unlock a specific HTMLAudioElement synchronously inside a user tap/click gesture
 * so iOS Safari allows later async or setTimeout-delayed .play() / src swaps on it.
 */
export function primeAudioElementForIos(audioEl, shouldPauseAfterPrime = null) {
  tryConfigureIosPlaybackSession();
  if (!audioEl || audioEl.__hhIosUnlocked) return;
  audioEl.__hhIosUnlocked = true;

  const hasSrc = Boolean(audioEl.getAttribute('src'));
  const prevMuted = Boolean(audioEl.muted);
  if (!hasSrc) {
    audioEl.src = SILENT_WAV_DATA_URI;
    audioEl.muted = true;
    const p = audioEl.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (audioEl.src === SILENT_WAV_DATA_URI) {
          try {
            audioEl.pause();
          } catch (_) {}
        }
        audioEl.muted = prevMuted;
      }).catch(() => {
        audioEl.muted = prevMuted;
        audioEl.__hhIosUnlocked = false;
      });
    } else {
      audioEl.muted = prevMuted;
    }
    return;
  }

  if (audioEl.paused) {
    audioEl.muted = true;
    const p = audioEl.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        const shouldPause =
          typeof shouldPauseAfterPrime === 'function' ? Boolean(shouldPauseAfterPrime()) : true;
        if (shouldPause) {
          try {
            audioEl.pause();
            audioEl.currentTime = 0;
          } catch (_) {}
        }
        audioEl.muted = prevMuted;
      }).catch(() => {
        audioEl.muted = prevMuted;
        audioEl.__hhIosUnlocked = false;
      });
    } else {
      audioEl.muted = prevMuted;
    }
  }
}

export function registerAudioContext(ctx) {
  if (!ctx) return ctx;
  registeredContexts.add(ctx);
  tryConfigureIosPlaybackSession();
  if (unlockedOnce && ctx.state === 'suspended') {
    try {
      ctx.resume();
    } catch (e) {}
  }
  return ctx;
}

export function unlockRegisteredAudioNow() {
  tryConfigureIosPlaybackSession();
  registeredContexts.forEach((ctx) => {
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      if (!ctx.__hhSilentPrimed && typeof ctx.createBuffer === 'function') {
        ctx.__hhSilentPrimed = true;
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      }
    } catch (e) {}
  });
  unlockedOnce = true;
}

export function initIosAudioUnlock() {
  if (typeof window === 'undefined') return;
  window.__hhRegisterAudioCtx = registerAudioContext;
  window.__hhUnlockAudioNow = unlockRegisteredAudioNow;

  if (initialized) return;
  initialized = true;

  tryConfigureIosPlaybackSession();

  const onFirstGesture = () => {
    unlockRegisteredAudioNow();
  };

  ['pointerdown', 'touchend', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, onFirstGesture, { passive: true, capture: true });
  });
}
