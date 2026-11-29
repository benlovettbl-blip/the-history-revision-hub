/**
 * THE FRONTIER CHRONICLE (1849–1890): GOLD, SOD & THE PLAINS
 * Official History Escape Room • Edexcel GCSE Paper 2 Option P3 (`american_west`)
 *
 * Tactile v3 Edition (Game Feel "Juice", SVG Homestead, 2-Clue Detective, Zero-Spoiler Press):
 *  - Dynamic 6-movement period chamber score (`american_west_music.js`) that changes on EVERY scene
 *  - Precision `106px` (2.5×) Pocket Magnifying Glass with ZERO auto-detect
 *  - Act 1 (1849): Live 3-Leg Trail Journey (Missouri -> Fort Laramie dilemma -> Donner Pass snow -> California) + axle-snap shake
 *  - Act 2 (1862–74): Clunking 2-Wheel Brass Safe (`160` + `1874`) + Interactive Illustrated SVG Plains Homestead
 *  - Act 3 (1868–76): Tipping 4-Domino Chain + Two-Clue Artwork Detective on Red Horse’s 1881 Lakota Drawing
 *  - Act 4 (1871–90): Zero-Spoiler Editor’s Ink-Stamp Printing Press with press-thud bounce & headline reveal
 *  - Zero voiceovers auto-triggered ($0.00 TTS spend)
 */

import './american_west_gold_rush.css';
import {
  renderEscapeBrandBarHTML,
  renderTaskDirectiveBannerHTML,
  renderHistoricalCaseFileHTML,
  renderAtmosphericCinemaHTML,
  renderWorkbookCodeCardHTML,
  createEscapeCinemaVoicePlayer,
} from './escape_room_brand.js';
import { FrontierMusicEngine } from './american_west_music.js';
import { saveArcadePersonalBest } from '../arcade/arcade_audio.js';

const UNIT_ID = 'american_west';
const GAME_ID = 'american_west_gold_rush';
const IMG = '/images/american_west/';
const VERDICT_PHRASE = 'GOLD RAIL WIRE AND FORCE CLOSED THE PLAINS BY 1890';

const STEPS = [
  { id: 'cover', label: '⛏️ Cover' },
  { id: 'prologue', label: '🎬 Opening' },
  { id: 'act1', label: '1. Trail (1849)' },
  { id: 'act2', label: '2. Plains (1869)' },
  { id: 'act3', label: '3. Pahá Sápa (1876)' },
  { id: 'act4', label: '4. Press (1890)' },
  { id: 'finale', label: '🎬 Finale' },
];

const STEP_MUSIC = {
  cover: 'gold_fever',
  prologue: 'gold_fever',
  act1: 'overland_trail',
  act2: 'railhead_saloon',
  act3: 'paha_sapa',
  act4: 'winter_plains',
  finale: 'two_wests',
};

// ===========================================================================
// CINEMA SCENES (Plain GCSE English • Authentic Archival Cross-Fades)
// ===========================================================================
const PROLOGUE = [
  {
    credit: 'THE HISTORY REVISION HUB PRESENTS • CALIFORNIA, 1848',
    heading: 'Gold at Sutter’s Mill',
    vignette: 'gold',
    frames: [
      {
        img: `${IMG}l02_sB_california_forty_niners.jpg`,
        alt: 'Coloured 1850s clipper-ship card headed California showing miners digging with picks and shovels',
        caption: '🏛️ 1850s Clipper-Ship Card • Miners dig for Californian gold with picks, shovels and wheelbarrows.',
      },
      {
        img: `${IMG}l02_p1_oregon_trail_relief_route.jpg`,
        alt: 'Relief map of the western United States with the overland emigrant trail drawn in red',
        caption: '🗺️ Reference Map • The 2,000-mile overland trail from Missouri across the Plains and mountains.',
      },
    ],
    text: 'January 1848. A carpenter spots flakes of gold in a sawmill stream in California. Within a year, around 90,000 people — the forty-niners — set off west. Most walk 2,000 miles beside ox-drawn wagons across the Great Plains and snowy mountains.',
  },
  {
    credit: 'TWO WORLDS COLLIDE ON THE GREAT PLAINS',
    heading: 'Manifest Destiny vs Pahá Sápa',
    vignette: 'crimson',
    frames: [
      {
        img: `${IMG}l02_banner_american_progress.jpg`,
        alt: 'John Gast 1872 painting American Progress showing settlers and railways advancing west while Native Americans and buffalo flee left',
        caption: '🏛️ John Gast, “American Progress” (1872) • Settlers and trains push Native Americans and buffalo into darkness.',
      },
      {
        img: `${IMG}l11_banner_amos_bad_heart_bull_warriors.jpg`,
        alt: 'Amos Bad Heart Bull drawing of mounted Oglala Lakota warriors in feathered war bonnets',
        caption: '🏛️ Amos Bad Heart Bull (Oglala Lakota) • Mounted warriors of the Great Plains.',
      },
    ],
    text: 'Many white Americans believed it was their God-given “Manifest Destiny” to settle the whole continent. Yet the Great Plains were already home to the Lakota, Cheyenne and other nations, whose lives depended on the buffalo and whose sacred Black Hills — Pahá Sápa — lay in the west.',
  },
  {
    credit: 'SPRING 1849 • INDEPENDENCE, MISSOURI',
    heading: 'Your Assignment Begins',
    vignette: 'gold',
    frames: [
      {
        img: `${IMG}l02_p2_donner_pass_sierra.jpg`,
        alt: 'Photograph of Donner Lake surrounded by high Sierra Nevada peaks',
        caption: '📷 Donner Lake & Sierra Nevada • Cross too late in autumn and snow traps your wagon.',
      },
    ],
    text: 'You are a reporter for The Frontier Chronicle covering forty turbulent years from 1849 to 1890. Crack four historical challenges using real photographs, maps, patents and Lakota artwork — starting on the riverbank at Independence, Missouri.',
  },
];

const FINALE = [
  {
    credit: 'FINALE SCENE 1 OF 3 • THE 1890 CENSUS',
    heading: 'The Frontier Line Disappears',
    vignette: 'gold',
    frames: [
      {
        img: `${IMG}unit_cover_promontory_1869.jpg`,
        alt: 'Andrew J. Russell photograph of crowds and two locomotives meeting at Promontory Summit, Utah, in May 1869',
        caption: '🏛️ Promontory Summit, Utah (10 May 1869) • Atlantic and Pacific joined by rail.',
      },
    ],
    text: 'In 1890 the US Census announced that the frontier line had disappeared. Railways, barbed-wire farms and towns now stretched right across the continent. For white settlers and the US government, it looked like a story of triumph.',
  },
  {
    credit: 'FINALE SCENE 2 OF 3 • 29 DECEMBER 1890',
    heading: 'Čhaŋkpé Ópi • Wounded Knee',
    vignette: 'crimson',
    frames: [
      {
        img: `${IMG}l11_p3_wounded_knee_site_church.jpg`,
        alt: 'John Vachon 1940 photograph of a roadside sign reading Site of 1890 Wounded-Knee Massacre on snowy prairie',
        caption: '🏛️ John Vachon (1940) • Roadside sign at Wounded Knee; the church behind stands near the mass grave.',
      },
    ],
    text: 'On 29 December 1890 at Wounded Knee Creek, 7th Cavalry soldiers surrounded Spotted Elk’s band of Lakota in the snow. Around 250 to 300 men, women and children were killed and buried in a mass grave — ending armed resistance on the Plains.',
  },
  {
    credit: 'FINALE SCENE 3 OF 3 • TWO WESTS',
    heading: 'Pahá Sápa Was Never for Sale',
    vignette: 'emerald',
    frames: [
      {
        img: `${IMG}l08_sB_great_sioux_reservation_map_1868.png`,
        alt: 'Reference map showing the 1868 Great Sioux Reservation and lands taken in 1877, 1889 and 1910',
        caption: '🗺️ Reference Map • The 1868 Great Sioux Reservation and the Black Hills seized in 1877.',
      },
      {
        img: `${IMG}l05_banner_sod_house_nebraska.jpg`,
        alt: 'Homesteading family outside their sod house in Nebraska',
        caption: '🏛️ Nebraska Homesteaders • Two very different memories of the same land.',
      },
    ],
    text: 'For homesteaders, the West meant farms and hard-won new lives. For Plains nations, it meant lost buffalo, shrinking reservations and a fight to protect their languages and identity. Even after the US Supreme Court ruled in 1980 that the Black Hills were taken illegally, the Lakota refused money: Pahá Sápa was never for sale.',
  },
];

// ===========================================================================
// ROOM SOURCES & PUZZLE CONFIGS (1–2 Clean Plates Per Screen!)
// ===========================================================================
const ROOM_SOURCES = {
  act1: [
    {
      id: 'a1_trail',
      tab: '🗺️ Overland Trail Map',
      img: `${IMG}l02_p1_oregon_trail_relief_route.jpg`,
      alt: 'Relief map of the western United States showing the 2,000-mile red trail from Missouri across the Plains and Sierra Nevada',
      caption: '🗺️ 2,000 miles at ~15 miles a day takes 4–5 months. Oxen need green spring grass on the prairie.',
    },
    {
      id: 'a1_donner',
      tab: '🏔️ Donner Pass (Sierra)',
      img: `${IMG}l02_p2_donner_pass_sierra.jpg`,
      alt: 'Donner Lake surrounded by steep Sierra Nevada mountains',
      caption: '📷 Donner Lake: in 1846 the Donner Party took the untested Hastings Shortcut and got trapped here by early October snow.',
    },
  ],
  act2_safe: [
    {
      id: 'a2_cert',
      tab: '📜 1868 Homestead Certificate',
      img: `${IMG}l05_p2_homestead_certificate.jpg`,
      alt: 'Homestead Certificate No. 1 issued to Daniel Freeman for 160 acres',
      caption: '🏛️ Homestead Certificate No. 1 • Zoom into the middle lines with your pocket glass to read how many acres Daniel Freeman received!',
    },
    {
      id: 'a2_wire',
      tab: '⛓️ Glidden’s Wire Patent',
      img: `${IMG}l05_sD_glidden_barbed_wire.jpg`,
      alt: 'J. F. Glidden Patent No. 157,124 for Wire-Fences dated Nov 24, 1874',
      caption: '🏛️ J. F. Glidden’s Barbed-Wire Patent • Zoom into the top heading to read the exact year it was patented!',
    },
  ],
  act2_farm: [
    {
      id: 'a2_sod',
      tab: '🏠 Nebraska Sod House',
      img: `${IMG}l05_banner_sod_house_nebraska.jpg`,
      alt: 'Sepia photograph of a homesteading family outside a sod house built from cut prairie turf',
      caption: '🏛️ Nebraska Sod House • With almost no trees on the Plains, families stacked thick bricks of prairie turf.',
    },
    {
      id: 'a2_wind',
      tab: '⚙️ Plains Wind Pump',
      img: `${IMG}l05_p3_windmill_sod_farm.jpg`,
      alt: 'Sepia photograph of a Plains family beside a sod house and tall wooden wind pump',
      caption: '🏛️ Self-Governing Wind Pump • Zoom into the tall tower on the right that pumped water from deep underground.',
    },
  ],
  act3: [
    {
      id: 'a3_map',
      tab: '🗺️ 1868 Reservation Map',
      img: `${IMG}l08_sB_great_sioux_reservation_map_1868.png`,
      alt: 'Map of the 1868 Great Sioux Reservation showing the Black Hills on the western edge',
      caption: '🗺️ The 1868 Fort Laramie Treaty promised the Great Sioux Reservation — including Pahá Sápa — to the Lakota.',
    },
    {
      id: 'a3_redhorse',
      tab: '🪶 Red Horse’s 1881 Drawing',
      img: `${IMG}l11_sA_red_horse_ledger_bighorn.png`,
      alt: 'Red Horse 1881 Lakota drawing of the Battle of the Greasy Grass showing fallen blue-trousered cavalry soldiers on the left and a Lakota warrior in a feathered war bonnet with arrows on the right',
      caption: '🏛️ Red Horse (Minneconjou Lakota warrior, 1881) • An eyewitness drawing of the June 1876 battle at the Greasy Grass.',
    },
  ],
};

// Act 1 Cargo Crates (Max safe axle load = 1,500 lb)
const A1_CARGO = [
  { id: 'oxen', icon: '🐂', name: 'Oxen Team', lbs: 400, essential: true, desc: 'Strong & eat prairie grass' },
  { id: 'food', icon: '🥓', name: '5 Months Flour & Bacon', lbs: 600, essential: true, desc: 'Keeps the party fed' },
  { id: 'tools', icon: '⛏️', name: 'Picks, Shovels & Pan', lbs: 300, essential: true, desc: 'Essential for digging gold' },
  { id: 'piano', icon: '🪑', name: 'Heavy Oak Dresser', lbs: 800, essential: false, desc: 'Crushes wooden wagon axle!' },
  { id: 'suits', icon: '🎩', name: 'Trunk of Silk Suits', lbs: 450, essential: false, desc: 'Dead weight on the trail' },
];
const MAX_SAFE_LBS = 1500;

// Act 2 Safe Dials & Farm Tools
const SAFE_ACRE_STOPS = [40, 80, 120, 160, 320, 640];
const SAFE_YEAR_STOPS = [1849, 1862, 1869, 1874, 1887, 1890];

const FARM_TOOLS = [
  { id: 'sod', icon: '🧱', label: 'Cut Prairie Sod Bricks' },
  { id: 'wind', icon: '⚙️', label: 'Tall Wind Pump' },
  { id: 'wire', icon: '⛓️', label: '1874 Barbed Wire' },
  { id: 'logs', icon: '🪵', label: 'Pine Log Cabin' },
];

const FARM_ZONE_META = {
  shelter: { title: 'Hillside Shelter', correctTool: 'sod', solvedNote: '🏠 Sod House built into the hillside!' },
  water: { title: 'Prairie Wellhead', correctTool: 'wind', solvedNote: '⚙️ Spinning Wind Pump turned dry dust green!' },
  fence: { title: 'Wheat Field Edge', correctTool: 'wire', solvedNote: '⛓️ 1874 Barbed Wire blocked the roaming longhorns!' },
};

// Act 3 Dominoes & Two-Clue Red Horse Targets (Eyes-First verified on l11_sA_red_horse_ledger_bighorn.png)
const A3_DOMINOES = [
  { id: 'treaty', year: '1868', short: 'Fort Laramie Treaty promises Pahá Sápa to the Lakota for ever.' },
  { id: 'dawes', year: '1887', short: 'Dawes Act splits reservations into 160-acre plots.' },
  { id: 'gold', year: '1874', short: 'Custer’s expedition reports gold; thousands of miners trespass.' },
  { id: 'battle', year: 'June 1876', short: 'Lakota & Cheyenne defeat Custer at Greasy Grass / Little Bighorn.' },
  { id: 'refuse', year: '1875–76', short: 'Lakota refuse to sell Pahá Sápa; US orders all bands onto reservations.' },
];
const A3_ORDER = ['treaty', 'gold', 'refuse', 'battle'];

// Act 4 Printing Press (ZERO SPOILERS before stamping!)
const A4_PRESS_PLATES = [
  {
    id: 'p_buffalo',
    stepLabel: 'PHOTOGRAPH 1 OF 4',
    archiveLabel: 'Dodge City Yard, Kansas (c. 1878)',
    img: `${IMG}l12_p1_buffalo_hides_dodge_city.jpg`,
    alt: 'Enormous stack of hides in a yard at Dodge City, Kansas, c. 1878',
    preCaption: '🏛️ US National Archives • Dodge City, Kansas (c. 1878). Zoom in to see what is piled up behind the man.',
    headline: 'Buffalo Herds Wiped Out by Hunters & Rail',
    clue: 'Professional hunters and railroads slaughtered millions of buffalo for factory leather, destroying Plains nations’ food, tipis and clothing.',
    correctStamp: 'buffalo',
  },
  {
    id: 'p_range',
    stepLabel: 'PHOTOGRAPH 2 OF 4',
    archiveLabel: 'Charles M. Russell Painting (1912)',
    img: `${IMG}l09_p2_russell_smoking_cattle_1912.jpg`,
    alt: 'Charles M. Russell painting of cowboys herding cattle across open unfenced Plains country',
    preCaption: '🏛️ Charles M. Russell (1912) • Inspect the cattle and unfenced grassland — what ended this way of ranching by 1887?',
    headline: 'Big Die-Up (1886–87) & Barbed Wire Close the Range',
    clue: 'Freezing blizzards in 1886–87 (“The Big Die-Up”) and barbed-wire fences ended unfenced open-range cattle drives across the Plains.',
    correctStamp: 'range',
  },
  {
    id: 'p_assim',
    stepLabel: 'PHOTOGRAPH 3 OF 4',
    archiveLabel: 'Pennsylvania School Assembly (c. 1880s)',
    img: `${IMG}l12_p2_carlisle_indian_school.jpg`,
    alt: 'Hundreds of Native American children in uniform with short hair assembled outside a boarding school',
    preCaption: '🏛️ Archival Photograph (Pennsylvania) • Zoom in on the children’s haircuts and matching uniforms.',
    headline: 'Carlisle School & 1887 Dawes Act Attack Culture',
    clue: 'Boarding schools like Carlisle forbade Native languages, while the 1887 Dawes Act broke tribal reservations into private 160-acre plots.',
    correctStamp: 'assim',
  },
  {
    id: 'p_force',
    stepLabel: 'PHOTOGRAPH 4 OF 4',
    archiveLabel: 'South Dakota Prairie Sign (1940 Photo)',
    img: `${IMG}l11_p3_wounded_knee_site_church.jpg`,
    alt: '1940 photograph of a weathered roadside sign on a snowy South Dakota hill',
    preCaption: '🏛️ John Vachon (1940) • Zoom in with your pocket glass to read the words painted on the weathered wooden sign.',
    headline: 'Wounded Knee (29 Dec 1890) Ends Armed Resistance',
    clue: 'At Čhaŋkpé Ópi / Wounded Knee Creek, the 7th Cavalry killed ~250–300 Lakota men, women and children in the snow.',
    correctStamp: 'force',
  },
];

const A4_STAMPS = [
  { id: 'buffalo', icon: '🦬', label: 'BUFFALO DESTROYED', sub: 'Food & shelter wiped out' },
  { id: 'range', icon: '⛓️', label: 'FENCES & BIG DIE-UP', sub: 'Open range closed' },
  { id: 'assim', icon: '🏫', label: 'ASSIMILATION & DAWES', sub: 'Culture & tribal land broken' },
  { id: 'force', icon: '⚔️', label: 'US MILITARY FORCE', sub: 'Army ended resistance' },
];

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ===========================================================================
// MOUNT
// ===========================================================================
export function mountAmericanWestGoldRush(container, poolsOrOptions = {}, maybeCtx = null) {
  if (!container) return () => {};
  const ctx =
    maybeCtx ||
    (poolsOrOptions && ('autoFullscreen' in poolsOrOptions || 'onCloseModal' in poolsOrOptions)
      ? poolsOrOptions
      : {});

  let shellEl = null;
  let unmounted = false;
  let disconnectObserver = null;
  let montageTimer = null;
  const timers = new Set();

  const isHostAlive = () => !unmounted && container.isConnected && (!shellEl || shellEl.isConnected);
  const music = new FrontierMusicEngine(isHostAlive);
  const voicePlayer = createEscapeCinemaVoicePlayer();
  let lastClipId = '';

  function stopVoice() {
    voicePlayer.stop();
    music.setDucked(false);
  }

  function playVoice(clipId, onEnded = null) {
    stopVoice();
    if (!clipId || music.muted || unmounted) return;
    lastClipId = clipId;
    music.setDucked(true);
    voicePlayer.play(clipId, () => {
      music.setDucked(false);
      if (!unmounted && typeof onEnded === 'function') onEnded();
    });
  }

  function playPrologueClip(idx) {
    const clip = `aw_pro_${idx + 1}`;
    playVoice(clip, () => {
      if (state.step === 'prologue' && state.prologueIdx === idx && idx < PROLOGUE.length - 1) {
        state.prologueIdx = idx + 1;
        state.frameIdx = 0;
        render();
        playPrologueClip(state.prologueIdx);
      }
    });
  }

  function playFinaleClip(idx) {
    if (idx >= 0 && idx < FINALE.length) {
      playVoice(`aw_end_${idx + 1}`);
    }
  }

  function after(ms, fn) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (!unmounted && isHostAlive()) fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
  }

  const state = {
    step: 'cover',
    isFullscreen: Boolean(ctx.autoFullscreen),
    score: 0,
    mistakes: 0,
    gateToast: '',
    prologueIdx: 0,
    finaleBeat: 0,
    frameIdx: 0,
    activeTab: { act1: 0, act2: 0, act3: 0 },
    feedback: { act1: null, act2: null, act3: null, act4: null },

    // Act 1: 3-Leg Trail Journey
    a1: {
      stage: 1, // 1 = pack/launch, 'rolling' = animating, 'laramie' = Ft Laramie dilemma
      depart: 'may',
      route: 'trail',
      cargo: new Set(),
      wagonPos: 6,
      legLabel: 'Ready at Independence, Missouri',
      journeyState: 'idle', // 'idle' | 'rolling' | 'blizzard' | 'axle' | 'starve' | 'arrived'
      laramiePassed: false,
      shakeStamp: 0,
      solved: false,
    },

    // Act 2: Brass Safe -> Visual SVG Homestead
    a2: {
      stage: 1, // 1 = brass safe, 2 = SVG homestead
      acreIdx: 0,
      yearIdx: 1,
      activeTool: 'sod',
      zonesSolved: { shelter: false, water: false, fence: false },
      solved: false,
    },

    // Act 3: Tipping Dominoes -> 2-Clue Red Horse Detective
    a3: {
      stage: 1, // 1 = dominoes, 2 = 2-clue click detective
      slots: [null, null, null, null],
      tipped: false,
      cluesFound: { cavalry: false, warrior: false },
      clueRings: [], // [{ id, imgX, imgY, label }]
      solved: false,
    },

    // Act 4: Zero-Spoiler Printing Press
    a4: {
      plateIdx: 0,
      stamped: {}, // { p_buffalo: 'buffalo', ... }
      thudStamp: 0,
      solved: false,
    },
  };

  // ------------------------------------------------------------- HELPERS
  const solvedMap = () => ({
    act1: state.a1.solved,
    act2: state.a2.solved,
    act3: state.a3.solved,
    act4: state.a4.solved,
  });
  const locksCracked = () => Object.values(solvedMap()).filter(Boolean).length;

  function isUnlocked(step) {
    if (['cover', 'prologue', 'act1'].includes(step)) return true;
    if (step === 'act2') return state.a1.solved;
    if (step === 'act3') return state.a2.solved;
    if (step === 'act4') return state.a3.solved;
    if (step === 'finale') return state.a4.solved;
    return true;
  }

  function pressurePct() {
    return Math.min(100, 10 + state.mistakes * 10);
  }

  function addScore(n) {
    state.score += n;
    try {
      saveArcadePersonalBest(UNIT_ID, GAME_ID, 'all', state.score);
    } catch (_) {}
  }

  function recordMistake(act, msg) {
    state.mistakes += 1;
    music.wrong();
    state.feedback[act] = { type: 'err', msg: `⚠️ Trail Pressure +10%: ${msg}` };
  }

  function cargoWeight() {
    let sum = 0;
    state.a1.cargo.forEach((id) => {
      const item = A1_CARGO.find((c) => c.id === id);
      if (item) sum += item.lbs;
    });
    return sum;
  }

  function caseFileItems() {
    return [
      {
        title: '1851 Fort Laramie Treaty',
        lockedLabel: 'Lock 1 • 1849 Trail Record',
        lockedHint: 'Cross the Sierra Nevada in Act 1 to unlock.',
        collected: state.a1.solved,
        summary: 'Promised Plains nations annual payments if wagon trains could cross hunting grounds safely.',
      },
      {
        title: '160-Acre Homestead & 1874 Wire',
        lockedLabel: 'Lock 2 • Plains Survival Record',
        lockedHint: 'Crack the safe and build the SVG homestead in Act 2.',
        collected: state.a2.solved,
        summary: 'Sod houses, spinning wind pumps and Glidden’s 1874 barbed wire let families farm 160-acre Plains plots.',
      },
      {
        title: '1868 Treaty & Greasy Grass (1876)',
        lockedLabel: 'Lock 3 • Pahá Sápa Record',
        lockedHint: 'Tip the dominoes and spot 2 clues in Red Horse’s drawing.',
        collected: state.a3.solved,
        summary: '1874 gold broke the 1868 treaty; Lakota won at Greasy Grass in 1876, recorded firsthand by Red Horse.',
      },
      {
        title: '1890 Special Edition: Frontier Closed',
        lockedLabel: 'Lock 4 • Printing Press Record',
        lockedHint: 'Stamp all four columns on the 1890 press in Act 4.',
        collected: state.a4.solved,
        summary: 'Buffalo slaughter, fenced ranges, assimilation (Carlisle & 1887 Dawes Act) and Wounded Knee ended the frontier.',
      },
    ];
  }

  // ------------------------------------------------------------- NAVIGATION
  function syncMusicForStep(step) {
    music.setMode(STEP_MUSIC[step] || 'gold_fever');
  }

  function goTo(step) {
    if (!isUnlocked(step)) {
      music.click();
      const need = { act2: 'Act 1', act3: 'Act 2', act4: 'Act 3', finale: 'Act 4' }[step] || 'the previous room';
      state.gateToast = `🔒 Finish ${need} first to unlock this era!`;
      render();
      return;
    }
    state.gateToast = '';
    clearTimers();
    stopVoice();
    state.step = step;
    state.frameIdx = 0;
    if (step === 'prologue') state.prologueIdx = 0;
    if (step === 'finale') state.finaleBeat = 0;
    music.wake(STEP_MUSIC[step] || 'gold_fever');
    render();
    if (step === 'prologue') playPrologueClip(0);
    else if (step === 'finale') playFinaleClip(0);
    else if (step.startsWith('act')) {
      const n = step.replace('act', '');
      playVoice(solvedMap()[step] ? `aw_deb_${n}` : `aw_act_${n}`);
    }
    if (shellEl) shellEl.scrollTop = 0;
  }

  function toggleFullscreen() {
    state.isFullscreen = !state.isFullscreen;
    if (typeof ctx.onFullscreenChange === 'function') ctx.onFullscreenChange(state.isFullscreen);
    if (state.isFullscreen) {
      if (shellEl?.requestFullscreen && !document.fullscreenElement) shellEl.requestFullscreen().catch(() => {});
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    render();
  }

  const onFsChange = () => {
    if (!document.fullscreenElement && state.isFullscreen) {
      state.isFullscreen = false;
      render();
    }
  };
  const onEsc = (e) => {
    if (e.key === 'Escape' && state.isFullscreen && !document.fullscreenElement) {
      state.isFullscreen = false;
      render();
    }
  };
  const onResize = () => syncDiscoveryRings();
  document.addEventListener('fullscreenchange', onFsChange);
  window.addEventListener('keydown', onEsc);
  window.addEventListener('resize', onResize);

  // ------------------------------------------------------------- POCKET GLASS (106px, ZERO AUTO-DETECT!)
  function renderPocketGlassHTML({ id, img, alt, caption, clickableTarget = false, rings = [] }) {
    const allFound = clickableTarget && rings.length >= 2;
    return `
      <div class="awf-pocket-card" data-pocket-wrap="${id}">
        <div class="awf-pocket-stage ${clickableTarget ? 'is-clickable-target' : ''} ${allFound ? 'is-target-found' : ''}"
             data-pocket-stage="${id}">
          <img src="${img}" alt="${esc(alt)}" data-pocket-img="${id}" />
          <div class="awf-pocket-lens" data-pocket-lens="${id}" style="background-image:url('${img}');"></div>
          ${rings
            .map(
              (r) => `
            <div class="awf-discovery-ring" data-ring-x="${r.imgX}" data-ring-y="${r.imgY}" title="${esc(r.label)}">
              <span class="awf-discovery-ring-tag">✓ ${esc(r.label)}</span>
            </div>`,
            )
            .join('')}
        </div>
        <div class="awf-pocket-bar">
          <span class="awf-pocket-hint">
            ${
              clickableTarget
                ? `🎯 <strong>Zoom &amp; Click (${rings.length}/2 found):</strong> click both clues directly on Red Horse’s drawing!`
                : '🔍 Move the <strong>2.5× pocket glass</strong> over the source to read small details yourself'
            }
          </span>
          <button type="button" class="awf-ctrl-btn awf-pin-lens-btn" data-pin-lens="${id}">🔍 Toggle Lens</button>
        </div>
        ${caption ? `<div class="awf-plate-caption">${caption}</div>` : ''}
      </div>
    `;
  }

  function imageDrawBox(stage, img) {
    const sRect = stage.getBoundingClientRect();
    let drawW = sRect.width;
    let drawH = sRect.height;
    let offX = 0;
    let offY = 0;
    if (img.naturalWidth > 0 && img.naturalHeight > 0 && sRect.width && sRect.height) {
      const nat = img.naturalWidth / img.naturalHeight;
      const box = sRect.width / sRect.height;
      if (nat > box) {
        drawH = sRect.width / nat;
        offY = (sRect.height - drawH) / 2;
      } else {
        drawW = sRect.height * nat;
        offX = (sRect.width - drawW) / 2;
      }
    }
    return { sRect, drawW, drawH, offX, offY };
  }

  function syncDiscoveryRings() {
    if (!shellEl) return;
    shellEl.querySelectorAll('[data-pocket-stage]').forEach((stage) => {
      const img = stage.querySelector('[data-pocket-img]');
      const rings = stage.querySelectorAll('.awf-discovery-ring');
      if (!img || !rings.length) return;
      const apply = () => {
        const { sRect, drawW, drawH, offX, offY } = imageDrawBox(stage, img);
        if (!sRect.width || !sRect.height) return;
        rings.forEach((ring) => {
          const ix = Number(ring.getAttribute('data-ring-x')) || 50;
          const iy = Number(ring.getAttribute('data-ring-y')) || 50;
          ring.style.left = `${offX + (ix / 100) * drawW}px`;
          ring.style.top = `${offY + (iy / 100) * drawH}px`;
        });
      };
      if (img.complete && img.naturalWidth > 0) apply();
      else img.addEventListener('load', apply, { once: true });
    });
  }

  function movePocketLens(wrap, clientX, clientY) {
    const stage = wrap.querySelector('[data-pocket-stage]');
    const lens = wrap.querySelector('[data-pocket-lens]');
    const img = wrap.querySelector('[data-pocket-img]');
    if (!stage || !lens || !img) return;
    const { sRect, drawW, drawH, offX, offY } = imageDrawBox(stage, img);
    if (!sRect.width || !sRect.height) return;
    const x = Math.max(24, Math.min(sRect.width - 24, clientX - sRect.left));
    const y = Math.max(24, Math.min(sRect.height - 24, clientY - sRect.top));
    const zoom = 2.5;
    const half = 53; // 106px pocket lens / 2
    lens.style.left = `${x}px`;
    lens.style.top = `${y}px`;
    lens.style.backgroundSize = `${drawW * zoom}px ${drawH * zoom}px`;
    lens.style.backgroundPosition = `${-(x - offX) * zoom + half}px ${-(y - offY) * zoom + half}px`;
    stage.classList.add('is-zooming');
  }

  // ------------------------------------------------------------- CHROME & COVER
  function renderTopBarHTML() {
    const pct = pressurePct();
    return `
      ${renderEscapeBrandBarHTML({
        eraTag: 'GCSE • THE AMERICAN WEST c1835–c1895',
        locksCracked: locksCracked(),
        totalLocks: 4,
        extraBadge: `
          <div class="awf-music-pill" title="Period soundtrack changes automatically in every era">
            <span>🎵 ${esc(music.getTrackLabel())}</span>
          </div>
          <div class="awf-pressure-pill" title="Trail Pressure rises +10% on wrong attempts — never locks you out">
            <span>🌵 PRESSURE: ${pct}%</span>
            <span class="awf-pressure-track"><span class="awf-pressure-fill" style="width:${pct}%"></span></span>
          </div>`,
      })}
      <div class="awf-topbar">
        <div class="awf-nav-pills">
          ${STEPS.map((s) => {
            const done = solvedMap()[s.id];
            const locked = !isUnlocked(s.id);
            return `<button type="button" class="awf-step-pill ${state.step === s.id ? 'is-active' : ''} ${done ? 'is-done' : ''} ${locked ? 'is-locked' : ''}" data-awf-step="${s.id}">${done ? '✓ ' : locked ? '🔒 ' : ''}${s.label}</button>`;
          }).join('')}
        </div>
        <div class="awf-controls">
          <span class="awf-score">⭐ ${state.score} pts</span>
          ${
            state.step.startsWith('act')
              ? `<button type="button" class="awf-ctrl-btn" data-awf-replay="1" title="Replay this scene’s period voiceover">🔊 Replay Briefing</button>`
              : ''
          }
          <button type="button" class="awf-ctrl-btn" id="awf-mute-btn">${music.muted ? '🔇 Sound Off' : '🔊 Sound On'}</button>
          <button type="button" class="awf-ctrl-btn" id="awf-fs-btn">${state.isFullscreen ? '⤢ Exit Full Screen' : '⛶ Full Screen'}</button>
          ${ctx.onCloseModal ? `<button type="button" class="awf-ctrl-btn" id="awf-close-btn">✕ Close</button>` : ''}
        </div>
      </div>
      ${
        state.gateToast
          ? `<div class="awf-gate-toast" role="alert"><span>${state.gateToast}</span><button type="button" class="awf-ctrl-btn" id="awf-dismiss-toast">OK</button></div>`
          : ''
      }
    `;
  }

  function renderTrailStripHTML() {
    const nodes = [
      { step: 'act1', year: '1849 • Act 1', name: 'Cross the Sierra', sub: '3-leg trail & snow trap', done: state.a1.solved },
      { step: 'act2', year: '1869 • Act 2', name: '160-Acre Homestead', sub: 'Brass safe & SVG farm', done: state.a2.solved },
      { step: 'act3', year: '1876 • Act 3', name: 'Pahá Sápa Dominoes', sub: 'Tipping chain & 2 clues', done: state.a3.solved },
      { step: 'act4', year: '1890 • Act 4', name: 'The Printing Press', sub: 'Zero-spoiler ink stamps', done: state.a4.solved },
      { step: 'finale', year: '1890 • Finale', name: 'Two Wests', sub: '3-scene archive ending', done: false },
    ];
    return `
      <div class="awf-trail-strip" aria-label="Frontier Chronicle trail">
        ${nodes
          .map(
            (n) => `
          <button type="button" class="awf-trail-node ${n.done ? 'is-done' : ''} ${!isUnlocked(n.step) ? 'is-locked' : ''}" data-awf-step="${n.step}">
            <span class="awf-trail-year">${n.done ? '🔓' : '🔒'} ${n.year}</span>
            <span class="awf-trail-name">${n.name}</span>
            <span class="awf-trail-sub">${n.sub}</span>
          </button>`,
          )
          .join('')}
      </div>
    `;
  }

  function renderCoverHTML() {
    return `
      <div class="awf-cover-wrap">
        <div class="awf-cover-backdrop" aria-hidden="true"></div>
        <div class="awf-cover-grid">
          <figure class="awf-plate-frame">
            <img src="${IMG}unit_cover_promontory_1869.jpg"
                 alt="Andrew J. Russell photograph of railway workers shaking hands between two locomotives at Promontory Summit, Utah, 10 May 1869"
                 class="awf-archival-img" />
            <figcaption class="awf-plate-caption">
              🏛️ Andrew J. Russell, “East and West Shaking Hands” • Promontory Summit, Utah, 10 May 1869
            </figcaption>
          </figure>
          <div class="awf-cover-info">
            <div class="awf-kicker">🎵 6-SCENE PERIOD SOUNDTRACK • GCSE AMERICAN WEST ESCAPE ROOM</div>
            <h2 class="awf-title">THE FRONTIER CHRONICLE <span>(1849–1890)</span></h2>
            <div class="awf-subtitle">Gold, Sod &amp; the Plains</div>
            <p class="awf-sub">
              You are a newspaper reporter travelling across the American West from 1849 to 1890.
              Guide a creaking wagon across three trail legs, build a 160-acre Plains homestead,
              tip the <strong>Black Hills (Pahá Sápa)</strong> dominoes, and stamp the 1890 front page as the frontier closes.
            </p>
            <div class="awf-cta-stack">
              <button type="button" class="awf-primary-cta" id="awf-start-cinema">🎬 WATCH ARCHIVE OPENING</button>
              <button type="button" class="awf-secondary-cta" id="awf-skip-to-act1">⚡ Jump Straight In → Act 1: 1849 Wagon Trail</button>
            </div>
          </div>
        </div>
        ${renderTrailStripHTML()}
      </div>
    `;
  }

  // ------------------------------------------------------------- CINEMA
  function renderCinemaScene({ scene, idx, total, kind }) {
    const frames = scene.frames;
    const f = frames[Math.min(state.frameIdx, frames.length - 1)] || frames[0];
    const isPrologue = kind === 'prologue';
    const isLast = idx >= total - 1;
    const nextBtn = isPrologue
      ? isLast
        ? `<button type="button" class="awf-primary-cta awf-cta-auto" data-awf-step="act1">🐂 START ACT 1: 1849 WAGON TRAIL →</button>`
        : `<button type="button" class="awf-primary-cta awf-cta-auto" id="awf-cinema-next">Next Scene →</button>`
      : isLast
        ? `<button type="button" class="awf-primary-cta awf-cta-auto" id="awf-cinema-next">🏅 Claim Historian Seal &amp; Verdict →</button>`
        : `<button type="button" class="awf-primary-cta awf-cta-auto" id="awf-cinema-next">Next Scene →</button>`;
    const pills =
      frames.length > 1
        ? `<div class="awf-frame-pills">${frames
            .map(
              (_, i) =>
                `<button type="button" class="awf-frame-pill ${i === state.frameIdx ? 'is-active' : ''}" data-awf-frame="${i}">Source ${i + 1}</button>`,
            )
            .join('')}</div>`
        : '';
    return renderAtmosphericCinemaHTML({
      topLeftLabel: isPrologue ? 'THE HISTORY REVISION HUB • FRONTIER ARCHIVE CINEMA' : scene.credit,
      topRightLabel: `SCENE ${idx + 1} OF ${total} • 🎵 ${esc(music.getTrackLabel())}`,
      slideIndex: idx,
      totalSlides: total,
      vignetteTone: scene.vignette,
      imgSrc: f.img,
      imgAlt: f.alt,
      caption: f.caption,
      credit: isPrologue ? scene.credit : '',
      heading: scene.heading,
      narrationHTML: `<p class="awf-narration">${esc(scene.text)}</p>${pills}`,
      actionsHTML: `
        ${nextBtn}
        <button type="button" class="awf-secondary-cta awf-cta-auto" data-awf-replay="1">🔊 Replay Voiceover</button>
        ${isPrologue ? `<button type="button" class="awf-secondary-cta awf-cta-auto" data-awf-step="act1">Skip to Act 1 →</button>` : ''}
      `,
      dotAttr: isPrologue ? 'data-awf-pro-dot' : 'data-awf-end-dot',
      bottomRightLabel: 'Period American West Studio Cast & Chamber Score • 100% Authentic Archival Plates',
      extraFooterHTML: isPrologue ? renderTrailStripHTML() : '',
    });
  }

  function renderCleanSourceDeskHTML({ tabKey, list, clickableId = null, rings = [] }) {
    const idx = Math.min(state.activeTab[tabKey] || 0, list.length - 1);
    const src = list[idx];
    return `
      <div class="awf-desk">
        <div class="awf-desk-head">
          <span>🔍 ARCHIVAL SOURCE DESK (${list.length} SOURCES)</span>
          <span class="awf-desk-count">106px Pocket Glass</span>
        </div>
        <div class="awf-src-tabs" role="tablist">
          ${list
            .map(
              (s, i) => `
            <button type="button" role="tab" class="awf-src-tab ${i === idx ? 'is-active' : ''}" data-awf-tab="${tabKey}:${i}">
              ${s.tab}
            </button>`,
            )
            .join('')}
        </div>
        ${renderPocketGlassHTML({
          id: src.id,
          img: src.img,
          alt: src.alt,
          caption: src.caption,
          clickableTarget: src.id === clickableId,
          rings: src.id === clickableId ? rings : [],
        })}
      </div>
    `;
  }

  function renderFeedbackHTML(act) {
    const fb = state.feedback[act];
    if (!fb) return '';
    return `<div class="awf-feedback ${fb.type === 'ok' ? 'is-ok' : 'is-err'}" role="status">${fb.msg}</div>`;
  }

  // ===========================================================================
  // ACT 1 (1849): LIVE 3-LEG TRAIL JOURNEY + FORT LARAMIE DILEMMA + SNOW + SHAKE
  // ===========================================================================
  function renderAct1HTML() {
    const a = state.a1;
    const lbs = cargoWeight();
    const overloaded = lbs > MAX_SAFE_LBS;
    const sagPx = Math.min(11, Math.round(lbs / 180));
    const shaking = Date.now() - a.shakeStamp < 600;

    const wagonSVG = `
      <svg viewBox="0 0 54 32" class="awf-wagon-svg" aria-hidden="true">
        <!-- Canvas hoop top (frosted pale blue in blizzard) -->
        <path d="M8 17 C8 5, 36 5, 36 17 Z" fill="${a.journeyState === 'blizzard' ? '#dbeafe' : '#fef3c7'}" stroke="${a.journeyState === 'blizzard' ? '#93c5fd' : '#d97706'}" stroke-width="1.6" />
        <line x1="16" y1="7" x2="16" y2="17" stroke="#d97706" stroke-width="1" opacity="0.55" />
        <line x1="27" y1="7" x2="27" y2="17" stroke="#d97706" stroke-width="1" opacity="0.55" />
        <!-- Wooden wagon bed -->
        <rect x="6" y="17" width="32" height="7" rx="1.5" fill="#92400e" stroke="#fde68a" stroke-width="1.2" />
        <!-- Ox yoke / harness bar -->
        <line x1="38" y1="20" x2="48" y2="20" stroke="#fde68a" stroke-width="1.6" />
        <!-- Spoked wooden wheels (never rubber tyres!) -->
        <g class="awf-wood-wheel">
          <circle cx="13" cy="25" r="5.2" fill="none" stroke="${a.journeyState === 'axle' ? '#f87171' : '#f59e0b'}" stroke-width="2" />
          <line x1="13" y1="20" x2="13" y2="30" stroke="#fde68a" stroke-width="1.1" />
          <line x1="8" y1="25" x2="18" y2="25" stroke="#fde68a" stroke-width="1.1" />
        </g>
        <g class="awf-wood-wheel">
          <circle cx="31" cy="25" r="5.2" fill="none" stroke="${a.journeyState === 'axle' ? '#f87171' : '#f59e0b'}" stroke-width="2" />
          <line x1="31" y1="20" x2="31" y2="30" stroke="#fde68a" stroke-width="1.1" />
          <line x1="26" y1="25" x2="36" y2="25" stroke="#fde68a" stroke-width="1.1" />
        </g>
      </svg>
    `;

    const trailMapBar = `
      <div class="awf-trail-sim ${a.journeyState === 'blizzard' ? 'is-blizzard' : ''} ${a.journeyState === 'axle' ? 'is-broken' : ''}">
        ${a.journeyState === 'blizzard' ? '<div class="awf-snow-layer" aria-hidden="true"></div>' : ''}
        <div class="awf-trail-sim-head">
          <span>🗺️ 3-LEG TRAIL: ${esc(a.legLabel)}</span>
          <span>${a.route === 'hastings' ? '⚠️ Hastings Shortcut' : '🛤️ Main California Trail'}</span>
        </div>
        <div class="awf-trail-track">
          <div class="awf-trail-line"></div>
          <div class="awf-landmark ${a.wagonPos >= 6 ? 'is-reached' : ''}" style="left:6%"><span>🏕️</span><small>Missouri</small></div>
          <div class="awf-landmark ${a.wagonPos >= 38 ? 'is-reached' : ''}" style="left:38%"><span>🪶</span><small>Ft Laramie</small></div>
          <div class="awf-landmark ${a.wagonPos >= 70 ? 'is-reached' : ''}" style="left:70%"><span>🏔️</span><small>Donner Pass</small></div>
          <div class="awf-landmark ${a.wagonPos >= 93 ? 'is-reached' : ''}" style="left:93%"><span>⛏️</span><small>Sutter’s Mill</small></div>
          <div class="awf-wagon-sprite ${a.journeyState === 'rolling' ? 'is-rolling' : ''}"
               style="left:${a.wagonPos}%; transform: translate(-50%, ${sagPx}px) ${a.journeyState === 'axle' ? 'rotate(-16deg)' : ''};">
            ${wagonSVG}${a.journeyState === 'blizzard' ? '<span class="awf-wagon-flag">❄️</span>' : a.journeyState === 'axle' ? '<span class="awf-wagon-flag">💥</span>' : ''}
          </div>
        </div>
      </div>
    `;

    let rightHTML = '';
    if (a.solved) {
      rightHTML = `
        ${trailMapBar}
        <div class="awf-solved-chip">
          ✅ <strong>Sutter’s Mill Reached!</strong> Exam takeaway: 1849 migrants had to leave in <strong>April/May</strong> (for spring grass), use <strong>oxen</strong>, sign the <strong>1851 Fort Laramie Treaty</strong> to cross Plains hunting grounds, and avoid the <strong>1846 Donner Party</strong> shortcut snow trap.
        </div>
        <button type="button" class="awf-next-btn" data-awf-step="act2">🚂 Board the Kansas Pacific → Act 2: 1869 Plains Homestead</button>
      `;
    } else if (a.stage === 'laramie') {
      rightHTML = `
        ${trailMapBar}
        <div class="awf-dilemma-card">
          <div class="awf-step-label">🪶 TRAIL EVENT AT FORT LARAMIE (LEG 2 OF 3)</div>
          <p class="awf-help">Your wagons have rolled onto Lakota and Cheyenne buffalo hunting grounds and tensions are rising! How did the US government try to keep the emigrant trail safe in <strong>1851</strong>?</p>
          <div class="awf-choice-group">
            <button type="button" class="awf-choice" data-a1-treaty="laramie">📜 <strong>1851 Fort Laramie Treaty</strong> — promise Plains nations annual payments in return for safe wagon passage</button>
            <button type="button" class="awf-choice" data-a1-treaty="dawes">📄 <strong>1887 Dawes Act</strong> — divide tribal reservations into private 160-acre plots</button>
          </div>
        </div>
      `;
    } else {
      const busy = a.stage === 'rolling';
      rightHTML = `
        ${trailMapBar}
        <div class="awf-sim-controls">
          <div class="awf-sim-row">
            <span class="awf-field-label">1. Departure Month:</span>
            <div class="awf-seg-group">
              <button type="button" class="awf-seg-btn ${a.depart === 'march' ? 'is-active' : ''}" data-a1-depart="march" ${busy ? 'disabled' : ''}>❄️ March</button>
              <button type="button" class="awf-seg-btn ${a.depart === 'may' ? 'is-active' : ''}" data-a1-depart="may" ${busy ? 'disabled' : ''}>🌱 Late April / May</button>
              <button type="button" class="awf-seg-btn ${a.depart === 'august' ? 'is-active' : ''}" data-a1-depart="august" ${busy ? 'disabled' : ''}>🍂 August</button>
            </div>
          </div>

          <div class="awf-sim-row">
            <span class="awf-field-label">2. Sierra Nevada Route:</span>
            <div class="awf-seg-group">
              <button type="button" class="awf-seg-btn ${a.route === 'hastings' ? 'is-active' : ''}" data-a1-route="hastings" ${busy ? 'disabled' : ''}>⛰️ Hastings Shortcut</button>
              <button type="button" class="awf-seg-btn ${a.route === 'trail' ? 'is-active' : ''}" data-a1-route="trail" ${busy ? 'disabled' : ''}>🛤️ Main California Trail</button>
            </div>
          </div>

          <div class="awf-wagon-gauge-box ${overloaded ? 'is-overloaded' : ''}">
            <div class="awf-wagon-gauge-top">
              <span>📦 <strong>3. Pack Wagon Bed</strong> (tap crates to load/unload)</span>
              <span><strong>${lbs} / ${MAX_SAFE_LBS} lb</strong> ${overloaded ? '⚠️ OVERLOADED!' : ''}</span>
            </div>
            <div class="awf-wagon-gauge-bar">
              <span style="width:${Math.min(100, Math.round((lbs / MAX_SAFE_LBS) * 100))}%"></span>
            </div>
          </div>

          <div class="awf-crate-grid">
            ${A1_CARGO.map((c) => {
              const packed = a.cargo.has(c.id);
              return `
                <button type="button" class="awf-crate-btn ${packed ? 'is-packed' : ''}" data-a1-crate="${c.id}" ${busy ? 'disabled' : ''}>
                  <span class="awf-crate-top"><span>${c.icon} ${c.name}</span><strong>${c.lbs} lb</strong></span>
                  <small>${c.desc}</small>
                </button>`;
            }).join('')}
          </div>

          <button type="button" class="awf-primary-cta" id="awf-a1-launch" ${busy ? 'disabled' : ''}>
            ${busy ? '🐂 WAGON ROLLING WEST…' : '🐂 ROLL THE WAGON WEST!'}
          </button>
        </div>
      `;
    }

    return `
      <div class="awf-room-wrap">
        <div class="awf-room-grid">
          ${renderCleanSourceDeskHTML({ tabKey: 'act1', list: ROOM_SOURCES.act1 })}
          <div class="awf-puzzle-card ${shaking ? 'is-shaking' : ''}">
            <div class="awf-room-header">
              <div>
                <div class="awf-room-kicker">ACT 1 OF 4 • LOCK #1 • 1849 OVERLAND TRAIL</div>
                <h3 class="awf-room-title">Cross the Sierra Before First Snow</h3>
              </div>
              <span class="awf-lock-pill ${a.solved ? 'is-open' : ''}">${a.solved ? '🔓 CRACKED' : '🔒 LOCKED'}</span>
            </div>
            ${renderTaskDirectiveBannerHTML({
              whatToDo: 'Pack your wagon without snapping the axle, solve the Fort Laramie dilemma, and cross Donner Pass before winter snows.',
              whyItMatters: 'Exam core (KT1): April/May grass window, oxen, 1851 Fort Laramie Treaty, and the 1846 Donner Party shortcut trap.',
              solved: a.solved,
            })}
            ${rightHTML}
            ${renderFeedbackHTML('act1')}
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({ items: caseFileItems() })}
      </div>
    `;
  }

  // ===========================================================================
  // ACT 2 (1862–74): BRASS SAFE -> INTERACTIVE ILLUSTRATED SVG PLAINS HOMESTEAD
  // ===========================================================================
  function renderSVGHomesteadHTML() {
    const z = state.a2.zonesSolved;
    return `
      <div class="awf-svg-farm-wrap">
        <svg viewBox="0 0 600 265" class="awf-svg-farm" role="img" aria-label="Interactive 160-acre Great Plains homestead scene">
          <defs>
            <linearGradient id="awfSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${z.water ? '#1d4ed8' : '#334155'}" />
              <stop offset="65%" stop-color="${z.water ? '#60a5fa' : '#92400e'}" />
              <stop offset="100%" stop-color="${z.water ? '#fef08a' : '#f59e0b'}" />
            </linearGradient>
            <linearGradient id="awfPrairie" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${z.water ? '#4d7c0f' : '#854d0e'}" />
              <stop offset="100%" stop-color="${z.water ? '#14532d' : '#451a03'}" />
            </linearGradient>
          </defs>

          <!-- Sky & Sun -->
          <rect x="0" y="0" width="600" height="164" fill="url(#awfSky)" />
          <circle cx="515" cy="46" r="24" fill="#fde047" opacity="0.9" />
          <path d="M0 148 Q120 112 245 144 T600 146 L600 265 L0 265 Z" fill="url(#awfPrairie)" />
          <!-- Prairie Hill for Sod House -->
          <path d="M0 158 Q75 98 188 152 L188 215 L0 215 Z" fill="${z.water ? '#3f6212' : '#713f12'}" />

          <!-- Crop rows on right -->
          <g opacity="${z.water ? '0.95' : '0.45'}">
            <rect x="345" y="182" width="150" height="62" rx="8" fill="${z.water ? '#65a30d' : '#78350f'}" stroke="${z.water ? '#bef264' : '#a16207'}" stroke-width="1.5" />
            <line x1="356" y1="198" x2="484" y2="198" stroke="${z.water ? '#d9f99d' : '#92400e'}" stroke-width="3" stroke-dasharray="10 6" />
            <line x1="356" y1="214" x2="484" y2="214" stroke="${z.water ? '#d9f99d' : '#92400e'}" stroke-width="3" stroke-dasharray="10 6" />
            <line x1="356" y1="230" x2="484" y2="230" stroke="${z.water ? '#d9f99d' : '#92400e'}" stroke-width="3" stroke-dasharray="10 6" />
          </g>

          <!-- ZONE 1: SHELTER (SOD HOUSE) -->
          <g class="awf-svg-zone ${z.shelter ? 'is-built' : ''}" data-a2-zone="shelter" tabindex="0" role="button" aria-label="Shelter zone: build Sod House">
            <rect x="20" y="102" width="162" height="118" rx="10" fill="transparent" />
            ${
              z.shelter
                ? `
                  <!-- Cut Sod House built into hillside -->
                  <rect x="36" y="138" width="128" height="62" rx="3" fill="#785233" stroke="#d97706" stroke-width="2" />
                  <!-- Turf brick lines -->
                  <line x1="36" y1="154" x2="164" y2="154" stroke="#451a03" stroke-width="1.5" />
                  <line x1="36" y1="170" x2="164" y2="170" stroke="#451a03" stroke-width="1.5" />
                  <line x1="36" y1="186" x2="164" y2="186" stroke="#451a03" stroke-width="1.5" />
                  <!-- Grass turf roof -->
                  <path d="M28 140 L100 112 L172 140 Z" fill="#4d7c0f" stroke="#a3e635" stroke-width="2" />
                  <!-- Door & Warm glowing window -->
                  <rect x="86" y="162" width="26" height="38" rx="2" fill="#451a03" stroke="#fbbf24" stroke-width="1.5" />
                  <rect x="48" y="158" width="24" height="22" rx="2" fill="#fef08a" stroke="#78350f" stroke-width="2" />
                  <rect x="126" y="158" width="24" height="22" rx="2" fill="#fef08a" stroke="#78350f" stroke-width="2" />
                  <rect x="44" y="207" width="112" height="20" rx="10" fill="#065f46" stroke="#34d399" />
                  <text x="100" y="221" text-anchor="middle" fill="#ecfdf5" font-size="10.5" font-weight="800">✓ SOD HOUSE</text>
                `
                : `
                  <rect x="34" y="128" width="134" height="72" rx="8" fill="rgba(15,23,42,0.52)" stroke="#fbbf24" stroke-width="2" stroke-dasharray="6 4" />
                  <text x="101" y="158" text-anchor="middle" fill="#fef08a" font-size="12" font-weight="900">🌳 NO TREES!</text>
                  <text x="101" y="177" text-anchor="middle" fill="#e2e8f0" font-size="10.5" font-weight="700">Click to build Shelter</text>
                `
            }
          </g>

          <!-- ZONE 2: WATER (SPINNING WIND PUMP) -->
          <g class="awf-svg-zone ${z.water ? 'is-built' : ''}" data-a2-zone="water" tabindex="0" role="button" aria-label="Water zone: build Wind Pump">
            <rect x="208" y="42" width="122" height="196" rx="10" fill="transparent" />
            ${
              z.water
                ? `
                  <!-- Wooden Wind Pump Tower -->
                  <line x1="252" y1="200" x2="269" y2="86" stroke="#fde68a" stroke-width="3.5" />
                  <line x1="286" y1="200" x2="269" y2="86" stroke="#fde68a" stroke-width="3.5" />
                  <line x1="257" y1="168" x2="281" y2="168" stroke="#f59e0b" stroke-width="2" />
                  <line x1="261" y1="138" x2="277" y2="138" stroke="#f59e0b" stroke-width="2" />
                  <line x1="269" y1="90" x2="269" y2="200" stroke="#94a3b8" stroke-width="2" />
                  <!-- Water trough -->
                  <rect x="242" y="196" width="54" height="14" rx="4" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5" />
                  <!-- Spinning Blades Group -->
                  <g class="awf-windmill-blades">
                    <circle cx="269" cy="86" r="24" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5 3" />
                    <line x1="269" y1="60" x2="269" y2="112" stroke="#fef3c7" stroke-width="3.5" />
                    <line x1="243" y1="86" x2="295" y2="86" stroke="#fef3c7" stroke-width="3.5" />
                    <line x1="251" y1="68" x2="287" y2="104" stroke="#fde68a" stroke-width="2.5" />
                    <line x1="287" y1="68" x2="251" y2="104" stroke="#fde68a" stroke-width="2.5" />
                    <circle cx="269" cy="86" r="5" fill="#b45309" stroke="#fef08a" stroke-width="1.5" />
                  </g>
                  <rect x="215" y="216" width="108" height="20" rx="10" fill="#065f46" stroke="#34d399" />
                  <text x="269" y="230" text-anchor="middle" fill="#ecfdf5" font-size="10.5" font-weight="800">✓ WIND PUMP</text>
                `
                : `
                  <rect x="212" y="128" width="114" height="72" rx="8" fill="rgba(15,23,42,0.52)" stroke="#fbbf24" stroke-width="2" stroke-dasharray="6 4" />
                  <text x="269" y="158" text-anchor="middle" fill="#fef08a" font-size="12" font-weight="900">☀️ DRY SOIL!</text>
                  <text x="269" y="177" text-anchor="middle" fill="#e2e8f0" font-size="10.5" font-weight="700">Click to pump Water</text>
                `
            }
          </g>

          <!-- ZONE 3: FENCE (1874 BARBED WIRE & LONGHORNS) -->
          <g class="awf-svg-zone ${z.fence ? 'is-built' : ''}" data-a2-zone="fence" tabindex="0" role="button" aria-label="Crop field zone: build 1874 Barbed Wire">
            <rect x="342" y="126" width="246" height="126" rx="10" fill="transparent" />
            <!-- Roaming Longhorn silhouette (pushed back outside fence when solved!) -->
            <g transform="translate(${z.fence ? 525 : 448}, 160)" class="${z.fence ? '' : 'awf-cattle-roam'}">
              <ellipse cx="22" cy="18" rx="18" ry="10" fill="#57361e" stroke="#fde68a" stroke-width="1.2" />
              <circle cx="6" cy="14" r="6" fill="#57361e" stroke="#fde68a" stroke-width="1" />
              <!-- Long horns -->
              <path d="M2 10 Q-7 2 -11 6 M8 9 Q12 1 18 4" stroke="#fef3c7" stroke-width="2.2" fill="none" />
              <line x1="12" y1="26" x2="12" y2="36" stroke="#3b2312" stroke-width="2.6" />
              <line x1="30" y1="26" x2="30" y2="36" stroke="#3b2312" stroke-width="2.6" />
            </g>
            ${
              z.fence
                ? `
                  <!-- 1874 Glidden Barbed Wire Fence protecting wheat -->
                  <g stroke="#e2e8f0" stroke-width="1.8">
                    <line x1="348" y1="172" x2="348" y2="238" stroke="#92400e" stroke-width="4" />
                    <line x1="422" y1="172" x2="422" y2="238" stroke="#92400e" stroke-width="4" />
                    <line x1="498" y1="172" x2="498" y2="238" stroke="#92400e" stroke-width="4" />
                    <line x1="348" y1="184" x2="498" y2="184" stroke-dasharray="6 4" />
                    <line x1="348" y1="202" x2="498" y2="202" stroke-dasharray="6 4" />
                    <line x1="348" y1="220" x2="498" y2="220" stroke-dasharray="6 4" />
                  </g>
                  <rect x="358" y="236" width="142" height="20" rx="10" fill="#065f46" stroke="#34d399" />
                  <text x="429" y="250" text-anchor="middle" fill="#ecfdf5" font-size="10.5" font-weight="800">✓ 1874 BARBED WIRE</text>
                `
                : `
                  <rect x="348" y="128" width="150" height="44" rx="8" fill="rgba(127,29,29,0.72)" stroke="#fb923c" stroke-width="2" stroke-dasharray="6 4" />
                  <text x="423" y="147" text-anchor="middle" fill="#fef08a" font-size="11.5" font-weight="900">🐂 LONGHORNS ATTACK!</text>
                  <text x="423" y="163" text-anchor="middle" fill="#fed7aa" font-size="10" font-weight="700">Click to fence crops</text>
                `
            }
          </g>
        </svg>
      </div>
    `;
  }

  function renderAct2HTML() {
    const a = state.a2;
    const deskList = a.stage === 1 && !a.solved ? ROOM_SOURCES.act2_safe : ROOM_SOURCES.act2_farm;
    const curAcres = SAFE_ACRE_STOPS[a.acreIdx];
    const curYear = SAFE_YEAR_STOPS[a.yearIdx];

    let rightHTML = '';
    if (a.solved) {
      rightHTML = `
        ${renderSVGHomesteadHTML()}
        <div class="awf-solved-chip">
          ✅ <strong>160-Acre Homestead Thriving!</strong> Exam takeaway: The <strong>1862 Homestead Act</strong> granted <strong>160 acres</strong>, and settlers conquered the Plains using <strong>sod houses</strong>, <strong>self-governing wind pumps</strong>, and <strong>Glidden’s 1874 barbed wire</strong>.
        </div>
        <button type="button" class="awf-next-btn" data-awf-step="act3">🪶 Ride to the Black Hills → Act 3: Pahá Sápa (1876)</button>
      `;
    } else if (a.stage === 1) {
      rightHTML = `
        <div class="awf-safe-vault">
          <div class="awf-safe-title">🔐 STEP 1 OF 2 • NEBRASKA LAND-OFFICE BRASS SAFE</div>
          <p class="awf-help">Use the <strong>106px pocket glass</strong> on the two documents on the left to read the exact numbers written on them — then spin both brass dials!</p>
          <div class="awf-safe-wheels">
            <div class="awf-safe-wheel-card">
              <span class="awf-wheel-label">📜 HOMESTEAD PLOT SIZE</span>
              <div class="awf-wheel-spinner">
                <button type="button" class="awf-wheel-arrow" data-a2-dial="acre:-1" aria-label="Decrease acres">▼</button>
                <div class="awf-wheel-readout">${curAcres} <small>acres</small></div>
                <button type="button" class="awf-wheel-arrow" data-a2-dial="acre:1" aria-label="Increase acres">▲</button>
              </div>
              <small class="awf-wheel-sub">Read off Certificate No. 1</small>
            </div>
            <div class="awf-safe-wheel-card">
              <span class="awf-wheel-label">⛓️ BARBED-WIRE PATENT YEAR</span>
              <div class="awf-wheel-spinner">
                <button type="button" class="awf-wheel-arrow" data-a2-dial="year:-1" aria-label="Decrease year">▼</button>
                <div class="awf-wheel-readout">${curYear}</div>
                <button type="button" class="awf-wheel-arrow" data-a2-dial="year:1" aria-label="Increase year">▲</button>
              </div>
              <small class="awf-wheel-sub">Read off Glidden’s Patent header</small>
            </div>
          </div>
          <button type="button" class="awf-primary-cta" id="awf-a2-open-safe">🔓 SPIN THE BRASS HANDLE</button>
        </div>
      `;
    } else {
      rightHTML = `
        <div class="awf-step-label">STEP 2 OF 2 • BUILD YOUR 160-ACRE PLAINS HOMESTEAD</div>
        <p class="awf-help">Select a Plains invention below, then click the matching zone right on the illustrated prairie scene!</p>
        <div class="awf-tool-belt">
          ${FARM_TOOLS.map(
            (t) => `
            <button type="button" class="awf-tool-chip ${a.activeTool === t.id ? 'is-selected' : ''}" data-a2-tool="${t.id}">
              ${t.icon} ${t.label}
            </button>`,
          ).join('')}
        </div>
        ${renderSVGHomesteadHTML()}
      `;
    }

    return `
      <div class="awf-room-wrap">
        <div class="awf-room-grid">
          ${renderCleanSourceDeskHTML({ tabKey: 'act2', list: deskList })}
          <div class="awf-puzzle-card">
            <div class="awf-room-header">
              <div>
                <div class="awf-room-kicker">ACT 2 OF 4 • LOCK #2 • 1862–1874 GREAT PLAINS</div>
                <h3 class="awf-room-title">The Brass Patent Safe &amp; Sod Farm</h3>
              </div>
              <span class="awf-lock-pill ${a.solved ? 'is-open' : ''}">${a.solved ? '🔓 CRACKED' : '🔒 LOCKED'}</span>
            </div>
            ${renderTaskDirectiveBannerHTML({
              whatToDo:
                a.stage === 1 && !a.solved
                  ? 'Zoom into Certificate No. 1 and Glidden’s Patent to read the exact numbers and unlock the brass safe.'
                  : 'Pick an invention and click directly onto the hillside, dry soil, or wheat field on the homestead scene.',
              whyItMatters: 'Exam core (KT2): 1862 Homestead Act (160 acres), sod houses, wind pumps, and 1874 barbed wire.',
              solved: a.solved,
            })}
            ${rightHTML}
            ${renderFeedbackHTML('act2')}
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({ items: caseFileItems() })}
      </div>
    `;
  }

  // ===========================================================================
  // ACT 3 (1868–76): TIPPING DOMINOES + TWO-CLUE RED HORSE ARTWORK DETECTIVE
  // ===========================================================================
  function renderAct3HTML() {
    const a = state.a3;
    const used = new Set(a.slots.filter(Boolean));
    const needClick = a.stage === 2 && !a.solved;

    let rightHTML = '';
    if (a.solved) {
      rightHTML = `
        <div class="awf-solved-chip">
          ✅ <strong>Exam Takeaway Locked In:</strong> <strong>1868 Fort Laramie Treaty</strong> → <strong>1874 Custer’s gold discovery</strong> → <strong>Lakota refusal to sell Pahá Sápa</strong> → <strong>June 1876 Greasy Grass / Little Bighorn</strong> (recorded firsthand by Lakota warrior <strong>Red Horse</strong>).
        </div>
        <button type="button" class="awf-next-btn" data-awf-step="act4">🗞️ Enter the 1890 Newsroom → Act 4: The Printing Press</button>
      `;
    } else if (a.stage === 1) {
      rightHTML = `
        <div class="awf-step-label">STEP 1 OF 2 • SET UP &amp; TIP THE 4 DOMINOES</div>
        <p class="awf-help">Tap 4 tiles below to stand them on the domino track in cause-and-effect order (1 tile is an 1887 trap!). Tap a standing domino to remove it.</p>
        <div class="awf-domino-track ${a.tipped ? 'is-tipped' : ''}">
          ${a.slots
            .map((id, i) => {
              const d = A3_DOMINOES.find((x) => x.id === id);
              return `
                <button type="button" class="awf-domino-stand ${d ? 'is-loaded' : ''}" style="--domino-idx:${i}" data-a3-slot="${i}">
                  <span class="awf-domino-num">DOMINO ${i + 1}</span>
                  ${d ? `<strong>${d.year}</strong><span>${d.short}</span>` : '<span class="awf-chain-empty">Tap tile below</span>'}
                </button>`;
            })
            .join('')}
        </div>
        <div class="awf-cards">
          ${A3_DOMINOES.map(
            (d) => `
            <button type="button" class="awf-card ${used.has(d.id) ? 'is-used' : ''}" data-a3-tile="${d.id}" ${used.has(d.id) ? 'disabled' : ''}>
              <strong>${d.year}</strong>
              <span>${d.short}</span>
            </button>`,
          ).join('')}
        </div>
        <button type="button" class="awf-primary-cta" id="awf-a3-tip">▶ PUSH THE FIRST DOMINO!</button>
      `;
    } else {
      rightHTML = `
        <div class="awf-solved-chip">✅ Dominoes toppled in exact causal sequence!</div>
        <div class="awf-step-label">STEP 2 OF 2 • TWO-CLUE ARTWORK DETECTIVE (${a.clueRings.length}/2 FOUND)</div>
        <div class="awf-detective-prompt">
          <p>Use your <strong>106px pocket glass</strong> on <strong>Red Horse’s 1881 Lakota drawing</strong> on the left and <strong>click directly on BOTH visual clues</strong> to prove this is a Lakota eyewitness account of the battle:</p>
          <div class="awf-clue-checklist">
            <div class="awf-clue-check ${a.cluesFound.cavalry ? 'is-found' : ''}">
              <span>${a.cluesFound.cavalry ? '✅' : '🔍'}</span>
              <span><strong>Clue 1 (Left side):</strong> Fallen US 7th Cavalry soldiers wearing dark blue trousers</span>
            </div>
            <div class="awf-clue-check ${a.cluesFound.warrior ? 'is-found' : ''}">
              <span>${a.cluesFound.warrior ? '✅' : '🔍'}</span>
              <span><strong>Clue 2 (Right side):</strong> Lakota warrior wearing a feathered war bonnet beside battle arrows</span>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="awf-room-wrap">
        <div class="awf-room-grid">
          ${renderCleanSourceDeskHTML({
            tabKey: 'act3',
            list: ROOM_SOURCES.act3,
            clickableId: needClick ? 'a3_redhorse' : null,
            rings: a.clueRings,
          })}
          <div class="awf-puzzle-card">
            <div class="awf-room-header">
              <div>
                <div class="awf-room-kicker">ACT 3 OF 4 • LOCK #3 • 1868–1876 PAHÁ SÁPA / BLACK HILLS</div>
                <h3 class="awf-room-title">The Black Hills Dominoes</h3>
              </div>
              <span class="awf-lock-pill ${a.solved ? 'is-open' : ''}">${a.solved ? '🔓 CRACKED' : '🔒 LOCKED'}</span>
            </div>
            ${renderTaskDirectiveBannerHTML({
              whatToDo:
                a.stage === 1 && !a.solved
                  ? 'Stand 4 dominoes in cause-and-effect order and push them over.'
                  : 'Zoom into Red Horse’s 1881 drawing on the left and click BOTH eyewitness details to stamp emerald discovery rings.',
              whyItMatters: 'Exam core (KT2/KT3): how 1874 gold broke the 1868 treaty and led to Little Bighorn / Greasy Grass.',
              solved: a.solved,
            })}
            ${rightHTML}
            ${renderFeedbackHTML('act3')}
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({ items: caseFileItems() })}
      </div>
    `;
  }

  // ===========================================================================
  // ACT 4 (1871–90): ZERO-SPOILER EDITOR'S INK-STAMP PRINTING PRESS
  // ===========================================================================
  function renderAct4HTML() {
    const a = state.a4;
    const plate = A4_PRESS_PLATES[Math.min(a.plateIdx, A4_PRESS_PLATES.length - 1)];
    const stampedCount = Object.keys(a.stamped).length;
    const isCurrentStamped = Boolean(a.stamped[plate.id]);
    const thudding = Date.now() - a.thudStamp < 420;

    const leftDesk = `
      <div class="awf-desk">
        <div class="awf-desk-head">
          <span>🗞️ NEWSROOM PHOTOGRAPH TRAY (${stampedCount}/4 STAMPED)</span>
          <span class="awf-desk-count">${plate.stepLabel}</span>
        </div>
        <div class="awf-src-tabs">
          ${A4_PRESS_PLATES.map((p, i) => {
            const done = Boolean(a.stamped[p.id]);
            return `<button type="button" class="awf-src-tab ${i === a.plateIdx ? 'is-active' : ''} ${done ? 'is-found' : ''}" data-a4-plate="${i}">${done ? '✓ ' : ''}Photo ${i + 1}</button>`;
          }).join('')}
        </div>
        ${renderPocketGlassHTML({
          id: plate.id,
          img: plate.img,
          alt: plate.alt,
          caption: isCurrentStamped ? `✅ ${plate.headline}` : plate.preCaption,
        })}
        ${
          isCurrentStamped
            ? `<div class="awf-plate-brief"><strong>📰 GCSE Takeaway Unlocked:</strong> ${plate.clue}</div>`
            : ''
        }
      </div>
    `;

    let rightHTML = '';
    if (a.solved) {
      rightHTML = `
        <div class="awf-newspaper-sheet ${thudding ? 'is-thudding' : ''}">
          <div class="awf-newspaper-mast">THE FRONTIER CHRONICLE • 1890 SPECIAL EDITION</div>
          <div class="awf-newspaper-cols">
            ${A4_PRESS_PLATES.map((p) => {
              const st = A4_STAMPS.find((s) => s.id === a.stamped[p.id]);
              return `
                <div class="awf-news-col is-stamped">
                  <span class="awf-news-col-head">${p.headline}</span>
                  <div class="awf-ink-mark">${st.icon} ${st.label}</div>
                </div>`;
            }).join('')}
          </div>
        </div>
        <div class="awf-solved-chip">
          ✅ <strong>1890 Special Edition Printed!</strong> All 4 exam pillars locked in: <strong>Buffalo Destruction</strong>, <strong>Fences &amp; Big Die-Up</strong>, <strong>Assimilation (Carlisle &amp; 1887 Dawes Act)</strong>, and <strong>Military Force (Wounded Knee)</strong>.
        </div>
        <button type="button" class="awf-next-btn" data-awf-step="finale">🎬 WATCH THE 3-SCENE ARCHIVE FINALE (1890) →</button>
      `;
    } else {
      rightHTML = `
        <div class="awf-step-label">INSPECT &amp; INK-STAMP ${plate.stepLabel}</div>
        <p class="awf-help">Inspect <strong>${plate.archiveLabel}</strong> with your pocket glass first — then slam the matching wooden rubber stamp onto the 1890 front page!</p>
        <div class="awf-stamp-rack">
          ${A4_STAMPS.map(
            (st) => `
            <button type="button" class="awf-rubber-stamp" data-a4-stamp="${st.id}">
              <span class="awf-stamp-icon">${st.icon}</span>
              <span class="awf-stamp-label">${st.label}</span>
              <small>${st.sub}</small>
            </button>`,
          ).join('')}
        </div>

        <div class="awf-newspaper-sheet ${thudding ? 'is-thudding' : ''}" aria-label="The Frontier Chronicle 1890 Front Page">
          <div class="awf-newspaper-mast">THE FRONTIER CHRONICLE • 1890 SPECIAL EDITION</div>
          <div class="awf-newspaper-cols">
            ${A4_PRESS_PLATES.map((p, i) => {
              const stId = a.stamped[p.id];
              const st = A4_STAMPS.find((s) => s.id === stId);
              return `
                <div class="awf-news-col ${st ? 'is-stamped' : ''} ${i === a.plateIdx && !st ? 'is-current' : ''}">
                  <span class="awf-news-col-head">COLUMN ${i + 1}: ${st ? p.headline : p.archiveLabel}</span>
                  ${
                    st
                      ? `<div class="awf-ink-mark">${st.icon} ${st.label}</div>`
                      : `<div class="awf-news-blank">Inspect photo &amp; stamp…</div>`
                  }
                </div>`;
            }).join('')}
          </div>
        </div>
      `;
    }

    return `
      <div class="awf-room-wrap">
        <div class="awf-room-grid">
          ${leftDesk}
          <div class="awf-puzzle-card">
            <div class="awf-room-header">
              <div>
                <div class="awf-room-kicker">ACT 4 OF 4 • FINAL LOCK #4 • 1871–1890 CLOSING THE FRONTIER</div>
                <h3 class="awf-room-title">The Editor’s Printing Press</h3>
              </div>
              <span class="awf-lock-pill ${a.solved ? 'is-open' : ''}">${a.solved ? '🔓 PRINTED' : '🔒 UNPRINTED'}</span>
            </div>
            ${renderTaskDirectiveBannerHTML({
              whatToDo: 'Inspect each photograph yourself (zero hints beforehand!) and slam the matching wooden stamp onto the 1890 front page.',
              whyItMatters: 'Exam core (KT3): buffalo slaughter, fenced ranges, assimilation (Carlisle & Dawes Act), and Wounded Knee.',
              solved: a.solved,
            })}
            ${rightHTML}
            ${renderFeedbackHTML('act4')}
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({ items: caseFileItems() })}
      </div>
    `;
  }

  // ===========================================================================
  // FINALE & MASTERY
  // ===========================================================================
  function renderFinaleHTML() {
    if (state.finaleBeat < FINALE.length) {
      return renderCinemaScene({ scene: FINALE[state.finaleBeat], idx: state.finaleBeat, total: FINALE.length, kind: 'finale' });
    }
    const gold = state.mistakes <= 2;
    return `
      <div class="awf-room-wrap">
        <div class="awf-room-grid">
          <figure class="awf-plate-frame">
            <img src="${IMG}l05_p3_windmill_sod_farm.jpg" alt="Plains homesteading family beside their sod house and wind pump" class="awf-archival-img" />
            <figcaption class="awf-plate-caption">🏛️ Frontier Chronicle complete • ${gold ? '🏅 GOLD HISTORIAN SEAL' : '🥈 SILVER HISTORIAN SEAL'}</figcaption>
          </figure>
          <div class="awf-puzzle-card">
            <div class="awf-room-header">
              <div>
                <div class="awf-room-kicker">${gold ? '🏅 GOLD HISTORIAN SEAL AWARDED' : '🥈 SILVER HISTORIAN SEAL AWARDED'}</div>
                <h3 class="awf-room-title">1890 Special Edition Printed (${state.score} pts)</h3>
              </div>
              <span class="awf-lock-pill is-open">🔓 4/4 LOCKS</span>
            </div>
            <div class="awf-summary-grid">
              <div><strong>1. 1849 Gold Rush Trail</strong>Leave April/May, oxen, 1851 Fort Laramie Treaty &amp; avoid Donner shortcut</div>
              <div><strong>2. 1862–74 Plains Survival</strong>160-acre Homestead Act, sod houses, wind pumps &amp; 1874 barbed wire</div>
              <div><strong>3. 1868–76 Pahá Sápa</strong>1868 Treaty → 1874 Gold → Refusal → 1876 Greasy Grass (Red Horse)</div>
              <div><strong>4. 1871–90 Frontier Closed</strong>Buffalo killed, Big Die-Up fences, Carlisle/Dawes Act &amp; Wounded Knee</div>
            </div>
            ${renderWorkbookCodeCardHTML({
              slotLabel: 'OFFICIAL HISTORICAL VERDICT PHRASE',
              phrase: VERDICT_PHRASE,
              instruction:
                'Record this Historical Verdict Phrase in your planner, exercise book or class assignment (Teams / Google Classroom) to verify completion.',
            })}
            <div class="awf-mastery-actions">
              <button type="button" class="awf-secondary-cta" data-awf-end-dot="0">🎬 Rewatch Finale</button>
              <button type="button" class="awf-secondary-cta" id="awf-reset-btn">↺ Play Again</button>
            </div>
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({ heading: '📂 COMPLETE GCSE AMERICAN WEST CASE FILE', items: caseFileItems() })}
      </div>
    `;
  }

  // ===========================================================================
  // GAMEPLAY ACTIONS
  // ===========================================================================
  function finishSierraCrossing() {
    const a = state.a1;
    a.stage = 'rolling';
    a.journeyState = 'rolling';
    a.legLabel = 'Leg 2 → Crossing the High Sierra Nevada…';
    a.wagonPos = 70;
    render();

    after(620, () => {
      if (a.depart === 'august' || a.route === 'hastings') {
        a.stage = 1;
        a.journeyState = 'blizzard';
        a.legLabel = 'Trapped by Blizzard at Donner Pass!';
        music.blizzard();
        recordMistake(
          'act1',
          a.route === 'hastings'
            ? 'BLIZZARD AT DONNER PASS! Like the 1846 Donner Party, the untested Hastings Shortcut delayed you until winter snow blocked the Sierra Nevada!'
            : 'BLIZZARD AT DONNER PASS! Leaving in August meant reaching the high Sierra Nevada in deep winter snow!',
        );
        render();
        return;
      }

      a.legLabel = 'Leg 3 → Descending to Sutter’s Mill, California!';
      a.wagonPos = 93;
      render();

      after(620, () => {
        a.stage = 1;
        a.journeyState = 'arrived';
        a.solved = true;
        a.legLabel = 'Arrived safely at Sutter’s Mill (1849)!';
        state.feedback.act1 = null;
        addScore(25);
        music.wagonSuccess();
        playVoice('aw_deb_1');
        render();
      });
    });
  }

  function launchWagonJourney() {
    const a = state.a1;
    const lbs = cargoWeight();
    if (lbs === 0) {
      state.feedback.act1 = { type: 'err', msg: '📦 Your wagon bed is empty! Pack supplies before rolling west.' };
      music.wrong();
      render();
      return;
    }
    if (lbs > MAX_SAFE_LBS) {
      a.wagonPos = 22;
      a.journeyState = 'axle';
      a.legLabel = 'Wooden axle snapped on the prairie!';
      a.shakeStamp = Date.now();
      music.creak();
      recordMistake('act1', `SNAP! ${lbs} lb crushed your wooden axle (max ${MAX_SAFE_LBS} lb). Unload heavy luxuries like the oak dresser or silk suits!`);
      render();
      return;
    }
    if (!a.cargo.has('oxen') || !a.cargo.has('food') || !a.cargo.has('tools') || a.cargo.size !== 3) {
      a.wagonPos = 30;
      a.journeyState = 'starve';
      a.legLabel = 'Stalled on the Plains!';
      recordMistake('act1', 'You stalled on the Plains! A forty-niner wagon needs all three essentials: Oxen Team, 5 Months Food, and Picks & Gold Pan.');
      render();
      return;
    }
    if (a.depart === 'march') {
      a.wagonPos = 24;
      a.journeyState = 'starve';
      a.legLabel = 'Stalled in March — no prairie grass!';
      recordMistake('act1', 'Too early! In March the prairie grass has not grown yet, so your oxen starve before Fort Laramie. Try Late April / May.');
      render();
      return;
    }

    // Leg 1: Roll from Missouri (6%) to Fort Laramie (38%)
    state.feedback.act1 = null;
    a.stage = 'rolling';
    a.journeyState = 'rolling';
    a.legLabel = 'Leg 1 → Rolling west to Fort Laramie…';
    a.wagonPos = 38;
    music.creak();
    render();

    after(620, () => {
      if (!a.laramiePassed) {
        a.stage = 'laramie';
        a.journeyState = 'idle';
        a.legLabel = 'Paused at Fort Laramie (1851 Dilemma)';
        music.click();
        render();
      } else {
        finishSierraCrossing();
      }
    });
  }

  function tryOpenBrassSafe() {
    const a = state.a2;
    const acres = SAFE_ACRE_STOPS[a.acreIdx];
    const year = SAFE_YEAR_STOPS[a.yearIdx];
    if (acres !== 160) {
      recordMistake('act2', `${acres} acres didn’t click! Zoom into Homestead Certificate No. 1 on the left and read “containing ___ acres”.`);
      render();
      return;
    }
    if (year !== 1874) {
      recordMistake('act2', `${year} didn’t click! Switch to Glidden’s Wire Patent on the left and zoom into the top date line (“NOV 24…”).`);
      render();
      return;
    }
    music.safeOpen();
    addScore(25);
    a.stage = 2;
    state.activeTab.act2 = 0;
    state.feedback.act2 = { type: 'ok', msg: '🔓 CLUNK! Safe open (160 acres • 1874). Now build your Plains homestead on the scene below!' };
    render();
  }

  function applyFarmTool(zoneId) {
    const a = state.a2;
    const meta = FARM_ZONE_META[zoneId];
    if (!meta || a.zonesSolved[zoneId]) return;
    if (a.activeTool === 'logs') {
      recordMistake('act2', 'Almost no pine trees grow on the Great Plains — hauling timber costs a fortune! Look at the Nebraska Sod House photo.');
      render();
      return;
    }
    if (a.activeTool !== meta.correctTool) {
      recordMistake('act2', `Not quite for the ${meta.title} — pick the tool that fixes ${zoneId === 'shelter' ? 'treeless shelter' : zoneId === 'water' ? 'deep underground water' : 'roaming cattle'}!`);
      render();
      return;
    }
    a.zonesSolved[zoneId] = true;
    addScore(10);
    if (zoneId === 'shelter') music.buildThud();
    else if (zoneId === 'water') music.windSpin();
    else music.wireTwang();

    if (Object.values(a.zonesSolved).every(Boolean)) {
      a.solved = true;
      addScore(20);
      state.feedback.act2 = null;
      music.chime();
      playVoice('aw_deb_2');
    } else {
      state.feedback.act2 = { type: 'ok', msg: `✅ ${meta.solvedNote}` };
    }
    render();
  }

  function tipDominoes() {
    const a = state.a3;
    if (a.slots.some((s) => !s)) {
      state.feedback.act3 = { type: 'err', msg: '▶ Stand 4 dominoes on the track first!' };
      music.click();
      render();
      return;
    }
    if (a.slots.includes('dawes')) {
      recordMistake('act3', 'The 1887 Dawes Act happened eleven years AFTER Little Bighorn! Tap that domino to remove it.');
      render();
      return;
    }
    const ok = A3_ORDER.every((id, i) => a.slots[i] === id);
    if (!ok) {
      recordMistake('act3', 'The dominoes jammed! Order: 1868 Treaty promise → 1874 Gold discovery → 1875–76 Refusal to sell → June 1876 Battle.');
      render();
      return;
    }
    a.tipped = true;
    music.dominoCascade();
    addScore(25);
    state.feedback.act3 = { type: 'ok', msg: '✅ Clack-clack-clack! All 4 dominoes toppled in order!' };
    render();
    after(650, () => {
      a.stage = 2;
      state.activeTab.act3 = 1; // Switch directly to Red Horse's 1881 drawing
      render();
    });
  }

  function handleRedHorseClick(pocketStage, e) {
    const a = state.a3;
    const img = pocketStage.querySelector('[data-pocket-img]');
    const { sRect, drawW, drawH, offX, offY } = imageDrawBox(pocketStage, img);
    if (!drawW || !drawH) return;
    const px = ((e.clientX - sRect.left - offX) / drawW) * 100;
    const py = ((e.clientY - sRect.top - offY) / drawH) * 100;

    // Clue 1: Left side fallen 7th Cavalry soldiers in dark blue trousers
    const hitCavalry = px >= 2 && px <= 46 && py >= 6 && py <= 85;
    // Clue 2: Right side Lakota warrior in feathered war bonnet & arrows
    const hitWarrior = px >= 54 && px <= 94 && py >= 22 && py <= 68;

    if (hitCavalry && !a.cluesFound.cavalry) {
      a.cluesFound.cavalry = true;
      a.clueRings.push({ id: 'cavalry', imgX: px, imgY: py, label: 'Fallen 7th Cavalry' });
      addScore(15);
      music.chime();
      if (a.cluesFound.warrior) {
        a.solved = true;
        state.feedback.act3 = null;
        playVoice('aw_deb_3');
      } else {
        state.feedback.act3 = { type: 'ok', msg: '✅ Clue 1 stamped! Now find the Lakota warrior in a feathered war bonnet on the right side.' };
      }
      render();
      return;
    }

    if (hitWarrior && !a.cluesFound.warrior) {
      a.cluesFound.warrior = true;
      a.clueRings.push({ id: 'warrior', imgX: px, imgY: py, label: 'Lakota Warrior' });
      addScore(15);
      music.chime();
      if (a.cluesFound.cavalry) {
        a.solved = true;
        state.feedback.act3 = null;
        playVoice('aw_deb_3');
      } else {
        state.feedback.act3 = { type: 'ok', msg: '✅ Clue 2 stamped! Now find the fallen blue-coated 7th Cavalry soldiers on the left side.' };
      }
      render();
      return;
    }

    const hint = !a.cluesFound.cavalry
      ? '🔍 Look on the LEFT side of Red Horse’s drawing and click the fallen soldiers wearing blue trousers!'
      : '🔍 Look on the RIGHT side of Red Horse’s drawing and click the Lakota warrior in a feathered war bonnet beside the arrows!';
    state.feedback.act3 = { type: 'err', msg: hint };
    music.click();
    render();
  }

  function stampPressColumn(stampId) {
    const a = state.a4;
    if (a.solved) return;
    const plate = A4_PRESS_PLATES[a.plateIdx];
    if (!plate) return;
    if (stampId !== plate.correctStamp) {
      recordMistake('act4', `Wrong ink stamp for ${plate.archiveLabel} — use your 106px pocket glass to look closely at what the photograph shows!`);
      render();
      return;
    }
    music.stampThud();
    a.stamped[plate.id] = stampId;
    a.thudStamp = Date.now();
    addScore(15);
    const nextUnstamped = A4_PRESS_PLATES.findIndex((p) => !a.stamped[p.id]);
    if (nextUnstamped === -1) {
      a.solved = true;
      addScore(20);
      state.feedback.act4 = null;
      after(200, () => {
        music.chime();
        playVoice('aw_deb_4');
      });
    } else {
      state.feedback.act4 = {
        type: 'ok',
        msg: `🗞️ THUD! Printed “${plate.headline}” (${Object.keys(a.stamped).length}/4). Tap Photo ${nextUnstamped + 1} or stamp the next plate below!`,
      };
      // Advance smoothly after a brief beat so the pupil sees the unlocked takeaway & thud!
      after(420, () => {
        if (!a.solved && a.stamped[plate.id]) {
          a.plateIdx = nextUnstamped;
          render();
        }
      });
    }
    render();
  }

  // ===========================================================================
  // MONTAGE & RENDER ROOT
  // ===========================================================================
  function activeCinemaScene() {
    if (state.step === 'prologue') return PROLOGUE[state.prologueIdx];
    if (state.step === 'finale' && state.finaleBeat < FINALE.length) return FINALE[state.finaleBeat];
    return null;
  }

  function applyFrame(idx) {
    const scene = activeCinemaScene();
    if (!scene || !shellEl) return;
    const f = scene.frames[idx];
    if (!f) return;
    const img = shellEl.querySelector('.hh-er-cinema-img');
    const blur = shellEl.querySelector('.hh-er-cinema-bg-blur');
    const cap = shellEl.querySelector('.hh-er-cinema-plate-box .hh-er-cinema-caption');
    if (img) {
      img.classList.add('awf-fading');
      after(360, () => {
        if (!img.isConnected) return;
        img.src = f.img;
        img.alt = f.alt;
        if (blur) blur.style.backgroundImage = `url('${f.img}')`;
        if (cap) cap.textContent = f.caption;
        img.classList.remove('awf-fading');
      });
    }
    shellEl.querySelectorAll('[data-awf-frame]').forEach((p) => {
      p.classList.toggle('is-active', Number(p.getAttribute('data-awf-frame')) === idx);
    });
  }

  function ensureMontageTimer() {
    const scene = activeCinemaScene();
    if (scene && scene.frames.length > 1) {
      if (!montageTimer) {
        montageTimer = setInterval(() => {
          if (unmounted || !isHostAlive()) {
            stopMontage();
            return;
          }
          const sc = activeCinemaScene();
          if (!sc || sc.frames.length < 2) return;
          state.frameIdx = (state.frameIdx + 1) % sc.frames.length;
          applyFrame(state.frameIdx);
        }, 6500);
      }
    } else {
      stopMontage();
    }
  }

  function stopMontage() {
    if (montageTimer) {
      clearInterval(montageTimer);
      montageTimer = null;
    }
  }

  function render() {
    if (unmounted || !container.isConnected) {
      teardown();
      return;
    }
    if (!shellEl || !shellEl.isConnected) {
      container.innerHTML = `<div class="awf-shell"></div>`;
      shellEl = container.querySelector('.awf-shell');
      voicePlayer.bindHost(shellEl);
      voicePlayer.setMuted(music.muted);
      bindEvents();
      setupDisconnectObserver();
    }
    shellEl.classList.toggle('is-fullscreen', state.isFullscreen);
    syncMusicForStep(state.step);

    let body = '';
    if (state.step === 'cover') body = renderCoverHTML();
    else if (state.step === 'prologue')
      body = renderCinemaScene({ scene: PROLOGUE[state.prologueIdx], idx: state.prologueIdx, total: PROLOGUE.length, kind: 'prologue' });
    else if (state.step === 'act1') body = renderAct1HTML();
    else if (state.step === 'act2') body = renderAct2HTML();
    else if (state.step === 'act3') body = renderAct3HTML();
    else if (state.step === 'act4') body = renderAct4HTML();
    else body = renderFinaleHTML();

    shellEl.innerHTML = `${renderTopBarHTML()}<div class="awf-body">${body}</div>`;
    syncDiscoveryRings();
    ensureMontageTimer();
  }

  // ===========================================================================
  // EVENTS
  // ===========================================================================
  function bindEvents() {
    shellEl.addEventListener('pointermove', (e) => {
      const stage = e.target.closest?.('[data-pocket-stage]');
      if (!stage) return;
      const wrap = stage.closest('[data-pocket-wrap]');
      if (wrap) movePocketLens(wrap, e.clientX, e.clientY);
    });

    shellEl.addEventListener(
      'pointerleave',
      (e) => {
        const stage = e.target.closest?.('[data-pocket-stage]');
        if (stage && !stage.dataset.pinned) stage.classList.remove('is-zooming');
      },
      true,
    );

    shellEl.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const zoneEl = e.target.closest?.('[data-a2-zone]');
      if (zoneEl && !state.a2.solved) {
        e.preventDefault();
        applyFarmTool(zoneEl.getAttribute('data-a2-zone'));
      }
    });

    shellEl.addEventListener('click', (e) => {
      const t = e.target;
      if (!t.closest('#awf-mute-btn')) {
        music.wake(STEP_MUSIC[state.step] || 'gold_fever');
      }

      if (t.closest('#awf-dismiss-toast')) {
        state.gateToast = '';
        render();
        return;
      }
      if (t.closest('#awf-mute-btn')) {
        const nextMuted = !music.muted;
        music.setMuted(nextMuted);
        voicePlayer.setMuted(nextMuted);
        if (nextMuted) music.setDucked(false);
        render();
        return;
      }
      if (t.closest('[data-awf-replay]')) {
        if (state.step === 'prologue') playPrologueClip(state.prologueIdx);
        else if (state.step === 'finale') playFinaleClip(state.finaleBeat);
        else if (state.step.startsWith('act')) {
          const n = state.step.replace('act', '');
          playVoice(solvedMap()[state.step] ? `aw_deb_${n}` : `aw_act_${n}`);
        } else if (lastClipId) {
          playVoice(lastClipId);
        }
        return;
      }
      if (t.closest('#awf-fs-btn')) return toggleFullscreen();
      if (t.closest('#awf-close-btn')) {
        if (typeof ctx.onCloseModal === 'function') ctx.onCloseModal();
        return;
      }

      const pinBtn = t.closest('[data-pin-lens]');
      if (pinBtn) {
        const id = pinBtn.getAttribute('data-pin-lens');
        const wrap = shellEl.querySelector(`[data-pocket-wrap="${id}"]`);
        const stage = wrap?.querySelector('[data-pocket-stage]');
        if (wrap && stage) {
          if (stage.dataset.pinned === '1') {
            delete stage.dataset.pinned;
            stage.classList.remove('is-zooming');
          } else {
            stage.dataset.pinned = '1';
            const r = stage.getBoundingClientRect();
            movePocketLens(wrap, r.left + r.width / 2, r.top + r.height / 2);
          }
        }
        return;
      }

      // Act 3 Stage 2: Two-Clue Artwork Click on Red Horse
      const pocketStage = t.closest('[data-pocket-stage="a3_redhorse"]');
      if (pocketStage && state.step === 'act3' && state.a3.stage === 2 && !state.a3.solved) {
        handleRedHorseClick(pocketStage, e);
        return;
      }

      const stepBtn = t.closest('[data-awf-step]');
      if (stepBtn) return goTo(stepBtn.getAttribute('data-awf-step'));
      if (t.closest('#awf-start-cinema')) return goTo('prologue');
      if (t.closest('#awf-skip-to-act1')) return goTo('act1');

      const srcTab = t.closest('[data-awf-tab]');
      if (srcTab) {
        const [k, idx] = srcTab.getAttribute('data-awf-tab').split(':');
        state.activeTab[k] = Number(idx) || 0;
        music.click();
        render();
        return;
      }

      // Cinema controls
      const framePill = t.closest('[data-awf-frame]');
      if (framePill) {
        state.frameIdx = Number(framePill.getAttribute('data-awf-frame')) || 0;
        applyFrame(state.frameIdx);
        return;
      }
      if (t.closest('#awf-cinema-next')) {
        state.frameIdx = 0;
        if (state.step === 'prologue') {
          state.prologueIdx = Math.min(PROLOGUE.length - 1, state.prologueIdx + 1);
          render();
          playPrologueClip(state.prologueIdx);
        } else if (state.step === 'finale') {
          state.finaleBeat = Math.min(FINALE.length, state.finaleBeat + 1);
          stopVoice();
          if (state.finaleBeat < FINALE.length) playFinaleClip(state.finaleBeat);
          else music.chime();
          render();
        }
        return;
      }
      const proDot = t.closest('[data-awf-pro-dot]');
      if (proDot) {
        state.prologueIdx = Number(proDot.getAttribute('data-awf-pro-dot')) || 0;
        state.frameIdx = 0;
        render();
        playPrologueClip(state.prologueIdx);
        return;
      }
      const endDot = t.closest('[data-awf-end-dot]');
      if (endDot) {
        state.finaleBeat = Number(endDot.getAttribute('data-awf-end-dot')) || 0;
        state.frameIdx = 0;
        render();
        playFinaleClip(state.finaleBeat);
        return;
      }

      // ---- ACT 1 EVENTS ----
      const dep = t.closest('[data-a1-depart]');
      if (dep && !state.a1.solved && state.a1.stage === 1) {
        state.a1.depart = dep.getAttribute('data-a1-depart');
        state.a1.journeyState = 'idle';
        state.a1.wagonPos = 6;
        state.a1.legLabel = 'Ready at Independence, Missouri';
        state.feedback.act1 = null;
        music.click();
        render();
        return;
      }
      const rte = t.closest('[data-a1-route]');
      if (rte && !state.a1.solved && state.a1.stage === 1) {
        state.a1.route = rte.getAttribute('data-a1-route');
        state.a1.journeyState = 'idle';
        state.a1.wagonPos = 6;
        state.a1.legLabel = 'Ready at Independence, Missouri';
        state.feedback.act1 = null;
        music.click();
        render();
        return;
      }
      const crate = t.closest('[data-a1-crate]');
      if (crate && !state.a1.solved && state.a1.stage === 1) {
        const cid = crate.getAttribute('data-a1-crate');
        if (state.a1.cargo.has(cid)) state.a1.cargo.delete(cid);
        else state.a1.cargo.add(cid);
        state.a1.journeyState = 'idle';
        state.a1.wagonPos = 6;
        state.a1.legLabel = 'Ready at Independence, Missouri';
        state.feedback.act1 = null;
        music.creak();
        render();
        return;
      }
      if (t.closest('#awf-a1-launch') && state.a1.stage === 1) {
        launchWagonJourney();
        return;
      }
      const treatyBtn = t.closest('[data-a1-treaty]');
      if (treatyBtn && state.a1.stage === 'laramie') {
        if (treatyBtn.getAttribute('data-a1-treaty') === 'laramie') {
          state.a1.laramiePassed = true;
          state.feedback.act1 = { type: 'ok', msg: '📜 1851 Fort Laramie Treaty signed! Safe passage granted — rolling on toward Donner Pass…' };
          addScore(15);
          music.chime();
          finishSierraCrossing();
        } else {
          recordMistake('act1', 'The Dawes Act came in 1887! In 1851 the US government signed the Fort Laramie Treaty.');
          render();
        }
        return;
      }

      // ---- ACT 2 EVENTS ----
      const dial = t.closest('[data-a2-dial]');
      if (dial && !state.a2.solved) {
        const [kind, dirStr] = dial.getAttribute('data-a2-dial').split(':');
        const dir = Number(dirStr) || 1;
        if (kind === 'acre') {
          state.a2.acreIdx = (state.a2.acreIdx + dir + SAFE_ACRE_STOPS.length) % SAFE_ACRE_STOPS.length;
        } else {
          state.a2.yearIdx = (state.a2.yearIdx + dir + SAFE_YEAR_STOPS.length) % SAFE_YEAR_STOPS.length;
        }
        state.feedback.act2 = null;
        music.dialClick();
        render();
        return;
      }
      if (t.closest('#awf-a2-open-safe')) {
        tryOpenBrassSafe();
        return;
      }
      const toolBtn = t.closest('[data-a2-tool]');
      if (toolBtn && !state.a2.solved) {
        state.a2.activeTool = toolBtn.getAttribute('data-a2-tool');
        state.feedback.act2 = null;
        music.click();
        render();
        return;
      }
      const zoneEl = t.closest('[data-a2-zone]');
      if (zoneEl && !state.a2.solved) {
        applyFarmTool(zoneEl.getAttribute('data-a2-zone'));
        return;
      }

      // ---- ACT 3 EVENTS ----
      const tile = t.closest('[data-a3-tile]');
      if (tile && !state.a3.solved) {
        const id = tile.getAttribute('data-a3-tile');
        const empty = state.a3.slots.indexOf(null);
        if (empty !== -1 && !state.a3.slots.includes(id)) {
          state.a3.slots[empty] = id;
          state.a3.tipped = false;
          state.feedback.act3 = null;
          music.click();
          render();
        }
        return;
      }
      const slot = t.closest('[data-a3-slot]');
      if (slot && !state.a3.solved) {
        const i = Number(slot.getAttribute('data-a3-slot'));
        state.a3.slots[i] = null;
        state.a3.tipped = false;
        state.feedback.act3 = null;
        music.click();
        render();
        return;
      }
      if (t.closest('#awf-a3-tip')) {
        tipDominoes();
        return;
      }

      // ---- ACT 4 EVENTS ----
      const plateTab = t.closest('[data-a4-plate]');
      if (plateTab) {
        state.a4.plateIdx = Number(plateTab.getAttribute('data-a4-plate')) || 0;
        state.feedback.act4 = null;
        music.click();
        render();
        return;
      }
      const stampBtn = t.closest('[data-a4-stamp]');
      if (stampBtn && !state.a4.solved) {
        stampPressColumn(stampBtn.getAttribute('data-a4-stamp'));
        return;
      }

      // ---- RESET ----
      if (t.closest('#awf-reset-btn')) {
        clearTimers();
        state.a1 = {
          stage: 1,
          depart: 'may',
          route: 'trail',
          cargo: new Set(),
          wagonPos: 6,
          legLabel: 'Ready at Independence, Missouri',
          journeyState: 'idle',
          laramiePassed: false,
          shakeStamp: 0,
          solved: false,
        };
        state.a2 = { stage: 1, acreIdx: 0, yearIdx: 1, activeTool: 'sod', zonesSolved: { shelter: false, water: false, fence: false }, solved: false };
        state.a3 = { stage: 1, slots: [null, null, null, null], tipped: false, cluesFound: { cavalry: false, warrior: false }, clueRings: [], solved: false };
        state.a4 = { plateIdx: 0, stamped: {}, thudStamp: 0, solved: false };
        state.feedback = { act1: null, act2: null, act3: null, act4: null };
        state.score = 0;
        state.mistakes = 0;
        goTo('cover');
      }
    });
  }

  // ===========================================================================
  // CLEANUP (ZERO AUDIO BLEED)
  // ===========================================================================
  function setupDisconnectObserver() {
    if (disconnectObserver || typeof MutationObserver === 'undefined' || !document.body) return;
    disconnectObserver = new MutationObserver(() => {
      if (shellEl && !shellEl.isConnected) teardown();
    });
    disconnectObserver.observe(document.body, { childList: true, subtree: true });
  }

  function teardown() {
    if (unmounted) return;
    unmounted = true;
    stopMontage();
    clearTimers();
    voicePlayer.destroy();
    music.destroy();
    if (disconnectObserver) {
      disconnectObserver.disconnect();
      disconnectObserver = null;
    }
    document.removeEventListener('fullscreenchange', onFsChange);
    window.removeEventListener('keydown', onEsc);
    window.removeEventListener('resize', onResize);
    if (document.fullscreenElement && shellEl && document.fullscreenElement === shellEl) {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  render();
  return teardown;
}

export default mountAmericanWestGoldRush;
