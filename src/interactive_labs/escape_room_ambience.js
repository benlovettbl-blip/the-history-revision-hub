/**
 * Shared Procedural Ambient Soundscape & Tactile Foley Engine
 * Pure Web Audio API synthesis — zero external MP3 downloads, zero copyright risk,
 * automatic narration ducking, smooth scene crossfades, and clean AudioContext teardown.
 */

const SCENE_NAMES = new Set([
  // Quacks & Cures
  'plague_1348',
  'padua_1543',
  'soho_1854',
  'wards_1860',
  'trench_1917',
  'nhs_1948',
  'nhs_finale',
  // Tutankhamun KV62
  'valley_wind',
  'tomb_steps',
  'antechamber_candle',
  'workshop_1923',
  'shrines_gold',
  'mask_chamber',
  'mask_finale',
  // Elizabeth & Mary
  'tudor_lochleven',
  'tudor_council',
  'tudor_channel',
  'tudor_cellar',
  'tudor_finale',
  // Domesday 1086
  'norman_chancery',
  'norman_vault',
  'solent_coast',
  'norman_court',
  'norman_hut',
  'norman_finale',
  // WW2 Home Front
  'station_1939',
  'blitz_shelter',
  'ration_shop',
  'bletchley_hut',
  've_finale',
  // American West
  'oregon_trail',
  'plains_homestead',
  'black_hills',
  'press_1890',
  'west_finale',
  // Weimar Crisis Desk
  'weimar_1919',
  'weimar_1923',
  'weimar_1926',
  'weimar_1929',
  'weimar_finale',
  // Must Farm Bronze Age
  'fen_roundhouse',
  'fen_fire',
  'fen_trench',
  'fen_channel',
  'fen_finale',
  // Vindolanda Roman Britain
  'hadrian_wind',
  'roman_scripts',
  'fort_hearth',
  'empire_wall',
  'vindolanda_finale',
]);

function makeNoiseBuffer(ctx, kind = 'white', seconds = 3) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);

  if (kind === 'pink') {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }
  } else if (kind === 'brown') {
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 2.4;
    }
  } else {
    for (let i = 0; i < len; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return buf;
}

export function createEscapeRoomAmbience() {
  let ctx = null;
  let masterGain = null;
  let duckGain = null;
  let sfxGain = null;
  let buffers = null;

  let muted = false;
  let ducked = false;
  let destroyed = false;
  let activeScene = null;
  let currentBundle = null; // { gain, stop() }

  function ensureContext() {
    if (destroyed || typeof window === 'undefined') return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
        if (typeof window.__hhRegisterAudioCtx === 'function') {
          window.__hhRegisterAudioCtx(ctx);
        }
        masterGain = ctx.createGain();
        duckGain = ctx.createGain();
        sfxGain = ctx.createGain();

        masterGain.gain.value = muted ? 0 : 0.85;
        duckGain.gain.value = ducked ? 0.36 : 1.0;
        sfxGain.gain.value = 0.9;

        duckGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);

        buffers = {
          white: makeNoiseBuffer(ctx, 'white', 2.5),
          pink: makeNoiseBuffer(ctx, 'pink', 3.5),
          brown: makeNoiseBuffer(ctx, 'brown', 3.5),
        };
      } catch (_) {
        ctx = null;
        return null;
      }
    }
    return ctx;
  }

  function unlock() {
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    if (activeScene && !currentBundle && c.state === 'running') {
      startBundle(activeScene);
    }
  }

  function makeLoopNoise(out, kind, filterType, freq, q, gainVal) {
    const src = ctx.createBufferSource();
    src.buffer = buffers[kind] || buffers.pink;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    if (typeof q === 'number') filter.Q.value = q;

    const g = ctx.createGain();
    g.gain.value = gainVal;

    src.connect(filter);
    filter.connect(g);
    g.connect(out);
    src.start();
    return { src, filter, gain: g };
  }

  function makeOsc(out, type, freq, gainVal) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = gainVal;
    osc.connect(g);
    g.connect(out);
    osc.start();
    return { osc, gain: g };
  }

  function oneShotNoise(out, kind, filterType, freq, q, peakGain, attack, decay) {
    if (destroyed || !ctx || ctx.state !== 'running') return;
    try {
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = buffers[kind] || buffers.white;
      const offset = Math.random() * 1.2;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, now);
      if (typeof q === 'number') filter.Q.value = q;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peakGain, now + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay);

      src.connect(filter);
      filter.connect(g);
      g.connect(out);
      src.start(now, offset, attack + decay + 0.05);
    } catch (_) {}
  }

  function oneShotTone(out, type, fStart, fEnd, peakGain, attack, decay, delay = 0) {
    if (destroyed || !ctx || ctx.state !== 'running') return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(fStart, now);
      if (fEnd && fEnd !== fStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, fEnd), now + attack + decay);
      }
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peakGain, now + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + attack + decay + 0.05);
    } catch (_) {}
  }

  function startBundle(sceneKey) {
    if (destroyed || !ctx || !SCENE_NAMES.has(sceneKey)) return;
    const out = ctx.createGain();
    const now = ctx.currentTime;
    out.gain.setValueAtTime(0.0001, now);
    out.gain.linearRampToValueAtTime(1.0, now + 0.7);
    out.connect(duckGain);

    const nodes = [];
    const intervals = [];
    const timeouts = [];

    const addInterval = (fn, ms) => {
      const id = setInterval(() => {
        if (!destroyed && ctx && ctx.state === 'running') fn();
      }, ms);
      intervals.push(id);
    };
    const addTimeout = (fn, ms) => {
      const id = setTimeout(() => {
        if (!destroyed && ctx && ctx.state === 'running') fn();
      }, ms);
      timeouts.push(id);
    };

    const scheduleCandleCrackle = (vol = 0.06, rateMs = 1350) => {
      addInterval(() => {
        if (Math.random() < 0.65) {
          oneShotNoise(out, 'white', 'highpass', 2400 + Math.random() * 1900, 1.5, vol * (0.5 + Math.random() * 0.7), 0.003, 0.025 + Math.random() * 0.03);
        }
      }, rateMs);
    };

    const scheduleWindDrift = (filter, baseFreq, span, periodSec) => {
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 1 / periodSec;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = span;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      nodes.push(lfo, lfoGain);
      filter.frequency.value = baseFreq;
    };

    if (sceneKey === 'plague_1348') {
      // Cold medieval alley wind
      const wind = makeLoopNoise(out, 'pink', 'bandpass', 260, 0.9, 0.14);
      scheduleWindDrift(wind.filter, 260, 130, 11);
      nodes.push(wind.src);

      // Rolling wooden cartwheels over cobblestones (rhythmic rumble + clatter)
      const rumble = makeLoopNoise(out, 'brown', 'lowpass', 175, 0.8, 0.12);
      const wheelLfo = ctx.createOscillator();
      wheelLfo.type = 'triangle';
      wheelLfo.frequency.value = 1.65;
      const wheelGain = ctx.createGain();
      wheelGain.gain.value = 0.055;
      wheelLfo.connect(wheelGain);
      wheelGain.connect(rumble.gain.gain);
      wheelLfo.start();
      nodes.push(rumble.src, wheelLfo, wheelGain);

      let cobbleStep = 0;
      addInterval(() => {
        // Distinct wooden wheel clack across uneven stones
        const accent = cobbleStep % 4 === 0 ? 1.25 : 0.75;
        oneShotNoise(out, 'white', 'bandpass', 360 + Math.random() * 240, 2.8, 0.055 * accent, 0.004, 0.055);
        oneShotTone(out, 'triangle', 120 + Math.random() * 35, 68, 0.032 * accent, 0.004, 0.06);
        cobbleStep += 1;
      }, 310);

      // Distant bronze church bell tolling every ~7 seconds
      const tollBell = () => {
        oneShotTone(out, 'sine', 220, 218, 0.055, 0.02, 3.6, 0);
        oneShotTone(out, 'sine', 436, 434, 0.024, 0.015, 2.8, 0.01);
        oneShotTone(out, 'triangle', 528, 524, 0.014, 0.01, 2.0, 0.015);
      };
      addTimeout(tollBell, 900);
      addInterval(tollBell, 7200);
    } else if (sceneKey === 'padua_1543') {
      // Quiet stone anatomy hall
      const air = makeLoopNoise(out, 'brown', 'lowpass', 210, 0.6, 0.085);
      nodes.push(air.src);
      scheduleCandleCrackle(0.055, 1100);
      // Soft 64 bpm anatomical heartbeat lub-dub
      addInterval(() => {
        oneShotTone(out, 'sine', 64, 42, 0.042, 0.015, 0.14, 0);
        oneShotTone(out, 'sine', 56, 38, 0.028, 0.015, 0.13, 0.24);
      }, 940);
    } else if (sceneKey === 'soho_1854') {
      // Foggy London street bed
      const fog = makeLoopNoise(out, 'brown', 'lowpass', 180, 0.7, 0.11);
      nodes.push(fog.src);
      const drone = makeOsc(out, 'sine', 82.4, 0.018);
      nodes.push(drone.osc);
      // Dripping well water pings
      addInterval(() => {
        if (Math.random() < 0.75) {
          const base = 780 + Math.random() * 260;
          oneShotTone(out, 'sine', base, base * 0.56, 0.026, 0.005, 0.14);
        }
      }, 1700);
      // Periodic distant iron pump creak
      addInterval(() => {
        oneShotTone(out, 'sawtooth', 148, 226, 0.009, 0.08, 0.42, 0);
        oneShotNoise(out, 'pink', 'bandpass', 620, 4.0, 0.018, 0.08, 0.36);
      }, 6400);
    } else if (sceneKey === 'wards_1860') {
      // Calm Victorian ward hush + gentle carbolic steam hiss swells
      const hush = makeLoopNoise(out, 'pink', 'lowpass', 320, 0.6, 0.075);
      nodes.push(hush.src);
      const wardTone = makeOsc(out, 'sine', 110, 0.016);
      nodes.push(wardTone.osc);
      addInterval(() => {
        oneShotNoise(out, 'white', 'bandpass', 2400, 1.2, 0.028, 0.35, 1.15);
      }, 5400);
    } else if (sceneKey === 'trench_1917') {
      // Steady Western Front rain on duckboards & canvas
      const rain = makeLoopNoise(out, 'pink', 'bandpass', 1150, 0.55, 0.13);
      scheduleWindDrift(rain.filter, 1150, 220, 9);
      const pat = makeLoopNoise(out, 'white', 'highpass', 3400, 0.7, 0.03);
      nodes.push(rain.src, pat.src);
      addInterval(() => {
        if (Math.random() < 0.7) {
          oneShotNoise(out, 'white', 'bandpass', 2200 + Math.random() * 1400, 2.2, 0.02, 0.004, 0.04);
        }
      }, 280);
      // Gentle classroom-safe low distant rumble
      addInterval(() => {
        if (Math.random() < 0.55) {
          oneShotNoise(out, 'brown', 'lowpass', 95, 1.2, 0.11, 0.18, 1.6);
          oneShotTone(out, 'sine', 54, 38, 0.03, 0.12, 1.2);
        }
      }, 6200);
    } else if (sceneKey === 'nhs_1948') {
      // Clean quiet 1940s lab hum
      const air = makeLoopNoise(out, 'pink', 'lowpass', 420, 0.5, 0.048);
      const hum = makeOsc(out, 'sine', 130.8, 0.015);
      nodes.push(air.src, hum.osc);
    } else if (sceneKey === 'nhs_finale') {
      // Warm hopeful chord shimmer (C3 - G3 - D4 - E4)
      const air = makeLoopNoise(out, 'pink', 'lowpass', 480, 0.5, 0.038);
      nodes.push(air.src);
      for (const [freq, gv] of [[130.81, 0.026], [196.0, 0.02], [293.66, 0.012], [329.63, 0.01]]) {
        nodes.push(makeOsc(out, 'sine', freq, gv).osc);
      }
    } else if (sceneKey === 'valley_wind') {
      // Sweeping Egyptian canyon wind across limestone cliffs
      const w1 = makeLoopNoise(out, 'pink', 'bandpass', 440, 1.4, 0.13);
      const w2 = makeLoopNoise(out, 'brown', 'lowpass', 220, 0.8, 0.085);
      scheduleWindDrift(w1.filter, 440, 220, 13);
      scheduleWindDrift(w2.filter, 220, 80, 17);
      nodes.push(w1.src, w2.src);
    } else if (sceneKey === 'tomb_steps') {
      // Deep underground limestone chamber resonance + sparse dust grains
      const cavern = makeLoopNoise(out, 'brown', 'lowpass', 150, 0.9, 0.11);
      const d1 = makeOsc(out, 'sine', 72, 0.024);
      const d2 = makeOsc(out, 'sine', 108, 0.014);
      nodes.push(cavern.src, d1.osc, d2.osc);
      addInterval(() => {
        if (Math.random() < 0.5) {
          oneShotNoise(out, 'white', 'highpass', 3200, 1.2, 0.018, 0.004, 0.045);
        }
      }, 1500);
    } else if (sceneKey === 'antechamber_candle') {
      // Warm still tomb air + flickering candle crackle
      const air = makeLoopNoise(out, 'brown', 'lowpass', 190, 0.6, 0.085);
      const hum = makeOsc(out, 'sine', 92.5, 0.016);
      nodes.push(air.src, hum.osc);
      scheduleCandleCrackle(0.06, 950);
    } else if (sceneKey === 'workshop_1923') {
      // Soft dry workshop breeze
      const breeze = makeLoopNoise(out, 'pink', 'bandpass', 360, 0.8, 0.07);
      scheduleWindDrift(breeze.filter, 360, 110, 14);
      nodes.push(breeze.src);
    } else if (sceneKey === 'shrines_gold') {
      // Resonant gilded shrine harmonic fifth
      const air = makeLoopNoise(out, 'brown', 'lowpass', 165, 0.7, 0.07);
      const s1 = makeOsc(out, 'sine', 110, 0.026);
      const s2 = makeOsc(out, 'triangle', 165, 0.011);
      nodes.push(air.src, s1.osc, s2.osc);
    } else if (sceneKey === 'mask_chamber') {
      // Hushed sacred shimmer
      const air = makeLoopNoise(out, 'brown', 'lowpass', 170, 0.6, 0.065);
      const g1 = makeOsc(out, 'sine', 146.83, 0.02);
      const g2 = makeOsc(out, 'sine', 220, 0.012);
      nodes.push(air.src, g1.osc, g2.osc);
    } else if (sceneKey === 'mask_finale') {
      // Warm radiant golden chord (D3 - A3 - E4 - F#4)
      const air = makeLoopNoise(out, 'pink', 'lowpass', 420, 0.5, 0.032);
      nodes.push(air.src);
      for (const [freq, gv] of [[146.83, 0.028], [220.0, 0.02], [329.63, 0.012], [369.99, 0.01]]) {
        nodes.push(makeOsc(out, 'sine', freq, gv).osc);
      }
    /* ── Elizabeth & Mary (Tudor) ── */
    } else if (sceneKey === 'tudor_lochleven') {
      const wind = makeLoopNoise(out, 'pink', 'bandpass', 300, 1.1, 0.11);
      scheduleWindDrift(wind.filter, 300, 120, 13);
      nodes.push(wind.src);
      addInterval(() => {
        if (Math.random() < 0.72) oneShotNoise(out, 'brown', 'bandpass', 240, 1.5, 0.045, 0.18, 0.55);
      }, 2200);
    } else if (sceneKey === 'tudor_council') {
      const air = makeLoopNoise(out, 'brown', 'lowpass', 180, 0.7, 0.08);
      nodes.push(air.src);
      scheduleCandleCrackle(0.058, 1050);
    } else if (sceneKey === 'tudor_channel') {
      const sea = makeLoopNoise(out, 'pink', 'bandpass', 420, 0.9, 0.13);
      scheduleWindDrift(sea.filter, 420, 210, 9);
      nodes.push(sea.src);
      addInterval(() => {
        if (Math.random() < 0.55) oneShotTone(out, 'sawtooth', 92, 68, 0.01, 0.16, 0.52);
      }, 4600);
    } else if (sceneKey === 'tudor_cellar') {
      const air = makeLoopNoise(out, 'brown', 'lowpass', 150, 0.8, 0.09);
      nodes.push(air.src);
      scheduleCandleCrackle(0.045, 1400);
      addInterval(() => {
        if (Math.random() < 0.65) oneShotTone(out, 'sine', 740 + Math.random() * 160, 440, 0.022, 0.005, 0.15);
      }, 2500);
    } else if (sceneKey === 'tudor_finale') {
      const air = makeLoopNoise(out, 'pink', 'lowpass', 360, 0.5, 0.032);
      nodes.push(air.src, makeOsc(out, 'sine', 110, 0.024).osc, makeOsc(out, 'sine', 164.81, 0.016).osc);
    /* ── Domesday 1086 (Norman Hampshire) ── */
    } else if (sceneKey === 'norman_chancery') {
      nodes.push(makeLoopNoise(out, 'brown', 'lowpass', 190, 0.6, 0.068).src);
      scheduleCandleCrackle(0.05, 1200);
      addInterval(() => {
        oneShotTone(out, 'sine', 196, 194, 0.028, 0.02, 2.8);
      }, 9500);
    } else if (sceneKey === 'norman_vault') {
      nodes.push(makeLoopNoise(out, 'brown', 'lowpass', 135, 0.9, 0.095).src, makeOsc(out, 'sine', 68, 0.02).osc);
      addInterval(() => {
        if (Math.random() < 0.45) oneShotNoise(out, 'white', 'bandpass', 2400, 4.0, 0.022, 0.004, 0.06);
      }, 3900);
    } else if (sceneKey === 'solent_coast') {
      const breeze = makeLoopNoise(out, 'pink', 'bandpass', 360, 1.0, 0.09);
      scheduleWindDrift(breeze.filter, 360, 140, 12);
      nodes.push(breeze.src);
      addInterval(() => {
        oneShotNoise(out, 'pink', 'lowpass', 340, 0.8, 0.04, 0.45, 1.2);
      }, 4200);
    } else if (sceneKey === 'norman_court') {
      nodes.push(makeLoopNoise(out, 'brown', 'lowpass', 220, 0.7, 0.075).src);
      scheduleCandleCrackle(0.05, 1300);
    } else if (sceneKey === 'norman_hut') {
      const breeze = makeLoopNoise(out, 'pink', 'bandpass', 280, 0.9, 0.075);
      scheduleWindDrift(breeze.filter, 280, 95, 14);
      nodes.push(breeze.src);
      scheduleCandleCrackle(0.045, 1450);
    } else if (sceneKey === 'norman_finale') {
      nodes.push(makeOsc(out, 'sine', 146.83, 0.022).osc, makeOsc(out, 'sine', 220, 0.015).osc);
      addInterval(() => {
        oneShotTone(out, 'sine', 293.66, 291, 0.022, 0.02, 3.0);
      }, 7800);
    /* ── WW2 Home Front (1939–1945) ── */
    } else if (sceneKey === 'station_1939') {
      const air = makeLoopNoise(out, 'brown', 'lowpass', 210, 0.6, 0.068);
      nodes.push(air.src);
      addInterval(() => {
        oneShotNoise(out, 'pink', 'bandpass', 520, 1.2, 0.036, 0.02, 0.14);
      }, 420);
      addInterval(() => {
        oneShotNoise(out, 'white', 'bandpass', 2000, 1.1, 0.022, 0.25, 0.9);
      }, 6500);
    } else if (sceneKey === 'blitz_shelter') {
      const rain = makeLoopNoise(out, 'pink', 'bandpass', 1450, 0.65, 0.095);
      nodes.push(rain.src, makeLoopNoise(out, 'brown', 'lowpass', 95, 0.8, 0.065).src);
      addInterval(() => {
        if (Math.random() < 0.55) oneShotNoise(out, 'brown', 'lowpass', 88, 1.0, 0.075, 0.22, 1.4);
      }, 7400);
    } else if (sceneKey === 'ration_shop') {
      nodes.push(makeLoopNoise(out, 'pink', 'bandpass', 950, 0.7, 0.032).src, makeOsc(out, 'sine', 100, 0.012).osc);
    } else if (sceneKey === 'bletchley_hut') {
      nodes.push(makeLoopNoise(out, 'brown', 'lowpass', 240, 0.6, 0.055).src);
      addInterval(() => {
        oneShotNoise(out, 'white', 'bandpass', 1800 + Math.random() * 800, 3.2, 0.028, 0.002, 0.028);
      }, 340);
    } else if (sceneKey === 've_finale') {
      for (const [freq, gv] of [[130.81, 0.022], [196, 0.016], [261.63, 0.012]]) {
        nodes.push(makeOsc(out, 'sine', freq, gv).osc);
      }
      addInterval(() => {
        oneShotTone(out, 'sine', 523.25, 521, 0.018, 0.015, 2.2);
      }, 6400);
    /* ── American West (1849–1890) ── */
    } else if (sceneKey === 'oregon_trail') {
      const wind = makeLoopNoise(out, 'pink', 'bandpass', 380, 1.2, 0.11);
      scheduleWindDrift(wind.filter, 380, 180, 12);
      nodes.push(wind.src);
      addInterval(() => {
        if (Math.random() < 0.7) oneShotTone(out, 'sawtooth', 120, 96, 0.01, 0.06, 0.28);
      }, 2800);
    } else if (sceneKey === 'plains_homestead') {
      const wind = makeLoopNoise(out, 'pink', 'bandpass', 480, 1.0, 0.09);
      scheduleWindDrift(wind.filter, 480, 190, 10);
      nodes.push(wind.src);
      addInterval(() => {
        oneShotTone(out, 'sawtooth', 260, 190, 0.008, 0.09, 0.35);
      }, 5800);
    } else if (sceneKey === 'black_hills') {
      const pine = makeLoopNoise(out, 'pink', 'bandpass', 540, 1.4, 0.11);
      scheduleWindDrift(pine.filter, 540, 220, 15);
      nodes.push(pine.src, makeOsc(out, 'sine', 73.42, 0.018).osc);
    } else if (sceneKey === 'press_1890') {
      nodes.push(makeLoopNoise(out, 'brown', 'lowpass', 210, 0.6, 0.06).src);
      addInterval(() => {
        oneShotNoise(out, 'white', 'bandpass', 620, 2.0, 0.032, 0.005, 0.07);
        oneShotTone(out, 'triangle', 140, 72, 0.022, 0.005, 0.08, 0.14);
      }, 1600);
    } else if (sceneKey === 'west_finale') {
      nodes.push(makeOsc(out, 'sine', 146.83, 0.022).osc, makeOsc(out, 'sine', 220, 0.015).osc);
    /* ── Weimar Crisis Desk (1919–1933) ── */
    } else if (sceneKey === 'weimar_1919' || sceneKey === 'weimar_1926') {
      const rain = makeLoopNoise(out, 'pink', 'bandpass', 980, 0.7, sceneKey === 'weimar_1919' ? 0.08 : 0.045);
      nodes.push(rain.src);
      addInterval(() => {
        oneShotNoise(out, 'white', 'highpass', 2600, 2.0, 0.026, 0.002, 0.025);
      }, sceneKey === 'weimar_1919' ? 1000 : 1200);
    } else if (sceneKey === 'weimar_1923') {
      nodes.push(makeLoopNoise(out, 'brown', 'lowpass', 180, 0.7, 0.07).src, makeOsc(out, 'sine', 82.4, 0.016).osc);
      addInterval(() => {
        oneShotNoise(out, 'white', 'highpass', 2900, 2.2, 0.032, 0.002, 0.022);
      }, 680);
    } else if (sceneKey === 'weimar_1929' || sceneKey === 'weimar_finale') {
      const wind = makeLoopNoise(out, 'pink', 'bandpass', 290, 1.0, 0.085);
      scheduleWindDrift(wind.filter, 290, 110, 14);
      nodes.push(wind.src, makeOsc(out, 'sine', 65.4, 0.02).osc);
      if (sceneKey === 'weimar_1929') {
        addInterval(() => {
          oneShotNoise(out, 'white', 'highpass', 2200, 2.0, 0.024, 0.002, 0.028);
        }, 1250);
      }
    /* ── Must Farm Bronze Age (Fenland) ── */
    } else if (sceneKey === 'fen_roundhouse') {
      const breeze = makeLoopNoise(out, 'pink', 'bandpass', 360, 1.0, 0.085);
      scheduleWindDrift(breeze.filter, 360, 130, 12);
      nodes.push(breeze.src);
      scheduleCandleCrackle(0.058, 950);
    } else if (sceneKey === 'fen_fire') {
      nodes.push(makeLoopNoise(out, 'brown', 'lowpass', 210, 0.6, 0.09).src);
      scheduleCandleCrackle(0.072, 620);
      addInterval(() => {
        if (Math.random() < 0.65) oneShotNoise(out, 'pink', 'bandpass', 420, 1.1, 0.04, 0.12, 0.55);
      }, 2400);
    } else if (sceneKey === 'fen_trench' || sceneKey === 'fen_channel') {
      const wind = makeLoopNoise(out, 'pink', 'bandpass', sceneKey === 'fen_channel' ? 460 : 340, 1.0, 0.1);
      scheduleWindDrift(wind.filter, sceneKey === 'fen_channel' ? 460 : 340, 150, 11);
      nodes.push(wind.src);
      addInterval(() => {
        oneShotNoise(out, 'pink', 'lowpass', 300, 0.8, 0.036, 0.35, 1.1);
      }, 3600);
    } else if (sceneKey === 'fen_finale') {
      nodes.push(makeOsc(out, 'sine', 130.81, 0.022).osc, makeOsc(out, 'sine', 196.0, 0.015).osc);
    /* ── Vindolanda Roman Britain (Hadrian's Wall) ── */
    } else if (sceneKey === 'hadrian_wind' || sceneKey === 'empire_wall') {
      const moor = makeLoopNoise(out, 'pink', 'bandpass', 440, 1.3, 0.115);
      scheduleWindDrift(moor.filter, 440, 210, 12);
      nodes.push(moor.src);
      if (sceneKey === 'hadrian_wind') scheduleCandleCrackle(0.048, 1200);
    } else if (sceneKey === 'roman_scripts') {
      nodes.push(makeLoopNoise(out, 'pink', 'bandpass', 1050, 0.65, 0.085).src);
      scheduleCandleCrackle(0.04, 1500);
    } else if (sceneKey === 'fort_hearth') {
      nodes.push(makeLoopNoise(out, 'brown', 'lowpass', 180, 0.7, 0.075).src);
      scheduleCandleCrackle(0.062, 900);
    } else if (sceneKey === 'vindolanda_finale') {
      nodes.push(makeOsc(out, 'sine', 146.83, 0.022).osc, makeOsc(out, 'sine', 220, 0.015).osc, makeOsc(out, 'sine', 293.66, 0.01).osc);
    }

    currentBundle = {
      sceneKey,
      gain: out,
      stop() {
        intervals.forEach((id) => clearInterval(id));
        timeouts.forEach((id) => clearTimeout(id));
        try {
          const stopNow = ctx ? ctx.currentTime : 0;
          out.gain.cancelScheduledValues(stopNow);
          out.gain.setValueAtTime(Math.max(0.0001, out.gain.value), stopNow);
          out.gain.linearRampToValueAtTime(0.0001, stopNow + 0.45);
        } catch (_) {}
        setTimeout(() => {
          nodes.forEach((n) => {
            try { n.stop?.(); } catch (_) {}
            try { n.disconnect?.(); } catch (_) {}
          });
          try { out.disconnect(); } catch (_) {}
        }, 520);
      },
    };
  }

  function setScene(sceneKey) {
    const next = sceneKey && SCENE_NAMES.has(sceneKey) ? sceneKey : null;
    if (next === activeScene && (!next || currentBundle?.sceneKey === next)) return;
    activeScene = next;

    if (currentBundle) {
      currentBundle.stop();
      currentBundle = null;
    }
    if (!next || destroyed) return;
    if (ctx && ctx.state === 'running') {
      startBundle(next);
    }
  }

  function setDucked(isDucked) {
    ducked = Boolean(isDucked);
    if (!ctx || !duckGain) return;
    const now = ctx.currentTime;
    const target = ducked ? 0.36 : 1.0;
    try {
      duckGain.gain.cancelScheduledValues(now);
      duckGain.gain.setValueAtTime(duckGain.gain.value, now);
      duckGain.gain.linearRampToValueAtTime(target, now + (ducked ? 0.25 : 0.6));
    } catch (_) {}
  }

  function setMuted(isMuted) {
    muted = Boolean(isMuted);
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    try {
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(muted ? 0 : 0.85, now + 0.15);
    } catch (_) {}
  }

  function playSfx(kind) {
    if (muted || destroyed) return;
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    if (c.state !== 'running') return;

    if (kind === 'door_rumble') {
      oneShotNoise(sfxGain, 'brown', 'lowpass', 140, 1.0, 0.22, 0.08, 1.15);
      oneShotTone(sfxGain, 'triangle', 76, 44, 0.12, 0.06, 0.85);
    } else if (kind === 'valve_clunk') {
      oneShotTone(sfxGain, 'square', 220, 95, 0.06, 0.005, 0.085);
      oneShotNoise(sfxGain, 'white', 'bandpass', 950, 2.5, 0.06, 0.003, 0.05);
    } else if (kind === 'pump_creak') {
      oneShotTone(sfxGain, 'sawtooth', 165, 250, 0.035, 0.04, 0.28);
      oneShotNoise(sfxGain, 'pink', 'bandpass', 640, 3.0, 0.045, 0.03, 0.24);
    } else if (kind === 'seal_snap') {
      oneShotTone(sfxGain, 'triangle', 560, 760, 0.07, 0.005, 0.09);
    } else if (kind === 'red_ink') {
      oneShotNoise(sfxGain, 'white', 'bandpass', 1800, 1.4, 0.05, 0.004, 0.09);
      oneShotTone(sfxGain, 'triangle', 320, 180, 0.05, 0.006, 0.09);
    } else if (kind === 'flow_pulse') {
      oneShotTone(sfxGain, 'sine', 260, 390, 0.06, 0.02, 0.22);
      oneShotTone(sfxGain, 'sine', 390, 520, 0.045, 0.02, 0.22, 0.09);
    } else if (kind === 'unlock_chime') {
      oneShotTone(sfxGain, 'triangle', 523.25, 523.25, 0.085, 0.01, 0.35, 0);
      oneShotTone(sfxGain, 'triangle', 659.25, 659.25, 0.085, 0.01, 0.42, 0.09);
      oneShotTone(sfxGain, 'triangle', 783.99, 783.99, 0.095, 0.01, 0.55, 0.18);
    }
  }

  function getActiveScene() {
    return activeScene;
  }

  const onVoiceState = (ev) => {
    setDucked(Boolean(ev?.detail?.playing));
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('hh-escape-voice-state', onVoiceState);
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    activeScene = null;
    if (typeof window !== 'undefined') {
      window.removeEventListener('hh-escape-voice-state', onVoiceState);
    }
    if (currentBundle) {
      currentBundle.stop();
      currentBundle = null;
    }
    if (ctx) {
      try { masterGain?.disconnect(); } catch (_) {}
      try { duckGain?.disconnect(); } catch (_) {}
      try { sfxGain?.disconnect(); } catch (_) {}
      try { ctx.close(); } catch (_) {}
      ctx = null;
    }
  }

  return {
    unlock,
    setScene,
    setDucked,
    setMuted,
    playSfx,
    getActiveScene,
    destroy,
  };
}
