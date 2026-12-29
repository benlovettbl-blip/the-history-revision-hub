/**
 * CANDLELIGHT IN THE VALLEY: Opening Tomb KV62 — 6-Room Tactile Puzzle Edition
 * Target Lesson Hook: `ks2_ancient_egypt:lesson_6:1`
 *
 * 6 genuine human escape-room puzzles grounded in real 1922–25 archaeology
 * (0 disguised MCQs, 0 drawn scene SVGs, 0 AI art, $0.00 extra TTS):
 *  1. Sliding-Block Clearance ("Rush Hour") — Clear huts & rubble to free Step 1
 *  2. Shattered Seal 3×3 Tile Rotation — Realign the broken Anubis doorway seal
 *  3. Mirror & Sunlight Beam Reflection — Bounce valley sun to the hidden Burial Door
 *  4. 4×4 Cairo Conservation Crate — Rotate & pack 5 shaped finds (collar on ★ cushion)
 *  5. Coupled Concentric Shrine Dials — Align carpenter compass marks to NORTH
 *  6. Comparative Hieroglyphic Cipher + 3-Drum Cartouche Cryptex — TUT–ANKH–AMUN
 */

import './kv62_pilot.css';
import {
  createSessionPersistence,
  createStageAssetPreloader,
  bindNativeFullscreenSync,
} from './story_lab_engine.js';
import { saveArcadePersonalBest } from '../arcade/arcade_audio.js';
import {
  renderEscapeA11yToolbarHTML,
  bindEscapeA11yDelegation,
  renderGlossaryTermHTML,
  createThreeTierHintController,
  renderThreeTierHintPanelHTML,
  createDiagnosticCooldown,
  renderDiagnosticCooldownHTML,
  renderAutomatedSelfDebriefHTML,
  bindAutomatedSelfDebrief,
  renderAtmosphericCinemaHTML,
  createEscapeCinemaVoicePlayer,
  stopEscapeReadAloud,
} from './escape_room_brand.js';
import { createEscapeRoomAmbience } from './escape_room_ambience.js';

const SESSION_KEY = 'hh_ks2_tutankhamun_lab_v3';
const UNIT_ID = 'ks2_ancient_egypt';
const LAB_ID = 'ks2_tutankhamun_lab';
const VERIFICATION_PHRASE = 'TEN YEARS OF SCIENCE CONSERVED TUTANKHAMUN’S TOMB';

const ASSETS = {
  valleyCliffs: '/units/ks2_ancient_egypt/assets/valley_of_the_kings_cliffs.jpg',
  anubisStatue: '/units/ks2_ancient_egypt/assets/anubis_jackal_shrine_statue.jpg',
  goldenThrone: '/units/ks2_ancient_egypt/assets/tutankhamun_golden_throne.jpg',
  chariotChest: '/units/ks2_ancient_egypt/assets/tutankhamun_painted_chariot_chest.jpg',
  carterShrine: '/units/ks2_ancient_egypt/assets/howard_carter_opening_shrine_1923.jpg',
  floralCollar: '/images/ks2_ancient_egypt/museum/museum_06_tutankhamun_floral_collar_met_cc0.jpg',
  gildedCoffin: '/units/ks2_ancient_egypt/assets/gilded_wooden_mummy_coffin.jpg',
  deathMask: '/units/ks2_ancient_egypt/assets/tutankhamun_golden_death_mask.jpg',
  rosetta: '/units/ks2_ancient_egypt/assets/rosetta_stone_three_scripts.jpg',
};

const preloadStageAssets = createStageAssetPreloader({
  cover: [ASSETS.carterShrine, ASSETS.valleyCliffs],
  room1: [ASSETS.valleyCliffs],
  room2: [ASSETS.anubisStatue],
  room3: [ASSETS.goldenThrone, ASSETS.chariotChest],
  room4: [ASSETS.floralCollar, ASSETS.carterShrine, ASSETS.goldenThrone, ASSETS.anubisStatue, ASSETS.chariotChest],
  room5: [ASSETS.gildedCoffin],
  room6: [ASSETS.rosetta, ASSETS.deathMask],
  debrief: [ASSETS.deathMask],
});

const ROOM_META = [
  { id: 'room1', num: 1, title: 'The Buried Staircase' },
  { id: 'room2', num: 2, title: 'The Broken Seal' },
  { id: 'room3', num: 3, title: 'Sunlight Mirrors' },
  { id: 'room4', num: 4, title: 'Conservation Crate' },
  { id: 'room5', num: 5, title: 'Three Shrine Locks' },
  { id: 'room6', num: 6, title: 'Cartouche Cryptex' },
];

const ROOM_AUDIO_GUIDES = {
  room1: {
    clip: 'kv62_room_1',
    voice: 'British Historian • 1922',
    script:
      'Close your eyes for a second and feel the dry Egyptian heat. Above you tower the sun-baked limestone cliffs of the Valley of the Kings. Beneath your boots lie three thousand years of dumped rubble and old workmen’s huts. Slide the heavy stone slabs clear to uncover the very first step leading down into the dark.',
  },
  room2: {
    clip: 'kv62_room_2',
    voice: 'British Historian • 1922',
    script:
      'Sixteen cold steps descend away from the blinding sunlight. At the bottom stands a plastered doorway, faint dust still clinging to the cracks. Stamped across it is the jackal seal of Anubis — showing priests had resealed the tomb after two ancient break-ins. Turn the broken fragments until the golden border and guardian seal lock back together.',
  },
  room3: {
    clip: 'kv62_room_3',
    voice: 'British Historian • 1922',
    script:
      'The air inside is still and warm, smelling faintly of ancient wood and resin. Hot oil lamps would scorch the fragile paint and gold leaf. Alongside bright electric lamps fed by a valley generator, photographer Harry Burton bounced cool desert sunlight with mirrors. Angle the brass mirrors past the stacked chariots and straight onto the sealed Burial Door.',
  },
  room4: {
    clip: 'kv62_room_4',
    voice: 'British Historian • 1923',
    script:
      'Step outside the dark tomb into the quiet conservation lab of Tomb 15. Dry desert air kept wood, beads, and dried flowers alive for 3,300 years — one careless bump could turn them to dust. Pack every treasure into the padded Cairo crate with zero gaps, and make sure the delicate floral collar rests safely on the star cushion.',
  },
  room5: {
    clip: 'kv62_room_5',
    voice: 'British Historian • 1923–24',
    script:
      'You are standing inside the cramped Burial Chamber, brushed close against four towering shrines plated in shimmering gold. There is barely room to squeeze sideways. Ancient carpenters carved secret compass marks so every panel fitted back in exact order. Turn the three coupled shrine lock rings until all north marks point straight up.',
  },
  room6: {
    clip: 'kv62_room_6',
    voice: 'British Historian • 1925',
    script:
      'Silence falls across the tomb. Three nested coffins have opened to reveal the final mystery — a carved royal cartouche guarding the young pharaoh’s name. Compare the three names on the classroom reference stone beside you, match the repeating symbols, and dial the three drums to unlatch the 10.23 kg solid gold mask.',
  },
};

const PROLOGUE = [
  {
    voClip: 'kv62_pro_1',
    credit: 'VALLEY OF THE KINGS • 4 NOVEMBER 1922',
    heading: 'A Step Under the Desert Rubble',
    img: ASSETS.valleyCliffs,
    alt: 'Limestone cliffs of the Valley of the Kings near Luxor (modern location photograph)',
    caption: 'Valley of the Kings • Modern location photograph (buried beneath huts for 3,300 years)',
    narration:
      'In November 1922, Egyptian diggers — remembered in later family oral history as led to the spot by water-boy Hussein Abdel Rassoul — struck a smooth step cut into the desert rock.',
  },
  {
    voClip: 'kv62_pro_2',
    credit: '26 NOVEMBER 1922 • “WONDERFUL THINGS”',
    heading: 'Resealed Royal Doorways',
    img: ASSETS.chariotChest,
    alt: 'Painted wooden chest discovered inside Tutankhamun’s tomb KV62',
    caption: 'Tomb KV62 Antechamber • Over 5,000 finds conserved over ten years',
    narration:
      'Although thieves had entered twice in antiquity, priests hastily repacked and resealed the tomb — leaving the inner burial chamber sealed. Crack six puzzles to reach the golden mask.',
  },
];

const EPILOGUE = [
  {
    voClip: 'kv62_end_1',
    credit: 'FINALE • TEN YEARS OF PATIENT SCIENCE',
    heading: 'Over 5,000 Fragile Finds Saved',
    img: ASSETS.carterShrine,
    alt: 'Howard Carter opening the golden Burial Chamber shrine inside Tomb KV62 in 1923',
    caption: 'Howard Carter opening the golden Burial Chamber shrine inside KV62 (1923, Harry Burton)',
    narration:
      'Rushing would have turned wood, linen, and flowers into dust. Egyptian diggers, Howard Carter, Harry Burton, and Alfred Lucas took ten careful years.',
  },
  {
    voClip: 'kv62_end_2',
    credit: 'FINALE • LIVING IMAGE OF AMUN',
    heading: 'The 10.23 kg Solid Gold Mask',
    img: ASSETS.deathMask,
    alt: 'Solid gold funerary mask of Pharaoh Tutankhamun inlaid with lapis lazuli and glass',
    caption: 'Tutankhamun’s Funerary Mask (10.23 kg) • Cairo Museum',
    narration:
      'Inside four gilded shrines and three coffins lay the 10.23 kg solid gold mask. It guarded the young pharaoh on his journey to the afterlife.',
  },
];

const SCENE_BY_STEP = {
  cover: 'valley_wind',
  prologue: 'valley_wind',
  room1: 'valley_wind',
  room2: 'tomb_steps',
  room3: 'antechamber_candle',
  room4: 'workshop_1923',
  room5: 'shrines_gold',
  room6: 'mask_chamber',
  epilogue: 'mask_finale',
  debrief: null,
};

const DOORWAY_PULL = {
  room1: { next: 'room2', line: 'Descending sixteen cool stone steps down away from the desert sun…' },
  room2: { next: 'room3', line: 'The plastered seal gives way — stepping inside the silent Antechamber…' },
  room3: { next: 'room4', line: 'Carrying the finds up into the sunlit conservation lab (Tomb 15)…' },
  room4: { next: 'room5', line: 'Squeezing sideways inside the Burial Chamber beside the gilded shrines…' },
  room5: { next: 'room6', line: 'The shrine doors slide apart — approaching the innermost royal coffin…' },
  room6: { next: 'epilogue', line: 'The golden mask glints in the candlelight — stepping into the final reveal…' },
};

const HINT_CONFIG = {
  room1: {
    label: 'Room 1 • Buried Staircase',
    tier1: 'First slide the top Beam left, then pull the Pillar up out of row 3 so the golden block has space.',
    tier2: 'Move the Rubble and Sand blocks right so the Wall can drop down to rows 4–5.',
    tier3: 'Once the Wall drops clear of row 3, slide the golden Step 1 block straight into the right exit gate.',
  },
  room2: {
    label: 'Room 2 • Broken Seal',
    tier1: 'Look at the bright golden outer edges — every corner piece has two carved borders facing outward.',
    tier2: 'Align the top row first so its golden rims run along the very top edge of the frame.',
    tier3: 'Use the fixed centre Anchor tile to match Anubis upright with the dark base flat at the bottom.',
  },
  room3: {
    label: 'Room 3 • Sunlight Mirrors',
    tier1: 'Start at the top-middle mirror: the sun beam comes from the left and needs to go straight down.',
    tier2: 'Two mirrors already sit at the right angle — check where the beam stops after bouncing down the Passage.',
    tier3: 'Flip the three misaligned mirrors (top-middle, left-middle, and bottom-right) so the beam hits the Burial Door.',
  },
  room4: {
    label: 'Room 4 • Conservation Crate',
    tier1: 'Put the big 2×2 Golden Throne in the top-left corner and the Floral Collar upright on the ★ cushion.',
    tier2: 'Try rotating the L-shaped Anubis statue so its long stem fills column 2 next to the Throne and Collar.',
    tier3: 'One neat pack: Throne (0,0), Anubis (0,2), Collar (0,3 ★), Painted Chest (2,0), Chariot Axle (3,1) flat.',
  },
  room5: {
    label: 'Room 5 • Three Shrine Locks',
    tier1: 'Notice which button moves only one ring — save the Outer Ring button for last!',
    tier2: 'Align the Inner Ring first (it moves Inner + Middle), then align the Middle Ring (it moves Middle + Outer).',
    tier3: 'From start: tap Inner Ring 1×, Middle Ring 2×, then Outer Ring 1× to lock all three N marks at 12 o’clock.',
  },
  room6: {
    label: 'Room 6 • Cartouche Cryptex',
    tier1: 'Compare AMUN-HOTEP and ANKH-ES-EN-AMUN — the symbol shared by BOTH names must mean AMUN.',
    tier2: 'Now spot which symbol ANKH-ES-EN-AMUN shares with TUT-ANKH-ATEN (that means ANKH). The Sun-Disc stands for Aten.',
    tier3: 'Set the three drums left to right to: 🐍 Solar-Cobra (TUT), ☥ Loop-Cross (ANKH), and 🪶 Reed-Plume (AMUN).',
  },
};

/* ── ROOM 1: 5×5 RUSH HOUR DATA (BFS-VERIFIED 11 MOVES) ─────────────────── */
const R1_INIT = [
  { id: 'stairs', label: 'STEP 1', r: 2, c: 0, dir: 'h', len: 2, target: true },
  { id: 'b4', label: 'Beam', r: 0, c: 1, dir: 'h', len: 3 },
  { id: 'b1', label: 'Wall', r: 1, c: 2, dir: 'v', len: 2 },
  { id: 'b3', label: 'Pillar', r: 2, c: 3, dir: 'v', len: 2 },
  { id: 'b6', label: 'Stone', r: 3, c: 0, dir: 'v', len: 2 },
  { id: 'b2', label: 'Rubble', r: 3, c: 1, dir: 'h', len: 2 },
  { id: 'b5', label: 'Sand', r: 4, c: 2, dir: 'h', len: 2 },
];

function cloneR1Blocks(src = R1_INIT) {
  return src.map((b) => ({ ...b }));
}

function canMoveR1(blocks, id, delta) {
  const b = blocks.find((x) => x.id === id);
  if (!b) return false;
  const nr = b.r + (b.dir === 'v' ? delta : 0);
  const nc = b.c + (b.dir === 'h' ? delta : 0);
  const occ = new Set();
  for (const other of blocks) {
    if (other.id === id) continue;
    for (let i = 0; i < other.len; i += 1) {
      occ.add(`${other.r + (other.dir === 'v' ? i : 0)},${other.c + (other.dir === 'h' ? i : 0)}`);
    }
  }
  for (let i = 0; i < b.len; i += 1) {
    const cr = nr + (b.dir === 'v' ? i : 0);
    const cc = nc + (b.dir === 'h' ? i : 0);
    if (cr < 0 || cr >= 5 || cc < 0 || cc >= 5) return false;
    if (occ.has(`${cr},${cc}`)) return false;
  }
  return true;
}

/* ── ROOM 2: 3×3 SHATTERED SEAL ROTATIONS ───────────────────────────────── */
const R2_INIT_ROTS = [90, 180, 270, 270, 0, 90, 180, 90, 270];

/* ── ROOM 3: 5×4 MIRROR & SUNLIGHT BEAM (VERIFIED UNIQUE) ───────────────── */
const R3_ROWS = 4;
const R3_COLS = 5;
const R3_WALLS = new Set(['0,3', '0,4', '1,0', '1,1', '1,3', '2,0', '3,0']);
const R3_OBSTACLES = { '2,3': 'Chariots' };
const R3_LABELS = {
  '0,1': 'Stairs',
  '1,2': 'Passage',
  '2,4': 'Twin Guardians',
  '3,2': 'Throne Room',
  '3,3': 'Antechamber',
};
const R3_MIRROR_COORDS = [
  { id: 'm1', r: 0, c: 2, start: '/' },
  { id: 'm2', r: 2, c: 2, start: '/' },
  { id: 'm3', r: 2, c: 1, start: '\\' },
  { id: 'm4', r: 3, c: 1, start: '\\' },
  { id: 'm5', r: 3, c: 4, start: '\\' },
];
const R3_INIT_MIRRORS = Object.fromEntries(R3_MIRROR_COORDS.map((m) => [m.id, m.start]));

function traceMirrorBeam(mirrorsState) {
  const byCoord = new Map();
  R3_MIRROR_COORDS.forEach((m) => {
    byCoord.set(`${m.r},${m.c}`, { id: m.id, angle: mirrorsState[m.id] || m.start });
  });
  const reflect = (dir, angle) =>
    angle === '/'
      ? { e: 'n', n: 'e', w: 's', s: 'w' }[dir]
      : { e: 's', s: 'e', w: 'n', n: 'w' }[dir];
  const opp = { e: 'w', w: 'e', n: 's', s: 'n' };
  const delta = { e: [0, 1], w: [0, -1], n: [-1, 0], s: [1, 0] };

  const segs = new Map();
  const addSeg = (r, c, side) => {
    const k = `${r},${c}`;
    if (!segs.has(k)) segs.set(k, new Set());
    segs.get(k).add(side);
  };
  const hitMirrors = new Set();

  let r = 0;
  let c = 0;
  let dir = 'e';
  let hitTarget = false;
  const visited = new Set();

  for (let step = 0; step < 30; step += 1) {
    const vk = `${r},${c}:${dir}`;
    if (visited.has(vk)) break;
    visited.add(vk);

    if (r === 1 && c === 4) {
      hitTarget = true;
      break;
    }

    const [dr, dc] = delta[dir];
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= R3_ROWS || nc < 0 || nc >= R3_COLS) break;
    const nk = `${nr},${nc}`;
    if (R3_WALLS.has(nk) || R3_OBSTACLES[nk]) break;

    addSeg(r, c, dir);
    addSeg(nr, nc, opp[dir]);
    r = nr;
    c = nc;

    const mir = byCoord.get(nk);
    if (mir) {
      hitMirrors.add(mir.id);
      dir = reflect(dir, mir.angle);
    }
  }

  return { segs, hitMirrors, hitTarget };
}

/* ── ROOM 4: 4×4 CONSERVATION CRATE (5 SHAPES = 16 CELLS) ───────────────── */
const R4_PIECES = [
  {
    id: 'throne',
    name: 'Golden Throne',
    sub: '2×2 • Solid wood',
    color: '#d97706',
    img: ASSETS.goldenThrone,
    base: [[0, 0], [0, 1], [1, 0], [1, 1]],
    initRot: 0,
  },
  {
    id: 'anubis',
    name: 'Anubis Guardian',
    sub: 'L-shape (4) • Shrine',
    color: '#0f766e',
    img: ASSETS.anubisStatue,
    base: [[0, 0], [1, 0], [2, 0], [2, 1]],
    initRot: 1,
  },
  {
    id: 'chest',
    name: 'Painted Chest',
    sub: 'Corner (3) • Painted',
    color: '#7c3aed',
    img: ASSETS.chariotChest,
    base: [[0, 0], [0, 1], [1, 0]],
    initRot: 2,
  },
  {
    id: 'axle',
    name: 'Chariot Axle',
    sub: 'Bar (3) • Archival crate',
    color: '#2563eb',
    img: ASSETS.chariotChest,
    base: [[0, 0], [0, 1], [0, 2]],
    initRot: 1,
  },
  {
    id: 'collar',
    name: 'Floral Collar',
    sub: 'Fragile (2) • Put on ★',
    color: '#db2777',
    img: ASSETS.floralCollar,
    base: [[0, 0], [1, 0]],
    initRot: 1,
    fragile: true,
  },
];

function rotateShape(base, rot) {
  let pts = base.map(([r, c]) => [r, c]);
  const times = ((rot % 4) + 4) % 4;
  for (let i = 0; i < times; i += 1) {
    pts = pts.map(([r, c]) => [c, -r]);
  }
  const minR = Math.min(...pts.map((p) => p[0]));
  const minC = Math.min(...pts.map((p) => p[1]));
  return pts.map(([r, c]) => [r - minR, c - minC]);
}

function buildR4Occupancy(placedMap, ignoreId = null) {
  const occ = new Map();
  for (const p of R4_PIECES) {
    if (p.id === ignoreId) continue;
    const entry = placedMap[p.id];
    if (!entry) continue;
    const pts = rotateShape(p.base, entry.rot);
    for (const [dr, dc] of pts) {
      occ.set(`${entry.r + dr},${entry.c + dc}`, p.id);
    }
  }
  return occ;
}

function canPlaceR4(pieceId, rot, anchorR, anchorC, placedMap) {
  const p = R4_PIECES.find((x) => x.id === pieceId);
  if (!p) return false;
  const occ = buildR4Occupancy(placedMap, pieceId);
  const pts = rotateShape(p.base, rot);
  for (const [dr, dc] of pts) {
    const r = anchorR + dr;
    const c = anchorC + dc;
    if (r < 0 || r >= 4 || c < 0 || c >= 4) return false;
    if (occ.has(`${r},${c}`)) return false;
  }
  return true;
}

function checkR4Win(placedMap) {
  const placedCount = Object.keys(placedMap).filter((k) => Boolean(placedMap[k])).length;
  if (placedCount < R4_PIECES.length) return { solved: false, almost: false };
  const occ = buildR4Occupancy(placedMap);
  if (occ.size !== 16) return { solved: false, almost: false };
  if (occ.get('0,3') !== 'collar') return { solved: false, almost: true };
  return { solved: true, almost: false };
}

/* ── ROOM 5: COUPLED CONCENTRIC SHRINE DIALS ────────────────────────────── */
const R5_INIT = { outer: 1, middle: 1, inner: 3 };

/* ── ROOM 6: COMPARATIVE CIPHER + 3-DRUM CRYPTEX ────────────────────────── */
const R6_GLYPHS = [
  { id: 'tut', emoji: '🐍', name: 'Solar-Cobra' },
  { id: 'ankh', emoji: '☥', name: 'Loop-Cross' },
  { id: 'amun', emoji: '🪶', name: 'Reed-Plume' },
  { id: 'aten', emoji: '☀', name: 'Sun-Disc' },
  { id: 'hotep', emoji: '🏺', name: 'Offering-Mat' },
  { id: 'esen', emoji: '👁', name: 'Sacred-Eye' },
];
const R6_INIT_DRUMS = [4, 3, 5]; // Offering-Mat, Sun-Disc, Sacred-Eye
const R6_TARGET_DRUMS = [0, 1, 2]; // tut (🐍), ankh (☥), amun (🪶)

function createSubtleSfx() {
  let ctx = null;
  let muted = false;

  function playTone(from, to, dur = 0.08, type = 'sine', vol = 0.06, delay = 0) {
    if (muted || typeof window === 'undefined') return;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(from, now);
      if (to !== from) osc.frequency.exponentialRampToValueAtTime(Math.max(40, to), now + dur);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    } catch (_) {}
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (!muted) playTone(520, 680, 0.07);
      return muted;
    },
    click: () => playTone(460, 580, 0.045, 'sine', 0.045),
    slide: () => playTone(210, 180, 0.06, 'triangle', 0.055),
    snap: () => playTone(560, 740, 0.06, 'triangle', 0.055),
    ok: () => {
      playTone(523.25, 659.25, 0.09, 'triangle', 0.08, 0);
      playTone(659.25, 987.77, 0.14, 'triangle', 0.09, 0.08);
    },
    warn: () => playTone(210, 155, 0.14, 'triangle', 0.06),
    destroy: () => {
      if (ctx) {
        try {
          ctx.close();
        } catch (_) {}
        ctx = null;
      }
    },
  };
}

export function mountKs2TutankhamunLab(stageEl, options = {}) {
  const { embeddedInArcade = false } = options;
  const qs = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const previewAll = ['1', 'true', 'all'].includes((qs.get('preview') || qs.get('unlock') || '').toLowerCase());
  const rawRoom = (qs.get('room') || '').toLowerCase();
  const roomMap = {
    '1': 'room1', room1: 'room1',
    '2': 'room2', room2: 'room2',
    '3': 'room3', room3: 'room3',
    '4': 'room4', room4: 'room4',
    '5': 'room5', room5: 'room5',
    '6': 'room6', room6: 'room6',
    debrief: 'debrief',
    cover: 'cover',
  };
  const requestedRoom = roomMap[rawRoom] || '';

  const sfx = createSubtleSfx();
  const cinemaVoice = createEscapeCinemaVoicePlayer();
  const ambience = createEscapeRoomAmbience();
  const persist = createSessionPersistence(SESSION_KEY);
  const saved = persist.load() || {};

  const initR4Rots = () => Object.fromEntries(R4_PIECES.map((p) => [p.id, p.initRot]));

  const initialStep = requestedRoom || (previewAll ? 'room1' : (saved.step || 'cover'));

  const state = {
    step: initialStep,
    cinemaIdx: 0,
    clueOpen: false,
    clueNudged: false,

    // Room 1: Rush Hour
    r1Blocks: Array.isArray(saved.r1Blocks) && saved.r1Blocks.length === R1_INIT.length
      ? saved.r1Blocks.map((b) => ({ ...b }))
      : cloneR1Blocks(),
    r1Selected: saved.r1Selected || 'b4',
    r1Moves: Number(saved.r1Moves) || 0,
    r1Solved: Boolean(saved.r1Solved),

    // Room 2: Shattered Seal 3×3
    r2Rots: Array.isArray(saved.r2Rots) && saved.r2Rots.length === 9 ? [...saved.r2Rots] : [...R2_INIT_ROTS],
    r2Solved: Boolean(saved.r2Solved),

    // Room 3: Sunlight Mirrors
    r3Mirrors: saved.r3Mirrors && typeof saved.r3Mirrors === 'object'
      ? { ...R3_INIT_MIRRORS, ...saved.r3Mirrors }
      : { ...R3_INIT_MIRRORS },
    r3Solved: Boolean(saved.r3Solved),

    // Room 4: Conservation Crate
    r4Placed: saved.r4Placed && typeof saved.r4Placed === 'object' ? { ...saved.r4Placed } : {},
    r4Rots: saved.r4Rots && typeof saved.r4Rots === 'object' ? { ...initR4Rots(), ...saved.r4Rots } : initR4Rots(),
    r4Selected: saved.r4Selected !== undefined ? saved.r4Selected : 'throne',
    r4Hover: null,
    r4Solved: Boolean(saved.r4Solved),

    // Room 5: Coupled Concentric Shrine Dials
    r5Dials: saved.r5Dials && typeof saved.r5Dials === 'object'
      ? { outer: Number(saved.r5Dials.outer) || 0, middle: Number(saved.r5Dials.middle) || 0, inner: Number(saved.r5Dials.inner) || 0 }
      : { ...R5_INIT },
    r5Solved: Boolean(saved.r5Solved),

    // Room 6: Cartouche Cryptex
    r6Drums: Array.isArray(saved.r6Drums) && saved.r6Drums.length === 3 ? [...saved.r6Drums] : [...R6_INIT_DRUMS],
    r6Solved: Boolean(saved.r6Solved),

    // Debrief
    debriefSubmitted: Boolean(saved.debriefSubmitted),
    debriefChoice: saved.debriefChoice || '',
    debriefResponse: saved.debriefResponse || '',
    debriefChecks: Array.isArray(saved.debriefChecks) ? saved.debriefChecks : [false, false],
    scoreAwarded: Boolean(saved.scoreAwarded),

    // Active cinematic push-forward (not persisted across reload)
    autoPushPaused: false,
    pushRoom: '',
    pushLine: '',
    pushActive: false,
  };

  let shellEl = null;
  let unmounted = false;
  let activeGuideRoom = '';
  let autoPushTimer = null;

  function clearAutoPush() {
    if (autoPushTimer) {
      clearTimeout(autoPushTimer);
      autoPushTimer = null;
    }
    state.pushActive = false;
  }

  function canAutoPush() {
    return (
      !unmounted &&
      !previewAll &&
      !state.autoPushPaused &&
      !shellEl?.classList.contains('hh-er-bda-mode')
    );
  }

  function playCinemaClip(kind, slideIdx) {
    const prefix = kind === 'epilogue' ? 'kv62_end' : 'kv62_pro';
    const slides = kind === 'epilogue' ? EPILOGUE : PROLOGUE;
    if (sfx.muted) return;
    ambience.unlock();
    ambience.setDucked(true);
    cinemaVoice.play(`${prefix}_${slideIdx + 1}`, {
      onEnded: () => {
        ambience.setDucked(false);
        if (!canAutoPush() || state.step !== kind || state.cinemaIdx !== slideIdx) return;
        clearAutoPush();
        autoPushTimer = setTimeout(() => {
          autoPushTimer = null;
          if (!canAutoPush() || state.step !== kind) return;
          if (state.cinemaIdx < slides.length - 1) {
            state.cinemaIdx += 1;
            renderMain();
            playCinemaClip(kind, state.cinemaIdx);
          } else {
            goToStep(kind === 'prologue' ? 'room1' : 'debrief');
          }
        }, 1400);
      },
    });
  }

  function triggerRoomPush(roomId) {
    const info = DOORWAY_PULL[roomId];
    if (!info) return;
    ambience.playSfx('door_rumble');
    clearAutoPush();
    state.pushRoom = info.next;
    state.pushLine = info.line;
    if (canAutoPush()) {
      state.pushActive = true;
      autoPushTimer = setTimeout(() => {
        autoPushTimer = null;
        if (!canAutoPush() || state.step !== roomId) return;
        goToStep(info.next);
      }, 3200);
    }
  }

  function renderDoorPushHTML(roomId) {
    const info = DOORWAY_PULL[roomId];
    if (!info) return '';
    const active = state.pushActive && state.pushRoom === info.next;
    return `
      <div class="kv62-door-push" role="status" aria-live="polite">
        <div class="kv62-door-push-head">
          <span class="kv62-door-push-kicker">${active ? 'Door Opening • Moving Deeper…' : 'Path Unsealed'}</span>
          <div class="kv62-action-row" style="width:auto;">
            ${active ? `<button type="button" class="kv62-quiet-btn" data-kv62-cancel-push="1">Stay &amp; Inspect</button>` : ''}
            <button type="button" class="kv62-primary-btn" data-kv62-go="${info.next}" data-kv62-continue="${info.next}">Enter Now →</button>
          </div>
        </div>
        <p class="kv62-door-push-line">${info.line}</p>
        <div class="kv62-door-bar"><div class="kv62-door-bar-fill ${active ? '' : 'is-paused'}"></div></div>
      </div>
    `;
  }

  function renderAudioGuideHTML(roomId) {
    const g = ROOM_AUDIO_GUIDES[roomId];
    if (!g) return '';
    const playing = activeGuideRoom === roomId && !sfx.muted;
    return `
      <div class="kv62-audio-guide">
        <div class="kv62-audio-guide-row">
          <button type="button" class="kv62-audio-guide-btn ${playing ? 'is-playing' : ''}" data-kv62-room-audio="${roomId}">
            <span>${playing ? '⏹ Stop Audio Guide' : '🎧 Listen to Room Guide'}</span>
          </button>
          <span class="kv62-audio-guide-label">${g.voice}</span>
        </div>
        <details class="kv62-audio-transcript">
          <summary>Read audio script</summary>
          <p>${g.script}</p>
        </details>
      </div>
    `;
  }

  function updateGuideButtonsOnly() {
    if (!shellEl) return;
    shellEl.querySelectorAll('[data-kv62-room-audio]').forEach((btn) => {
      const rid = btn.getAttribute('data-kv62-room-audio');
      const playing = activeGuideRoom === rid && !sfx.muted;
      btn.classList.toggle('is-playing', playing);
      btn.textContent = playing ? '⏹ Stop Audio Guide' : '🎧 Listen to Room Guide';
    });
  }

  function stopGuideAudio() {
    activeGuideRoom = '';
    ambience.setDucked(false);
    cinemaVoice.stop();
    updateGuideButtonsOnly();
  }

  function playGuideAudio(roomId) {
    const g = ROOM_AUDIO_GUIDES[roomId];
    if (!g || sfx.muted) return;
    activeGuideRoom = roomId;
    ambience.unlock();
    ambience.setDucked(true);
    updateGuideButtonsOnly();
    cinemaVoice.play(g.clip, {
      onEnded: () => {
        if (activeGuideRoom === roomId) {
          activeGuideRoom = '';
          ambience.setDucked(false);
          updateGuideButtonsOnly();
        }
      },
    });
  }

  const hintCtrl = createThreeTierHintController({
    stages: HINT_CONFIG,
    waitGateSeconds: 30,
    onUpdate: () => {
      if (state.clueOpen) updateClueSlotOnly();
    },
  });

  if (saved.hints && typeof saved.hints === 'object') {
    Object.keys(HINT_CONFIG).forEach((sid) => {
      if (saved.hints[sid]) hintCtrl.restoreStage(sid, saved.hints[sid]);
    });
  }

  const cooldown = createDiagnosticCooldown({
    cooldownSeconds: 5,
    onTick: () => updateCooldownSlotOnly(),
    onReady: () => {
      updateCooldownSlotOnly();
      if (shellEl && state.step === 'room6') {
        const btn = shellEl.querySelector('#kv62-r6-submit');
        if (btn && !state.r6Solved) btn.disabled = false;
      }
    },
  });

  function saveState() {
    const hintsSnap = {};
    Object.keys(HINT_CONFIG).forEach((sid) => {
      const hs = hintCtrl.getStageState(sid);
      hintsSnap[sid] = {
        label: hs.label,
        startedAt: hs.startedAt,
        lastRevealAt: hs.lastRevealAt,
        wrongAttempts: hs.wrongAttempts,
        revealedTier: hs.revealedTier,
        completed: hs.completed,
        completionMode: hs.completionMode,
        misconceptions: hs.misconceptions,
      };
    });
    persist.save({
      step: state.step,
      r1Blocks: state.r1Blocks,
      r1Selected: state.r1Selected,
      r1Moves: state.r1Moves,
      r1Solved: state.r1Solved,
      r2Rots: state.r2Rots,
      r2Solved: state.r2Solved,
      r3Mirrors: state.r3Mirrors,
      r3Solved: state.r3Solved,
      r4Placed: state.r4Placed,
      r4Rots: state.r4Rots,
      r4Selected: state.r4Selected,
      r4Solved: state.r4Solved,
      r5Dials: state.r5Dials,
      r5Solved: state.r5Solved,
      r6Drums: state.r6Drums,
      r6Solved: state.r6Solved,
      debriefSubmitted: state.debriefSubmitted,
      debriefChoice: state.debriefChoice,
      debriefResponse: state.debriefResponse,
      debriefChecks: state.debriefChecks,
      scoreAwarded: state.scoreAwarded,
      hints: hintsSnap,
    });
  }

  function isRoomSolved(roomId) {
    if (roomId === 'room1') return state.r1Solved;
    if (roomId === 'room2') return state.r2Solved;
    if (roomId === 'room3') return state.r3Solved;
    if (roomId === 'room4') return state.r4Solved;
    if (roomId === 'room5') return state.r5Solved;
    if (roomId === 'room6') return state.r6Solved;
    return false;
  }

  function currentBarLabel() {
    if (state.step === 'cover') return 'Tomb KV62 • 6 Puzzles';
    if (state.step === 'prologue') return 'Opening Story';
    if (state.step === 'epilogue') return 'Ending Story';
    if (state.step === 'debrief') return 'Field Report';
    const meta = ROOM_META.find((r) => r.id === state.step);
    return meta ? `Room ${meta.num} of 6 • ${meta.title}` : 'Tomb KV62 • 6 Puzzles';
  }

  function renderBarHTML() {
    return `
      <header class="kv62-bar" role="navigation" aria-label="Tomb KV62 progress and reading options">
        <div class="kv62-progress-group">
          <div class="kv62-dots" role="group" aria-label="Room progress">
            ${ROOM_META.map((r) => {
              const done = isRoomSolved(r.id);
              const cur = state.step === r.id;
              const unlocked = previewAll || r.num === 1 || isRoomSolved(ROOM_META[r.num - 2].id) || done || cur;
              return `<button type="button"
                              class="kv62-dot ${cur ? 'is-current' : ''} ${done ? 'is-done' : ''}"
                              data-kv62-go="${r.id}"
                              ${unlocked ? '' : 'disabled'}
                              aria-label="Room ${r.num}: ${r.title}${done ? ' (completed)' : cur ? ' (current)' : unlocked ? ' (unlocked)' : ' (locked)'}"
                              title="Room ${r.num}: ${r.title}">${done ? '✓' : r.num}</button>`;
            }).join('')}
            ${
              previewAll
                ? `<button type="button"
                           class="kv62-dot ${state.step === 'debrief' ? 'is-current' : ''}"
                           data-kv62-go="debrief"
                           title="Field Report"
                           aria-label="Field Report"
                           style="width:auto;padding:0 8px;">Report</button>`
                : ''
            }
          </div>
          <span class="kv62-bar-label">${currentBarLabel()}</span>
        </div>

        <div class="kv62-bar-controls">
          ${renderEscapeA11yToolbarHTML({ showTimerToggle: false })}
          <button type="button" class="kv62-icon-btn" id="kv62-sound-btn" aria-pressed="${!sfx.muted}" title="Toggle sound">
            <span>${sfx.muted ? '🔇' : '🔊'}</span>
            <span>${sfx.muted ? 'Muted' : 'Sound'}</span>
          </button>
          <button type="button" class="kv62-icon-btn" id="kv62-restart-btn" title="Restart from the beginning" aria-label="Restart escape room">
            ↺
          </button>
        </div>
      </header>
    `;
  }

  function renderClueInnerHTML() {
    if (!HINT_CONFIG[state.step] || isRoomSolved(state.step)) return '';
    if (!state.clueOpen) {
      return `
        <div class="kv62-clue-drawer">
          <button type="button" class="kv62-clue-toggle ${state.clueNudged ? 'is-nudged' : ''}" data-kv62-toggle-clue="1">
            💡 Need a clue?
          </button>
        </div>
      `;
    }
    const cfg = HINT_CONFIG[state.step];
    return `
      <div class="kv62-clue-drawer">
        <button type="button" class="kv62-clue-toggle" data-kv62-toggle-clue="1">Hide clue</button>
        ${renderThreeTierHintPanelHTML({
          stageId: state.step,
          npcName: 'Dr Nadia El-Sayed',
          npcRole: 'Egyptology Guide',
          stageState: hintCtrl.getStageState(state.step),
          tiers: { tier1: cfg.tier1, tier2: cfg.tier2, tier3: cfg.tier3 },
          guidedActionLabel: 'Guided Solve & Unlock Next Room',
          guidedBypassAttr: 'data-hh-guided-unlock',
        })}
      </div>
    `;
  }

  function updateClueSlotOnly() {
    if (unmounted || !shellEl) return;
    const slot = shellEl.querySelector('#kv62-clue-slot');
    if (slot) slot.innerHTML = renderClueInnerHTML();
  }

  function updateCooldownSlotOnly() {
    if (unmounted || !shellEl) return;
    const slot = shellEl.querySelector('#kv62-cooldown-slot');
    if (slot) {
      slot.innerHTML = renderDiagnosticCooldownHTML({
        remainingSec: cooldown.getRemainingSeconds(),
        feedbackMessage: cooldown.getFeedback(),
        heading: 'Pause & Check the Evidence',
      });
    }
  }

  function goToStep(nextStep) {
    if (unmounted) return;
    clearAutoPush();
    stopGuideAudio();
    stopEscapeReadAloud();
    cooldown.reset();
    state.step = nextStep;
    state.clueOpen = false;
    state.clueNudged = false;
    state.cinemaIdx = 0;
    state.pushRoom = '';
    state.pushLine = '';
    state.r4Hover = null;
    if (HINT_CONFIG[nextStep]) hintCtrl.enterStage(nextStep);
    ambience.setScene(SCENE_BY_STEP[nextStep] ?? null);
    preloadStageAssets(nextStep);
    saveState();
    renderMain();
    if (nextStep === 'prologue') playCinemaClip('prologue', state.cinemaIdx);
    else if (nextStep === 'epilogue') playCinemaClip('epilogue', state.cinemaIdx);
  }

  function resetRoom() {
    clearAutoPush();
    cinemaVoice.stop();
    activeGuideRoom = '';
    ambience.setDucked(false);
    stopEscapeReadAloud();
    cooldown.reset();
    hintCtrl.reset();
    persist.clear();
    state.step = 'cover';
    state.cinemaIdx = 0;
    state.clueOpen = false;
    state.clueNudged = false;
    state.autoPushPaused = false;
    state.pushRoom = '';
    state.pushLine = '';
    state.r1Blocks = cloneR1Blocks();
    state.r1Selected = 'b4';
    state.r1Moves = 0;
    state.r1Solved = false;
    state.r2Rots = [...R2_INIT_ROTS];
    state.r2Solved = false;
    state.r3Mirrors = { ...R3_INIT_MIRRORS };
    state.r3Solved = false;
    state.r4Placed = {};
    state.r4Rots = initR4Rots();
    state.r4Selected = 'throne';
    state.r4Hover = null;
    state.r4Solved = false;
    state.r5Dials = { ...R5_INIT };
    state.r5Solved = false;
    state.r6Drums = [...R6_INIT_DRUMS];
    state.r6Solved = false;
    state.debriefSubmitted = false;
    state.debriefChoice = '';
    state.debriefResponse = '';
    state.debriefChecks = [false, false];
    state.scoreAwarded = false;
    ambience.setScene(SCENE_BY_STEP.cover);
    renderMain();
  }

  function awardCompletionOnce() {
    if (!state.scoreAwarded) {
      state.scoreAwarded = true;
      saveArcadePersonalBest(UNIT_ID, LAB_ID, 'all', 100);
    }
  }

  function applyGuidedUnlock(roomId) {
    cooldown.reset();
    sfx.ok();
    if (roomId === 'room1') {
      state.r1Blocks = [
        { id: 'stairs', label: 'STEP 1', r: 2, c: 3, dir: 'h', len: 2, target: true },
        { id: 'b4', label: 'Beam', r: 0, c: 0, dir: 'h', len: 3 },
        { id: 'b1', label: 'Wall', r: 3, c: 2, dir: 'v', len: 2 },
        { id: 'b3', label: 'Pillar', r: 0, c: 3, dir: 'v', len: 2 },
        { id: 'b6', label: 'Stone', r: 3, c: 0, dir: 'v', len: 2 },
        { id: 'b2', label: 'Rubble', r: 3, c: 3, dir: 'h', len: 2 },
        { id: 'b5', label: 'Sand', r: 4, c: 3, dir: 'h', len: 2 },
      ];
      state.r1Solved = true;
    } else if (roomId === 'room2') {
      state.r2Rots = state.r2Rots.map((d) => Math.ceil(d / 360) * 360);
      state.r2Solved = true;
    } else if (roomId === 'room3') {
      state.r3Mirrors = { m1: '\\', m2: '/', m3: '/', m4: '\\', m5: '/' };
      state.r3Solved = true;
    } else if (roomId === 'room4') {
      state.r4Placed = {
        throne: { r: 0, c: 0, rot: 0 },
        anubis: { r: 0, c: 2, rot: 0 },
        collar: { r: 0, c: 3, rot: 0 },
        chest: { r: 2, c: 0, rot: 0 },
        axle: { r: 3, c: 1, rot: 0 },
      };
      state.r4Solved = true;
    } else if (roomId === 'room5') {
      state.r5Dials = { outer: 4, middle: 4, inner: 4 };
      state.r5Solved = true;
    } else if (roomId === 'room6') {
      state.r6Drums = [...R6_TARGET_DRUMS];
      state.r6Solved = true;
      awardCompletionOnce();
    }
    hintCtrl.markSolved(roomId);
    state.clueOpen = false;
    saveState();
    renderMain();
  }

  /* ── FULL-BLEED VALLEY OF THE KINGS COVER ──────────────────────────────── */
  function renderCoverHTML() {
    return `
      <section class="kv62-hero" aria-label="Candlelight in the Valley opening screen">
        <img class="kv62-hero-bg" src="${ASSETS.valleyCliffs}" alt="Full-screen panoramic view of the sunlit limestone cliffs of the Valley of the Kings in Egypt" />
        <div class="kv62-hero-scrim"></div>
        <div class="kv62-cinema-top">
          <span class="kv62-cinema-badge">HistoryStep Escape Room • 4 November 1922</span>
          <span class="kv62-cinema-badge">British Studio Audio Guided</span>
        </div>
        <div class="kv62-hero-content">
          <span class="kv62-kicker">Valley of the Kings, Luxor • Tomb KV62</span>
          <h1 class="kv62-hero-title">Candlelight in the Valley</h1>
          <p class="kv62-hero-hook">
            Beneath 3,300 years of desert rubble lay a royal staircase resealed by ancient priests. Put on your headphones and step inside six hands-on archaeological rooms — guided by voice from first step to solid gold mask.
          </p>
          <div class="kv62-cover-pills">
            <span class="kv62-pill">6 Tactile Puzzles</span>
            <span class="kv62-pill">Per-Room Audio Guides</span>
            <span class="kv62-pill">Museum Artefacts &amp; 1922–25 Archival Photography</span>
          </div>
          <div class="kv62-hero-actions">
            <button type="button" class="kv62-primary-btn" id="kv62-prologue-btn">Begin 1922 Expedition (Voiced) →</button>
            <button type="button" class="kv62-quiet-btn" id="kv62-start-btn">Jump to Room 1 →</button>
          </div>
          <span class="kv62-hero-caption">Valley of the Kings, Egypt • Authentic archival photography &amp; museum plates</span>
        </div>
      </section>
    `;
  }

  /* ── ROOM 1: SLIDING-BLOCK CLEARANCE ("RUSH HOUR") ─────────────────────── */
  function renderRoom1HTML() {
    const emptyBtns = [];
    for (let r = 0; r < 5; r += 1) {
      for (let c = 0; c < 5; c += 1) {
        emptyBtns.push(
          `<button type="button" class="kv62-rh-cell-btn" data-r1-cell="${r},${c}" style="left:${c * 20}%;top:${r * 20}%;" aria-label="Grid square row ${r + 1}, column ${c + 1}"></button>`,
        );
      }
    }

    const blocksHTML = state.r1Blocks
      .map((b) => {
        const isSel = state.r1Selected === b.id;
        const canMinus = !state.r1Solved && canMoveR1(state.r1Blocks, b.id, -1);
        const canPlus = !state.r1Solved && canMoveR1(state.r1Blocks, b.id, 1);
        const w = b.dir === 'h' ? b.len * 20 : 20;
        const h = b.dir === 'v' ? b.len * 20 : 20;
        const arrows =
          b.dir === 'h'
            ? `<button type="button" class="kv62-rh-arrow is-left" data-r1-move="${b.id}:-1" ${canMinus ? '' : 'disabled'} aria-label="Move ${b.label} left">◀</button>
               <button type="button" class="kv62-rh-arrow is-right" data-r1-move="${b.id}:1" ${canPlus ? '' : 'disabled'} aria-label="Move ${b.label} right">▶</button>`
            : `<button type="button" class="kv62-rh-arrow is-up" data-r1-move="${b.id}:-1" ${canMinus ? '' : 'disabled'} aria-label="Move ${b.label} up">▲</button>
               <button type="button" class="kv62-rh-arrow is-down" data-r1-move="${b.id}:1" ${canPlus ? '' : 'disabled'} aria-label="Move ${b.label} down">▼</button>`;
        return `
          <div class="kv62-rh-block ${b.target ? 'is-target' : ''} ${isSel ? 'is-selected' : ''} ${b.dir === 'v' ? 'is-vertical' : ''}"
               data-r1-block="${b.id}"
               style="left:${b.c * 20}%;top:${b.r * 20}%;width:${w}%;height:${h}%;">
            <div class="kv62-rh-body" role="button" tabindex="0" aria-label="${b.label}">
              <span class="kv62-rh-label">${b.label}</span>
              ${arrows}
            </div>
          </div>
        `;
      })
      .join('');

    const leftHTML = state.r1Solved
      ? `
        <div class="kv62-visual-frame is-panoramic">
          <img src="${ASSETS.valleyCliffs}" alt="Panoramic photograph of the limestone cliffs and valley floor in the Valley of the Kings, Luxor" class="archival-image" />
        </div>
        <div class="kv62-visual-caption">
          <strong>Valley of the Kings (4 Nov 1922):</strong> Clearing old stone huts and rubble finally exposed sixteen rock-cut steps descending to Tutankhamun’s lost doorway.
        </div>
      `
      : `
        <div class="kv62-board-card">
          <div class="kv62-board-meta">
            <span>5×5 Dig Trench • Moves: <strong id="kv62-r1-moves">${state.r1Moves}</strong></span>
            <button type="button" class="kv62-icon-btn" id="kv62-r1-reset">↺ Reset Blocks</button>
          </div>
          <div class="kv62-rh-wrap">
            <div class="kv62-rh-grid" id="kv62-rh-grid">
              ${emptyBtns.join('')}
              ${blocksHTML}
            </div>
            <div class="kv62-rh-exit-tag">STEP<br/>1 →</div>
          </div>
          <div class="kv62-visual-caption">
            <strong>Drag any block</strong> or tap its <strong>◀ ▶ ▲ ▼ arrows</strong>. Stone beams only slide lengthwise.
          </div>
        </div>
      `;

    return `
      <div class="kv62-stage">
        <div class="kv62-visual-col">${leftHTML}</div>
        <div class="kv62-mystery-card">
          <span class="kv62-kicker">Room 1 of 6 • Sliding-Block Puzzle</span>
          <h2 class="kv62-title">The Buried Staircase</h2>
          ${renderAudioGuideHTML('room1')}
          <p class="kv62-story">
            For 3,300 years, rubble and old huts hid the steps to the boy-${renderGlossaryTermHTML('pharaoh', 'An ancient Egyptian king or queen.')} Tutankhamun’s tomb. On 4 November 1922, Egyptian diggers struck the first stone step. Later family oral history credits local water-boy Hussein Abdel Rassoul with spotting it.
          </p>
          <div class="kv62-goal-box">
            <strong>Your Goal:</strong> Slide the stone slabs out of row 3 until the golden <strong>STEP 1</strong> block reaches the right exit gate.
          </div>
          ${
            state.r1Solved
              ? `<div class="kv62-reveal"><strong>Staircase Cleared in ${state.r1Moves} Moves!</strong> Sixteen steps led down to a plastered doorway sealed with royal stamps.</div>
                 ${renderDoorPushHTML('room1')}`
              : ''
          }
          <div id="kv62-clue-slot">${renderClueInnerHTML()}</div>
        </div>
      </div>
    `;
  }

  /* ── ROOM 2: 3×3 SHATTERED SEAL ROTATION ───────────────────────────────── */
  function renderRoom2HTML() {
    const tilesHTML = state.r2Rots
      .map((deg, idx) => {
        const r = Math.floor(idx / 3);
        const c = idx % 3;
        const posX = c * 50;
        const posY = r * 50;
        const isAnchor = idx === 4;
        const edgeCls = [
          r === 0 ? 'edge-t' : '',
          r === 2 ? 'edge-b' : '',
          c === 0 ? 'edge-l' : '',
          c === 2 ? 'edge-r' : '',
        ].join(' ');
        return `
          <button type="button"
                  class="kv62-seal-tile ${edgeCls} ${isAnchor ? 'is-anchor' : ''}"
                  data-r2-tile="${idx}"
                  ${isAnchor || state.r2Solved ? 'disabled' : ''}
                  style="background-image:url('${ASSETS.anubisStatue}');background-size:300% 300%;background-position:${posX}% ${posY}%;transform:rotate(${deg}deg);"
                  aria-label="${isAnchor ? 'Centre anchor tile (fixed upright)' : `Rotate tile ${idx + 1} clockwise`}"></button>
        `;
      })
      .join('');

    return `
      <div class="kv62-stage">
        <div class="kv62-visual-col">
          <div class="kv62-board-card">
            <div class="kv62-board-meta">
              <span>Illustrative Anubis Museum Piece • ${state.r2Solved ? '✓ Restored' : 'Rotate to align'}</span>
              ${!state.r2Solved ? `<button type="button" class="kv62-icon-btn" id="kv62-r2-reset">↺ Scramble</button>` : '<span>✓ Sealed</span>'}
            </div>
            <div class="kv62-seal-grid ${state.r2Solved ? 'is-sealed' : ''}">
              ${tilesHTML}
            </div>
            <div class="kv62-visual-caption">
              ${
                state.r2Solved
                  ? '<strong>Anubis Guardian (Illustrative Late Period/Ptolemaic Bronze):</strong> Museum parallel showing the jackal god Anubis — not the KV62 doorway seal itself.'
                  : '<strong>Tip:</strong> Rotate every tile so the frame and statue line up cleanly! <em>(Illustrative Late Period/Ptolemaic museum bronze parallel, not KV62’s actual clay seal.)</em>'
              }
            </div>
          </div>
        </div>

        <div class="kv62-mystery-card">
          <span class="kv62-kicker">Room 2 of 6 • Reconstruction Puzzle</span>
          <h2 class="kv62-title">The Broken Necropolis Seal</h2>
          ${renderAudioGuideHTML('room2')}
          <p class="kv62-story">
            At the foot of the stairs stood a plastered doorway stamped with the jackal god Anubis. Tomb robbers had entered KV62 <strong>twice in antiquity</strong>, but ${renderGlossaryTermHTML('necropolis', 'A sacred ancient burial city where kings and nobles were laid to rest.')} priests hastily repacked and resealed the door — leaving the inner burial chamber sealed.
          </p>
          <div class="kv62-goal-box">
            <strong>Your Goal:</strong> Rotate the 8 outer tiles around the fixed centre <strong>Anchor</strong> until the full golden frame and Anubis statue snap together upright.
          </div>
          ${
            state.r2Solved
              ? `<div class="kv62-reveal"><strong>Royal Seal Restored!</strong> The doorway belongs to Pharaoh Tutankhamun — ready to open the Antechamber.</div>
                 ${renderDoorPushHTML('room2')}`
              : ''
          }
          <div id="kv62-clue-slot">${renderClueInnerHTML()}</div>
        </div>
      </div>
    `;
  }

  /* ── ROOM 3: 5×4 MIRROR & SUNLIGHT BEAM ────────────────────────────────── */
  function renderRoom3HTML() {
    const { segs, hitMirrors, hitTarget } = traceMirrorBeam(state.r3Mirrors);
    const mirrorByCoord = new Map(R3_MIRROR_COORDS.map((m) => [`${m.r},${m.c}`, m]));

    let cellsHTML = '';
    for (let r = 0; r < R3_ROWS; r += 1) {
      for (let c = 0; c < R3_COLS; c += 1) {
        const k = `${r},${c}`;
        const isWall = R3_WALLS.has(k);
        const obstacle = R3_OBSTACLES[k];
        const isSource = r === 0 && c === 0;
        const isTarget = r === 1 && c === 4;
        const mir = mirrorByCoord.get(k);
        const cellSegs = segs.get(k) || new Set();
        const beamHTML = [...cellSegs].map((s) => `<div class="kv62-beam seg-${s}"></div>`).join('');

        let cls = 'kv62-mcell';
        if (isWall) cls += ' is-wall';
        if (obstacle) cls += ' is-obstacle';
        if (isSource) cls += ' is-source';
        if (isTarget) cls += ` is-target ${hitTarget ? 'is-lit' : ''}`;

        let inner = beamHTML;
        if (isSource) inner += `<span class="kv62-mcell-tag">☀<br/>Valley Sun</span>`;
        else if (isTarget) inner += `<span class="kv62-mcell-tag">${hitTarget ? '✓ LIT!' : '🚪'}<br/>Burial Door</span>`;
        else if (obstacle) inner += `<span class="kv62-mcell-tag">${obstacle}</span>`;
        else if (mir) {
          const ang = state.r3Mirrors[mir.id];
          inner += `<button type="button"
                            class="kv62-mirror-btn ${hitMirrors.has(mir.id) ? 'is-hit' : ''}"
                            data-r3-mirror="${mir.id}"
                            ${state.r3Solved ? 'disabled' : ''}
                            aria-label="Rotate brass mirror ${mir.id.toUpperCase()} (currently ${ang})">
                      <span class="kv62-mirror-bar ${ang === '/' ? 'is-slash' : 'is-backslash'}"></span>
                    </button>`;
        } else if (R3_LABELS[k]) {
          inner += `<span class="kv62-mcell-tag">${R3_LABELS[k]}</span>`;
        }
        cellsHTML += `<div class="${cls}">${inner}</div>`;
      }
    }

    const leftHTML = state.r3Solved
      ? `
        <div class="kv62-board-card">
          <div class="kv62-dual-plates">
            <figure>
              <img src="${ASSETS.goldenThrone}" alt="Tutankhamun's golden throne inlaid with silver and glass" class="archival-image" />
              <figcaption>Golden Throne (Antechamber)</figcaption>
            </figure>
            <figure>
              <img src="${ASSETS.chariotChest}" alt="Painted wooden chest depicting Tutankhamun in his chariot" class="archival-image" />
              <figcaption>Painted Chariot Chest</figcaption>
            </figure>
          </div>
          <div class="kv62-visual-caption">
            <strong>“Yes, Wonderful Things!” (26 Nov 1922):</strong> Photographer Harry Burton bounced cool sunlight with mirrors — alongside bright electric lamps from a valley generator — to photograph the fragile ${renderGlossaryTermHTML('gilded', 'Covered in a very thin layer of real gold leaf.')} finds safely!
          </div>
        </div>
      `
      : `
        <div class="kv62-board-card">
          <div class="kv62-board-meta">
            <span>KV62 Top-Down Floor Plan • Mirrors: <strong>5</strong></span>
            <span>${hitMirrors.size} lit • ${hitTarget ? 'Door Hit!' : 'Dark'}</span>
          </div>
          <div class="kv62-mirror-grid">${cellsHTML}</div>
          <div class="kv62-visual-caption">
            <strong>Tap any brass mirror</strong> to flip it (<code>/</code> ↔ <code>\\</code>). Avoid the stone walls and stacked <strong>Chariots</strong>!
          </div>
        </div>
      `;

    return `
      <div class="kv62-stage">
        <div class="kv62-visual-col">${leftHTML}</div>
        <div class="kv62-mystery-card">
          <span class="kv62-kicker">Room 3 of 6 • Light-Beam Geometry</span>
          <h2 class="kv62-title">First Light in the Antechamber</h2>
          ${renderAudioGuideHTML('room3')}
          <p class="kv62-story">
            Hot oil lamps threatened to crack the tomb’s delicate gold and paint. Following real 1922 photography methods, you need to bounce cool desert sunlight from the valley stairs down through the dark ${renderGlossaryTermHTML('antechamber', 'The first outer hall inside an Egyptian tomb, before the Burial Chamber.')} to reveal the sealed door between the twin guardians.
          </p>
          <div class="kv62-goal-box">
            <strong>Your Goal:</strong> Flip the five brass mirrors so the golden sunbeam reflects cleanly onto the <strong>Burial Door</strong>.
          </div>
          ${
            state.r3Solved
              ? `<div class="kv62-reveal"><strong>Burial Door Illuminated!</strong> Sunlight revealed the sealed wall flanked by two dark guardian statues.</div>
                 ${renderDoorPushHTML('room3')}`
              : ''
          }
          <div id="kv62-clue-slot">${renderClueInnerHTML()}</div>
        </div>
      </div>
    `;
  }

  /* ── ROOM 4: 4×4 CONSERVATION PACKING CRATE ────────────────────────────── */
  function renderRoom4HTML() {
    const occ = buildR4Occupancy(state.r4Placed);
    const previewCells = new Map();
    if (!state.r4Solved && state.r4Selected && state.r4Hover) {
      const piece = R4_PIECES.find((p) => p.id === state.r4Selected);
      if (piece) {
        const ok = canPlaceR4(piece.id, state.r4Rots[piece.id], state.r4Hover.r, state.r4Hover.c, state.r4Placed);
        rotateShape(piece.base, state.r4Rots[piece.id]).forEach(([dr, dc]) => {
          const rr = state.r4Hover.r + dr;
          const cc = state.r4Hover.c + dc;
          if (rr >= 0 && rr < 4 && cc >= 0 && cc < 4) previewCells.set(`${rr},${cc}`, ok);
        });
      }
    }

    const winCheck = checkR4Win(state.r4Placed);
    const placedCount = Object.keys(state.r4Placed).filter((k) => Boolean(state.r4Placed[k])).length;

    let gridHTML = '';
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        const k = `${r},${c}`;
        const pid = occ.get(k);
        const piece = pid ? R4_PIECES.find((p) => p.id === pid) : null;
        const isStar = r === 0 && c === 3;
        const prev = previewCells.has(k) ? previewCells.get(k) : null;
        const cls = [
          'kv62-crate-cell',
          isStar && !piece ? 'is-star' : '',
          piece ? 'is-filled' : '',
          prev === true ? 'is-preview-ok' : '',
          prev === false ? 'is-preview-bad' : '',
        ].join(' ');
        const style = piece
          ? `border-color:${piece.color};background-image:linear-gradient(rgba(10,12,18,0.28), rgba(10,12,18,0.28)), url('${piece.img}');`
          : '';
        const label = piece
          ? `<span class="kv62-crate-label">${piece.fragile ? '★ ' : ''}${piece.name.split(' ')[0]}</span>`
          : isStar
            ? '<span>★<br/>Fragile</span>'
            : '';
        gridHTML += `<button type="button" class="${cls}" data-r4-cell="${r},${c}" style="${style}" aria-label="Crate cell row ${r + 1}, col ${c + 1}${piece ? ` containing ${piece.name}` : isStar ? ' fragile cushion slot' : ''}">${label}</button>`;
      }
    }

    const trayHTML = R4_PIECES.map((p) => {
      const placed = Boolean(state.r4Placed[p.id]);
      const sel = state.r4Selected === p.id;
      const pts = rotateShape(p.base, state.r4Rots[p.id]);
      const maxR = Math.max(...pts.map((x) => x[0])) + 1;
      const maxC = Math.max(...pts.map((x) => x[1])) + 1;
      const ptSet = new Set(pts.map(([rr, cc]) => `${rr},${cc}`));
      let dots = '';
      for (let rr = 0; rr < maxR; rr += 1) {
        for (let cc = 0; cc < maxC; cc += 1) {
          dots += `<span class="kv62-mini-dot" style="background:${ptSet.has(`${rr},${cc}`) ? p.color : 'transparent'};"></span>`;
        }
      }
      return `
        <button type="button" class="kv62-tray-btn ${sel ? 'is-selected' : ''} ${placed ? 'is-placed' : ''}" data-r4-piece="${p.id}">
          <span class="kv62-mini-shape" style="grid-template-columns:repeat(${maxC},9px);grid-template-rows:repeat(${maxR},9px);">${dots}</span>
          <span class="kv62-tray-info">
            <span class="kv62-tray-name">${p.name} ${placed ? '✓' : ''}</span>
            <span class="kv62-tray-sub">${p.sub}</span>
          </span>
        </button>
      `;
    }).join('');

    const leftHTML = state.r4Solved
      ? `
        <div class="kv62-visual-frame">
          <img src="${ASSETS.carterShrine}" alt="Harry Burton 1923 photograph of Howard Carter opening the golden Burial Chamber shrine inside KV62" class="archival-image" />
        </div>
        <div class="kv62-visual-caption">
          <strong>Inside KV62 Burial Chamber (1923):</strong> Harry Burton’s famous photo shows Howard Carter opening the golden shrine door. Chemist Alfred Lucas treated wood with melted ${renderGlossaryTermHTML('resin', 'A sticky plant tree-sap used in ancient times as glue or varnish.')} and wax in Tomb 15 before packing over 5,000 finds for Cairo.
        </div>
      `
      : `
        <div class="kv62-board-card">
          <div class="kv62-board-meta">
            <span>Cairo Museum Crate • Packed: <strong>${placedCount} / 5</strong></span>
            <span>★ = Cushion Slot</span>
          </div>
          <div class="kv62-crate-grid" id="kv62-crate-grid">${gridHTML}</div>
          <div class="kv62-action-row" style="justify-content:center;">
            <button type="button" class="kv62-quiet-btn" id="kv62-r4-rotate" ${state.r4Selected ? '' : 'disabled'}>↻ Rotate 90°${state.r4Selected ? ` (${(state.r4Rots[state.r4Selected] || 0) * 90}°)` : ''}</button>
            <button type="button" class="kv62-quiet-btn" id="kv62-r4-clear">↺ Clear Crate</button>
          </div>
        </div>
      `;

    return `
      <div class="kv62-stage">
        <div class="kv62-visual-col">${leftHTML}</div>
        <div class="kv62-mystery-card">
          <span class="kv62-kicker">Room 4 of 6 • Spatial Packing Puzzle</span>
          <h2 class="kv62-title">The Cairo Conservation Crate</h2>
          ${renderAudioGuideHTML('room4')}
          <p class="kv62-story">
            Every delicate artefact had to travel safely to Cairo Museum without bumping or crushing its neighbours. Pick a find below, rotate it to fit, then tap a crate square to pack it (tap any packed piece to lift it back out).
          </p>
          <div class="kv62-goal-box">
            <strong>Your Goal:</strong> Pack all <strong>5 finds</strong> into the 4×4 crate with zero gaps — and make sure the fragile <strong>Floral Collar</strong> rests on the <strong>★ cushion slot</strong>.
          </div>
          ${!state.r4Solved ? `<div class="kv62-tray">${trayHTML}</div>` : ''}
          ${
            !state.r4Solved && winCheck.almost
              ? `<div class="kv62-status-note">So close! Every slot is full — swap the pieces so the fragile <strong>Floral Collar</strong> covers the <strong>★ cushion corner</strong>.</div>`
              : ''
          }
          ${
            state.r4Solved
              ? `<div class="kv62-reveal"><strong>Crate Sealed Safely!</strong> Ten years of careful ${renderGlossaryTermHTML('conservation', 'Careful science to record and protect old finds so they do not crumble.')} saved Tutankhamun’s story intact.</div>
                 ${renderDoorPushHTML('room4')}`
              : ''
          }
          <div id="kv62-clue-slot">${renderClueInnerHTML()}</div>
        </div>
      </div>
    `;
  }

  /* ── ROOM 5: COUPLED CONCENTRIC SHRINE DIALS ────────────────────────────── */
  function renderRoom5HTML() {
    const oAligned = state.r5Dials.outer % 4 === 0;
    const mAligned = state.r5Dials.middle % 4 === 0;
    const iAligned = state.r5Dials.inner % 4 === 0;
    const dirs = ['N', 'E', 'S', 'W'];
    const oDir = dirs[((state.r5Dials.outer % 4) + 4) % 4];
    const mDir = dirs[((state.r5Dials.middle % 4) + 4) % 4];
    const iDir = dirs[((state.r5Dials.inner % 4) + 4) % 4];

    const ringMarks = `
      <span class="kv62-ring-mark m-n">N</span>
      <span class="kv62-ring-mark m-e">E</span>
      <span class="kv62-ring-mark m-s">S</span>
      <span class="kv62-ring-mark m-w">W</span>
    `;

    const leftHTML = state.r5Solved
      ? `
        <div class="kv62-visual-frame">
          <img src="${ASSETS.gildedCoffin}" alt="Illustrative museum gilded wooden ancient Egyptian anthropoid mummy coffin" class="archival-image" />
        </div>
        <div class="kv62-visual-caption">
          <strong>Nested Coffins (Illustrative Museum Coffin):</strong> Inside KV62’s four giant gilded shrines and red stone ${renderGlossaryTermHTML('sarcophagus', 'A large carved stone coffin that held wooden coffins inside.')} lay three nested coffins — the innermost made of 110 kg solid gold. <em>(Photo shows a parallel gilded museum coffin.)</em>
        </div>
      `
      : `
        <div class="kv62-board-card">
          <div class="kv62-board-meta">
            <span>Burial Chamber • 3 Concentric Shrine Lock Rings</span>
            <span>Readout: Outer ${oDir} • Mid ${mDir} • Inner ${iDir}</span>
          </div>
          <div class="kv62-dial-stage">
            <div class="kv62-dial-sightline">▲ NORTH</div>
            <div class="kv62-dial-beam"></div>
            <div class="kv62-ring is-outer ${oAligned ? 'is-aligned' : ''}" style="transform:rotate(${state.r5Dials.outer * 90}deg);">${ringMarks}</div>
            <div class="kv62-ring is-middle ${mAligned ? 'is-aligned' : ''}" style="transform:rotate(${state.r5Dials.middle * 90}deg);">${ringMarks}</div>
            <div class="kv62-ring is-inner ${iAligned ? 'is-aligned' : ''}" style="transform:rotate(${state.r5Dials.inner * 90}deg);">${ringMarks}</div>
            <div class="kv62-dial-core">Stone<br/>Sarcophagus</div>
          </div>
          <div class="kv62-visual-caption">
            <strong>Ancient Carpenter Marks:</strong> Turning an inner ring pulls the ring beside it. Align all three <strong>N</strong> tabs straight up under <strong>▲ NORTH</strong>.
          </div>
        </div>
      `;

    return `
      <div class="kv62-stage">
        <div class="kv62-visual-col">${leftHTML}</div>
        <div class="kv62-mystery-card">
          <span class="kv62-kicker">Room 5 of 6 • Coupled Mechanical Lock</span>
          <h2 class="kv62-title">Three Shrine Locks</h2>
          ${renderAudioGuideHTML('room5')}
          <p class="kv62-story">
            Inside the Burial Chamber, Tutankhamun’s <strong>four gilded shrines</strong> sat nested like giant wooden boxes — built so tightly Carter had to decode the ancient carpenters’ compass marks (<em>North, South, East, West</em>) to slide the panels apart safely.
          </p>
          <div class="kv62-goal-box">
            <strong>Your Goal:</strong> Turn the <strong>3 concentric carpenter-mark rings</strong> until <strong>Outer</strong>, <strong>Middle</strong>, and <strong>Inner</strong> all point <strong>N</strong> straight up at the golden arrow.
          </div>
          ${
            !state.r5Solved
              ? `<div class="kv62-dial-btns">
                   <button type="button" class="kv62-dial-btn" data-r5-turn="inner">
                     <span>↻ Turn Inner Ring</span>
                     <small>moves Inner + Middle</small>
                   </button>
                   <button type="button" class="kv62-dial-btn" data-r5-turn="middle">
                     <span>↻ Turn Middle Ring</span>
                     <small>moves Middle + Outer</small>
                   </button>
                   <button type="button" class="kv62-dial-btn" data-r5-turn="outer">
                     <span>↻ Turn Outer Ring</span>
                     <small>moves Outer only</small>
                   </button>
                   <button type="button" class="kv62-quiet-btn" id="kv62-r5-reset">↺ Reset Dials</button>
                 </div>`
              : `<div class="kv62-reveal"><strong>All Three Shrine Locks Aligned!</strong> The gilded panels slide free, revealing the heavy red stone sarcophagus.</div>
                 ${renderDoorPushHTML('room5')}`
          }
          <div id="kv62-clue-slot">${renderClueInnerHTML()}</div>
        </div>
      </div>
    `;
  }

  /* ── ROOM 6: COMPARATIVE CIPHER + CARTOUCHE CRYPTEX ─────────────────────── */
  function renderRoom6HTML() {
    const cooling = cooldown.isCoolingDown();
    const slotNames = ['TUT', 'ANKH', 'AMUN'];

    const leftHTML = state.r6Solved
      ? `
        <div class="kv62-visual-frame">
          <img src="${ASSETS.deathMask}" alt="Solid gold funerary mask of Pharaoh Tutankhamun inlaid with blue glass and lapis lazuli" class="archival-image" />
        </div>
        <div class="kv62-visual-caption">
          <strong>The 10.23 kg Solid Gold Mask (Cairo Museum):</strong> Crafted from gold and ${renderGlossaryTermHTML('lapis lazuli', 'A rare deep-blue precious stone prized by ancient Egyptian kings.')} to protect Tutankhamun — “Living Image of Amun” — in the afterlife.
        </div>
      `
      : `
        <div class="kv62-board-card">
          <div class="kv62-board-meta">
            <span>Classroom Symbol-Deduction Cipher (Inspired by the Rosetta Stone)</span>
          </div>
          <div class="kv62-cipher-stone">
            <div style="font-size:0.74rem;font-weight:700;color:#fbbf24;margin-bottom:6px;border:1px solid rgba(251,191,36,0.35);border-radius:6px;padding:5px 8px;background:rgba(251,191,36,0.08);">
              Classroom Teaching Symbols — Modern icons modelling how scholars compare ${renderGlossaryTermHTML('hieroglyphs', 'Ancient Egyptian picture-and-sound writing carved into stone and painted on tombs.')}. (Real Egyptian cartouches wrote <em>Amun</em> first out of respect.)
            </div>
            <div class="kv62-cipher-row">
              <span class="kv62-cipher-word">AMUN-HOTEP</span>
              <span class="kv62-cipher-glyphs">
                <span class="kv62-glyph-chip">🪶 Reed-Plume</span>
                <span class="kv62-glyph-chip">🏺 Offering-Mat</span>
              </span>
            </div>
            <div class="kv62-cipher-row">
              <span class="kv62-cipher-word">ANKH-ES-EN-AMUN</span>
              <span class="kv62-cipher-glyphs">
                <span class="kv62-glyph-chip">☥ Loop-Cross</span>
                <span class="kv62-glyph-chip">👁 Sacred-Eye</span>
                <span class="kv62-glyph-chip">🪶 Reed-Plume</span>
              </span>
            </div>
            <div class="kv62-cipher-row">
              <span class="kv62-cipher-word">TUT-ANKH-ATEN</span>
              <span class="kv62-cipher-glyphs">
                <span class="kv62-glyph-chip">🐍 Solar-Cobra</span>
                <span class="kv62-glyph-chip">☥ Loop-Cross</span>
                <span class="kv62-glyph-chip">☀ Sun-Disc</span>
              </span>
            </div>
            <div class="kv62-cipher-ref-photo">
              <img src="${ASSETS.rosetta}" alt="The Rosetta Stone showing three ancient scripts" />
              <span><strong>How historians crack dead scripts:</strong> Just like the Rosetta Stone, compare repeated symbols across known royal names! <em>(Clue: Aten = the Sun Disc.)</em></span>
            </div>
          </div>
        </div>
      `;

    const drumsHTML = state.r6Drums
      .map((gIdx, dIdx) => {
        const g = R6_GLYPHS[gIdx];
        return `
          <div class="kv62-drum" data-r6-drum="${dIdx}">
            <span class="kv62-drum-slot-label">${slotNames[dIdx]}</span>
            <button type="button" class="kv62-drum-btn" data-r6-step="${dIdx}:-1" ${state.r6Solved ? 'disabled' : ''} aria-label="Previous glyph for ${slotNames[dIdx]}">▲</button>
            <div class="kv62-drum-face">
              <span class="kv62-drum-emoji">${g.emoji}</span>
              <span class="kv62-drum-name">${g.name}</span>
            </div>
            <button type="button" class="kv62-drum-btn" data-r6-step="${dIdx}:1" ${state.r6Solved ? 'disabled' : ''} aria-label="Next glyph for ${slotNames[dIdx]}">▼</button>
          </div>
        `;
      })
      .join('');

    return `
      <div class="kv62-stage">
        <div class="kv62-visual-col">${leftHTML}</div>
        <div class="kv62-mystery-card">
          <span class="kv62-kicker">Room 6 of 6 • Symbol Cipher &amp; Cryptex</span>
          <h2 class="kv62-title">The Royal Cartouche Cryptex</h2>
          ${renderAudioGuideHTML('room6')}
          <p class="kv62-story">
            Inside the final gold coffin lay a carved oval ${renderGlossaryTermHTML('cartouche', 'A rope ring carved around a pharaoh’s sacred royal name.')} sealing the young king’s name: <strong>TUT — ANKH — AMUN</strong> (<em>“Living Image of Amun”</em>).
          </p>
          <div class="kv62-goal-box">
            <strong>Your Goal:</strong> Cross-reference the three carved names on the left stone, dial the matching glyphs into the three drums, and press <strong>Unlatch Inner Coffin</strong>.
          </div>
          <div class="kv62-cryptex">${drumsHTML}</div>
          <div id="kv62-cooldown-slot" class="kv62-cooldown-slot"></div>
          ${
            !state.r6Solved
              ? `<button type="button" class="kv62-primary-btn" id="kv62-r6-submit" ${cooling ? 'disabled' : ''}>Unlatch Inner Coffin</button>`
              : `<div class="kv62-reveal"><strong>Tomb KV62 Unlocked!</strong> You cracked all six puzzles and revealed Tutankhamun’s 10.23 kg solid gold mask!</div>
                 ${renderDoorPushHTML('room6')}
                 <div class="kv62-action-row">
                   <button type="button" class="kv62-quiet-btn" data-kv62-go="debrief" data-kv62-continue="debrief">Open Field Report Directly →</button>
                 </div>`
          }
          <div id="kv62-clue-slot">${renderClueInnerHTML()}</div>
        </div>
      </div>
    `;
  }

  /* ── 4-STEP KS2 FIELD REPORT (DEBRIEF) ──────────────────────────────────── */
  function renderDebriefHTML() {
    const html = renderAutomatedSelfDebriefHTML({
      title: 'Tomb KV62 Excavation Record',
      stageMode: 'ks2',
      telemetry: hintCtrl.getTelemetrySummary(),
      evidenceLocker: [
        {
          stageLabel: 'Room 1 • Buried Staircase',
          substantive: 'Stone rubble and workmen’s huts buried KV62’s sixteen steps for 3,300 years.',
          disciplinary: 'Physical site clues explain why buried tombs survive better than exposed ones.',
        },
        {
          stageLabel: 'Room 2 • Broken Necropolis Seal',
          substantive: 'KV62 was broken into twice in antiquity, then repacked and resealed with royal Anubis stamps.',
          disciplinary: 'Reconstructing damaged clues helps verify what really happened at a site.',
        },
        {
          stageLabel: 'Room 3 • Sunlight Mirrors',
          substantive: 'Harry Burton reflected desert sunlight with mirrors alongside electric lamps to protect delicate tomb paint.',
          disciplinary: 'Evidence recording protects the fragile past instead of damaging it.',
        },
        {
          stageLabel: 'Room 4 • Conservation Crate',
          substantive: 'Teams packed 5,000+ objects safely for Cairo Museum across ten patient years.',
          disciplinary: 'Fragile finds (like flowers and cloth) require careful handling and planning.',
        },
        {
          stageLabel: 'Room 5 • Three Shrine Locks',
          substantive: 'Ancient carpenters left compass marks so four gilded shrines fit inside one room.',
          disciplinary: 'Reading construction marks reveals how skilled ancient makers worked.',
        },
        {
          stageLabel: 'Room 6 • Royal Cartouche',
          substantive: 'Tutankhamun means “Living Image of Amun”, inscribed across the 10.23 kg gold mask.',
          disciplinary: 'Comparing repeated signs in known names unlocks unfamiliar ancient scripts.',
        },
      ],
      beyondTheRoom:
        'Howard Carter often gets all the fame in older books, yet skilled Egyptian workers — including foreman Ahmed Gerigar and, in later Abdel Rassoul family oral history, water-boy Hussein — did much of the digging and careful lifting.',
      coldTransfer: {
        type: 'rank_justify',
        prompt: 'Why was taking ten years to clear Tomb KV62 better than emptying it in one weekend?',
        options: [
          {
            value: 'science',
            label: 'Photos, mirrors, records, and careful packing saved fragile finds and showed where each object belonged.',
          },
          {
            value: 'gold',
            label: 'It made the solid gold mask grow heavier inside the dark stone chamber.',
          },
        ],
        modelAnswer:
          'Careful photos, mirrors, records, and padded packing protected fragile 3,300-year-old objects so historians could learn how Tutankhamun lived and ruled.',
        selfCheckPrompts: [
          'Did you explain how careful recording protects clues about where objects lay?',
          'Did you mention protecting fragile items like wood, flowers, or painted cloth?',
        ],
      },
      revisionCard: {
        facts: [
          '4 Nov 1922: Egyptian diggers (credited in later family oral history to water-boy Hussein Abdel Rassoul) uncovered KV62’s buried steps.',
          'Thieves entered twice in antiquity, but priests resealed the tomb — leaving the inner burial chamber sealed.',
          'Harry Burton used sunlight mirrors and electric lamps to photograph finds safely.',
          'Four gilded shrines and three coffins guarded the 10.23 kg solid gold mask.',
          'Tutankhamun means “Living Image of Amun”.',
        ],
        disciplinaryRule: 'Good historians compare clues carefully and protect primary evidence before moving it.',
      },
      verificationPhrase:
        state.r1Solved && state.r2Solved && state.r3Solved && state.r4Solved && state.r5Solved && state.r6Solved
          ? VERIFICATION_PHRASE
          : '',
      unitBridge: {
        unitId: UNIT_ID,
        unitLabel: 'KS2 Ancient Egypt',
        quizLabel: 'Play Ancient Egypt Quiz',
      },
      savedResponse: state.debriefResponse,
      selectedChoice: state.debriefChoice,
      submitted: state.debriefSubmitted,
      selfChecks: state.debriefChecks,
    });

    return `
      <div class="kv62-debrief-wrap">
        ${html}
        <div class="kv62-debrief-actions">
          <button type="button" class="kv62-primary-btn" data-kv62-go="epilogue">🎬 Watch 60s Voiced Ending</button>
          <button type="button" class="kv62-quiet-btn" id="kv62-replay-btn">↺ Play Again</button>
        </div>
      </div>
    `;
  }

  function renderCinemaHTML(kind) {
    const slides = kind === 'prologue' ? PROLOGUE : EPILOGUE;
    const idx = Math.min(state.cinemaIdx, slides.length - 1);
    const s = slides[idx];
    const isLast = idx >= slides.length - 1;
    const isMaskSlide = s.img === ASSETS.deathMask;
    return `
      <section class="kv62-cinema-full" aria-label="${kind === 'prologue' ? 'Opening cinematic' : 'Final reveal cinematic'}">
        <img class="kv62-hero-bg ${isMaskSlide ? 'is-contain-glow' : ''}" src="${s.img}" alt="${s.alt}" />
        <div class="kv62-hero-scrim"></div>
        <div class="kv62-cinema-top">
          <span class="kv62-cinema-badge">${kind === 'prologue' ? 'Opening Cinema' : 'Final Reveal'} • Scene ${idx + 1} of ${slides.length}</span>
          <div class="kv62-cinema-dots">
            ${slides
              .map(
                (_, i) =>
                  `<button type="button" class="kv62-cinema-dot ${i === idx ? 'is-active' : ''}" data-kv62-cinema-dot="${i}" aria-label="Scene ${i + 1}"></button>`,
              )
              .join('')}
          </div>
        </div>
        <div class="kv62-cinema-overlay">
          <span class="kv62-kicker">${s.credit}</span>
          <h1 class="kv62-hero-title">${s.heading}</h1>
          <p class="kv62-hero-hook">${s.narration}</p>
          <div class="kv62-hero-actions">
            ${
              !isLast
                ? `<button type="button" class="kv62-primary-btn" id="kv62-cinema-next">Next Scene →</button>`
                : kind === 'prologue'
                  ? `<button type="button" class="kv62-primary-btn" data-kv62-go="room1">Enter Room 1 →</button>`
                  : `<button type="button" class="kv62-primary-btn" data-kv62-go="debrief">Open Excavation Record →</button>`
            }
            <button type="button" class="kv62-quiet-btn" id="kv62-cinema-replay">🔊 Replay Narration</button>
            <button type="button" class="kv62-quiet-btn" id="kv62-cinema-pause">${state.autoPushPaused ? '▶ Resume Auto-Advance' : '⏸ Pause Auto-Advance'}</button>
            ${kind === 'prologue' ? `<button type="button" class="kv62-quiet-btn" data-kv62-go="room1">Skip to Room 1 →</button>` : ''}
          </div>
          <span class="kv62-hero-caption">${s.caption}</span>
        </div>
      </section>
    `;
  }

  function renderMain() {
    if (unmounted || !shellEl) return;
    let bodyHTML = '';
    if (state.step === 'cover') bodyHTML = renderCoverHTML();
    else if (state.step === 'prologue') bodyHTML = renderCinemaHTML('prologue');
    else if (state.step === 'epilogue') bodyHTML = renderCinemaHTML('epilogue');
    else if (state.step === 'room1') bodyHTML = renderRoom1HTML();
    else if (state.step === 'room2') bodyHTML = renderRoom2HTML();
    else if (state.step === 'room3') bodyHTML = renderRoom3HTML();
    else if (state.step === 'room4') bodyHTML = renderRoom4HTML();
    else if (state.step === 'room5') bodyHTML = renderRoom5HTML();
    else if (state.step === 'room6') bodyHTML = renderRoom6HTML();
    else bodyHTML = renderDebriefHTML();

    const barSlot = shellEl.querySelector('#kv62-bar-slot');
    const bodySlot = shellEl.querySelector('#kv62-body-slot');
    if (barSlot) barSlot.innerHTML = renderBarHTML();
    if (bodySlot) bodySlot.innerHTML = bodyHTML;
    updateCooldownSlotOnly();
  }

  function attemptR1Move(id, delta) {
    if (state.r1Solved) return false;
    if (!canMoveR1(state.r1Blocks, id, delta)) return false;
    const b = state.r1Blocks.find((x) => x.id === id);
    if (b.dir === 'h') b.c += delta;
    else b.r += delta;
    state.r1Moves += 1;
    state.r1Selected = id;
    const stairs = state.r1Blocks.find((x) => x.id === 'stairs');
    if (stairs && stairs.c === 3) {
      state.r1Solved = true;
      hintCtrl.markSolved('room1');
      sfx.ok();
      triggerRoomPush('room1');
    } else {
      sfx.slide();
    }
    saveState();
    renderMain();
    return true;
  }

  stageEl.innerHTML = `
    <div class="kv62-shell ${embeddedInArcade ? 'is-embedded' : ''}">
      <div id="kv62-bar-slot"></div>
      <div id="kv62-body-slot"></div>
    </div>
  `;
  shellEl = stageEl.querySelector('.kv62-shell');
  cinemaVoice.bindHost(shellEl);

  bindEscapeA11yDelegation(shellEl, {});
  bindAutomatedSelfDebrief(shellEl, {
    onSubmitColdTransfer: ({ responseText, selectedChoice }) => {
      state.debriefResponse = responseText;
      state.debriefChoice = selectedChoice;
      state.debriefSubmitted = true;
      saveState();
      renderMain();
    },
    onToggleSelfCheck: (idx, checked) => {
      if (idx >= 0 && idx < 2) {
        state.debriefChecks[idx] = checked;
        saveState();
      }
    },
    buildRevisionCardText: () =>
      [
        'Candlelight in the Valley — Tomb KV62 Field Report',
        '4 Nov 1922: Egyptian diggers (later family oral history credits water-boy Hussein Abdel Rassoul) uncovered KV62’s buried steps.',
        'Thieves entered twice in antiquity, but priests resealed the royal doorway.',
        'Harry Burton used sunlight mirrors and electric lamps to light and photograph finds safely.',
        'Four gilded shrines and three coffins guarded the 10.23 kg solid gold mask.',
        'Tutankhamun means “Living Image of Amun”.',
        `Verification Phrase: ${state.r1Solved && state.r2Solved && state.r3Solved && state.r4Solved && state.r5Solved && state.r6Solved ? VERIFICATION_PHRASE : '(Complete all 6 rooms to unlock)'}`,
      ].join('\n'),
  });

  // Pointer drag support for Room 1 Rush Hour blocks
  let r1Drag = null;
  const onPointerDown = (e) => {
    ambience.unlock();
    const blkEl = e.target.closest?.('[data-r1-block]');
    if (!blkEl || e.target.closest('[data-r1-move]') || state.r1Solved) return;
    const id = blkEl.getAttribute('data-r1-block');
    const blk = state.r1Blocks.find((x) => x.id === id);
    if (!blk) return;
    state.r1Selected = id;
    r1Drag = { id, dir: blk.dir, startX: e.clientX, startY: e.clientY, moved: false };
    try {
      blkEl.setPointerCapture?.(e.pointerId);
    } catch (_) {}
  };

  const onPointerMove = (e) => {
    // Room 1 dragging
    if (r1Drag && !state.r1Solved) {
      const grid = shellEl.querySelector('#kv62-rh-grid');
      const cellPx = grid ? Math.max(32, grid.getBoundingClientRect().width / 5) : 56;
      const diff = r1Drag.dir === 'h' ? e.clientX - r1Drag.startX : e.clientY - r1Drag.startY;
      if (Math.abs(diff) >= cellPx * 0.55) {
        const dirStep = diff > 0 ? 1 : -1;
        if (attemptR1Move(r1Drag.id, dirStep)) {
          r1Drag.startX = e.clientX;
          r1Drag.startY = e.clientY;
          r1Drag.moved = true;
        }
      }
      return;
    }

    // Room 4 hover preview
    if (state.step === 'room4' && !state.r4Solved && state.r4Selected) {
      const cell = e.target.closest?.('[data-r4-cell]');
      if (cell) {
        const [r, c] = cell.getAttribute('data-r4-cell').split(',').map(Number);
        if (!state.r4Hover || state.r4Hover.r !== r || state.r4Hover.c !== c) {
          state.r4Hover = { r, c };
          const grid = shellEl.querySelector('#kv62-crate-grid');
          if (grid) {
            const p = R4_PIECES.find((x) => x.id === state.r4Selected);
            const ok = p ? canPlaceR4(p.id, state.r4Rots[p.id], r, c, state.r4Placed) : false;
            const prevSet = new Set(
              p ? rotateShape(p.base, state.r4Rots[p.id]).map(([dr, dc]) => `${r + dr},${c + dc}`) : [],
            );
            grid.querySelectorAll('[data-r4-cell]').forEach((btn) => {
              const ck = btn.getAttribute('data-r4-cell');
              btn.classList.toggle('is-preview-ok', prevSet.has(ck) && ok);
              btn.classList.toggle('is-preview-bad', prevSet.has(ck) && !ok);
            });
          }
        }
      }
    }
  };

  const onPointerUp = () => {
    r1Drag = null;
  };

  const onClick = (e) => {
    ambience.unlock();
    const t = e.target;

    if (t.closest('[data-kv62-cancel-push]')) {
      clearAutoPush();
      renderMain();
      return;
    }
    if (t.closest('#kv62-cinema-pause')) {
      state.autoPushPaused = !state.autoPushPaused;
      if (state.autoPushPaused) clearAutoPush();
      renderMain();
      return;
    }

    if (t.closest('#kv62-start-btn')) {
      sfx.click();
      goToStep('room1');
      return;
    }
    if (t.closest('#kv62-prologue-btn')) {
      sfx.click();
      goToStep('prologue');
      return;
    }
    if (t.closest('#kv62-sound-btn')) {
      sfx.toggleMute();
      cinemaVoice.setMuted(sfx.muted);
      ambience.setMuted(sfx.muted);
      if (sfx.muted) {
        activeGuideRoom = '';
        ambience.setDucked(false);
      } else {
        ambience.setScene(SCENE_BY_STEP[state.step] ?? null);
      }
      renderMain();
      return;
    }
    const audioGuideBtn = t.closest('[data-kv62-room-audio]');
    if (audioGuideBtn) {
      const rid = audioGuideBtn.getAttribute('data-kv62-room-audio');
      if (activeGuideRoom === rid) {
        stopGuideAudio();
      } else {
        if (sfx.muted) {
          sfx.toggleMute();
          cinemaVoice.setMuted(false);
        }
        playGuideAudio(rid);
      }
      return;
    }
    if (t.closest('#kv62-restart-btn') || t.closest('#kv62-replay-btn')) {
      sfx.click();
      resetRoom();
      return;
    }

    const goBtn = t.closest('[data-kv62-go]');
    if (goBtn && !goBtn.disabled) {
      sfx.click();
      goToStep(goBtn.getAttribute('data-kv62-go'));
      return;
    }

    if (t.closest('#kv62-cinema-next')) {
      clearAutoPush();
      const kind = state.step === 'epilogue' ? 'epilogue' : 'prologue';
      const slides = kind === 'prologue' ? PROLOGUE : EPILOGUE;
      if (state.cinemaIdx < slides.length - 1) {
        state.cinemaIdx += 1;
        renderMain();
        playCinemaClip(kind, state.cinemaIdx);
      }
      return;
    }
    if (t.closest('#kv62-cinema-replay')) {
      clearAutoPush();
      const kind = state.step === 'epilogue' ? 'epilogue' : 'prologue';
      playCinemaClip(kind, state.cinemaIdx);
      return;
    }
    const dotBtn = t.closest('[data-kv62-cinema-dot]');
    if (dotBtn) {
      clearAutoPush();
      const kind = state.step === 'epilogue' ? 'epilogue' : 'prologue';
      state.cinemaIdx = Number(dotBtn.getAttribute('data-kv62-cinema-dot')) || 0;
      renderMain();
      playCinemaClip(kind, state.cinemaIdx);
      return;
    }

    // Collapsed clue drawer + 3-tier hints + Tier 3 bypass
    if (t.closest('[data-kv62-toggle-clue]')) {
      sfx.click();
      state.clueOpen = !state.clueOpen;
      state.clueNudged = false;
      updateClueSlotOnly();
      return;
    }
    const hintBtn = t.closest('[data-hh-hint-reveal]');
    if (hintBtn) {
      const sid = hintBtn.getAttribute('data-hh-hint-reveal');
      if (sid && HINT_CONFIG[sid]) {
        sfx.click();
        hintCtrl.revealNextTier(sid);
        saveState();
        updateClueSlotOnly();
      }
      return;
    }
    const guidedBtn = t.closest('[data-hh-guided-unlock]');
    if (guidedBtn) {
      const sid = guidedBtn.getAttribute('data-hh-guided-unlock');
      if (sid && HINT_CONFIG[sid]) applyGuidedUnlock(sid);
      return;
    }

    // Room 1 Rush Hour controls
    if (t.closest('#kv62-r1-reset')) {
      sfx.click();
      state.r1Blocks = cloneR1Blocks();
      state.r1Moves = 0;
      state.r1Selected = 'b4';
      state.r1Solved = false;
      saveState();
      renderMain();
      return;
    }
    const r1Move = t.closest('[data-r1-move]');
    if (r1Move && !r1Move.disabled) {
      const [id, dStr] = r1Move.getAttribute('data-r1-move').split(':');
      attemptR1Move(id, Number(dStr));
      return;
    }
    const r1Cell = t.closest('[data-r1-cell]');
    if (r1Cell && !state.r1Solved && state.r1Selected) {
      const [cr, cc] = r1Cell.getAttribute('data-r1-cell').split(',').map(Number);
      const b = state.r1Blocks.find((x) => x.id === state.r1Selected);
      if (b) {
        if (b.dir === 'h' && cr === b.r) {
          if (cc === b.c - 1) attemptR1Move(b.id, -1);
          else if (cc === b.c + b.len) attemptR1Move(b.id, 1);
        } else if (b.dir === 'v' && cc === b.c) {
          if (cr === b.r - 1) attemptR1Move(b.id, -1);
          else if (cr === b.r + b.len) attemptR1Move(b.id, 1);
        }
      }
      return;
    }
    const r1Blk = t.closest('[data-r1-block]');
    if (r1Blk && !state.r1Solved) {
      state.r1Selected = r1Blk.getAttribute('data-r1-block');
      sfx.click();
      saveState();
      renderMain();
      return;
    }

    // Room 2 Shattered Seal rotation
    if (t.closest('#kv62-r2-reset')) {
      sfx.click();
      state.r2Rots = [...R2_INIT_ROTS];
      state.r2Solved = false;
      saveState();
      renderMain();
      return;
    }
    const r2Tile = t.closest('[data-r2-tile]');
    if (r2Tile && !r2Tile.disabled && !state.r2Solved) {
      const idx = Number(r2Tile.getAttribute('data-r2-tile'));
      if (idx === 4) return;
      state.r2Rots[idx] += 90;
      const allAligned = state.r2Rots.every((d) => ((d % 360) + 360) % 360 === 0);
      if (allAligned) {
        state.r2Solved = true;
        hintCtrl.markSolved('room2');
        sfx.ok();
        triggerRoomPush('room2');
      } else {
        sfx.snap();
      }
      saveState();
      renderMain();
      return;
    }

    // Room 3 Mirror flips
    const r3Mir = t.closest('[data-r3-mirror]');
    if (r3Mir && !r3Mir.disabled && !state.r3Solved) {
      const id = r3Mir.getAttribute('data-r3-mirror');
      state.r3Mirrors[id] = state.r3Mirrors[id] === '/' ? '\\' : '/';
      const { hitTarget } = traceMirrorBeam(state.r3Mirrors);
      if (hitTarget) {
        state.r3Solved = true;
        hintCtrl.markSolved('room3');
        sfx.ok();
        triggerRoomPush('room3');
      } else {
        sfx.click();
      }
      saveState();
      renderMain();
      return;
    }

    // Room 4 Packing Crate
    if (t.closest('#kv62-r4-clear')) {
      sfx.click();
      state.r4Placed = {};
      state.r4Selected = 'throne';
      state.r4Hover = null;
      state.r4Solved = false;
      saveState();
      renderMain();
      return;
    }
    if (t.closest('#kv62-r4-rotate')) {
      if (state.r4Selected && !state.r4Solved) {
        state.r4Rots[state.r4Selected] = (state.r4Rots[state.r4Selected] + 1) % 4;
        sfx.snap();
        saveState();
        renderMain();
      }
      return;
    }
    const r4Piece = t.closest('[data-r4-piece]');
    if (r4Piece && !state.r4Solved) {
      const pid = r4Piece.getAttribute('data-r4-piece');
      if (state.r4Placed[pid]) {
        delete state.r4Placed[pid];
      }
      state.r4Selected = pid;
      sfx.click();
      saveState();
      renderMain();
      return;
    }
    const r4Cell = t.closest('[data-r4-cell]');
    if (r4Cell && !state.r4Solved) {
      const [cr, cc] = r4Cell.getAttribute('data-r4-cell').split(',').map(Number);
      const occ = buildR4Occupancy(state.r4Placed);
      const hitPid = occ.get(`${cr},${cc}`);
      if (hitPid) {
        delete state.r4Placed[hitPid];
        state.r4Selected = hitPid;
        state.r4Hover = null;
        sfx.click();
        saveState();
        renderMain();
        return;
      }
      if (state.r4Selected && canPlaceR4(state.r4Selected, state.r4Rots[state.r4Selected], cr, cc, state.r4Placed)) {
        state.r4Placed[state.r4Selected] = { r: cr, c: cc, rot: state.r4Rots[state.r4Selected] };
        state.r4Hover = null;
        const check = checkR4Win(state.r4Placed);
        if (check.solved) {
          state.r4Solved = true;
          state.r4Selected = null;
          hintCtrl.markSolved('room4');
          sfx.ok();
          triggerRoomPush('room4');
        } else {
          sfx.snap();
          const nextUnplaced = R4_PIECES.find((p) => !state.r4Placed[p.id]);
          state.r4Selected = nextUnplaced ? nextUnplaced.id : null;
        }
        saveState();
        renderMain();
      } else {
        sfx.warn();
      }
      return;
    }

    // Room 5 Coupled Concentric Shrine Dials
    if (t.closest('#kv62-r5-reset')) {
      sfx.click();
      state.r5Dials = { ...R5_INIT };
      state.r5Solved = false;
      saveState();
      renderMain();
      return;
    }
    const r5Turn = t.closest('[data-r5-turn]');
    if (r5Turn && !state.r5Solved) {
      const which = r5Turn.getAttribute('data-r5-turn');
      if (which === 'outer') state.r5Dials.outer += 1;
      else if (which === 'middle') {
        state.r5Dials.middle += 1;
        state.r5Dials.outer += 1;
      } else if (which === 'inner') {
        state.r5Dials.inner += 1;
        state.r5Dials.middle += 1;
      }
      if (
        state.r5Dials.outer % 4 === 0 &&
        state.r5Dials.middle % 4 === 0 &&
        state.r5Dials.inner % 4 === 0
      ) {
        state.r5Solved = true;
        hintCtrl.markSolved('room5');
        sfx.ok();
        triggerRoomPush('room5');
      } else {
        sfx.snap();
      }
      saveState();
      renderMain();
      return;
    }

    // Room 6 Cartouche Cryptex
    const r6Step = t.closest('[data-r6-step]');
    if (r6Step && !r6Step.disabled && !state.r6Solved) {
      const [dIdx, delta] = r6Step.getAttribute('data-r6-step').split(':').map(Number);
      state.r6Drums[dIdx] = (state.r6Drums[dIdx] + delta + R6_GLYPHS.length) % R6_GLYPHS.length;
      sfx.click();
      saveState();
      renderMain();
      return;
    }
    if (t.closest('#kv62-r6-submit') && !state.r6Solved && !cooldown.isCoolingDown()) {
      const ok = R6_TARGET_DRUMS.every((want, i) => state.r6Drums[i] === want);
      if (ok) {
        cooldown.reset();
        state.r6Solved = true;
        hintCtrl.markSolved('room6');
        awardCompletionOnce();
        sfx.ok();
        triggerRoomPush('room6');
        saveState();
        renderMain();
      } else {
        sfx.warn();
        state.clueNudged = true;
        hintCtrl.recordWrongAttempt('room6', 'Cross-referencing royal names to isolate repeated hieroglyphic signs.');
        cooldown.trigger(
          'Not quite! Compare AMUN-HOTEP and ANKH-ES-EN-AMUN to spot the shared glyph for AMUN — then match ANKH and TUT.',
        );
        saveState();
        renderMain();
      }
    }
  };

  shellEl.addEventListener('pointerdown', onPointerDown);
  shellEl.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  shellEl.addEventListener('click', onClick);
  const cleanupFs = bindNativeFullscreenSync({
    getShellEl: () => shellEl,
    onExternalExit: () => {},
  });

  const hintTickId = setInterval(() => {
    if (!unmounted && state.clueOpen && HINT_CONFIG[state.step] && !isRoomSolved(state.step)) {
      const hs = hintCtrl.getStageState(state.step);
      if (hs.waitRemainingSec > 0 || hs.canRevealNext) {
        updateClueSlotOnly();
      }
    }
  }, 1000);

  if (HINT_CONFIG[state.step]) hintCtrl.enterStage(state.step);
  ambience.setScene(SCENE_BY_STEP[state.step] ?? null);
  preloadStageAssets(state.step);
  renderMain();

  return function unmount() {
    unmounted = true;
    clearInterval(hintTickId);
    clearAutoPush();
    cinemaVoice.destroy();
    ambience.destroy();
    stopEscapeReadAloud();
    cooldown.destroy();
    if (typeof hintCtrl.destroy === 'function') hintCtrl.destroy();
    sfx.destroy();
    if (cleanupFs && typeof cleanupFs.dispose === 'function') cleanupFs.dispose();
    shellEl.removeEventListener('pointerdown', onPointerDown);
    shellEl.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    shellEl.removeEventListener('click', onClick);
  };
}
