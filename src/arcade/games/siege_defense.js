/**
 * Siege Defense v2 — Kingdom-Grade Vector Graphics, Auto-Biomes, Volley Strike & House Cup
 * Works across 100% of KS2, KS3, Edexcel, AQA & OCR units via pools.sprintPool.
 */

import './siege_defense.css';
import { arcadeAudio, getArcadePersonalBest, saveArcadePersonalBest } from '../arcade_audio.js';
import { shuffleList, buildArcadePools } from '../arcade_data_adapter.js';
import { recordQuestionResult, ensureUnitLoaded } from '../../storage.js';
import {
  COURSE_LOOKUP,
  getUnitTrackSuggestions,
  prioritizeDeckWithWeakSpots,
  normalizeMissedFact,
  renderTopMissedDebriefHTML,
  wireTopMissedDebriefHandlers,
} from '../arcade_learning_hub.js';
import {
  SIEGE_HOUSES,
  checkSafeThreeInitials,
  loadSavedPupilProfile,
  fetchSiegeLeaderboard,
  submitSiegeScore,
  computeRunRewards,
  renderLeaderboardHTML,
} from './siege_leaderboard.js';
import { MASTER_HISTORICAL_CALLSIGNS } from '../../data/historical_callsigns.js';
import { renderCallsignSelectOptionsHTML, getSelectableCallsigns } from '../../engine/school_rankings.js';

const WORLD_W = 960;
const WORLD_H = 540;

const PATH_POINTS = [
  { x: -24, y: 120 },
  { x: 210, y: 120 },
  { x: 210, y: 395 },
  { x: 475, y: 395 },
  { x: 475, y: 135 },
  { x: 745, y: 135 },
  { x: 745, y: 370 },
  { x: 892, y: 370 },
];

const BUILD_PADS = [
  { id: 0, x: 115, y: 212 },
  { id: 1, x: 305, y: 125 },
  { id: 2, x: 305, y: 295 },
  { id: 3, x: 118, y: 392 },
  { id: 4, x: 385, y: 472 },
  { id: 5, x: 385, y: 215 },
  { id: 6, x: 575, y: 235 },
  { id: 7, x: 645, y: 392 },
  { id: 8, x: 650, y: 62 },
  { id: 9, x: 832, y: 252 },
];

// Decorative scenery positions kept well clear of path & pads
const SCENERY_CLUSTERS = [
  { x: 64, y: 42, scale: 1.05, seed: 1 },
  { x: 158, y: 46, scale: 0.82, seed: 2 },
  { x: 48, y: 295, scale: 1.12, seed: 3 },
  { x: 52, y: 482, scale: 0.95, seed: 4 },
  { x: 235, y: 488, scale: 0.88, seed: 5 },
  { x: 432, y: 54, scale: 1.08, seed: 6 },
  { x: 548, y: 58, scale: 0.85, seed: 7 },
  { x: 558, y: 472, scale: 1.1, seed: 8 },
  { x: 745, y: 482, scale: 0.92, seed: 9 },
  { x: 848, y: 78, scale: 1.14, seed: 10 },
  { x: 912, y: 162, scale: 0.86, seed: 11 },
  { x: 882, y: 482, scale: 1.0, seed: 12 },
];

function resolveUnitBiome(unitId = '') {
  const id = String(unitId || '').toLowerCase();
  if (
    id.includes('egypt') ||
    id.includes('persia') ||
    id.includes('alexander') ||
    id.includes('cleopatra') ||
    id.includes('cme') ||
    id.includes('baghdad') ||
    id.includes('american_west') ||
    id.includes('australia')
  ) {
    return {
      key: 'desert',
      label: 'Sunscorched Canyon',
      turfTop: '#6b4c2a',
      turfBot: '#4c341b',
      patchColor: 'rgba(217, 160, 91, 0.14)',
      roadOuter: '#855832',
      roadInner: '#a87648',
      roadRut: 'rgba(92, 54, 24, 0.45)',
      foliageMain: '#3f7a38',
      foliageHi: '#65a34e',
      rockColor: '#9a6b42',
    };
  }
  if (
    id.includes('great_war') ||
    id.includes('ww2') ||
    id.includes('weimar') ||
    id.includes('germany') ||
    id.includes('interwar') ||
    id.includes('cold_war') ||
    id.includes('usa') ||
    id.includes('shoah')
  ) {
    return {
      key: 'ironfront',
      label: 'Iron Frontline',
      turfTop: '#243028',
      turfBot: '#18211b',
      patchColor: 'rgba(100, 116, 139, 0.14)',
      roadOuter: '#475569',
      roadInner: '#334155',
      roadRut: 'rgba(15, 23, 42, 0.5)',
      foliageMain: '#2d4736',
      foliageHi: '#3f634b',
      rockColor: '#64748b',
    };
  }
  return {
    key: 'highlands',
    label: 'Emerald Highlands',
    turfTop: '#183d28',
    turfBot: '#0f291b',
    patchColor: 'rgba(52, 211, 153, 0.08)',
    roadOuter: '#64748b',
    roadInner: '#475569',
    roadRut: 'rgba(15, 23, 42, 0.42)',
    foliageMain: '#166534',
    foliageHi: '#22c55e',
    rockColor: '#64748b',
  };
}

const TOWER_TYPES = {
  archer: {
    id: 'archer',
    name: 'Ballista',
    swatchBg: '#065f46',
    swatchIcon: '🏹',
    role: 'Fast • Long Range',
    cost: 45,
    unlockCorrect: 0,
    requiresTrial: false,
    color: '#34d399',
    accent: '#065f46',
    range: 170,
    damage: 18,
    fireRate: 0.52,
    projSpeed: 580,
    splash: 0,
    slow: 0,
    chain: 0,
  },
  frost: {
    id: 'frost',
    name: 'Frost Spire',
    swatchBg: '#0c4a6e',
    swatchIcon: '❄️',
    role: 'Slows 45%',
    cost: 85,
    unlockCorrect: 5,
    requiresTrial: false,
    color: '#38bdf8',
    accent: '#0c4a6e',
    range: 152,
    damage: 14,
    fireRate: 0.95,
    projSpeed: 440,
    splash: 44,
    slow: 0.45,
    chain: 0,
  },
  cannon: {
    id: 'cannon',
    name: 'Bombard',
    swatchBg: '#7c2d12',
    swatchIcon: '💣',
    role: 'Armour Breaker',
    cost: 135,
    unlockCorrect: 10,
    requiresTrial: false,
    color: '#fb923c',
    accent: '#7c2d12',
    range: 158,
    damage: 50,
    fireRate: 1.45,
    projSpeed: 390,
    splash: 75,
    slow: 0,
    chain: 0,
  },
  tesla: {
    id: 'tesla',
    name: 'Tesla Coil',
    swatchBg: '#4c1d95',
    swatchIcon: '⚡',
    role: 'Chain Zap (2–4×)',
    cost: 240,
    unlockCorrect: 15,
    requiresTrial: true,
    color: '#c084fc',
    accent: '#4c1d95',
    range: 160,
    damage: 28,
    fireRate: 0.9,
    projSpeed: 999,
    splash: 0,
    slow: 0,
    chain: 2,
  },
};

const ENEMY_TYPES = {
  scout: { name: 'Scout Raiders', hp: 40, speed: 98, reward: 4, dmg: 1, radius: 11, color: '#f59e0b', stroke: '#78350f' },
  footman: { name: 'Vanguard Infantry', hp: 78, speed: 68, reward: 6, dmg: 1, radius: 13, color: '#ef4444', stroke: '#7f1d1d' },
  knight: { name: 'Ironclad Knights', hp: 175, speed: 49, reward: 10, dmg: 2, radius: 15, color: '#cbd5e1', stroke: '#1e293b', arrowResist: 0.45 },
  ram: { name: 'Battering Rams', hp: 330, speed: 37, reward: 16, dmg: 3, radius: 18, color: '#a855f7', stroke: '#3b0764' },
  boss: { name: 'Dread Juggernaut', hp: 880, speed: 33, reward: 55, dmg: 5, radius: 24, color: '#f43f5e', stroke: '#fde047', isBoss: true },
};

function getWaveThreatMeta(waveNum, isKs2) {
  const ks2Scale = isKs2 ? 0.85 : 1.0;
  const linearBase = 1 + (Math.min(waveNum, 10) - 1) * 0.22;
  const endlessHpScale = waveNum > 10 ? Math.pow(1.2, waveNum - 10) : 1;
  const hpMult = ks2Scale * linearBase * endlessHpScale;
  const speedMult = waveNum > 10 ? Math.min(1.65, 1 + (waveNum - 10) * 0.035) : 1.0;
  return { hpMult, speedMult };
}

function buildWaveQueue(waveNum, isKs2) {
  const { hpMult, speedMult } = getWaveThreatMeta(waveNum, isKs2);
  const queue = [];
  const pushMany = (type, count, gap, extraHpMult = 1, shieldedMode = false) => {
    for (let i = 0; i < count; i++) {
      const shielded =
        shieldedMode === 'all' || (shieldedMode === 'alt' && i % 2 === 1);
      queue.push({ type, gap, hpMult: hpMult * extraHpMult, speedMult, shielded });
    }
  };
  if (waveNum === 1) {
    pushMany('footman', 7, 1.05);
  } else if (waveNum === 2) {
    pushMany('scout', 6, 0.72);
    pushMany('footman', 4, 0.9);
    pushMany('knight', 2, 1.25);
  } else if (waveNum === 3) {
    pushMany('footman', 6, 0.85);
    pushMany('knight', 4, 1.15);
    pushMany('scout', 6, 0.65);
  } else if (waveNum === 4) {
    pushMany('scout', 10, 0.52);
    pushMany('knight', 6, 0.98);
    pushMany('ram', 1, 1.4);
  } else if (waveNum === 5) {
    pushMany('footman', 6, 0.75);
    pushMany('knight', 4, 0.95);
    pushMany('boss', 1, 1.6, 1, 'all');
    pushMany('scout', 6, 0.58);
  } else if (waveNum === 6) {
    pushMany('ram', 3, 1.45, 1, 'alt');
    pushMany('scout', 10, 0.48);
    pushMany('knight', 6, 0.92);
  } else if (waveNum === 7) {
    pushMany('knight', 8, 0.85);
    pushMany('ram', 4, 1.35, 1, 'alt');
  } else if (waveNum === 8) {
    pushMany('scout', 14, 0.38);
    pushMany('ram', 5, 1.15, 1, 'alt');
    pushMany('knight', 6, 0.85);
  } else if (waveNum === 9) {
    pushMany('ram', 6, 1.05, 1, 'alt');
    pushMany('knight', 9, 0.75);
    pushMany('scout', 10, 0.4);
  } else {
    // Wave 10+ Infinite Escalating Siege: tighter spawns, rising speed, compounding HP & rotating siege formations
    const tier = waveNum - 10;
    const gapScale = Math.max(0.45, Math.pow(0.95, tier));
    const cycle = waveNum % 5;

    if (cycle === 0) {
      // Milestone Boss Siege (W10, W15, W20, W25...)
      const bossCount = 1 + Math.floor(tier / 2);
      pushMany('knight', 6 + tier, Math.max(0.38, 0.68 * gapScale));
      pushMany('ram', 4 + Math.floor(tier * 0.8), Math.max(0.55, 0.98 * gapScale), 1, 'alt');
      pushMany('boss', bossCount, Math.max(1.15, 2.0 * gapScale), 1.15, 'all');
      pushMany('scout', 10 + tier * 2, Math.max(0.22, 0.36 * gapScale));
    } else if (cycle === 1) {
      // High-Speed Raider Blitz (W11, W16, W21...)
      pushMany('scout', 16 + tier * 2, Math.max(0.2, 0.34 * gapScale));
      pushMany('knight', 6 + Math.floor(tier * 1.2), Math.max(0.38, 0.65 * gapScale));
      if (waveNum >= 16) pushMany('boss', Math.floor(tier / 4), Math.max(1.2, 1.8 * gapScale), 1, 'all');
      pushMany('scout', 10 + tier, Math.max(0.2, 0.32 * gapScale));
    } else if (cycle === 2) {
      // Armoured Phalanx (W12, W17, W22...)
      pushMany('knight', 10 + Math.floor(tier * 1.5), Math.max(0.36, 0.62 * gapScale));
      pushMany('ram', 5 + Math.floor(tier * 0.9), Math.max(0.52, 0.92 * gapScale), 1, 'alt');
      pushMany('boss', Math.max(1, Math.floor(tier / 3)), Math.max(1.2, 1.9 * gapScale), 1, 'all');
    } else if (cycle === 3) {
      // Battering Siege Train (W13, W18, W23...)
      pushMany('ram', 7 + tier, Math.max(0.5, 0.88 * gapScale), 1, 'alt');
      pushMany('footman', 10 + tier * 2, Math.max(0.25, 0.45 * gapScale));
      pushMany('boss', Math.max(1, Math.floor(tier / 3)), Math.max(1.15, 1.85 * gapScale), 1, 'all');
      pushMany('knight', 6 + tier, Math.max(0.36, 0.6 * gapScale));
    } else {
      // Combined-Arms Overdrive (W14, W19, W24...)
      pushMany('scout', 12 + tier * 2, Math.max(0.22, 0.35 * gapScale));
      pushMany('ram', 6 + Math.floor(tier * 0.9), Math.max(0.5, 0.9 * gapScale), 1, 'alt');
      pushMany('knight', 8 + Math.floor(tier * 1.3), Math.max(0.35, 0.62 * gapScale));
      pushMany('boss', 1 + Math.floor(tier / 3), Math.max(1.15, 1.8 * gapScale), 1, 'all');
    }
  }
  return queue;
}

function playTowerSfx(kind) {
  try {
    arcadeAudio.ensureContext();
    const ctx = arcadeAudio.ctx;
    if (!ctx || arcadeAudio.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === 'archer') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(720, now);
      osc.frequency.exponentialRampToValueAtTime(250, now + 0.055);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.065);
    } else if (kind === 'cannon' || kind === 'volley') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(kind === 'volley' ? 180 : 140, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.18);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (kind === 'frost') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (kind === 'tesla') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(940, now);
      osc.frequency.setValueAtTime(480, now + 0.03);
      osc.frequency.setValueAtTime(1320, now + 0.06);
      gain.gain.setValueAtTime(0.042, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.105);
    } else if (kind === 'build') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  } catch (_) {}
}

// Pre-renders static terrain, cobblestones, ruts, rocks & foliage onto an offscreen canvas (0ms/frame!)
function createBiomeTerrainCanvas(biome) {
  const off = document.createElement('canvas');
  off.width = WORLD_W;
  off.height = WORLD_H;
  const c = off.getContext('2d');

  // 1. Rich Sunlit Turf Gradient
  const grad = c.createLinearGradient(0, 0, WORLD_W, WORLD_H);
  grad.addColorStop(0, biome.turfTop);
  grad.addColorStop(1, biome.turfBot);
  c.fillStyle = grad;
  c.fillRect(0, 0, WORLD_W, WORLD_H);

  // Organic meadow / sand contour patches
  c.fillStyle = biome.patchColor;
  const patches = [
    [140, 260, 130, 85],
    [410, 270, 155, 95],
    [660, 240, 145, 110],
    [830, 140, 110, 80],
    [290, 60, 120, 60],
  ];
  for (const [px, py, rx, ry] of patches) {
    c.beginPath();
    c.ellipse(px, py, rx, ry, 0.2, 0, Math.PI * 2);
    c.fill();
  }

  // Subtle ground speckles (wildflowers / pebbles / grit)
  for (let i = 0; i < 160; i++) {
    const sx = ((i * 173) % (WORLD_W - 20)) + 10;
    const sy = ((i * 293) % (WORLD_H - 20)) + 10;
    c.fillStyle = i % 5 === 0 ? 'rgba(250, 204, 21, 0.18)' : 'rgba(255,255,255,0.06)';
    c.beginPath();
    c.arc(sx, sy, (i % 3) + 1, 0, Math.PI * 2);
    c.fill();
  }

  // 2. Winding Cobblestone / Sandstone Road
  c.lineCap = 'round';
  c.lineJoin = 'round';

  // Outer stone shadow
  c.beginPath();
  PATH_POINTS.forEach((pt, i) => (i === 0 ? c.moveTo(pt.x, pt.y + 3) : c.lineTo(pt.x, pt.y + 3)));
  c.strokeStyle = 'rgba(0,0,0,0.42)';
  c.lineWidth = 60;
  c.stroke();

  // Stone kerb
  c.beginPath();
  PATH_POINTS.forEach((pt, i) => (i === 0 ? c.moveTo(pt.x, pt.y) : c.lineTo(pt.x, pt.y)));
  c.strokeStyle = biome.roadOuter;
  c.lineWidth = 56;
  c.stroke();

  // Inner roadbed
  c.beginPath();
  PATH_POINTS.forEach((pt, i) => (i === 0 ? c.moveTo(pt.x, pt.y) : c.lineTo(pt.x, pt.y)));
  c.strokeStyle = biome.roadInner;
  c.lineWidth = 44;
  c.stroke();

  // Parallel wagon ruts
  c.strokeStyle = biome.roadRut;
  c.lineWidth = 2.5;
  c.setLineDash([18, 10]);
  c.beginPath();
  PATH_POINTS.forEach((pt, i) => (i === 0 ? c.moveTo(pt.x, pt.y - 9) : c.lineTo(pt.x, pt.y - 9)));
  c.stroke();
  c.beginPath();
  PATH_POINTS.forEach((pt, i) => (i === 0 ? c.moveTo(pt.x, pt.y + 9) : c.lineTo(pt.x, pt.y + 9)));
  c.stroke();
  c.setLineDash([]);

  // 3. Scenery Props (Trees / Desert Palms / Sandbags + Rocks with Drop Shadows)
  for (const sc of SCENERY_CLUSTERS) {
    c.save();
    c.translate(sc.x, sc.y);
    c.scale(sc.scale, sc.scale);

    // Soft shadow
    c.fillStyle = 'rgba(0,0,0,0.34)';
    c.beginPath();
    c.ellipse(5, 8, 26, 16, 0, 0, Math.PI * 2);
    c.fill();

    // Mossy boulder beside cluster
    if (sc.seed % 2 === 0) {
      c.fillStyle = biome.rockColor;
      c.beginPath();
      c.ellipse(-18, 8, 11, 8, -0.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.16)';
      c.beginPath();
      c.ellipse(-20, 5, 5, 3, -0.2, 0, Math.PI * 2);
      c.fill();
    }

    if (biome.key === 'desert') {
      // Sandstone outcrop + oasis palm fronds
      c.fillStyle = '#92400e';
      c.beginPath();
      c.arc(0, 0, 6, 0, Math.PI * 2);
      c.fill();
      for (let f = 0; f < 6; f++) {
        c.save();
        c.rotate((f * Math.PI) / 3 + sc.seed * 0.2);
        c.fillStyle = f % 2 === 0 ? biome.foliageMain : biome.foliageHi;
        c.beginPath();
        c.ellipse(12, 0, 12, 4, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    } else if (biome.key === 'ironfront') {
      // Sandbag semi-circle + dark pine
      c.fillStyle = '#78716c';
      for (let b = -1; b <= 1; b++) {
        c.beginPath();
        c.roundRect(b * 11 - 6, 6, 11, 6, 3);
        c.fill();
      }
      c.fillStyle = biome.foliageMain;
      c.beginPath();
      c.arc(0, -4, 15, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = biome.foliageHi;
      c.beginPath();
      c.arc(-3, -7, 8, 0, Math.PI * 2);
      c.fill();
    } else {
      // Lush layered Highland canopy cluster
      const blobs = [
        [-10, 3, 14, biome.foliageMain],
        [10, 4, 13, biome.foliageMain],
        [0, -5, 16, biome.foliageMain],
        [-4, -8, 9, biome.foliageHi],
        [7, 1, 7, biome.foliageHi],
      ];
      for (const [bx, by, br, col] of blobs) {
        c.fillStyle = col;
        c.beginPath();
        c.arc(bx, by, br, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.restore();
  }

  // Subtle cinematic edge vignette
  const vig = c.createRadialGradient(WORLD_W / 2, WORLD_H / 2, 260, WORLD_W / 2, WORLD_H / 2, 580);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(2, 6, 23, 0.42)');
  c.fillStyle = vig;
  c.fillRect(0, 0, WORLD_W, WORLD_H);

  return off;
}

export function mountSiegeDefense(stageEl, pools, ctx) {
  const rawPool = pools.sprintPool || [];
  if (rawPool.length === 0) {
    stageEl.innerHTML = `<div class="arcade-empty">No questions available for Siege Defense in this unit yet.</div>`;
    return () => {};
  }

  const isKs2 = String(ctx.unitId || '').toLowerCase().startsWith('ks2_');
  const VOLLEY_NEEDED = 5;
  const biome = resolveUnitBiome(ctx.unitId);
  const terrainCanvas = createBiomeTerrainCanvas(biome);
  const isCoarsePointer =
    typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);

  let destroyed = false;
  let rafId = null;
  let lastTs = 0;
  let animClock = 0;

  // Game State
  let phase = 'TITLE'; // TITLE | BUILD | WAVE | QUIZ | DRAFT | LEADERBOARD | VICTORY | GAMEOVER
  let gold = 25;
  const maxKeepHp = isKs2 ? 16 : 12;
  let keepHp = maxKeepHp;
  let wave = 0;
  let score = 0;
  let kills = 0;
  let questionsCorrect = 0;
  let questionsTotal = 0;
  let speedMult = 1;
  let shakeTimer = 0;
  let shakeAmp = 0;

  // Quiz-Charged Volley + Tech Tree + Combat Boosts
  let volleyCharges = 0;
  let aimingVolley = false;
  let mouseWorld = { x: WORLD_W / 2, y: WORLD_H / 2 };
  let incomingMeteors = []; // { sx, sy, tx, ty, progress, delay }
  let teslaTrialPassed = false;
  let trialCorrectCount = 0;
  const trialRequired = isKs2 ? 2 : 3;
  let bonusDrillUsedThisWave = false;
  let overchargeUsedThisWave = 0;
  let overchargeTimer = 0;
  let enemySurgeTimer = 0;
  let pendingUpgradeTower = null;

  // Wave Banner
  let waveBanner = { text: '', sub: '', timer: 0, maxTimer: 2.0 };

  let selectedTowerType = 'archer';
  let inspectedPadId = null;
  let pendingPadId = null;
  let hoverPadId = null;

  let towers = [];
  let enemies = [];
  let projectiles = [];
  let lightningArcs = [];
  let particles = [];
  let floaters = [];
  let shockwaves = [];
  let scorches = []; // { x, y, r, life, maxLife }

  let spawnQueue = [];
  let spawnTimer = 0;
  let nextEnemyId = 1;

  // Endless Supply Crates + Mid-Run Round 2+ Campaign Draft + Weak-Spot Seeding
  const ROUND_DRAFT_THRESHOLD = 45;
  const FOCUS_MODE_KEY = 'hh_siege_focus_mode_v1';
  let unitFocusMode = (() => {
    try {
      return localStorage.getItem(FOCUS_MODE_KEY) === 'synoptic_mix' ? 'synoptic_mix' : 'unit_only';
    } catch (_) {
      return 'unit_only';
    }
  })();
  let roundNumber = 1;
  let questionsInRound = 0;
  let draftedUnitIds = new Set([ctx.unitId]);
  let draftedFullUnit = false;
  let homeDeckTitle = pools.unitTitle || COURSE_LOOKUP.get(ctx.unitId)?.title || ctx.unitId;
  let homeRawPool = rawPool;
  let homeTimelinePool = Array.isArray(pools.timelinePool) ? pools.timelinePool : [];
  let activeDeckUnitId = ctx.unitId;
  let activeDeckTitle = homeDeckTitle;
  let activeRawPool = homeRawPool;
  let activeTimelinePool = homeTimelinePool;
  let activeGoldMult = 1.0;
  let activeOverdriveMode = false;
  const unitDataCache = new Map(ctx.unitData ? [[ctx.unitId, ctx.unitData]] : []);

  let deckCycle = 1;
  let deckReshuffledBanner = false;
  let tier1Deck = [];
  let tier2Deck = [];
  let tier3Deck = [];
  let rematchQueue = []; // { qObj, returnAtWave }
  let missedFactsLog = []; // unique missed questions for End-of-Run Top-5 Debrief
  let quizMode = 'GOLD_RUSH'; // WAR_CHEST | GOLD_RUSH | BONUS_DRILL | TESLA_TRIAL | UPGRADE_CHECK | BREACH | OVERCHARGE
  let quizRemaining = 0;
  let quizStreak = 0;
  let quizEarnedGold = 0;
  let quizReturnPhase = 'BUILD';
  let currentQ = null;
  let currentIsRematch = false;
  let currentOpts = [];
  let quizLocked = false;
  let awaitingLockIn = false;
  let quizTimerId = null;
  let readLockTimeoutId = null;

  function populateTierDecks(sourcePool = activeRawPool, targetUnitId = activeDeckUnitId, overdriveOnly = activeOverdriveMode) {
    let working = Array.isArray(sourcePool) ? sourcePool : [];
    if (overdriveOnly) {
      const hardOnly = working.filter((q) => (q.tier || 2) >= 2);
      if (hardOnly.length >= 8) working = hardOnly;
    }
    tier1Deck = prioritizeDeckWithWeakSpots(working.filter((q) => (q.tier || 2) === 1), targetUnitId);
    tier2Deck = prioritizeDeckWithWeakSpots(working.filter((q) => (q.tier || 2) === 2), targetUnitId);
    tier3Deck = prioritizeDeckWithWeakSpots(working.filter((q) => (q.tier || 2) === 3), targetUnitId);
  }

  function initRunDecks() {
    roundNumber = 1;
    questionsInRound = 0;
    draftedUnitIds = new Set([ctx.unitId]);
    draftedFullUnit = false;
    homeDeckTitle = pools.unitTitle || COURSE_LOOKUP.get(ctx.unitId)?.title || ctx.unitId;
    homeRawPool = rawPool;
    homeTimelinePool = Array.isArray(pools.timelinePool) ? pools.timelinePool : [];
    activeDeckUnitId = ctx.unitId;
    activeDeckTitle = homeDeckTitle;
    activeRawPool = homeRawPool;
    activeTimelinePool = homeTimelinePool;
    activeGoldMult = 1.0;
    activeOverdriveMode = false;
    deckCycle = 1;
    deckReshuffledBanner = false;
    populateTierDecks(activeRawPool, activeDeckUnitId, false);
    rematchQueue = [];
    missedFactsLog = [];
  }

  function getRemainingCratesCount() {
    return tier1Deck.length + tier2Deck.length + tier3Deck.length;
  }

  function clearQuizTimers() {
    if (quizTimerId) {
      clearInterval(quizTimerId);
      quizTimerId = null;
    }
    if (readLockTimeoutId) {
      clearTimeout(readLockTimeoutId);
      readLockTimeoutId = null;
    }
  }

  function buildChronologyDuel() {
    if (!Array.isArray(activeTimelinePool) || activeTimelinePool.length < 4) return null;
    const poolShuffled = shuffleList(activeTimelinePool);
    for (let i = 0; i < poolShuffled.length; i++) {
      const a = poolShuffled[i];
      for (let j = i + 1; j < poolShuffled.length; j++) {
        const b = poolShuffled[j];
        if (Math.abs((a.baseYear || 0) - (b.baseYear || 0)) >= 2) {
          const earlier = a.baseYear < b.baseYear ? a : b;
          const later = a.baseYear < b.baseYear ? b : a;
          return {
            id: `chrono_${earlier.id || earlier.baseYear}_${later.id || later.baseYear}`,
            q: 'Which of these happened FIRST?',
            promptTag: '⏳ CHRONOLOGY DUEL',
            a: earlier.title,
            distractors: [later.title],
            options: [earlier.title, later.title],
            explanation: `${earlier.title} (${earlier.dateDisplay || earlier.baseYear}) happened before ${later.title} (${later.dateDisplay || later.baseYear}).`,
            source: earlier.lessonTitle || activeDeckTitle,
            unitId: activeDeckUnitId,
            unitTitle: activeDeckTitle,
            tier: 2,
            isChronologyDuel: true,
          };
        }
      }
    }
    return null;
  }

  function drawNextQuestionForWave(curWave, forceTier = null) {
    // 1. Check Mistake Boomerang queue first (missed questions return 2 waves later for 2x Gold!)
    if (!forceTier) {
      const rematchIdx = rematchQueue.findIndex((r) => curWave >= r.returnAtWave);
      if (rematchIdx >= 0) {
        const [item] = rematchQueue.splice(rematchIdx, 1);
        return { qObj: item.qObj, isRematch: true };
      }
    }
    // 2. If all decks are empty during a deep endless run, reshuffle the active pool for the next cycle
    if (getRemainingCratesCount() === 0 && activeRawPool.length > 0) {
      deckCycle += 1;
      deckReshuffledBanner = true;
      populateTierDecks(activeRawPool, activeDeckUnitId, activeOverdriveMode);
    }
    // 3. Pull from target tier (or forced mastery tier), gracefully falling back
    let order;
    if (forceTier === 3) {
      order = [tier3Deck, tier2Deck, tier1Deck];
    } else if (forceTier === 2) {
      order = [tier2Deck, tier3Deck, tier1Deck];
    } else if (activeOverdriveMode) {
      order = [tier3Deck, tier2Deck, tier1Deck];
    } else if (curWave <= 3) {
      order = [tier1Deck, tier2Deck, tier3Deck];
    } else if (curWave <= 7) {
      order = [tier2Deck, tier1Deck, tier3Deck];
    } else {
      order = [tier3Deck, tier2Deck, tier1Deck];
    }
    for (const deck of order) {
      if (deck.length > 0) return { qObj: deck.pop(), isRematch: false };
    }
    return null;
  }

  initRunDecks();

  // Leaderboard Cache
  let cachedBoard = {
    entries: [],
    houseTotals: { victory: 0, invincible: 0, warrior: 0, dreadnought: 0 },
  };
  let hasSubmittedThisRun = false;
  fetchSiegeLeaderboard().then((b) => {
    cachedBoard = b;
  });

  const pb = getArcadePersonalBest(ctx.unitId, 'siege', ctx.scope);

  // Build Shell DOM (Overlay lives at .sd-shell root so it NEVER clips inside the small mobile canvas!)
  stageEl.innerHTML = `
    <div class="sd-shell" id="sd-shell">
      <div class="sd-hud">
        <div class="sd-hud-stats">
          <span class="sd-pill gold" id="sd-gold">🪙 25g</span>
          <span class="sd-pill hp" id="sd-hp">❤️ ${maxKeepHp}/${maxKeepHp}</span>
          <span class="sd-pill wave" id="sd-wave">⚔️ Wave 0</span>
          <span class="sd-pill crates sd-hide-mobile" id="sd-crates" title="Remaining Supply Crates before deck reshuffles">📦 ${getRemainingCratesCount()} Crates</span>
          <span class="sd-pill score" id="sd-score">⭐ 0</span>
        </div>
        <div class="sd-hud-actions">
          <button type="button" class="sd-btn volley-btn" id="sd-volley-btn" title="Answer 5 questions correctly to charge an area-of-effect Fire Volley!">
            🔥 Volley 0/5
          </button>
          <button type="button" class="sd-btn gold-btn" id="sd-quiz-btn" title="Answer history questions to earn Gold, Overcharge towers, or Breach shields">
            ⚡ Bonus Drill
          </button>
          <button type="button" class="sd-btn" id="sd-speed-btn" title="Toggle 1x / 2x wave speed">
            ⏩ 1×
          </button>
          <button type="button" class="sd-btn" id="sd-lb-btn" title="View House Cup Standings &amp; Top Scores">
            🏆 Scores
          </button>
          <button type="button" class="sd-btn primary" id="sd-wave-btn">
            ▶ Start Wave 1
          </button>
        </div>
      </div>

      <div class="sd-stage-wrap">
        <canvas class="sd-canvas" id="sd-canvas"></canvas>
      </div>

      <div class="sd-dock">
        <div class="sd-tower-shop" id="sd-shop"></div>
        <div id="sd-inspector-slot"></div>
      </div>

      <div class="sd-overlay" id="sd-overlay">
        <div class="sd-modal" id="sd-modal"></div>
      </div>
    </div>
  `;

  const canvas = stageEl.querySelector('#sd-canvas');
  const g = canvas.getContext('2d');
  const overlayEl = stageEl.querySelector('#sd-overlay');
  const modalEl = stageEl.querySelector('#sd-modal');
  const goldEl = stageEl.querySelector('#sd-gold');
  const hpEl = stageEl.querySelector('#sd-hp');
  const waveEl = stageEl.querySelector('#sd-wave');
  const cratesEl = stageEl.querySelector('#sd-crates');
  const scoreEl = stageEl.querySelector('#sd-score');
  const volleyBtn = stageEl.querySelector('#sd-volley-btn');
  const quizBtn = stageEl.querySelector('#sd-quiz-btn');
  const speedBtn = stageEl.querySelector('#sd-speed-btn');
  const lbBtn = stageEl.querySelector('#sd-lb-btn');
  const waveBtn = stageEl.querySelector('#sd-wave-btn');
  const shopEl = stageEl.querySelector('#sd-shop');
  const inspectorSlot = stageEl.querySelector('#sd-inspector-slot');

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(WORLD_W * dpr);
    canvas.height = Math.round(WORLD_H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();

  function triggerShake(amp, dur) {
    shakeAmp = Math.max(shakeAmp, amp);
    shakeTimer = Math.max(shakeTimer, dur);
  }

  function spawnParticles(x, y, color, count = 10, speed = 120) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = (0.3 + Math.random() * 0.8) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        r: 2 + Math.random() * 3.2,
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.58,
      });
    }
  }

  function addFloater(x, y, text, color = '#fde047', size = 14) {
    floaters.push({ x, y, text, color, size, life: 0.85, maxLife: 0.85 });
  }

  function isTowerUnlocked(spec) {
    if (!spec) return false;
    if (spec.requiresTrial) return questionsCorrect >= spec.unlockCorrect && teslaTrialPassed;
    return questionsCorrect >= (spec.unlockCorrect || 0);
  }

  function isTeslaReadyForTrial(spec) {
    return Boolean(spec?.requiresTrial && !teslaTrialPassed && questionsCorrect >= spec.unlockCorrect);
  }

  function updateVolleyButton() {
    if (!volleyBtn) return;
    const playable = phase === 'BUILD' || phase === 'WAVE';
    if (!playable) {
      volleyBtn.disabled = true;
      volleyBtn.classList.remove('aiming');
      return;
    }
    if (volleyCharges < VOLLEY_NEEDED) {
      volleyBtn.disabled = true;
      volleyBtn.classList.remove('aiming');
      volleyBtn.textContent = `🔥 Volley ${volleyCharges}/${VOLLEY_NEEDED}`;
    } else {
      volleyBtn.disabled = false;
      volleyBtn.classList.toggle('aiming', aimingVolley);
      volleyBtn.textContent = aimingVolley ? '🎯 Click Road!' : '🔥 Volley READY!';
    }
    canvas.classList.toggle('aiming-volley', aimingVolley);
  }

  function updateHud() {
    if (goldEl) goldEl.textContent = `🪙 ${gold}g`;
    if (hpEl) hpEl.textContent = `❤️ ${Math.max(0, keepHp)}/${maxKeepHp}`;
    if (waveEl) {
      const waveIcon = wave >= 20 ? '💀' : wave >= 10 ? '🔥' : '⚔️';
      waveEl.textContent = `${waveIcon} Wave ${wave}`;
    }
    const cratesLeft = getRemainingCratesCount();
    if (cratesEl) {
      const cycleTag = deckCycle > 1 ? ` (C${deckCycle})` : '';
      cratesEl.textContent = `📦 ${cratesLeft} ${cratesLeft === 1 ? 'Crate' : 'Crates'}${cycleTag}`;
    }
    if (scoreEl) scoreEl.textContent = `⭐ ${score.toLocaleString()}`;

    if (waveBtn) {
      waveBtn.disabled = phase !== 'BUILD';
      waveBtn.textContent = phase === 'WAVE' ? `⚔️ Wave ${wave} Live` : `▶ Start Wave ${wave + 1}`;
    }
    if (quizBtn) {
      const hasAnyQ = activeRawPool.length > 0;
      const hasShielded = phase === 'WAVE' && enemies.some((e) => !e.dead && e.shielded);
      quizBtn.classList.remove('breach-btn');
      if (!hasAnyQ || (phase !== 'BUILD' && phase !== 'WAVE')) {
        quizBtn.disabled = true;
        quizBtn.textContent = !hasAnyQ ? '📦 0 Crates' : '⚡ Bonus Drill';
      } else if (phase === 'WAVE') {
        if (hasShielded) {
          quizBtn.disabled = false;
          quizBtn.classList.add('breach-btn');
          quizBtn.textContent = '🛡️ Breach Shield';
        } else if (overchargeUsedThisWave < 2) {
          quizBtn.disabled = false;
          quizBtn.textContent = `⚡ Overcharge (${2 - overchargeUsedThisWave}/2)`;
        } else {
          quizBtn.disabled = true;
          quizBtn.textContent = '✓ Overcharged';
        }
      } else {
        if (!bonusDrillUsedThisWave) {
          quizBtn.disabled = false;
          quizBtn.textContent = '⚡ Bonus Drill';
        } else {
          quizBtn.disabled = true;
          quizBtn.textContent = '✓ Drill Done';
        }
      }
    }
    if (speedBtn) {
      speedBtn.textContent = speedMult === 2 ? '⏩ 2× ON' : '⏩ 1×';
      speedBtn.classList.toggle('speed-active', speedMult === 2);
    }
    updateVolleyButton();
    renderShop();
    renderInspector();
  }

  function renderShop() {
    if (!shopEl) return;
    shopEl.innerHTML = Object.values(TOWER_TYPES)
      .map((t) => {
        const unlocked = isTowerUnlocked(t);
        const trialReady = isTeslaReadyForTrial(t);
        const isSel = selectedTowerType === t.id && inspectedPadId === null && unlocked;
        const canAfford = unlocked && gold >= t.cost;
        const lockLabel = trialReady
          ? '⚡ Pass Trial'
          : `🔒 ${Math.min(questionsCorrect, t.unlockCorrect)}/${t.unlockCorrect}✓`;
        return `
          <button type="button" class="sd-tower-card ${isSel ? 'selected' : ''} ${!unlocked ? 'is-locked' : ''} ${trialReady ? 'is-trial-ready' : ''} ${unlocked && !canAfford ? 'cant-afford' : ''}" data-tower="${t.id}">
            <span class="sd-tower-swatch" style="background:${t.swatchBg};border-color:${t.color};">${t.swatchIcon}</span>
            <span class="sd-tower-meta">
              <span class="sd-tower-name">${t.name}</span>
              <span class="sd-tower-cost">${unlocked ? `🪙 ${t.cost}g` : lockLabel}</span>
              <span class="sd-tower-role">${t.role}</span>
            </span>
          </button>
        `;
      })
      .join('');

    shopEl.querySelectorAll('.sd-tower-card').forEach((btn) => {
      btn.onclick = () => {
        const spec = TOWER_TYPES[btn.dataset.tower];
        if (!spec) return;
        if (isTeslaReadyForTrial(spec)) {
          if (phase === 'BUILD' || phase === 'WAVE') {
            openGoldRushQuiz(3, phase, 'TESLA_TRIAL');
          }
          return;
        }
        if (!isTowerUnlocked(spec)) {
          const left = Math.max(1, spec.unlockCorrect - questionsCorrect);
          addFloater(WORLD_W / 2, 120, `Answer ${left} more ${left === 1 ? 'Q' : 'Qs'} to unlock ${spec.name}!`, '#7dd3fc', 14);
          arcadeAudio.wrong();
          return;
        }
        selectedTowerType = spec.id;
        inspectedPadId = null;
        aimingVolley = false;
        updateHud();
      };
    });
  }

  function getUpgradeCost(tower) {
    const base = TOWER_TYPES[tower.type].cost;
    return Math.round(base * (tower.level === 1 ? 0.85 : 1.4));
  }

  function getSellValue(tower) {
    const base = TOWER_TYPES[tower.type].cost;
    const totalSpent =
      base + (tower.level >= 2 ? Math.round(base * 0.85) : 0) + (tower.level >= 3 ? Math.round(base * 1.4) : 0);
    return Math.round(totalSpent * 0.7);
  }

  function tryBuildOnPad(pad) {
    const spec = TOWER_TYPES[selectedTowerType];
    if (!spec || !isTowerUnlocked(spec)) {
      addFloater(pad.x, pad.y - 16, 'Tower Locked!', '#7dd3fc');
      arcadeAudio.wrong();
      return false;
    }
    if (gold < spec.cost) {
      addFloater(pad.x, pad.y - 16, `Need ${spec.cost}g!`, '#fca5a5');
      arcadeAudio.wrong();
      return false;
    }
    gold -= spec.cost;
    towers.push({
      padId: pad.id,
      x: pad.x,
      y: pad.y,
      type: spec.id,
      level: 1,
      cooldown: 0,
      angle: 0,
      recoil: 0,
      muzzleTimer: 0,
    });
    inspectedPadId = null;
    pendingPadId = null;
    playTowerSfx('build');
    spawnParticles(pad.x, pad.y, spec.color, 16, 130);
    addFloater(pad.x, pad.y - 16, `-${spec.cost}g`, '#fde047');
    updateHud();
    return true;
  }

  function renderInspector() {
    if (!inspectorSlot) return;
    if (aimingVolley) {
      inspectorSlot.innerHTML = `<span class="sd-tip-line" style="color:#fde047;">🎯 <strong>Tap anywhere on the road</strong> to rain down a Fire Volley!</span>`;
      return;
    }
    if (pendingPadId !== null) {
      const pad = BUILD_PADS.find((p) => p.id === pendingPadId);
      const chosen = TOWER_TYPES[selectedTowerType];
      if (!pad || !chosen || towers.some((t) => t.padId === pendingPadId)) {
        pendingPadId = null;
      } else {
        inspectorSlot.innerHTML = `
          <div class="sd-inspector">
            <strong>${chosen.swatchIcon} ${chosen.name}</strong>
            <button type="button" class="sd-btn primary" id="sd-confirm-build-btn" ${gold < chosen.cost ? 'disabled' : ''}>
              ✅ Build (${chosen.cost}g)
            </button>
            <button type="button" class="sd-btn" id="sd-cancel-build-btn">✕</button>
          </div>
        `;
        inspectorSlot.querySelector('#sd-confirm-build-btn')?.addEventListener('click', () => {
          tryBuildOnPad(pad);
        });
        inspectorSlot.querySelector('#sd-cancel-build-btn')?.addEventListener('click', () => {
          pendingPadId = null;
          updateHud();
        });
        return;
      }
    }
    if (inspectedPadId === null) {
      const chosen = TOWER_TYPES[selectedTowerType];
      if (towers.length === 0 && gold < chosen.cost && !bonusDrillUsedThisWave) {
        inspectorSlot.innerHTML = `<span class="sd-tip-line" style="color:#fde047;">💡 Need ${chosen.cost}g to build — tap <strong>⚡ Bonus Drill</strong> above to earn Gold!</span>`;
      } else {
        inspectorSlot.innerHTML = `<span class="sd-tip-line">Tap a pad to build <strong>${chosen.name} (${chosen.cost}g)</strong> • ${biome.label}</span>`;
      }
      return;
    }
    const t = towers.find((tw) => tw.padId === inspectedPadId);
    if (!t) {
      inspectedPadId = null;
      renderInspector();
      return;
    }
    const spec = TOWER_TYPES[t.type];
    const upgCost = getUpgradeCost(t);
    const sellVal = getSellValue(t);
    const isMax = t.level >= 3;
    inspectorSlot.innerHTML = `
      <div class="sd-inspector">
        <strong>${spec.name} Lv.${t.level}</strong>
        <button type="button" class="sd-btn gold-btn" id="sd-upg-btn" ${isMax || gold < upgCost ? 'disabled' : ''}>
          ${isMax ? '★ MAXED' : `⬆ Upgrade (${upgCost}g + Q)`}
        </button>
        <button type="button" class="sd-btn danger" id="sd-sell-btn">
          Sell (+${sellVal}g)
        </button>
      </div>
    `;
    const upgBtn = inspectorSlot.querySelector('#sd-upg-btn');
    const sellBtn = inspectorSlot.querySelector('#sd-sell-btn');
    if (upgBtn) {
      upgBtn.onclick = () => {
        if (t.level >= 3 || gold < upgCost) return;
        pendingUpgradeTower = t;
        openGoldRushQuiz(1, phase, 'UPGRADE_CHECK');
      };
    }
    if (sellBtn) {
      sellBtn.onclick = () => {
        gold += sellVal;
        towers = towers.filter((tw) => tw.padId !== t.padId);
        inspectedPadId = null;
        addFloater(t.x, t.y - 14, `+${sellVal}g`, '#fde047');
        updateHud();
      };
    }
  }

  function showTitleOverlay() {
    phase = 'TITLE';
    modalEl.classList.remove('is-quiz-mode');
    overlayEl.classList.remove('hidden');
    overlayEl.scrollTop = 0;
    modalEl.scrollTop = 0;
    modalEl.innerHTML = `
      <span class="sd-modal-kicker">🏰 ${biome.label} • ${rawPool.length} Unit Questions</span>
      <h3>Siege Defense</h3>
      <p>
        Earn your arsenal through <strong>historical mastery</strong>! Answer questions to unlock <strong>Frost Spires (5✓), Bombards (10✓) &amp; Tesla Coils (15✓ + Trial)</strong>, upgrade via <strong>Mastery Checks</strong>, breach <strong>Boss Shields</strong>, and charge <strong>🔥 Fire Volleys</strong>!
      </p>
      <div class="sd-prize-banner">
        <span class="sd-prize-choc">🍫</span>
        <div>
          <strong>END-OF-TERM PRIZE:</strong> Whoever is <strong>#1 on the High Score Board on the last day of term</strong> receives <del style="opacity: 0.65; text-decoration-thickness: 1.5px;">a Healthy Bunch of Broccoli 🥦</del> a <strong>Large Chocolate Bar</strong> from their teacher!
        </div>
      </div>
      <div class="sd-stat-grid">
        <div class="sd-stat-box"><strong>∞</strong><span>Endless Waves</span></div>
        <div class="sd-stat-box"><strong>4</strong><span>Tech Towers</span></div>
        <div class="sd-stat-box"><strong>5✓</strong><span>Volley Charge</span></div>
        <div class="sd-stat-box"><strong>${pb ? pb.toLocaleString() : '—'}</strong><span>Your Best</span></div>
      </div>
      <div class="sd-focus-wrap">
        <div class="sd-focus-toggle" role="group" aria-label="Revision Question Scope">
          <button type="button" class="sd-focus-pill ${unitFocusMode === 'unit_only' ? 'active' : ''}" data-focus="unit_only">
            🔒 This Unit Only
          </button>
          <button type="button" class="sd-focus-pill ${unitFocusMode === 'synoptic_mix' ? 'active' : ''}" data-focus="synoptic_mix">
            🌐 Synoptic Mix
          </button>
        </div>
        <div class="sd-focus-note" id="sd-focus-note">
          ${
            unitFocusMode === 'unit_only'
              ? `100% locked to <strong>${homeDeckTitle}</strong> — zero outside topics.`
              : '70% current unit + 30% prior/pinned courses from Round 2+.'
          }
        </div>
      </div>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        <button type="button" class="sd-btn primary" id="sd-start-game-btn" style="padding:11px 24px;font-size:0.94rem;">
          ⚔️ Deploy Defences
        </button>
        <button type="button" class="sd-btn gold-btn" id="sd-open-lb-title" style="padding:11px 18px;font-size:0.86rem;">
          🏆 High Scores &amp; House Cup
        </button>
      </div>
    `;
    modalEl.querySelectorAll('.sd-focus-pill').forEach((btn) => {
      btn.onclick = () => {
        unitFocusMode = btn.dataset.focus === 'synoptic_mix' ? 'synoptic_mix' : 'unit_only';
        try {
          localStorage.setItem(FOCUS_MODE_KEY, unitFocusMode);
        } catch (_) {}
        modalEl.querySelectorAll('.sd-focus-pill').forEach((p) => {
          p.classList.toggle('active', p.dataset.focus === unitFocusMode);
        });
        const noteEl = modalEl.querySelector('#sd-focus-note');
        if (noteEl) {
          noteEl.innerHTML =
            unitFocusMode === 'unit_only'
              ? `100% locked to <strong>${homeDeckTitle}</strong> — zero outside topics.`
              : '70% current unit + 30% prior/pinned courses from Round 2+.';
        }
      };
    });
    modalEl.querySelector('#sd-start-game-btn').onclick = () => {
      arcadeAudio.ensureContext();
      arcadeAudio.levelUp();
      resetGame();
    };
    modalEl.querySelector('#sd-open-lb-title').onclick = () => openStandaloneLeaderboard('TITLE');
  }

  async function openStandaloneLeaderboard(returnTo) {
    const prevPhase = returnTo || (phase === 'LEADERBOARD' ? 'BUILD' : phase);
    phase = 'LEADERBOARD';
    modalEl.classList.remove('is-quiz-mode');
    overlayEl.classList.remove('hidden');
    overlayEl.scrollTop = 0;
    modalEl.scrollTop = 0;
    modalEl.innerHTML = `<p style="padding:20px 0;">Loading House Cup &amp; High Scores...</p>`;
    cachedBoard = await fetchSiegeLeaderboard();
    if (destroyed || phase !== 'LEADERBOARD') return;
    modalEl.innerHTML = `
      <span class="sd-modal-kicker">🏆 Official House Cup &amp; Top Commanders</span>
      <h3>Siege Defense Leaderboard</h3>
      ${renderLeaderboardHTML(cachedBoard)}
      <button type="button" class="sd-btn primary" id="sd-close-lb-btn" style="padding:9px 22px;">
        ← Back to Game
      </button>
    `;
    modalEl.querySelector('#sd-close-lb-btn').onclick = () => {
      if (prevPhase === 'TITLE') {
        showTitleOverlay();
      } else {
        phase = prevPhase;
        overlayEl.classList.add('hidden');
        updateHud();
      }
    };
  }

  function resetGame() {
    clearQuizTimers();
    gold = 25;
    keepHp = maxKeepHp;
    wave = 0;
    score = 0;
    kills = 0;
    questionsCorrect = 0;
    questionsTotal = 0;
    volleyCharges = 0;
    aimingVolley = false;
    incomingMeteors = [];
    teslaTrialPassed = false;
    trialCorrectCount = 0;
    bonusDrillUsedThisWave = false;
    overchargeUsedThisWave = 0;
    overchargeTimer = 0;
    enemySurgeTimer = 0;
    pendingUpgradeTower = null;
    pendingPadId = null;
    awaitingLockIn = false;
    towers = [];
    enemies = [];
    projectiles = [];
    lightningArcs = [];
    particles = [];
    floaters = [];
    shockwaves = [];
    scorches = [];
    spawnQueue = [];
    inspectedPadId = null;
    selectedTowerType = 'archer';
    hasSubmittedThisRun = false;
    initRunDecks();
    // Kick off immediately with the 3-Question Opening War Chest (max 95g total — Ballistas only!)
    openGoldRushQuiz(3, 'BUILD', 'WAR_CHEST');
  }

  function startNextWave() {
    if (phase !== 'BUILD') return;
    arcadeAudio.ensureContext();
    wave += 1;
    phase = 'WAVE';
    inspectedPadId = null;
    pendingPadId = null;
    overchargeUsedThisWave = 0;
    overchargeTimer = 0;
    enemySurgeTimer = 0;
    spawnQueue = buildWaveQueue(wave, isKs2);
    spawnTimer = 0.35;

    const { hpMult, speedMult: enemySpeedMult } = getWaveThreatMeta(wave, isKs2);
    const hasBoss = spawnQueue.some((s) => s.type === 'boss');
    const isMilestoneBoss = wave % 5 === 0;
    const leadType = hasBoss
      ? ENEMY_TYPES.boss.name
      : ENEMY_TYPES[spawnQueue[0]?.type || 'footman'].name;
    const bannerTitle = isMilestoneBoss
      ? `⚠️ BOSS WAVE ${wave}`
      : wave >= 20
        ? `💀 OVERDRIVE WAVE ${wave}`
        : wave >= 10
          ? `🔥 SIEGE WAVE ${wave}`
          : `⚔️ WAVE ${wave}`;
    const threatInfo =
      wave >= 10
        ? `${spawnQueue.length} Enemies • ${hpMult.toFixed(1)}× HP${enemySpeedMult > 1 ? ` • ${enemySpeedMult.toFixed(2)}× Spd` : ''}`
        : `${spawnQueue.length} ${leadType} Approaching!`;

    waveBanner = {
      text: bannerTitle,
      sub: threatInfo,
      timer: 2.3,
      maxTimer: 2.3,
    };
    if (isMilestoneBoss || hasBoss) arcadeAudio.levelUp();
    updateHud();
  }

  function launchFireVolley(tx, ty) {
    aimingVolley = false;
    volleyCharges = 0;
    playTowerSfx('volley');
    for (let i = 0; i < 8; i++) {
      const ox = (Math.random() - 0.5) * 115;
      const oy = (Math.random() - 0.5) * 95;
      incomingMeteors.push({
        sx: tx + ox - 180,
        sy: -60 - Math.random() * 80,
        tx: tx + ox,
        ty: ty + oy,
        progress: 0,
        delay: i * 0.065,
      });
    }
    updateHud();
  }

  function getQuestionBaseReward(mode) {
    if (mode === 'WAR_CHEST') return 20;
    if (mode === 'BONUS_DRILL') return 25;
    if (mode === 'BREACH') return 25;
    if (mode === 'OVERCHARGE') return 20;
    if (mode === 'TESLA_TRIAL') return 15;
    if (mode === 'UPGRADE_CHECK') return 0;
    return wave >= 8 ? 35 : 28;
  }

  function openGoldRushQuiz(count, returnPhase, mode = 'GOLD_RUSH') {
    clearQuizTimers();
    aimingVolley = false;
    pendingPadId = null;
    quizMode = mode;
    quizRemaining = count;
    quizStreak = 0;
    quizEarnedGold = 0;
    quizReturnPhase = returnPhase;
    if (mode === 'TESLA_TRIAL') trialCorrectCount = 0;
    if (mode === 'BONUS_DRILL') bonusDrillUsedThisWave = true;
    if (mode === 'OVERCHARGE') overchargeUsedThisWave += 1;
    phase = 'QUIZ';
    quizLocked = false;
    awaitingLockIn = false;
    overlayEl.classList.remove('hidden');
    overlayEl.scrollTop = 0;
    modalEl.classList.add('is-quiz-mode');
    modalEl.scrollTop = 0;
    nextQuizQuestion();
    updateHud();
  }

  function nextQuizQuestion() {
    clearQuizTimers();
    awaitingLockIn = false;
    if (overlayEl) overlayEl.scrollTop = 0;
    if (modalEl) modalEl.scrollTop = 0;

    if (quizRemaining <= 0) {
      finishQuizOverlay();
      return;
    }

    let drawn = null;
    const useChronoDuel =
      activeTimelinePool.length >= 4 &&
      ((quizMode === 'BREACH' && Math.random() < 0.4) ||
        (quizMode === 'GOLD_RUSH' && wave >= 2 && Math.random() < 0.2));

    if (useChronoDuel) {
      const duel = buildChronologyDuel();
      if (duel) drawn = { qObj: duel, isRematch: false };
    }

    if (!drawn) {
      let forceTier = null;
      if (quizMode === 'TESLA_TRIAL') forceTier = wave >= 8 ? 3 : 2;
      else if (quizMode === 'UPGRADE_CHECK') forceTier = pendingUpgradeTower?.level === 2 ? 3 : 2;
      else if (quizMode === 'BREACH') forceTier = wave >= 8 ? 3 : 2;
      drawn = drawNextQuestionForWave(wave, forceTier);
    }

    if (!drawn) {
      finishQuizOverlay();
      return;
    }

    currentQ = drawn.qObj;
    currentIsRematch = drawn.isRematch;
    currentOpts = shuffleList(currentQ.options || []);
    quizLocked = true;

    const isWarChest = quizMode === 'WAR_CHEST';
    const isMidWave = quizReturnPhase === 'WAVE';
    const rawBaseReward = getQuestionBaseReward(quizMode);
    const baseReward = Math.round(rawBaseReward * activeGoldMult);
    const rewardPerQ = currentIsRematch && baseReward > 0 ? baseReward * 2 : baseReward;

    const modeTitle =
      quizMode === 'WAR_CHEST'
        ? '🪙 OPENING WAR CHEST'
        : quizMode === 'TESLA_TRIAL'
          ? `⚡ TESLA TRIAL (${trialCorrectCount}/${trialRequired}✓)`
          : quizMode === 'UPGRADE_CHECK'
            ? `⬆ LV.${(pendingUpgradeTower?.level || 1) + 1} MASTERY CHECK`
            : quizMode === 'BREACH'
              ? '🛡️ SHIELD BREACH'
              : quizMode === 'OVERCHARGE'
                ? '⚡ TOWER OVERCHARGE'
                : quizMode === 'BONUS_DRILL'
                  ? '⚡ BONUS DRILL'
                  : '⚡ WAVE CLEAR RUSH';

    // Strip synthetic "Identify this ...: " prefix into the category pill so the stem stays concise & clean
    let displayQ = String(currentQ.q || '');
    let categoryPill = currentQ.promptTag || '';
    const prefixMatch = displayQ.match(
      /^Identify this (?:historical concept|law or treaty|group or force|historical event or place|historical figure):\s*/i,
    );
    if (prefixMatch) {
      displayQ = displayQ.slice(prefixMatch[0].length);
      if (displayQ) displayQ = displayQ.charAt(0).toUpperCase() + displayQ.slice(1);
    }

    const tierLabel = categoryPill
      ? categoryPill
      : activeOverdriveMode
        ? '🔥 Overdrive T2–3'
        : (currentQ.tier || 2) >= 3
          ? '▸▸▸ Mastery'
          : (currentQ.tier || 2) === 2
            ? '▸▸ Veteran'
            : '▸ Core Recall';

    const hasBossTimer = (wave >= 8 || activeOverdriveMode) && !isWarChest && quizMode !== 'UPGRADE_CHECK';
    const timerSecs = activeOverdriveMode ? 8 : wave >= 16 ? 8 : wave >= 12 ? 10 : wave >= 8 ? 12 : 0;
    const qUnitLabel = currentQ.unitTitle || activeDeckTitle;
    const rewardChip =
      quizMode === 'UPGRADE_CHECK'
        ? '⬆ Upgrade'
        : quizMode === 'BREACH'
          ? '🛡️ Shatter +25g'
          : quizMode === 'OVERCHARGE'
            ? '⚡ 1.8× Speed +20g'
            : `🪙 +${rewardPerQ}g`;

    modalEl.innerHTML = `
      <div class="sd-quiz-header">
        <span>
          ${modeTitle} • ${quizRemaining} ${quizRemaining === 1 ? 'Q left' : 'Qs left'}
        </span>
        <span class="sd-tier-badge">${tierLabel}</span>
        <span style="color:#fde047;">${rewardChip}</span>
      </div>
      ${
        roundNumber > 1 || (currentQ.unitId && currentQ.unitId !== ctx.unitId)
          ? `<div style="text-align:left;margin-bottom:5px;"><span class="sd-unit-badge">🌐 Round ${roundNumber} • ${qUnitLabel}</span></div>`
          : ''
      }
      ${
        currentIsRematch
          ? `<div style="text-align:left;"><span class="sd-rematch-badge">🎯 REMATCH • 2× GOLD! Lock in a question you missed earlier</span></div>`
          : ''
      }
      ${
        hasBossTimer
          ? `<div class="sd-quiz-timer-bar"><div class="sd-quiz-timer-fill" id="sd-q-timer-fill" style="width:100%;"></div></div>`
          : ''
      }
      <div class="sd-quiz-q">${displayQ}</div>
      <div class="sd-quiz-opts read-locked" id="sd-quiz-opts">
        ${currentOpts
          .map(
            (opt, idx) =>
              `<button type="button" class="sd-quiz-opt" data-idx="${idx}"><span class="sd-opt-key">${idx + 1}</span><span class="sd-opt-text">${opt}</span></button>`,
          )
          .join('')}
      </div>
      <div class="sd-quiz-feedback" id="sd-q-fb" style="color:#94a3b8;">Read the question carefully...</div>
    `;

    const optsWrap = modalEl.querySelector('#sd-quiz-opts');
    const fb = modalEl.querySelector('#sd-q-fb');
    modalEl.querySelectorAll('.sd-quiz-opt').forEach((btn) => {
      btn.onclick = () => handleQuizAnswer(Number(btn.dataset.idx));
    });

    const lockMs = displayQ.length <= 85 ? 450 : 700;
    readLockTimeoutId = setTimeout(() => {
      if (destroyed || phase !== 'QUIZ') return;
      quizLocked = false;
      if (optsWrap) optsWrap.classList.remove('read-locked');
      if (fb) fb.textContent = isMidWave ? 'Answer accurately — mistakes trigger Enemy Surge!' : '';
      if (hasBossTimer) {
        let leftMs = timerSecs * 1000;
        const fillEl = modalEl.querySelector('#sd-q-timer-fill');
        quizTimerId = setInterval(() => {
          if (destroyed || phase !== 'QUIZ' || quizLocked) {
            clearQuizTimers();
            return;
          }
          leftMs -= 100;
          if (fillEl) fillEl.style.width = `${Math.max(0, (leftMs / (timerSecs * 1000)) * 100)}%`;
          if (leftMs <= 0) {
            clearQuizTimers();
            handleQuizAnswer(-1); // Timed out
          }
        }, 100);
      }
    }, lockMs);
  }

  function handleQuizAnswer(idx) {
    if (quizLocked || awaitingLockIn || !currentQ) return;
    clearQuizTimers();
    quizLocked = true;
    questionsTotal += 1;
    questionsInRound += 1;
    const chosen = idx >= 0 ? currentOpts[idx] : '';
    const correctAnsLower = String(currentQ.a || '').toLowerCase();
    const isCorrect = Boolean(chosen) && chosen.toLowerCase() === correctAnsLower;
    const rawBaseReward = getQuestionBaseReward(quizMode);
    const baseReward = Math.round(rawBaseReward * activeGoldMult);
    const reward = currentIsRematch && baseReward > 0 ? baseReward * 2 : baseReward;
    const fb = modalEl.querySelector('#sd-q-fb');
    const btns = Array.from(modalEl.querySelectorAll('.sd-quiz-opt'));
    const correctIdx = currentOpts.findIndex((o) => String(o || '').toLowerCase() === correctAnsLower);

    if (!currentQ.isChronologyDuel) {
      const qUnitId = currentQ.unitId || activeDeckUnitId || ctx.unitId;
      recordQuestionResult(currentQ.id, isCorrect, currentQ, qUnitId);
    }

    if (isCorrect) {
      btns.forEach((b, i) => {
        b.disabled = true;
        if (i === correctIdx) b.classList.add('ok');
      });
      questionsCorrect += 1;
      quizStreak += 1;
      volleyCharges = Math.min(VOLLEY_NEEDED, volleyCharges + 1);
      const streakBonus =
        (quizMode === 'WAR_CHEST' || quizMode === 'GOLD_RUSH') && quizStreak === 3
          ? quizMode === 'WAR_CHEST'
            ? 10
            : 15
          : 0;
      const gained = reward + streakBonus;
      gold += gained;
      quizEarnedGold += gained;
      score += currentIsRematch ? 260 : 140;
      arcadeAudio.correct();

      let extraMsg = '';
      if (quizMode === 'TESLA_TRIAL') {
        trialCorrectCount += 1;
        if (trialCorrectCount >= trialRequired && !teslaTrialPassed) {
          teslaTrialPassed = true;
          score += 300;
          extraMsg = ' ⚡ TESLA BLUEPRINT UNLOCKED!';
          arcadeAudio.levelUp();
        }
      } else if (quizMode === 'UPGRADE_CHECK' && pendingUpgradeTower) {
        const upgCost = getUpgradeCost(pendingUpgradeTower);
        if (pendingUpgradeTower.level < 3 && gold >= upgCost) {
          gold -= upgCost;
          pendingUpgradeTower.level += 1;
          score += 120;
          playTowerSfx('build');
          spawnParticles(pendingUpgradeTower.x, pendingUpgradeTower.y, '#fde047', 18, 150);
          addFloater(pendingUpgradeTower.x, pendingUpgradeTower.y - 20, `LV.${pendingUpgradeTower.level} UPGRADE!`, '#fde047');
          extraMsg = ` ⬆ ${TOWER_TYPES[pendingUpgradeTower.type].name} Lv.${pendingUpgradeTower.level}!`;
        }
        pendingUpgradeTower = null;
      } else if (quizMode === 'BREACH') {
        let shattered = 0;
        enemies.forEach((e) => {
          if (!e.dead && e.shielded) {
            e.shielded = false;
            e.stunTimer = Math.max(e.stunTimer || 0, 3.0);
            shattered += 1;
            shockwaves.push({ x: e.x, y: e.y, r: 8, maxR: 72, color: '#38bdf8', life: 0.35, maxLife: 0.35 });
          }
        });
        score += 200;
        arcadeAudio.levelUp();
        extraMsg = shattered > 0 ? ` 🛡️ ${shattered} Shield${shattered === 1 ? '' : 's'} Shattered!` : ' 🛡️ Shield Breached!';
      } else if (quizMode === 'OVERCHARGE') {
        overchargeTimer = 8.0;
        score += 100;
        arcadeAudio.levelUp();
        extraMsg = ' ⚡ Towers Overcharged (1.8× Speed for 8s)!';
      }

      if (fb) {
        fb.style.color = '#4ade80';
        fb.textContent = extraMsg
          ? `✅ Direct hit!${gained > 0 ? ` +${gained}g` : ''}${extraMsg}`
          : streakBonus
            ? `🔥 3/3 STREAK! +${gained}g Gold & Volley ${volleyCharges}/${VOLLEY_NEEDED}!`
            : currentIsRematch
              ? `🎯 REMATCH LOCKED IN! +${gained}g Double Gold!`
              : `✅ Direct hit! +${gained}g • Volley ${volleyCharges}/${VOLLEY_NEEDED}`;
      }
      updateHud();
      quizRemaining -= 1;
      setTimeout(() => {
        if (destroyed) return;
        nextQuizQuestion();
      }, 540);
    } else {
      quizStreak = 0;
      awaitingLockIn = true;
      arcadeAudio.wrong();

      if (quizMode === 'UPGRADE_CHECK') {
        const fee = Math.min(gold, 10);
        gold -= fee;
        pendingUpgradeTower = null;
      } else if (quizMode === 'BREACH' || quizMode === 'OVERCHARGE') {
        enemySurgeTimer = 4.0;
      }

      if (!currentQ.isChronologyDuel) {
        const qUnitId = currentQ.unitId || activeDeckUnitId || ctx.unitId;
        if (!rematchQueue.some((r) => r.qObj.id === currentQ.id)) {
          rematchQueue.push({ qObj: currentQ, returnAtWave: Math.max(1, wave) + 2 });
        }
        const existingMiss = missedFactsLog.find((m) => m.id === currentQ.id);
        if (existingMiss) {
          existingMiss.missCount = (existingMiss.missCount || 1) + 1;
        } else {
          const uData = unitDataCache.get(qUnitId) || (qUnitId === ctx.unitId ? ctx.unitData : null);
          missedFactsLog.push(
            normalizeMissedFact(currentQ, qUnitId, uData, currentQ.unitTitle || activeDeckTitle),
          );
        }
      }

      btns.forEach((b, i) => {
        if (i === correctIdx) {
          b.disabled = false;
          b.classList.add('ok', 'sd-lock-in');
          b.onclick = () => {
            if (!awaitingLockIn) return;
            awaitingLockIn = false;
            nextQuizQuestion();
          };
        } else {
          b.disabled = true;
          if (i === idx) b.classList.add('err');
        }
      });

      updateHud();
      quizRemaining -= 1;

      const penaltyNote =
        quizMode === 'UPGRADE_CHECK'
          ? ' (-10g salvage fee)'
          : quizMode === 'BREACH' || quizMode === 'OVERCHARGE'
            ? ' (Enemy Surge +15% for 4s!)'
            : '';
      if (fb) {
        fb.style.color = '#fca5a5';
        fb.innerHTML = `
          <div>
            ${idx === -1 ? '⏱ Time up!' : '❌ Not quite'}${penaltyNote} — <strong style="color:#86efac;">Tap the green answer to lock it in →</strong>
          </div>
          ${currentQ.explanation ? `<div style="color:#cbd5e1;font-weight:600;font-size:0.74rem;margin-top:3px;">${currentQ.explanation}</div>` : ''}
        `;
      }
    }
  }

  function shouldTriggerCampaignDraft() {
    return wave >= 1 && (questionsInRound >= ROUND_DRAFT_THRESHOLD || getRemainingCratesCount() === 0);
  }

  function showCampaignDraftOverlay() {
    clearQuizTimers();
    aimingVolley = false;
    phase = 'DRAFT';
    modalEl.classList.remove('is-quiz-mode');
    overlayEl.classList.remove('hidden');
    overlayEl.scrollTop = 0;
    modalEl.scrollTop = 0;
    arcadeAudio.levelUp();

    const isScoped = Boolean(ctx.scope && ctx.scope !== 'all');
    const allowExternalMix = unitFocusMode === 'synoptic_mix';
    const { cards, dropdownUnits } = allowExternalMix
      ? getUnitTrackSuggestions(ctx.unitId, draftedUnitIds, isKs2)
      : { cards: [], dropdownUnits: [] };

    const stayUnitCardHtml = `
      <button type="button" class="sd-draft-card" id="sd-draft-stay-unit" style="--draft-accent:#38bdf8;">
        <div class="sd-draft-card-top">
          <span class="sd-draft-tag" style="color:#7dd3fc;">📚 Keep Mastering This Unit</span>
          <span class="sd-draft-boost">+30% Gold</span>
        </div>
        <strong>${homeDeckTitle} (All Tiers • Standard Pace)</strong>
      </button>
    `;

    const fullUnitCardHtml =
      isScoped && !draftedFullUnit
        ? `
          <button type="button" class="sd-draft-card" id="sd-draft-full-unit" style="--draft-accent:#10b981;">
            <div class="sd-draft-card-top">
              <span class="sd-draft-tag" style="color:#34d399;">🔓 Full Unit • Spaced Retrieval</span>
              <span class="sd-draft-boost">+25% Gold</span>
            </div>
            <strong>Unlock All Lessons in ${homeDeckTitle}</strong>
          </button>
        `
        : '';

    modalEl.innerHTML = `
      <span class="sd-modal-kicker">⚔️ ROUND ${roundNumber} COMPLETE • CAMPAIGN DRAFT</span>
      <h3>Pick Your Round ${roundNumber + 1} Challenge</h3>
      <p>
        You've cleared Round ${roundNumber} of <strong>${homeDeckTitle}</strong>! Choose how to push deeper into Round ${roundNumber + 1} while keeping your missed questions in play.
      </p>
      <div class="sd-draft-grid">
        ${stayUnitCardHtml}
        ${fullUnitCardHtml}
        ${cards
          .map(
            (c) => `
          <button type="button" class="sd-draft-card" data-draft-unit="${c.id}" data-draft-mult="${c.goldMult}" style="--draft-accent:${c.accent};">
            <div class="sd-draft-card-top">
              <span class="sd-draft-tag" style="color:${c.accent};">${c.tag}</span>
              <span class="sd-draft-boost">${c.badge}</span>
            </div>
            <strong>70% ${homeDeckTitle} + 30% ${c.title}</strong>
          </button>
        `,
          )
          .join('')}
        <button type="button" class="sd-draft-card is-overdrive" id="sd-draft-overdrive" style="--draft-accent:#f97316;">
          <div class="sd-draft-card-top">
            <span class="sd-draft-tag" style="color:#fb923c;">🔥 Same Unit • Mastery Overdrive</span>
            <span class="sd-draft-boost">+40% Gold</span>
          </div>
          <strong>${homeDeckTitle} (Tier 2 &amp; 3 Only • 8s Timer)</strong>
        </button>
      </div>
      ${
        !allowExternalMix
          ? `<div style="font-size:0.74rem;font-weight:700;color:#7dd3fc;margin-top:4px;">🔒 Unit-Lock Active — staying 100% inside <strong>${homeDeckTitle}</strong>.</div>`
          : dropdownUnits.length > 0 && (!isScoped || draftedFullUnit)
            ? `
        <div class="sd-draft-other-row">
          <label for="sd-draft-other-sel" style="font-size:0.74rem;font-weight:800;color:#cbd5e1;">Or blend 70/30 with:</label>
          <select id="sd-draft-other-sel" class="sd-draft-select">
            ${dropdownUnits.map((u) => `<option value="${u.id}">${u.title}</option>`).join('')}
          </select>
          <button type="button" class="sd-btn gold-btn" id="sd-draft-other-btn">Blend (+30% Gold)</button>
        </div>
      `
            : ''
      }
      <div class="sd-submit-err" id="sd-draft-err" style="margin-top:8px;"></div>
    `;

    const setDraftBusy = (busy) => {
      modalEl.querySelectorAll('.sd-draft-card, #sd-draft-other-btn, #sd-draft-other-sel').forEach((el) => {
        el.disabled = busy;
      });
    };

    const blendExternalUnit = async (targetId, mult, isFullUnitUnlock = false) => {
      if (!targetId) return;
      const errEl = modalEl.querySelector('#sd-draft-err');
      if (errEl) errEl.textContent = 'Loading question bank...';
      setDraftBusy(true);
      try {
        const rawLoaded =
          isFullUnitUnlock && unitDataCache.has(targetId)
            ? unitDataCache.get(targetId)
            : await ensureUnitLoaded(targetId);
        if (destroyed || phase !== 'DRAFT') return;
        const uData = rawLoaded?.lessons ? rawLoaded : rawLoaded?.data || rawLoaded;
        if (!uData || !Array.isArray(uData.lessons)) {
          throw new Error('Could not load unit data.');
        }
        const nextPools = buildArcadePools(uData, targetId, 'all');
        if (!nextPools.sprintPool || nextPools.sprintPool.length === 0) {
          throw new Error('No questions available in this unit yet.');
        }
        unitDataCache.set(targetId, uData);

        if (isFullUnitUnlock) {
          draftedFullUnit = true;
          homeRawPool = nextPools.sprintPool;
          homeTimelinePool = Array.isArray(nextPools.timelinePool) ? nextPools.timelinePool : [];
          homeDeckTitle = nextPools.unitTitle || COURSE_LOOKUP.get(targetId)?.title || targetId;
          activeDeckUnitId = ctx.unitId;
          activeDeckTitle = homeDeckTitle;
          activeRawPool = homeRawPool;
          activeTimelinePool = homeTimelinePool;
        } else {
          draftedUnitIds.add(targetId);
          const extTitle = nextPools.unitTitle || COURSE_LOOKUP.get(targetId)?.title || targetId;
          const extShortTitle = extTitle.replace(/\s*\([^)]*\)/g, '').trim();
          const extCount = Math.min(
            nextPools.sprintPool.length,
            Math.max(10, Math.round(homeRawPool.length * 0.43)),
          );
          const extSample = shuffleList(nextPools.sprintPool).slice(0, extCount);
          activeDeckUnitId = ctx.unitId;
          activeDeckTitle = `${homeDeckTitle} + ${extShortTitle} (70/30)`;
          activeRawPool = shuffleList([...homeRawPool, ...extSample]);
          activeTimelinePool = [...homeTimelinePool, ...(nextPools.timelinePool || [])];
        }

        activeGoldMult = Math.max(activeGoldMult, mult || 1.25);
        activeOverdriveMode = false;
        roundNumber += 1;
        questionsInRound = 0;
        deckCycle = 1;
        deckReshuffledBanner = false;
        populateTierDecks(activeRawPool, ctx.unitId, false);
        phase = 'BUILD';
        overlayEl.classList.add('hidden');
        addFloater(
          WORLD_W / 2,
          105,
          `⚔️ ROUND ${roundNumber}: ${activeDeckTitle} (+${Math.round((activeGoldMult - 1) * 100)}% GOLD)!`,
          '#fde047',
          14,
        );
        updateHud();
      } catch (err) {
        if (destroyed) return;
        setDraftBusy(false);
        if (errEl) errEl.textContent = err?.message || 'Failed to load unit — try another challenge.';
      }
    };

    modalEl.querySelector('#sd-draft-stay-unit')?.addEventListener('click', () => {
      activeDeckUnitId = ctx.unitId;
      activeDeckTitle = homeDeckTitle;
      activeRawPool = homeRawPool;
      activeTimelinePool = homeTimelinePool;
      activeOverdriveMode = false;
      activeGoldMult = Math.max(activeGoldMult, 1.3);
      roundNumber += 1;
      questionsInRound = 0;
      deckCycle += 1;
      deckReshuffledBanner = false;
      populateTierDecks(activeRawPool, ctx.unitId, false);
      phase = 'BUILD';
      overlayEl.classList.add('hidden');
      addFloater(WORLD_W / 2, 105, `📚 ROUND ${roundNumber}: ${homeDeckTitle} (+30% GOLD)!`, '#7dd3fc', 14);
      updateHud();
    });

    modalEl.querySelector('#sd-draft-full-unit')?.addEventListener('click', () => {
      blendExternalUnit(ctx.unitId, 1.25, true);
    });

    modalEl.querySelectorAll('.sd-draft-card[data-draft-unit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        blendExternalUnit(btn.dataset.draftUnit, Number(btn.dataset.draftMult || 1.25));
      });
    });

    modalEl.querySelector('#sd-draft-overdrive')?.addEventListener('click', () => {
      activeOverdriveMode = true;
      activeGoldMult = Math.max(activeGoldMult, 1.4);
      roundNumber += 1;
      questionsInRound = 0;
      deckCycle += 1;
      deckReshuffledBanner = false;
      populateTierDecks(activeRawPool, ctx.unitId, true);
      phase = 'BUILD';
      overlayEl.classList.add('hidden');
      addFloater(WORLD_W / 2, 105, `🔥 ROUND ${roundNumber}: MASTERY OVERDRIVE (+40% GOLD)!`, '#fb923c', 15);
      updateHud();
    });

    modalEl.querySelector('#sd-draft-other-btn')?.addEventListener('click', () => {
      const sel = modalEl.querySelector('#sd-draft-other-sel');
      if (sel && sel.value) {
        blendExternalUnit(sel.value, 1.3);
      }
    });
  }

  function finishQuizOverlay() {
    clearQuizTimers();
    awaitingLockIn = false;
    pendingUpgradeTower = null;
    phase = quizReturnPhase;
    modalEl.classList.remove('is-quiz-mode');
    overlayEl.classList.add('hidden');
    if (deckReshuffledBanner) {
      deckReshuffledBanner = false;
      addFloater(WORLD_W / 2, 140, `📦 SUPPLY DECK RESHUFFLED (CYCLE ${deckCycle})`, '#7dd3fc', 14);
    }
    if (quizMode === 'WAR_CHEST') {
      addFloater(WORLD_W / 2, 110, `WAR CHEST: ${gold}g READY!`, '#fde047', 16);
    } else if (quizMode === 'TESLA_TRIAL') {
      if (teslaTrialPassed) {
        addFloater(WORLD_W / 2, 110, `⚡ TESLA COIL UNLOCKED (240g)!`, '#c084fc', 16);
      } else {
        addFloater(WORLD_W / 2, 110, `Tesla Trial: ${trialCorrectCount}/${trialRequired} — try again!`, '#fca5a5', 14);
      }
    } else if (quizEarnedGold > 0) {
      addFloater(WORLD_W / 2, 110, `+${quizEarnedGold}g GOLD!`, '#fde047', 16);
    }
    if (enemySurgeTimer > 0) {
      addFloater(WORLD_W / 2, 138, `⚠️ ENEMY SURGE (+15% SPD • 4s)!`, '#f87171', 14);
    }
    updateHud();
    if (phase === 'BUILD' && shouldTriggerCampaignDraft()) {
      showCampaignDraftOverlay();
    }
  }

  async function showEndOverlay(won) {
    clearQuizTimers();
    awaitingLockIn = false;
    phase = won ? 'VICTORY' : 'GAMEOVER';
    aimingVolley = false;
    modalEl.classList.remove('is-quiz-mode');
    const acc = questionsTotal > 0 ? Math.round((questionsCorrect / questionsTotal) * 100) : 0;
    const rewards = computeRunRewards(score, Math.max(1, wave), acc);
    saveArcadePersonalBest(ctx.unitId, 'siege', ctx.scope, score);
    if (typeof ctx.onScoreUpdate === 'function') {
      ctx.onScoreUpdate({ gameId: 'siege', score, correct: questionsCorrect, total: questionsTotal });
    }
    if (won) arcadeAudio.levelUp();
    else arcadeAudio.wrong();

    overlayEl.classList.remove('hidden');
    overlayEl.scrollTop = 0;
    modalEl.scrollTop = 0;
    const saved = loadSavedPupilProfile(isKs2);
    let pickedCallsign = saved.callsign || '';
    const autoBankCallsign = saved.callsign || saved.legacyCallsign || '';
    const autoBankIsLegacy = !saved.callsign && Boolean(saved.legacyCallsign);
    let pickedHouse = saved.house;
    let pickedYear = saved.yearGroup;
    let currentPin = saved.claimPin;
    const yearOptions = isKs2 ? ['Y3', 'Y4', 'Y5', 'Y6'] : ['Y6', 'Y7', 'Y8', 'Y9', 'Y10', 'Y11'];

    cachedBoard = await fetchSiegeLeaderboard();
    if (destroyed) return;

    const mistakesCardHtml = renderTopMissedDebriefHTML(missedFactsLog, {
      showUnitBadge: draftedUnitIds.size > 1,
      showZeroState: true,
    });

    const renderEndModal = (highlightKey = '', postBanner = '') => {
      const submitSection = !hasSubmittedThisRun
        ? !rewards.eligible
          ? `<div style="margin-bottom:10px;padding:9px 12px;border-radius:10px;background:rgba(127,29,29,0.28);border:1px solid rgba(248,113,113,0.45);color:#fecaca;font-size:0.78rem;font-weight:700;">
              🎯 Accuracy was <strong>${acc}%</strong> — reach <strong>60%+ quiz accuracy</strong> to bank Season Ladder &amp; House Points!
            </div>`
          : `
        <div class="sd-submit-box">
          <div style="font-size:0.78rem;font-weight:900;color:#fde047;margin-bottom:7px;">
            🏅 Bank +${rewards.ladderPts} Season Ladder Pts &amp; +${rewards.housePts} House ${rewards.housePts === 1 ? 'Pt' : 'Pts'} ${rewards.bonusLabel ? `✨ (${rewards.bonusLabel})` : ''}
          </div>
          <div class="sd-submit-row" style="margin-bottom:6px;gap:6px;">
            <label style="font-size:0.72rem;font-weight:800;color:#cbd5e1;flex:1 1 260px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              Callsign:
              <input type="search" id="sd-callsign-filter" placeholder="🔍 Filter ${MASTER_HISTORICAL_CALLSIGNS.length}…" style="font-size:16px;padding:4px 8px;border-radius:7px;background:#0f172a;color:#fff;border:1px solid rgba(148,163,184,0.4);width:128px;" />
              <select id="sd-callsign-sel" style="font-size:16px;padding:5px 8px;border-radius:7px;background:#0f172a;color:#fff;border:1px solid rgba(148,163,184,0.4);max-width:230px;">
                ${renderCallsignSelectOptionsHTML(pickedCallsign, '', ctx.unitId)}
              </select>
            </label>
          </div>
          <div class="sd-submit-row">
            <label style="font-size:0.72rem;font-weight:800;color:#cbd5e1;" title="Keep this 4-digit PIN to stack points across devices & claim the Chocolate Bar">
              Claim PIN:
              <input type="text" id="sd-pin-inp" class="sd-pin-input" maxlength="4" inputmode="numeric" value="${currentPin}" />
            </label>
            <div class="sd-year-pick-group" id="sd-year-picks">
              ${yearOptions
                .map(
                  (yr) =>
                    `<button type="button" class="sd-chip ${pickedYear === yr ? 'active' : ''}" data-yr="${yr}" style="${pickedYear === yr ? 'background:#0284c7;border-color:#38bdf8;' : ''}">${yr}</button>`
                )
                .join('')}
            </div>
          </div>
          <div class="sd-submit-row" style="justify-content:space-between;">
            <div class="sd-house-pick-group" id="sd-house-picks">
              ${Object.values(SIEGE_HOUSES)
                .map((h) => {
                  const act = pickedHouse === h.id;
                  return `<button type="button" class="sd-chip ${act ? 'active' : ''}" data-house="${h.id}" style="${
                    act
                      ? `background:${h.color};border-color:${h.border};color:#fff;`
                      : `border-color:${h.border};color:${h.text};`
                  }">${h.icon} ${h.name}</button>`;
                })
                .join('')}
            </div>
            <button type="button" class="sd-btn gold-btn" id="sd-post-score-btn">
              🏆 Bank Points
            </button>
          </div>
          <div style="font-size:0.68rem;color:#94a3b8;margin-bottom:4px;">
            🔐 Save your Claim PIN (<strong style="color:#7dd3fc;">${currentPin}</strong>) — show it to your teacher if you finish #1! (Max 3 scoring runs/day.)
          </div>
          <div class="sd-submit-err" id="sd-submit-err"></div>
        </div>
      `
        : `<div style="margin-bottom:10px;padding:7px 12px;border-radius:8px;background:rgba(16,185,129,0.18);border:1px solid #34d399;color:#a7f3d0;font-size:0.78rem;font-weight:800;">${postBanner || '✅ Points Banked onto Season Ladder!'}</div>`;

      const standTitle =
        wave >= 20
          ? `💀 Legendary Stand — Wave ${wave}!`
          : wave >= 12
            ? `🔥 Heroic Stand — Wave ${wave}!`
            : `Held Until Wave ${wave}`;

      modalEl.innerHTML = `
        <span class="sd-modal-kicker">💥 THE KEEP FELL</span>
        <h3>${standTitle}</h3>
        <div class="sd-stat-grid">
          <div class="sd-stat-box"><strong>${score.toLocaleString()}</strong><span>Run Score</span></div>
          <div class="sd-stat-box"><strong>W${wave}</strong><span>Wave</span></div>
          <div class="sd-stat-box"><strong>${kills}</strong><span>Defeated</span></div>
          <div class="sd-stat-box"><strong>${acc}%</strong><span>Quiz Acc.</span></div>
        </div>
        ${mistakesCardHtml}
        ${submitSection}
        ${renderLeaderboardHTML(cachedBoard, highlightKey)}
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="sd-btn primary" id="sd-replay-btn" style="padding:9px 22px;">
            ↺ Play Again
          </button>
        </div>
      `;

      const csSel = modalEl.querySelector('#sd-callsign-sel');
      const csFilter = modalEl.querySelector('#sd-callsign-filter');
      if (csSel) {
        csSel.addEventListener('change', () => {
          pickedCallsign = csSel.value;
        });
      }
      if (csFilter && csSel) {
        csFilter.addEventListener('input', () => {
          const q = csFilter.value.trim().toLowerCase();
          csSel.innerHTML = renderCallsignSelectOptionsHTML(pickedCallsign, q, ctx.unitId);
          if (q) {
            const { reserved, free } = getSelectableCallsigns(pickedCallsign, ctx.unitId);
            const first = [...reserved, ...free].find((cs) => cs.toLowerCase().includes(q));
            if (first) {
              csSel.value = first;
              pickedCallsign = first;
            }
          }
        });
      }
      const inp = modalEl.querySelector('#sd-init-inp');
      if (inp) {
        inp.addEventListener('input', () => {
          inp.value = inp.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
          saved.initials = inp.value;
        });
      }
      const pinInp = modalEl.querySelector('#sd-pin-inp');
      if (pinInp) {
        pinInp.addEventListener('input', () => {
          pinInp.value = pinInp.value.replace(/\D/g, '').slice(0, 4);
          currentPin = pinInp.value;
        });
      }

      modalEl.querySelectorAll('#sd-year-picks .sd-chip').forEach((btn) => {
        btn.onclick = () => {
          pickedYear = btn.dataset.yr;
          renderEndModal(highlightKey, postBanner);
        };
      });

      modalEl.querySelectorAll('#sd-house-picks .sd-chip').forEach((btn) => {
        btn.onclick = () => {
          pickedHouse = btn.dataset.house;
          renderEndModal(highlightKey, postBanner);
        };
      });

      const postBtn = modalEl.querySelector('#sd-post-score-btn');
      if (postBtn) {
        postBtn.onclick = async () => {
          const errEl = modalEl.querySelector('#sd-submit-err');
          if (!pickedCallsign) {
            if (errEl) errEl.textContent = 'Please choose an official Historical Callsign from the list.';
            arcadeAudio.wrong();
            return;
          }
          postBtn.disabled = true;
          postBtn.textContent = 'Banking...';
          const res = await submitSiegeScore({
            callsign: pickedCallsign,
            house: pickedHouse,
            yearGroup: pickedYear,
            claimPin: currentPin,
            score,
            wave: Math.max(1, wave),
            accuracy: acc,
            unitId: ctx.unitId,
          });
          if (!res.ok) {
            postBtn.disabled = false;
            postBtn.textContent = '🏆 Bank Points';
            if (errEl) errEl.textContent = res.error || 'Could not bank points.';
            arcadeAudio.wrong();
            return;
          }
          hasSubmittedThisRun = true;
          cachedBoard = res.board;
          arcadeAudio.levelUp();
          const msg = res.dailyCapped
            ? `✅ Run logged! (You've reached today's 3-run Season cap — come back tomorrow to stack more!)`
            : `✅ Banked +${res.grantedLadderPts} Season Pts & +${res.grantedHousePts} House Pts! (PIN: ${currentPin})`;
          renderEndModal(`${pickedCallsign}_${pickedYear}_${pickedHouse}`, msg);
        };
      }

      const replayBtn = modalEl.querySelector('#sd-replay-btn');
      if (replayBtn) replayBtn.onclick = () => resetGame();

      wireTopMissedDebriefHandlers(modalEl, missedFactsLog);
    };

    renderEndModal();
    updateHud();

    // Auto-bank eligible 60%+ Siege runs automatically if pupil is already logged in with their Callsign & PIN
    // (Note: desktop/laptop/Chromebook screens >= 933px have staff-mode-active by default, so gate on logged-in Callsign+PIN rather than staff-mode-active.)
    if (
      rewards.eligible &&
      !hasSubmittedThisRun &&
      autoBankCallsign &&
      /^\d{4}$/.test(String(currentPin || ''))
    ) {
      const autoRes = await submitSiegeScore({
        callsign: autoBankCallsign,
        house: pickedHouse,
        yearGroup: pickedYear,
        claimPin: currentPin,
        score,
        wave: Math.max(1, wave),
        accuracy: acc,
        unitId: ctx.unitId,
        allowLegacy: autoBankIsLegacy,
      });
      if (!destroyed && autoRes.ok) {
        hasSubmittedThisRun = true;
        cachedBoard = autoRes.board;
        const legacyNote = autoBankIsLegacy ? ' (Swap to a new Historical Title in Rankings whenever you’re ready!)' : '';
        const msg = autoRes.dailyCapped
          ? `✅ Run logged! (You've reached today's 3-run Siege cap — try Quizzing or Rapid Blitz to stack more!)${legacyNote}`
          : `✅ Automatically banked +${autoRes.grantedLadderPts} Academic Pts & +${autoRes.grantedHousePts} House Pts to School Rankings!${legacyNote}`;
        renderEndModal(`${autoBankCallsign}_${pickedYear}_${pickedHouse}`, msg);
      }
    }
  }

  // Canvas Input
  function getWorldCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * WORLD_W,
      y: ((clientY - rect.top) / rect.height) * WORLD_H,
    };
  }

  function findPadAt(wx, wy) {
    const hitRadius = isCoarsePointer ? 40 : 32;
    for (const pad of BUILD_PADS) {
      if (Math.hypot(wx - pad.x, wy - pad.y) <= hitRadius) return pad;
    }
    return null;
  }

  canvas.addEventListener('mousemove', (e) => {
    const pt = getWorldCoords(e);
    mouseWorld = pt;
    const pad = findPadAt(pt.x, pt.y);
    hoverPadId = pad ? pad.id : null;
  });

  canvas.addEventListener('mouseleave', () => {
    hoverPadId = null;
  });

  canvas.addEventListener('click', (e) => {
    if (phase !== 'BUILD' && phase !== 'WAVE') return;
    arcadeAudio.ensureContext();
    const { x, y } = getWorldCoords(e);

    if (aimingVolley && volleyCharges >= VOLLEY_NEEDED) {
      launchFireVolley(x, y);
      return;
    }

    const pad = findPadAt(x, y);
    if (!pad) {
      inspectedPadId = null;
      pendingPadId = null;
      updateHud();
      return;
    }

    const existing = towers.find((t) => t.padId === pad.id);
    if (existing) {
      pendingPadId = null;
      inspectedPadId = inspectedPadId === pad.id ? null : pad.id;
      updateHud();
      return;
    }

    const spec = TOWER_TYPES[selectedTowerType];
    if (!spec) return;
    if (!isTowerUnlocked(spec)) {
      const left = Math.max(1, spec.unlockCorrect - questionsCorrect);
      addFloater(pad.x, pad.y - 16, `Locked (${left} Qs left)!`, '#7dd3fc');
      arcadeAudio.wrong();
      return;
    }

    if (isCoarsePointer && pendingPadId !== pad.id) {
      pendingPadId = pad.id;
      inspectedPadId = null;
      updateHud();
      return;
    }

    tryBuildOnPad(pad);
  });

  // HUD Button Handlers
  waveBtn.onclick = () => startNextWave();
  speedBtn.onclick = () => {
    speedMult = speedMult === 1 ? 2 : 1;
    updateHud();
  };
  quizBtn.onclick = () => {
    if (phase === 'BUILD') {
      if (!bonusDrillUsedThisWave) openGoldRushQuiz(2, 'BUILD', 'BONUS_DRILL');
    } else if (phase === 'WAVE') {
      const hasShielded = enemies.some((e) => !e.dead && e.shielded);
      if (hasShielded) openGoldRushQuiz(1, 'WAVE', 'BREACH');
      else if (overchargeUsedThisWave < 2) openGoldRushQuiz(1, 'WAVE', 'OVERCHARGE');
    }
  };
  volleyBtn.onclick = () => {
    if ((phase === 'BUILD' || phase === 'WAVE') && volleyCharges >= VOLLEY_NEEDED) {
      aimingVolley = !aimingVolley;
      inspectedPadId = null;
      pendingPadId = null;
      updateHud();
    }
  };
  lbBtn.onclick = () => {
    if (phase === 'BUILD' || phase === 'WAVE' || phase === 'TITLE') {
      openStandaloneLeaderboard(phase);
    }
  };

  function handleKeydown(e) {
    if (destroyed || phase !== 'QUIZ') return;
    if (e.key >= '1' && e.key <= '4') {
      const targetIdx = Number(e.key) - 1;
      const btns = modalEl?.querySelectorAll('.sd-quiz-opt');
      const btn = btns?.[targetIdx];
      if (btn && !btn.disabled) {
        e.preventDefault();
        btn.click();
      }
    }
  }
  window.addEventListener('keydown', handleKeydown);

  // Simulation Helpers
  function getTowerStats(t) {
    const base = TOWER_TYPES[t.type];
    const lvlBonus = t.level - 1;
    return {
      range: base.range + lvlBonus * 22,
      damage: Math.round(base.damage * (1 + lvlBonus * 0.55)),
      fireRate: base.fireRate * Math.pow(0.86, lvlBonus),
      projSpeed: base.projSpeed,
      splash: base.splash + lvlBonus * 10,
      slow: base.slow,
      chain: base.chain + (base.chain > 0 ? lvlBonus : 0),
    };
  }

  function damageEnemy(enemy, dmg, slowAmt = 0, sourceKind = '') {
    let finalDmg = dmg;
    if (enemy.shielded) {
      finalDmg = Math.max(1, Math.round(finalDmg * 0.3));
    }
    if (sourceKind === 'archer' && enemy.arrowResist) {
      finalDmg = Math.max(1, Math.round(finalDmg * (1 - enemy.arrowResist)));
    }
    enemy.hp -= finalDmg;
    enemy.hitFlash = 0.075; // crisp 75ms white hit-flash!
    if (slowAmt > 0) enemy.slowTimer = Math.max(enemy.slowTimer, 2.3);
    if (enemy.hp <= 0 && !enemy.dead) {
      enemy.dead = true;
      kills += 1;
      gold += enemy.reward;
      score += enemy.isBoss ? 400 : enemy.reward * 4;
      spawnParticles(enemy.x, enemy.y, enemy.color, enemy.isBoss ? 32 : 12, enemy.isBoss ? 200 : 125);
      addFloater(enemy.x, enemy.y - 12, `+${enemy.reward}g`, '#fde047');
      if (enemy.isBoss) {
        triggerShake(10, 0.38);
        shockwaves.push({ x: enemy.x, y: enemy.y, r: 10, maxR: 120, color: '#f43f5e', life: 0.45, maxLife: 0.45 });
      }
      updateHud();
    }
  }

  function stepSimulation(rawDt) {
    animClock += rawDt;
    if (shakeTimer > 0) {
      shakeTimer = Math.max(0, shakeTimer - rawDt);
      if (shakeTimer === 0) shakeAmp = 0;
    }
    if (waveBanner.timer > 0) {
      waveBanner.timer = Math.max(0, waveBanner.timer - rawDt);
    }

    const dt = phase === 'WAVE' ? rawDt * speedMult : rawDt;

    if (phase === 'WAVE') {
      if (overchargeTimer > 0) overchargeTimer = Math.max(0, overchargeTimer - dt);
      if (enemySurgeTimer > 0) enemySurgeTimer = Math.max(0, enemySurgeTimer - dt);
    }

    // Visual effects update
    particles = particles.filter((p) => {
      p.life -= rawDt;
      p.x += p.vx * rawDt;
      p.y += p.vy * rawDt;
      p.vx *= 0.93;
      p.vy *= 0.93;
      return p.life > 0;
    });
    floaters = floaters.filter((f) => {
      f.life -= rawDt;
      f.y -= 30 * rawDt;
      return f.life > 0;
    });
    shockwaves = shockwaves.filter((s) => {
      s.life -= rawDt;
      s.r = s.maxR * (1 - s.life / s.maxLife);
      return s.life > 0;
    });
    lightningArcs = lightningArcs.filter((a) => {
      a.life -= rawDt;
      return a.life > 0;
    });
    scorches = scorches.filter((sc) => {
      sc.life -= rawDt;
      return sc.life > 0;
    });

    // Incoming Fire Volley Meteors
    incomingMeteors = incomingMeteors.filter((m) => {
      if (m.delay > 0) {
        m.delay -= rawDt;
        return true;
      }
      m.progress += rawDt * 2.8;
      if (m.progress >= 1) {
        scorches.push({ x: m.tx, y: m.ty, r: 22, life: 4.0, maxLife: 4.0 });
        shockwaves.push({ x: m.tx, y: m.ty, r: 6, maxR: 58, color: '#f97316', life: 0.25, maxLife: 0.25 });
        spawnParticles(m.tx, m.ty, '#fb923c', 14, 155);
        triggerShake(4.5, 0.14);
        playTowerSfx('cannon');
        const volleyDmg = Math.round(55 * (1 + Math.max(0, wave - 1) * 0.14));
        for (const e of enemies) {
          if (!e.dead && Math.hypot(e.x - m.tx, e.y - m.ty) <= 68) {
            damageEnemy(e, volleyDmg, 0);
          }
        }
        return false;
      }
      return true;
    });

    // Keepsmoke if damaged
    if (keepHp < 11 && Math.random() < rawDt * 6) {
      particles.push({
        x: 904 + (Math.random() - 0.5) * 26,
        y: 344,
        vx: (Math.random() - 0.5) * 14,
        vy: -26 - Math.random() * 18,
        r: 4 + Math.random() * 4,
        color: 'rgba(148, 163, 184, 0.5)',
        life: 0.9,
        maxLife: 0.9,
      });
    }

    if (phase !== 'WAVE') return;

    // 1. Spawn Enemies
    if (spawnQueue.length > 0) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        const next = spawnQueue.shift();
        const spec = ENEMY_TYPES[next.type];
        const maxHp = Math.round(spec.hp * next.hpMult);
        enemies.push({
          id: nextEnemyId++,
          type: next.type,
          x: PATH_POINTS[0].x,
          y: PATH_POINTS[0].y,
          segIdx: 0,
          angle: 0,
          hp: maxHp,
          maxHp,
          speed: Math.round(spec.speed * (next.speedMult || 1)),
          slowTimer: 0,
          stunTimer: 0,
          hitFlash: 0,
          reward: spec.reward,
          dmg: spec.dmg,
          radius: spec.radius,
          color: spec.color,
          stroke: spec.stroke,
          arrowResist: spec.arrowResist || 0,
          shielded: Boolean(next.shielded),
          isBoss: Boolean(spec.isBoss),
          dist: 0,
          dead: false,
        });
        if (next.shielded) updateHud();
        spawnTimer = next.gap;
      }
    }

    // 2. Move Enemies
    for (const e of enemies) {
      if (e.dead) continue;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - rawDt);
      if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);
      if (e.stunTimer > 0) {
        e.stunTimer = Math.max(0, e.stunTimer - dt);
        continue;
      }
      const surgeMult = enemySurgeTimer > 0 ? 1.15 : 1.0;
      const curSpeed = (e.slowTimer > 0 ? e.speed * 0.55 : e.speed) * surgeMult;
      let moveLeft = curSpeed * dt;

      if (e.type === 'scout' && Math.random() < dt * 8) {
        particles.push({
          x: e.x - Math.cos(e.angle) * 8,
          y: e.y - Math.sin(e.angle) * 8,
          vx: (Math.random() - 0.5) * 16,
          vy: (Math.random() - 0.5) * 16,
          r: 2.2,
          color: 'rgba(226, 232, 240, 0.35)',
          life: 0.25,
          maxLife: 0.25,
        });
      }

      while (moveLeft > 0 && e.segIdx < PATH_POINTS.length - 1) {
        const target = PATH_POINTS[e.segIdx + 1];
        const dx = target.x - e.x;
        const dy = target.y - e.y;
        const distToPt = Math.hypot(dx, dy);
        e.angle = Math.atan2(dy, dx);
        if (distToPt <= moveLeft) {
          e.x = target.x;
          e.y = target.y;
          e.dist += distToPt;
          moveLeft -= distToPt;
          e.segIdx += 1;
        } else {
          e.x += (dx / distToPt) * moveLeft;
          e.y += (dy / distToPt) * moveLeft;
          e.dist += moveLeft;
          moveLeft = 0;
        }
      }

      if (e.segIdx >= PATH_POINTS.length - 1) {
        e.dead = true;
        keepHp -= e.dmg;
        triggerShake(7.5, 0.26);
        arcadeAudio.wrong();
        addFloater(885, 330, `-${e.dmg} HP`, '#f87171', 16);
        spawnParticles(890, 370, '#ef4444', 18, 155);
        updateHud();
        if (keepHp <= 0) {
          showEndOverlay(false);
          return;
        }
      }
    }

    // 3. Towers Fire
    for (const t of towers) {
      if (t.cooldown > 0) t.cooldown -= dt;
      if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - dt * 5.2);
      if (t.muzzleTimer > 0) t.muzzleTimer = Math.max(0, t.muzzleTimer - rawDt);
      if (t.cooldown > 0) continue;

      const stats = getTowerStats(t);
      let bestTarget = null;
      let bestDist = -1;
      for (const e of enemies) {
        if (e.dead) continue;
        if (Math.hypot(e.x - t.x, e.y - t.y) <= stats.range && e.dist > bestDist) {
          bestDist = e.dist;
          bestTarget = e;
        }
      }

      if (bestTarget) {
        t.angle = Math.atan2(bestTarget.y - t.y, bestTarget.x - t.x);
        t.cooldown = stats.fireRate / (overchargeTimer > 0 ? 1.8 : 1);
        t.recoil = 1;
        t.muzzleTimer = 0.09;
        playTowerSfx(t.type);

        if (t.type === 'tesla') {
          const hitList = [bestTarget];
          let prev = bestTarget;
          for (let c = 1; c < stats.chain; c++) {
            let nextHop = null;
            let hopDist = 118;
            for (const cand of enemies) {
              if (cand.dead || hitList.includes(cand)) continue;
              const d = Math.hypot(cand.x - prev.x, cand.y - prev.y);
              if (d < hopDist) {
                hopDist = d;
                nextHop = cand;
              }
            }
            if (!nextHop) break;
            hitList.push(nextHop);
            prev = nextHop;
          }
          const pts = [{ x: t.x, y: t.y - 6 }, ...hitList.map((h) => ({ x: h.x, y: h.y }))];
          lightningArcs.push({ points: pts, life: 0.17, maxLife: 0.17 });
          hitList.forEach((h, idx) => {
            damageEnemy(h, Math.round(stats.damage * (idx === 0 ? 1 : 0.78)), 0, 'tesla');
            spawnParticles(h.x, h.y, '#e879f9', 6, 95);
          });
        } else {
          const muzzleX = t.x + Math.cos(t.angle) * 18;
          const muzzleY = t.y + Math.sin(t.angle) * 18;
          if (t.type === 'cannon') {
            spawnParticles(muzzleX, muzzleY, 'rgba(226,232,240,0.65)', 5, 55);
          }
          projectiles.push({
            x: muzzleX,
            y: muzzleY,
            angle: t.angle,
            tx: bestTarget.x,
            ty: bestTarget.y,
            targetId: bestTarget.id,
            speed: stats.projSpeed,
            damage: stats.damage,
            splash: stats.splash,
            slow: stats.slow,
            color: TOWER_TYPES[t.type].color,
            kind: t.type,
          });
        }
      }
    }

    // 4. Move Projectiles
    projectiles = projectiles.filter((p) => {
      const target = enemies.find((e) => e.id === p.targetId && !e.dead);
      if (target) {
        p.tx = target.x;
        p.ty = target.y;
      }
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      const dist = Math.hypot(dx, dy);
      p.angle = Math.atan2(dy, dx);
      const step = p.speed * dt;
      if (dist <= step + 8) {
        if (p.splash > 0) {
          if (p.kind === 'cannon') {
            scorches.push({ x: p.tx, y: p.ty, r: 17, life: 3.2, maxLife: 3.2 });
            triggerShake(3.6, 0.12);
          }
          shockwaves.push({
            x: p.tx,
            y: p.ty,
            r: 6,
            maxR: p.splash,
            color: p.kind === 'frost' ? '#38bdf8' : '#fb923c',
            life: 0.24,
            maxLife: 0.24,
          });
          for (const e of enemies) {
            if (!e.dead && Math.hypot(e.x - p.tx, e.y - p.ty) <= p.splash) {
              damageEnemy(e, p.damage, p.slow, p.kind);
            }
          }
          spawnParticles(p.tx, p.ty, p.color, p.kind === 'cannon' ? 14 : 8, 135);
        } else if (target) {
          damageEnemy(target, p.damage, p.slow, p.kind);
          spawnParticles(p.tx, p.ty, p.color, 5, 85);
        }
        return false;
      }
      p.x += (dx / dist) * step;
      p.y += (dy / dist) * step;
      return true;
    });

    enemies = enemies.filter((e) => !e.dead);

    // 5. Wave Clear (Infinite play — escalates until the Keep falls!)
    if (spawnQueue.length === 0 && enemies.length === 0) {
      const isMilestone = wave % 5 === 0;
      const waveBonus = 12 + wave * 4 + (isMilestone ? 25 : 0);
      gold += waveBonus;
      score += wave * 110 + (isMilestone ? wave * 20 : 0);
      bonusDrillUsedThisWave = false;
      overchargeUsedThisWave = 0;
      overchargeTimer = 0;
      enemySurgeTimer = 0;
      arcadeAudio.levelUp();

      phase = 'BUILD';
      addFloater(
        WORLD_W / 2,
        95,
        isMilestone ? `🏆 BOSS WAVE ${wave} CLEARED! +${waveBonus}g` : `WAVE ${wave} CLEAR! +${waveBonus}g`,
        isMilestone ? '#fde047' : '#4ade80',
        16,
      );
      updateHud();

      setTimeout(() => {
        if (!destroyed && phase === 'BUILD') {
          if (shouldTriggerCampaignDraft()) {
            showCampaignDraftOverlay();
          } else {
            openGoldRushQuiz(3, 'BUILD');
          }
        }
      }, 650);
    }
  }

  // Vector Sprite Renderers
  function drawSpawnGateAndKeep() {
    // Spawn Gate Braziers (Left)
    const flicker = Math.sin(animClock * 14) * 2;
    for (const by of [86, 154]) {
      g.fillStyle = '#334155';
      g.beginPath();
      g.arc(18, by, 9, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#f97316';
      g.beginPath();
      g.arc(18, by - 1, 6 + flicker * 0.4, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#fde047';
      g.beginPath();
      g.arc(18, by - 1, 3, 0, Math.PI * 2);
      g.fill();
    }

    // Multi-Turret Stone Castle Keep (Right)
    const kx = 868;
    const ky = 324;
    // Shadow
    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.beginPath();
    g.roundRect(kx + 4, ky + 6, 78, 92, 10);
    g.fill();

    // Main Keep Masonry
    g.fillStyle = '#475569';
    g.strokeStyle = keepHp <= 6 ? '#ef4444' : '#cbd5e1';
    g.lineWidth = 2.5;
    g.beginPath();
    g.roundRect(kx, ky, 76, 90, 8);
    g.fill();
    g.stroke();

    // Inner Keep Roof
    g.fillStyle = '#1e3a8a';
    g.beginPath();
    g.roundRect(kx + 12, ky + 14, 52, 62, 5);
    g.fill();

    // Arched Portcullis Gate facing road
    g.fillStyle = '#0f172a';
    g.beginPath();
    g.roundRect(kx - 3, ky + 32, 16, 28, 4);
    g.fill();
    g.strokeStyle = '#94a3b8';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(kx + 3, ky + 33);
    g.lineTo(kx + 3, ky + 59);
    g.moveTo(kx + 8, ky + 33);
    g.lineTo(kx + 8, ky + 59);
    g.stroke();

    // 4 Corner Crenellated Turrets
    const corners = [
      [kx + 4, ky + 4],
      [kx + 72, ky + 4],
      [kx + 4, ky + 86],
      [kx + 72, ky + 86],
    ];
    for (const [cx, cy] of corners) {
      g.fillStyle = '#64748b';
      g.strokeStyle = '#1e293b';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(cx, cy, 12, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#94a3b8';
      g.beginPath();
      g.arc(cx, cy, 6, 0, Math.PI * 2);
      g.fill();
    }

    // Waving Golden Banner on Keep
    const waveOff = Math.sin(animClock * 6) * 3;
    g.strokeStyle = '#fde047';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(kx + 38, ky + 42);
    g.lineTo(kx + 38, ky + 18);
    g.stroke();
    g.fillStyle = '#2563eb';
    g.beginPath();
    g.moveTo(kx + 38, ky + 18);
    g.lineTo(kx + 56, ky + 23 + waveOff);
    g.lineTo(kx + 38, ky + 29);
    g.closePath();
    g.fill();

    // Overhead Keep HP Bar
    const hpRatio = Math.max(0, keepHp / maxKeepHp);
    g.fillStyle = '#0f172a';
    g.fillRect(kx, ky - 16, 76, 8);
    g.fillStyle = hpRatio > 0.5 ? '#22c55e' : hpRatio > 0.25 ? '#facc15' : '#ef4444';
    g.fillRect(kx, ky - 16, 76 * hpRatio, 8);
    g.strokeStyle = 'rgba(255,255,255,0.35)';
    g.lineWidth = 1;
    g.strokeRect(kx, ky - 16, 76, 8);
  }

  function drawTowerSprite(t) {
    const spec = TOWER_TYPES[t.type];
    const stats = getTowerStats(t);
    const isInspected = inspectedPadId === t.padId;

    if (isInspected) {
      g.beginPath();
      g.arc(t.x, t.y, stats.range, 0, Math.PI * 2);
      g.fillStyle = 'rgba(250, 204, 21, 0.1)';
      g.fill();
      g.strokeStyle = 'rgba(250, 204, 21, 0.7)';
      g.lineWidth = 1.6;
      g.stroke();
    }

    // Overcharge Golden Aura
    if (overchargeTimer > 0) {
      g.save();
      g.strokeStyle = 'rgba(250, 204, 21, 0.85)';
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(t.x, t.y, 28 + Math.sin(animClock * 14) * 2.5, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }

    // Tower ground shadow
    g.fillStyle = 'rgba(0,0,0,0.4)';
    g.beginPath();
    g.ellipse(t.x + 2, t.y + 5, 25, 22, 0, 0, Math.PI * 2);
    g.fill();

    // Outer Stone / Iron Plinth (upgrades to gold trim at Lv 3)
    g.beginPath();
    g.arc(t.x, t.y, 24, 0, Math.PI * 2);
    g.fillStyle = t.level >= 2 ? '#334155' : '#1e293b';
    g.fill();
    g.strokeStyle = isInspected ? '#fde047' : t.level === 3 ? '#facc15' : spec.color;
    g.lineWidth = isInspected ? 3 : 2.4;
    g.stroke();

    // Inner deck
    g.beginPath();
    g.arc(t.x, t.y, 18, 0, Math.PI * 2);
    g.fillStyle = spec.accent;
    g.fill();

    if (t.type === 'archer') {
      // 4 Battlement notches
      g.fillStyle = t.level === 3 ? '#facc15' : '#94a3b8';
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + Math.PI / 4;
        g.fillRect(t.x + Math.cos(a) * 19 - 3, t.y + Math.sin(a) * 19 - 3, 6, 6);
      }
      // Rotating Ballista Crossbow
      g.save();
      g.translate(t.x, t.y);
      g.rotate(t.angle);
      const kick = t.recoil * 4;
      // Bow limbs
      g.strokeStyle = t.level === 3 ? '#fde047' : '#d97706';
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(4 - kick, -13);
      g.quadraticCurveTo(12 - kick, 0, 4 - kick, 13);
      g.stroke();
      // Bowstring
      g.strokeStyle = '#e2e8f0';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(4 - kick, -12);
      g.lineTo(-5 - kick, 0);
      g.lineTo(4 - kick, 12);
      g.stroke();
      // Stock + Loaded Bolt
      g.fillStyle = '#78350f';
      g.fillRect(-8 - kick, -2.5, 20, 5);
      g.fillStyle = '#34d399';
      g.beginPath();
      g.moveTo(18 - kick, 0);
      g.lineTo(11 - kick, -4);
      g.lineTo(11 - kick, 4);
      g.closePath();
      g.fill();
      g.restore();
    } else if (t.type === 'cannon') {
      // Rotating Cast-Iron Bombard
      g.save();
      g.translate(t.x, t.y);
      g.rotate(t.angle);
      const kick = t.recoil * 6;
      // Wooden carriage cheeks
      g.fillStyle = '#92400e';
      g.fillRect(-10 - kick * 0.4, -9, 18, 18);
      // Heavy tapered iron/bronze barrel
      g.fillStyle = t.level === 3 ? '#d97706' : '#1e293b';
      g.strokeStyle = '#fb923c';
      g.lineWidth = 1.6;
      g.beginPath();
      g.roundRect(-9 - kick, -6.5, 26, 13, 4);
      g.fill();
      g.stroke();
      // Brass barrel band
      g.fillStyle = '#facc15';
      g.fillRect(7 - kick, -7, 3, 14);
      // Muzzle flash cone
      if (t.muzzleTimer > 0) {
        g.fillStyle = '#fde047';
        g.beginPath();
        g.moveTo(18, -4);
        g.lineTo(31, -9);
        g.lineTo(28, 0);
        g.lineTo(31, 9);
        g.lineTo(18, 4);
        g.closePath();
        g.fill();
      }
      g.restore();
    } else if (t.type === 'frost') {
      // Orbiting ice shards
      const shardCount = t.level + 1;
      for (let s = 0; s < shardCount; s++) {
        const sa = animClock * 2.6 + (s * Math.PI * 2) / shardCount;
        const sx = t.x + Math.cos(sa) * 16;
        const sy = t.y + Math.sin(sa) * 16;
        g.fillStyle = '#bae6fd';
        g.beginPath();
        g.arc(sx, sy, 3.2, 0, Math.PI * 2);
        g.fill();
      }
      // Central Rotating Faceted Frost Crystal
      g.save();
      g.translate(t.x, t.y);
      g.rotate(animClock * 0.9);
      g.fillStyle = '#38bdf8';
      g.strokeStyle = '#e0f2fe';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(0, -12);
      g.lineTo(9, 0);
      g.lineTo(0, 12);
      g.lineTo(-9, 0);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    } else if (t.type === 'tesla') {
      // Concentric Copper Coils + Crackling Plasma Orb
      g.strokeStyle = '#d97706';
      g.lineWidth = 2.4;
      g.beginPath();
      g.arc(t.x, t.y, 13, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = '#c084fc';
      g.lineWidth = 1.8;
      g.beginPath();
      g.arc(t.x, t.y, 8, 0, Math.PI * 2);
      g.stroke();

      // Idle mini-spark
      if (Math.sin(animClock * 20 + t.padId) > 0.2) {
        const sa = Math.random() * Math.PI * 2;
        g.strokeStyle = '#f0abfc';
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(t.x, t.y);
        g.lineTo(t.x + Math.cos(sa) * 16, t.y + Math.sin(sa) * 16);
        g.stroke();
      }

      const pulse = 5.5 + Math.sin(animClock * 9) * 1.2;
      g.fillStyle = '#e879f9';
      g.beginPath();
      g.arc(t.x, t.y, pulse, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(t.x - 1.5, t.y - 1.5, 2.2, 0, Math.PI * 2);
      g.fill();
    }

    // Level Stars Badge
    g.fillStyle = 'rgba(15, 23, 42, 0.85)';
    g.beginPath();
    g.roundRect(t.x - 14, t.y + 18, 28, 11, 5);
    g.fill();
    g.fillStyle = '#fde047';
    g.font = '900 9px Inter, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('★'.repeat(t.level), t.x, t.y + 24);
  }

  function drawEnemySprite(e) {
    g.save();
    const bob = Math.sin(e.dist * 0.16) * 2.2;
    const flash = e.hitFlash > 0;

    // Ground Shadow
    g.fillStyle = 'rgba(0,0,0,0.38)';
    g.beginPath();
    g.ellipse(e.x, e.y + e.radius - 1, e.radius * 0.95, e.radius * 0.45, 0, 0, Math.PI * 2);
    g.fill();

    // Frost Slow Ring
    if (e.slowTimer > 0) {
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(e.x, e.y, e.radius + 4, 0, Math.PI * 2);
      g.stroke();
    }

    g.save();
    g.translate(e.x, e.y + bob);
    g.rotate(e.angle);

    if (e.type === 'ram') {
      // 4-Wheeled Timber Siege Ram + Iron Ram Head
      g.fillStyle = flash ? '#ffffff' : '#1e293b';
      g.fillRect(-14, -13, 8, 4);
      g.fillRect(6, -13, 8, 4);
      g.fillRect(-14, 9, 8, 4);
      g.fillRect(6, 9, 8, 4);

      g.fillStyle = flash ? '#ffffff' : '#78350f';
      g.strokeStyle = flash ? '#ffffff' : '#fde047';
      g.lineWidth = 1.8;
      g.beginPath();
      g.roundRect(-16, -10, 30, 20, 4);
      g.fill();
      g.stroke();

      // Iron ram nose protruding forward
      g.fillStyle = flash ? '#ffffff' : '#cbd5e1';
      g.beginPath();
      g.roundRect(12, -5, 10, 10, 2);
      g.fill();
    } else if (e.isBoss) {
      // Pulsing Crimson Boss Aura
      g.strokeStyle = 'rgba(244, 63, 94, 0.45)';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, 0, e.radius + 5 + Math.sin(animClock * 8) * 2, 0, Math.PI * 2);
      g.stroke();

      // Spiked Pauldrons + Crimson Warlord Core + Gold Crown Crest
      g.fillStyle = flash ? '#ffffff' : '#881337';
      g.strokeStyle = '#fde047';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, 0, e.radius, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      // Twin War-Horns pointing forward
      g.fillStyle = flash ? '#ffffff' : '#fde047';
      g.beginPath();
      g.moveTo(8, -14);
      g.lineTo(24, -8);
      g.lineTo(12, -4);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(8, 14);
      g.lineTo(24, 8);
      g.lineTo(12, 4);
      g.closePath();
      g.fill();
    } else {
      // Humanoid Warrior (Scout / Raider / Armoured Knight)
      const bodyFill = flash ? '#ffffff' : e.slowTimer > 0 ? '#38bdf8' : e.color;

      // Weapon blade forward
      g.strokeStyle = '#e2e8f0';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(4, 7);
      g.lineTo(e.radius + 7, 5);
      g.stroke();

      // Core torso/helm
      g.fillStyle = bodyFill;
      g.strokeStyle = flash ? '#ffffff' : e.stroke;
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(0, 0, e.radius, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      // Off-hand Shield on Knights & Raiders
      if (e.type === 'knight' || e.type === 'footman') {
        g.fillStyle = flash ? '#ffffff' : e.type === 'knight' ? '#3b82f6' : '#b45309';
        g.strokeStyle = '#fde047';
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(6, -e.radius + 2, 6.5, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
      // Visor / Hood highlight
      g.fillStyle = 'rgba(255,255,255,0.38)';
      g.beginPath();
      g.arc(-2, -2, e.radius * 0.42, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();

    // Overhead HP Bar (non-bosses or all)
    const bw = e.isBoss ? 48 : 26;
    const bh = e.isBoss ? 6 : 4;
    const bx = e.x - bw / 2;
    const by = e.y - e.radius - 11;
    g.fillStyle = 'rgba(15, 23, 42, 0.88)';
    g.fillRect(bx, by, bw, bh);
    g.fillStyle = e.shielded ? '#38bdf8' : e.isBoss ? '#f43f5e' : '#4ade80';
    g.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), bh);

    // Shielded Hex Ring (Bosses & Armoured Rams)
    if (e.shielded) {
      g.save();
      g.strokeStyle = '#38bdf8';
      g.fillStyle = 'rgba(56, 189, 248, 0.14)';
      g.lineWidth = 2.2;
      const sr = e.radius + 7;
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = animClock * 1.4 + (k * Math.PI) / 3;
        const hx = e.x + Math.cos(a) * sr;
        const hy = e.y + Math.sin(a) * sr;
        if (k === 0) g.moveTo(hx, hy);
        else g.lineTo(hx, hy);
      }
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    }

    // Stun Dizzy Stars
    if (e.stunTimer > 0) {
      g.fillStyle = '#fde047';
      for (let s = 0; s < 3; s++) {
        const sa = animClock * 8 + (s * Math.PI * 2) / 3;
        g.beginPath();
        g.arc(e.x + Math.cos(sa) * 10, e.y - e.radius - 16 + Math.sin(sa) * 3.5, 2.5, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
  }

  function drawBattlefield() {
    g.save();
    if (shakeTimer > 0) {
      g.translate((Math.random() - 0.5) * shakeAmp * 2, (Math.random() - 0.5) * shakeAmp * 2);
    }

    // 1. Cached Illustrated Terrain
    g.drawImage(terrainCanvas, 0, 0);

    // 2. Lingering Explosion Scorch Marks
    for (const sc of scorches) {
      g.save();
      g.globalAlpha = Math.min(0.45, (sc.life / sc.maxLife) * 0.55);
      g.fillStyle = '#090d16';
      g.beginPath();
      g.arc(sc.x, sc.y, sc.r, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    // 3. Spawn Braziers & Multi-Turret Keep
    drawSpawnGateAndKeep();

    // 4. Empty Stone Build Pads
    for (const pad of BUILD_PADS) {
      if (towers.some((t) => t.padId === pad.id)) continue;
      const spec = TOWER_TYPES[selectedTowerType];
      const unlocked = isTowerUnlocked(spec);
      const isPending = pendingPadId === pad.id && !aimingVolley;
      const isHover = (hoverPadId === pad.id || isPending) && !aimingVolley;
      const canAfford = unlocked && gold >= spec.cost;

      if (isHover) {
        g.beginPath();
        g.arc(pad.x, pad.y, spec.range, 0, Math.PI * 2);
        g.fillStyle = canAfford ? 'rgba(56, 189, 248, 0.14)' : 'rgba(239, 68, 68, 0.12)';
        g.fill();
        g.strokeStyle = isPending ? '#fde047' : canAfford ? 'rgba(56, 189, 248, 0.7)' : 'rgba(239, 68, 68, 0.55)';
        g.lineWidth = isPending ? 2.2 : 1.6;
        g.stroke();
      }

      // Carved stone ring pad
      g.fillStyle = 'rgba(15, 23, 42, 0.76)';
      g.beginPath();
      g.arc(pad.x, pad.y, 22, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = isPending ? '#fde047' : isHover ? '#38bdf8' : canAfford ? 'rgba(250, 204, 21, 0.62)' : 'rgba(148, 163, 184, 0.32)';
      g.lineWidth = isPending || isHover ? 2.8 : 1.8;
      g.stroke();

      g.fillStyle = canAfford ? '#fde047' : '#64748b';
      g.font = '900 17px Inter, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('+', pad.x, pad.y + 1);
    }

    // 5. Towers
    for (const t of towers) drawTowerSprite(t);

    // 6. Shockwaves
    for (const s of shockwaves) {
      g.save();
      g.globalAlpha = Math.max(0, s.life / s.maxLife);
      g.beginPath();
      g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      g.strokeStyle = s.color;
      g.lineWidth = 3.2;
      g.stroke();
      g.restore();
    }

    // 7. Enemies
    for (const e of enemies) drawEnemySprite(e);

    // 8. Projectiles (Directional Bolts, Glowing Ice Shards, Iron Cannonballs)
    for (const p of projectiles) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.angle || 0);
      if (p.kind === 'archer') {
        g.strokeStyle = '#fde047';
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(-9, 0);
        g.lineTo(7, 0);
        g.stroke();
        g.fillStyle = '#34d399';
        g.beginPath();
        g.moveTo(10, 0);
        g.lineTo(4, -3.5);
        g.lineTo(4, 3.5);
        g.closePath();
        g.fill();
      } else if (p.kind === 'cannon') {
        g.fillStyle = '#1e293b';
        g.strokeStyle = '#fb923c';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(0, 0, 6.2, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      } else {
        g.fillStyle = '#e0f2fe';
        g.strokeStyle = '#38bdf8';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(8, 0);
        g.lineTo(0, -4.5);
        g.lineTo(-7, 0);
        g.lineTo(0, 4.5);
        g.closePath();
        g.fill();
        g.stroke();
      }
      g.restore();
    }

    // 9. Incoming Fire Volley Meteors
    for (const m of incomingMeteors) {
      if (m.delay > 0) continue;
      const mx = m.sx + (m.tx - m.sx) * m.progress;
      const my = m.sy + (m.ty - m.sy) * m.progress;
      // Target shadow
      g.fillStyle = 'rgba(239, 68, 68, 0.22)';
      g.beginPath();
      g.arc(m.tx, m.ty, 18 * m.progress, 0, Math.PI * 2);
      g.fill();
      // Flaming meteor + tail
      g.strokeStyle = 'rgba(251, 146, 60, 0.75)';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(mx, my);
      g.lineTo(mx - 22, my - 30);
      g.stroke();
      g.fillStyle = '#fef08a';
      g.beginPath();
      g.arc(mx, my, 7, 0, Math.PI * 2);
      g.fill();
    }

    // 10. Chain Lightning
    for (const arc of lightningArcs) {
      g.save();
      g.globalAlpha = Math.max(0, arc.life / arc.maxLife);
      g.strokeStyle = '#f0abfc';
      g.lineWidth = 3.5;
      g.beginPath();
      for (let i = 0; i < arc.points.length - 1; i++) {
        const a = arc.points[i];
        const b = arc.points[i + 1];
        const mx = (a.x + b.x) / 2 + (Math.random() - 0.5) * 20;
        const my = (a.y + b.y) / 2 + (Math.random() - 0.5) * 20;
        g.moveTo(a.x, a.y);
        g.lineTo(mx, my);
        g.lineTo(b.x, b.y);
      }
      g.stroke();
      g.restore();
    }

    // 11. Volley Targeting Reticle
    if (aimingVolley) {
      g.save();
      g.strokeStyle = '#ef4444';
      g.fillStyle = 'rgba(239, 68, 68, 0.16)';
      g.lineWidth = 2.4;
      g.setLineDash([8, 6]);
      g.beginPath();
      g.arc(mouseWorld.x, mouseWorld.y, 75, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.setLineDash([]);
      g.restore();
    }

    // 12. Particles & Floaters
    for (const p of particles) {
      g.save();
      g.globalAlpha = Math.max(0, p.life / p.maxLife);
      g.fillStyle = p.color;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    for (const f of floaters) {
      g.save();
      g.globalAlpha = Math.max(0, f.life / f.maxLife);
      g.font = `900 ${f.size || 14}px Inter, sans-serif`;
      g.textAlign = 'center';
      g.fillStyle = '#020617';
      g.fillText(f.text, f.x + 1.5, f.y + 1.5);
      g.fillStyle = f.color;
      g.fillText(f.text, f.x, f.y);
      g.restore();
    }

    // 13. Top-of-Screen Boss Health Bar (when a Boss is active!)
    const activeBoss = enemies.find((e) => e.isBoss && !e.dead);
    if (activeBoss) {
      const bw = 340;
      const bx = (WORLD_W - bw) / 2;
      g.fillStyle = 'rgba(15, 23, 42, 0.9)';
      g.strokeStyle = '#f43f5e';
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(bx, 12, bw, 28, 8);
      g.fill();
      g.stroke();
      g.fillStyle = '#e11d48';
      g.beginPath();
      g.roundRect(bx + 4, 16, (bw - 8) * Math.max(0, activeBoss.hp / activeBoss.maxHp), 20, 5);
      g.fill();
      g.fillStyle = '#ffffff';
      g.font = '900 11px Inter, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(`☠ DREAD JUGGERNAUT — ${Math.max(0, activeBoss.hp)} / ${activeBoss.maxHp}`, WORLD_W / 2, 26);
    } else if (waveBanner.timer > 0) {
      // Sliding Wave Announcement Banner
      const alpha = Math.min(1, waveBanner.timer * 2.2);
      g.save();
      g.globalAlpha = alpha;
      g.fillStyle = 'rgba(15, 23, 42, 0.88)';
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 1.8;
      g.beginPath();
      g.roundRect(WORLD_W / 2 - 155, 14, 310, 44, 10);
      g.fill();
      g.stroke();
      g.fillStyle = '#fde047';
      g.font = '900 14px Inter, sans-serif';
      g.textAlign = 'center';
      g.fillText(waveBanner.text, WORLD_W / 2, 31);
      g.fillStyle = '#cbd5e1';
      g.font = '700 11px Inter, sans-serif';
      g.fillText(waveBanner.sub, WORLD_W / 2, 48);
      g.restore();
    }

    // Active Combat Buff / Surge Edge Indicator
    if (enemySurgeTimer > 0) {
      g.save();
      g.strokeStyle = `rgba(239, 68, 68, ${0.35 + Math.sin(animClock * 12) * 0.15})`;
      g.lineWidth = 6;
      g.strokeRect(3, 3, WORLD_W - 6, WORLD_H - 6);
      g.restore();
    } else if (overchargeTimer > 0) {
      g.save();
      g.strokeStyle = `rgba(250, 204, 21, ${0.35 + Math.sin(animClock * 10) * 0.15})`;
      g.lineWidth = 5;
      g.strokeRect(2.5, 2.5, WORLD_W - 5, WORLD_H - 5);
      g.restore();
    }

    g.restore();
  }

  function loop(ts) {
    if (destroyed) return;
    if (!lastTs) lastTs = ts;
    const rawDt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    stepSimulation(rawDt);
    drawBattlefield();
    rafId = requestAnimationFrame(loop);
  }

  showTitleOverlay();
  updateHud();
  rafId = requestAnimationFrame(loop);

  return () => {
    destroyed = true;
    clearQuizTimers();
    window.removeEventListener('keydown', handleKeydown);
    if (rafId) cancelAnimationFrame(rafId);
  };
}
