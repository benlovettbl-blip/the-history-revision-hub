/**
 * THE FRONTIER CHRONICLE (1849–1890): GOLD, SOD & THE PLAINS
 * Official History Escape Room • Edexcel GCSE Paper 2 Option P3 (`american_west`)
 *
 * Tactile v2 Edition (4 Core GCSE Exam Takeaways • Zero Dropdowns • 6-Scene Period Soundtrack):
 *  - Dynamic 6-movement period chamber score (`american_west_music.js`) that changes on EVERY scene
 *  - Precision `106px` (2.5×) Pocket Magnifying Glass with ZERO auto-detect (pupils inspect & read themselves)
 *  - Max 1–2 uncluttered sources on screen at once
 *  - Act 1 (1849): Live Trail Simulator & Creaking Wagon Scale + 1851 Fort Laramie Treaty seal
 *  - Act 2 (1862–74): Clunking 2-Wheel Brass Patent Safe (`160` + `1874`) + Interactive 160-Acre Homestead
 *  - Act 3 (1868–76): Tipping 4-Domino Cause Chain + Click-the-Evidence on Red Horse’s 1881 Lakota Drawing
 *  - Act 4 (1871–90): Editor’s Ink-Stamp Printing Press (4 Pillars of Closing the Frontier, 1 photo at a time)
 *  - Zero voiceovers auto-triggered while gameplay is being finalised ($0.00 TTS spend)
 */

import './american_west_gold_rush.css';
import {
  renderEscapeBrandBarHTML,
  renderTaskDirectiveBannerHTML,
  renderHistoricalCaseFileHTML,
  renderAtmosphericCinemaHTML,
  renderWorkbookCodeCardHTML,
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
      alt: 'Homestead Certificate No. 1 issued to Daniel Freeman for One Hundred and Sixty acres',
      caption: '🏛️ Homestead Certificate No. 1 • Zoom into the middle lines with your pocket glass to read how many acres Daniel Freeman received!',
    },
    {
      id: 'a2_wire',
      tab: '🧷 Glidden’s Wire Patent',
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
      tab: '🌬️ Plains Wind Pump',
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
      alt: 'Red Horse 1881 Lakota drawing of the Battle of the Greasy Grass / Little Bighorn showing fallen blue-trousered cavalry soldiers on the left',
      caption: '🏛️ Red Horse (Minneconjou Lakota warrior, 1881) • An eyewitness drawing of the June 1876 battle at the Greasy Grass.',
    },
  ],
};

// Act 1 Cargo Crates (Max safe axle load = 1,500 lb)
const A1_CARGO = [
  { id: 'oxen', icon: '🐂', name: 'Oxen Team', lbs: 400, essential: true, desc: 'Strong & eat prairie grass' },
  { id: 'food', icon: '🥓', name: '5 Months Flour & Bacon', lbs: 600, essential: true, desc: 'Keeps the party fed' },
  { id: 'tools', icon: '⛏️', name: 'Picks, Shovels & Pan', lbs: 300, essential: true, desc: 'Essential for digging gold' },
  { id: 'piano', icon: '🎹', name: 'Heavy Parlour Piano', lbs: 800, essential: false, desc: 'Crushes wagon springs!' },
  { id: 'suits', icon: '🎩', name: 'Trunk of Silk Suits', lbs: 450, essential: false, desc: 'Dead weight on the trail' },
];
const MAX_SAFE_LBS = 1500;

// Act 2 Safe Dials & Farm Hazards
const SAFE_ACRE_STOPS = [40, 80, 120, 160, 320, 640];
const SAFE_YEAR_STOPS = [1849, 1862, 1869, 1874, 1887, 1890];

const FARM_TOOLS = [
  { id: 'sod', icon: '🧱', label: 'Cut Prairie Sod Bricks' },
  { id: 'wind', icon: '🌬️', label: 'Tall Wind Pump' },
  { id: 'wire', icon: '🧷', label: '1874 Barbed Wire' },
  { id: 'logs', icon: '🪵', label: 'Pine Log Cabin' },
];

const FARM_ZONES = [
  {
    id: 'shelter',
    title: '1. Family Shelter',
    crisis: '🌳 Almost zero trees grow on the flat prairie!',
    solvedText: '🏠 Cosy Sod House built from thick prairie turf!',
    correctTool: 'sod',
  },
  {
    id: 'water',
    title: '2. Dry Soil & Crops',
    crisis: '☀️ Little rain — water lies 100 feet underground!',
    solvedText: '🌬️ Spinning Wind Pump draws deep water day & night!',
    correctTool: 'wind',
  },
  {
    id: 'fence',
    title: '3. Unfenced Wheat Field',
    crisis: '🐂 Roaming Texas longhorns trample your crops!',
    solvedText: '🧷 Glidden’s 1874 Barbed Wire bounces cattle back!',
    correctTool: 'wire',
  },
];

// Act 3 Dominoes
const A3_DOMINOES = [
  { id: 'treaty', year: '1868', short: 'Fort Laramie Treaty promises Pahá Sápa to the Lakota for ever.' },
  { id: 'dawes', year: '1887', short: 'Dawes Act splits reservations into 160-acre plots.' },
  { id: 'gold', year: '1874', short: 'Custer’s expedition reports gold; thousands of miners trespass.' },
  { id: 'battle', year: 'June 1876', short: 'Lakota & Cheyenne defeat Custer at Greasy Grass / Little Bighorn.' },
  { id: 'refuse', year: '1875–76', short: 'Lakota refuse to sell Pahá Sápa; US orders all bands onto reservations.' },
];
const A3_ORDER = ['treaty', 'gold', 'refuse', 'battle'];

// Act 4 Printing Press (1 plate at a time!)
const A4_PRESS_PLATES = [
  {
    id: 'p_buffalo',
    stepLabel: 'EVIDENCE 1 OF 4',
    headline: 'Dodge City Buffalo Hide Yard (c. 1878)',
    img: `${IMG}l12_p1_buffalo_hides_dodge_city.jpg`,
    alt: 'Mountain of stacked buffalo hides at Dodge City, Kansas, c. 1878',
    caption: '🏛️ US National Archives • 40,000 buffalo hides stacked in Dodge City for eastern factory leather.',
    clue: 'Railroad hunters slaughtered millions of buffalo, wiping out Plains nations’ main source of food, tipis and clothing.',
    correctStamp: 'buffalo',
  },
  {
    id: 'p_range',
    stepLabel: 'EVIDENCE 2 OF 4',
    headline: 'End of the Open Range & Big Die-Up (1886–87)',
    img: `${IMG}l09_p2_russell_smoking_cattle_1912.jpg`,
    alt: 'Charles M. Russell painting of cowboys herding cattle across open country',
    caption: '🏛️ Charles M. Russell • Cowboys on the unfenced range before barbed wire and the 1886–87 winter blizzards.',
    clue: 'Freezing blizzards in 1886–87 (“The Big Die-Up”) and barbed-wire fences ended unfenced cattle drives across the Plains.',
    correctStamp: 'range',
  },
  {
    id: 'p_assim',
    stepLabel: 'EVIDENCE 3 OF 4',
    headline: 'Carlisle Boarding School & 1887 Dawes Act',
    img: `${IMG}l12_p2_carlisle_indian_school.jpg`,
    alt: 'Hundreds of Native American children in uniform outside Carlisle Indian Industrial School',
    caption: '🏛️ Carlisle Indian School (opened 1879) • Children were given English names and forbidden to speak Native languages.',
    clue: 'Boarding schools and the 1887 Dawes Act (splitting tribal land into small plots) aimed to erase Plains Indian culture.',
    correctStamp: 'assim',
  },
  {
    id: 'p_force',
    stepLabel: 'EVIDENCE 4 OF 4',
    headline: 'Čhaŋkpé Ópi / Wounded Knee (29 Dec 1890)',
    img: `${IMG}l11_p3_wounded_knee_site_church.jpg`,
    alt: '1940 photograph of the roadside sign marking the Site of 1890 Wounded-Knee Massacre',
    caption: '🏛️ Wounded Knee Creek, South Dakota • Where the 7th Cavalry killed ~250–300 Lakota men, women and children.',
    clue: 'When Ghost Dance ceremonies spread across starving reservations in 1890, the US Army used deadly military force.',
    correctStamp: 'force',
  },
];

const A4_STAMPS = [
  { id: 'buffalo', icon: '🦬', label: 'BUFFALO DESTROYED', sub: 'Food & shelter wiped out' },
  { id: 'range', icon: '🧷', label: 'FENCES & BIG DIE-UP', sub: 'Open range closed' },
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
  let animTimer = null;

  const isHostAlive = () => !unmounted && container.isConnected && (!shellEl || shellEl.isConnected);
  const music = new FrontierMusicEngine(isHostAlive);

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

    // Act 1: Wagon & Trail Simulator
    a1: {
      stage: 1, // 1 = trail simulator, 2 = 1851 treaty seal
      depart: 'may',
      route: 'trail',
      cargo: new Set(),
      wagonPos: 6, // % along trail
      journeyState: 'idle', // 'idle' | 'blizzard' | 'axle' | 'starve' | 'arrived'
      solved: false,
    },

    // Act 2: Brass Safe -> 160-Acre Farm
    a2: {
      stage: 1, // 1 = brass safe, 2 = farm rescue
      acreIdx: 0, // starts at 40
      yearIdx: 1, // starts at 1862
      activeTool: 'sod',
      zonesSolved: { shelter: false, water: false, fence: false },
      solved: false,
    },

    // Act 3: Tipping Dominoes -> Red Horse Click
    a3: {
      stage: 1, // 1 = dominoes, 2 = click fallen cavalry on Red Horse drawing
      slots: [null, null, null, null],
      tipped: false,
      eyewitnessFound: false,
      solved: false,
    },

    // Act 4: Printing Press Stamp Desk
    a4: {
      plateIdx: 0,
      stamped: {}, // { p_buffalo: 'buffalo', ... }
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
        lockedHint: 'Crack the safe and rescue the farm in Act 2.',
        collected: state.a2.solved,
        summary: 'Sod houses, wind pumps and Glidden’s 1874 barbed wire let families farm 160-acre Plains plots.',
      },
      {
        title: '1868 Treaty & Greasy Grass (1876)',
        lockedLabel: 'Lock 3 • Pahá Sápa Record',
        lockedHint: 'Tip the dominoes and verify Red Horse’s drawing in Act 3.',
        collected: state.a3.solved,
        summary: '1874 gold broke the 1868 treaty; Lakota won at Greasy Grass in 1876, but Congress seized the Black Hills in 1877.',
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

  // ------------------------------------------------------------- NAVIGATION & MUSIC
  function syncMusicForStep(step) {
    const mode = STEP_MUSIC[step] || 'gold_fever';
    music.setMode(mode);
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
    if (animTimer) {
      clearTimeout(animTimer);
      animTimer = null;
    }
    state.step = step;
    state.frameIdx = 0;
    if (step === 'prologue') state.prologueIdx = 0;
    if (step === 'finale') state.finaleBeat = 0;
    music.wake(STEP_MUSIC[step] || 'gold_fever');
    render();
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
  document.addEventListener('fullscreenchange', onFsChange);
  window.addEventListener('keydown', onEsc);

  // ------------------------------------------------------------- POCKET GLASS (106px, ZERO AUTO-DETECT!)
  function renderPocketGlassHTML({ id, img, alt, caption, clickableTarget = false, targetFound = false }) {
    return `
      <div class="awf-pocket-card" data-pocket-wrap="${id}">
        <div class="awf-pocket-stage ${clickableTarget ? 'is-clickable-target' : ''} ${targetFound ? 'is-target-found' : ''}"
             data-pocket-stage="${id}">
          <img src="${img}" alt="${esc(alt)}" data-pocket-img="${id}" />
          <div class="awf-pocket-lens" data-pocket-lens="${id}" style="background-image:url('${img}');"></div>
          ${
            clickableTarget && targetFound
              ? `<div class="awf-spot-badge">✅ Fallen 7th Cavalry soldiers spotted!</div>`
              : ''
          }
        </div>
        <div class="awf-pocket-bar">
          <span class="awf-pocket-hint">
            ${
              clickableTarget
                ? '🎯 <strong>Zoom &amp; Click:</strong> find and click the fallen blue-coated soldiers on the drawing!'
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
          <button type="button" class="awf-ctrl-btn" id="awf-mute-btn">${music.muted ? '🔇 Sound Off' : '🔊 Music On'}</button>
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
      { step: 'act1', year: '1849 • Act 1', name: 'Cross the Sierra', sub: 'Live wagon & snow trap', done: state.a1.solved },
      { step: 'act2', year: '1869 • Act 2', name: '160-Acre Homestead', sub: 'Brass safe & farm rescue', done: state.a2.solved },
      { step: 'act3', year: '1876 • Act 3', name: 'Pahá Sápa Dominoes', sub: 'Tipping chain & Lakota art', done: state.a3.solved },
      { step: 'act4', year: '1890 • Act 4', name: 'The Printing Press', sub: 'Ink-stamp 4 main causes', done: state.a4.solved },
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
              Pack a creaking wagon for the California Gold Rush, crack a brass homestead safe,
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
        ${isPrologue ? `<button type="button" class="awf-secondary-cta awf-cta-auto" data-awf-step="act1">Skip to Act 1 →</button>` : ''}
      `,
      dotAttr: isPrologue ? 'data-awf-pro-dot' : 'data-awf-end-dot',
      bottomRightLabel: '19th-Century Period Chamber Score • 100% Authentic Archival Plates',
      extraFooterHTML: isPrologue ? renderTrailStripHTML() : '',
    });
  }

  // ------------------------------------------------------------- DESK HELPER (1–2 TABS MAX!)
  function renderCleanSourceDeskHTML({ tabKey, list, clickableId = null, targetFound = false }) {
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
          targetFound,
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
  // ACT 1 (1849): LIVE TRAIL MAP & CREAKING WAGON
  // ===========================================================================
  function renderAct1HTML() {
    const a = state.a1;
    const lbs = cargoWeight();
    const overloaded = lbs > MAX_SAFE_LBS;
    const sagPx = Math.min(12, Math.round(lbs / 180));

    let rightHTML = '';
    if (a.solved) {
      rightHTML = `
        <div class="awf-solved-chip">
          ✅ <strong>Exam Takeaway Locked In:</strong> 1849 migrants had to leave in <strong>April/May</strong> (for spring grass), use <strong>oxen</strong>, and cross the Sierra Nevada before winter snows (avoiding the <strong>1846 Donner Party</strong> shortcut trap). Mass migration across buffalo lands led to the <strong>1851 Fort Laramie Treaty</strong>.
        </div>
        <button type="button" class="awf-next-btn" data-awf-step="act2">🚂 Board the Kansas Pacific → Act 2: 1869 Plains Homestead</button>
      `;
    } else if (a.stage === 2) {
      rightHTML = `
        <div class="awf-solved-chip">🎉 Your wagon safely crossed Donner Pass before the October snows!</div>
        <div class="awf-step-label">FINAL SEAL • THE 1851 TRAIL CRISIS</div>
        <p class="awf-help">Thousands of gold-rush wagons cut across Lakota and Cheyenne buffalo hunting grounds. Which <strong>1851 government agreement</strong> promised annual payments in return for safe wagon passage?</p>
        <div class="awf-choice-group">
          <button type="button" class="awf-choice" data-a1-treaty="laramie">📜 <strong>1851 Fort Laramie Treaty</strong> — promised annual payments for safe trail passage</button>
          <button type="button" class="awf-choice" data-a1-treaty="dawes">📄 <strong>1887 Dawes Act</strong> — broke reservations into small family farms</button>
        </div>
      `;
    } else {
      rightHTML = `
        <div class="awf-trail-sim ${a.journeyState === 'blizzard' ? 'is-blizzard' : ''} ${a.journeyState === 'axle' ? 'is-broken' : ''}">
          <div class="awf-trail-sim-head">
            <span>🗺️ LIVE 2,000-MILE TRAIL SIMULATOR</span>
            <span>${a.route === 'hastings' ? '⚠️ Hastings Shortcut' : '🛤️ Main California Trail'}</span>
          </div>
          <div class="awf-trail-track">
            <div class="awf-trail-line"></div>
            <div class="awf-landmark" style="left:6%"><span>🏕️</span><small>Missouri</small></div>
            <div class="awf-landmark" style="left:38%"><span>🪶</span><small>Ft Laramie</small></div>
            <div class="awf-landmark" style="left:70%"><span>🏔️</span><small>Sierra Pass</small></div>
            <div class="awf-landmark" style="left:94%"><span>⛏️</span><small>California</small></div>
            <div class="awf-wagon-sprite" style="left:${a.wagonPos}%; transform: translate(-50%, ${sagPx}px) ${a.journeyState === 'axle' ? 'rotate(-14deg)' : ''};">
              ${a.journeyState === 'blizzard' ? '🥶❄️' : a.journeyState === 'axle' ? '💥🛞' : '🐂🛞'}
            </div>
          </div>
        </div>

        <div class="awf-sim-controls">
          <div class="awf-sim-row">
            <span class="awf-field-label">1. Departure Month:</span>
            <div class="awf-seg-group">
              <button type="button" class="awf-seg-btn ${a.depart === 'march' ? 'is-active' : ''}" data-a1-depart="march">❄️ March</button>
              <button type="button" class="awf-seg-btn ${a.depart === 'may' ? 'is-active' : ''}" data-a1-depart="may">🌱 Late April / May</button>
              <button type="button" class="awf-seg-btn ${a.depart === 'august' ? 'is-active' : ''}" data-a1-depart="august">🍂 August</button>
            </div>
          </div>

          <div class="awf-sim-row">
            <span class="awf-field-label">2. Mountain Route:</span>
            <div class="awf-seg-group">
              <button type="button" class="awf-seg-btn ${a.route === 'hastings' ? 'is-active' : ''}" data-a1-route="hastings">⛰️ Hastings Shortcut</button>
              <button type="button" class="awf-seg-btn ${a.route === 'trail' ? 'is-active' : ''}" data-a1-route="trail">🛤️ Main California Trail</button>
            </div>
          </div>

          <div class="awf-wagon-gauge-box ${overloaded ? 'is-overloaded' : ''}">
            <div class="awf-wagon-gauge-top">
              <span>🛞 <strong>3. Pack Wagon Bed</strong> (tap crates to load/unload)</span>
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
                <button type="button" class="awf-crate-btn ${packed ? 'is-packed' : ''}" data-a1-crate="${c.id}">
                  <span class="awf-crate-top"><span>${c.icon} ${c.name}</span><strong>${c.lbs} lb</strong></span>
                  <small>${c.desc}</small>
                </button>`;
            }).join('')}
          </div>

          <button type="button" class="awf-primary-cta" id="awf-a1-launch">🐂 ROLL THE WAGON WEST!</button>
        </div>
      `;
    }

    return `
      <div class="awf-room-wrap">
        <div class="awf-room-grid">
          ${renderCleanSourceDeskHTML({ tabKey: 'act1', list: ROOM_SOURCES.act1 })}
          <div class="awf-puzzle-card">
            <div class="awf-room-header">
              <div>
                <div class="awf-room-kicker">ACT 1 OF 4 • LOCK #1 • 1849 OVERLAND TRAIL</div>
                <h3 class="awf-room-title">Cross the Sierra Before First Snow</h3>
              </div>
              <span class="awf-lock-pill ${a.solved ? 'is-open' : ''}">${a.solved ? '🔓 CRACKED' : '🔒 LOCKED'}</span>
            </div>
            ${renderTaskDirectiveBannerHTML({
              whatToDo: 'Inspect the map & Donner Pass, pack your wagon without snapping the axle, and launch across the 2,000-mile trail.',
              whyItMatters: 'Exam core (KT1): timing, oxen, avoiding the 1846 Donner Party shortcut trap, and the 1851 Fort Laramie Treaty.',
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
  // ACT 2 (1862–74): CLUNKING BRASS SAFE -> INTERACTIVE 160-ACRE FARM
  // ===========================================================================
  function renderAct2HTML() {
    const a = state.a2;
    const deskList = a.stage === 1 && !a.solved ? ROOM_SOURCES.act2_safe : ROOM_SOURCES.act2_farm;
    const curAcres = SAFE_ACRE_STOPS[a.acreIdx];
    const curYear = SAFE_YEAR_STOPS[a.yearIdx];

    let rightHTML = '';
    if (a.solved) {
      rightHTML = `
        <div class="awf-solved-chip">
          ✅ <strong>Exam Takeaway Locked In:</strong> The <strong>1862 Homestead Act</strong> gave families <strong>160 acres</strong>, and settlers survived the treeless, dry Plains using <strong>sod houses</strong>, <strong>wind pumps</strong>, and <strong>Glidden’s 1874 barbed wire</strong>.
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
              <span class="awf-wheel-label">🧷 BARBED-WIRE PATENT YEAR</span>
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
        <div class="awf-solved-chip">🔓 Brass Safe Unlocked! (<strong>160 acres</strong> • <strong>1874 Glidden Patent</strong>)</div>
        <div class="awf-step-label">STEP 2 OF 2 • RESCUE YOUR 160-ACRE PLAINS PLOT</div>
        <p class="awf-help">Pick an invention below, then click the matching crisis on your farm plot to build it!</p>
        <div class="awf-tool-belt">
          ${FARM_TOOLS.map(
            (t) => `
            <button type="button" class="awf-tool-chip ${a.activeTool === t.id ? 'is-selected' : ''}" data-a2-tool="${t.id}">
              ${t.icon} ${t.label}
            </button>`,
          ).join('')}
        </div>
        <div class="awf-farm-board">
          ${FARM_ZONES.map((z) => {
            const done = a.zonesSolved[z.id];
            return `
              <button type="button" class="awf-farm-zone ${done ? 'is-thriving' : ''}" data-a2-zone="${z.id}">
                <div class="awf-farm-zone-head">
                  <strong>${z.title}</strong>
                  <span>${done ? '✅ SOLVED' : '🛠️ Click to apply selected tool'}</span>
                </div>
                <div class="awf-farm-zone-body ${z.id === 'water' && done ? 'has-spinning-mill' : ''}">
                  ${done ? z.solvedText : z.crisis}
                </div>
              </button>`;
          }).join('')}
        </div>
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
                  ? 'Zoom into Certificate No. 1 and Glidden’s Patent to read the exact numbers and unlock the safe.'
                  : 'Select each Plains invention and click the crisis zone it solves on your 160-acre homestead.',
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
  // ACT 3 (1868–76): TIPPING DOMINO CHAIN & RED HORSE CLICK DETECTIVE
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
        <p class="awf-help">Tap 4 tiles below to stand them on the domino track in cause-and-effect order (1 tile is a 1887 trap!). Tap a standing domino to remove it.</p>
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
        <button type="button" class="awf-primary-cta" id="awf-a3-tip">🁢 PUSH THE FIRST DOMINO!</button>
      `;
    } else {
      rightHTML = `
        <div class="awf-solved-chip">🁢 Dominoes toppled in exact causal sequence!</div>
        <div class="awf-step-label">STEP 2 OF 2 • SPOT THE EYEWITNESS PROOF ON THE ARTWORK</div>
        <div class="awf-detective-prompt">
          <p>US Army newspapers claimed Custer was ambushed without warning — ignoring Lakota eyewitnesses.</p>
          <p><strong>Your task:</strong> Look at <strong>Red Horse’s 1881 Lakota drawing</strong> on the left. Move your pocket glass across the drawing and <strong>click directly on the fallen US cavalry soldiers in dark blue trousers</strong> to verify Red Horse’s eyewitness account!</p>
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
            targetFound: a.eyewitnessFound,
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
                  : 'Zoom into Red Horse’s 1881 drawing on the left and click directly on the fallen blue-coated soldiers.',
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
  // ACT 4 (1871–90): EDITOR'S INK-STAMP PRINTING PRESS (1 PHOTO AT A TIME!)
  // ===========================================================================
  function renderAct4HTML() {
    const a = state.a4;
    const plate = A4_PRESS_PLATES[Math.min(a.plateIdx, A4_PRESS_PLATES.length - 1)];
    const stampedCount = Object.keys(a.stamped).length;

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
          caption: plate.caption,
        })}
        <div class="awf-plate-brief">
          <strong>📰 ${plate.headline}:</strong> ${plate.clue}
        </div>
      </div>
    `;

    let rightHTML = '';
    if (a.solved) {
      rightHTML = `
        <div class="awf-solved-chip">
          ✅ <strong>1890 Special Edition Printed!</strong> You locked in all 4 exam causes that closed the frontier: <strong>Buffalo Destruction</strong>, <strong>Fences &amp; Big Die-Up</strong>, <strong>Assimilation (Carlisle &amp; 1887 Dawes Act)</strong>, and <strong>Military Force (Wounded Knee)</strong>.
        </div>
        <button type="button" class="awf-next-btn" data-awf-step="finale">🎬 WATCH THE 3-SCENE ARCHIVE FINALE (1890) →</button>
      `;
    } else {
      rightHTML = `
        <div class="awf-step-label">INK-STAMP THE CURRENT PHOTOGRAPH (${plate.stepLabel})</div>
        <p class="awf-help">Inspect <strong>${plate.headline}</strong> on the left, then click the matching rubber stamp below to slam it onto the 1890 front page!</p>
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

        <div class="awf-newspaper-sheet" aria-label="The Frontier Chronicle 1890 Front Page">
          <div class="awf-newspaper-mast">THE FRONTIER CHRONICLE • 1890 SPECIAL EDITION</div>
          <div class="awf-newspaper-cols">
            ${A4_PRESS_PLATES.map((p, i) => {
              const stId = a.stamped[p.id];
              const st = A4_STAMPS.find((s) => s.id === stId);
              return `
                <div class="awf-news-col ${st ? 'is-stamped' : ''} ${i === a.plateIdx && !st ? 'is-current' : ''}">
                  <span class="awf-news-col-head">COLUMN ${i + 1}: ${p.headline}</span>
                  ${
                    st
                      ? `<div class="awf-ink-mark">${st.icon} ${st.label}</div>`
                      : `<div class="awf-news-blank">Awaiting ink stamp…</div>`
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
              whatToDo: 'Inspect one photograph at a time and slam the matching wooden ink stamp onto the 1890 front page.',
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
              <div><strong>1. 1849 Gold Rush Trail</strong>Leave April/May, oxen, avoid Donner shortcut → 1851 Fort Laramie Treaty</div>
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
  function launchWagonJourney() {
    const a = state.a1;
    const lbs = cargoWeight();
    if (lbs === 0) {
      state.feedback.act1 = { type: 'err', msg: '🛞 Your wagon bed is empty! Pack supplies before rolling west.' };
      music.wrong();
      render();
      return;
    }
    if (lbs > MAX_SAFE_LBS) {
      a.wagonPos = 28;
      a.journeyState = 'axle';
      music.creak();
      recordMistake('act1', `SNAP! ${lbs} lb crushed your wooden axle on the prairie (max ${MAX_SAFE_LBS} lb). Unload heavy luxuries like the piano or silk suits!`);
      render();
      return;
    }
    if (!a.cargo.has('oxen') || !a.cargo.has('food') || !a.cargo.has('tools') || a.cargo.size !== 3) {
      a.wagonPos = 38;
      a.journeyState = 'starve';
      recordMistake('act1', 'You stalled near Fort Laramie! A forty-niner wagon needs all three essentials: Oxen Team, 5 Months Food, and Picks & Gold Pan.');
      render();
      return;
    }
    if (a.depart === 'march') {
      a.wagonPos = 26;
      a.journeyState = 'starve';
      recordMistake('act1', 'Too early! In March the prairie grass has not grown yet, so your oxen starve before Fort Laramie. Try Late April / May.');
      render();
      return;
    }
    if (a.depart === 'august' || a.route === 'hastings') {
      a.wagonPos = 70;
      a.journeyState = 'blizzard';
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

    // Success! Animate wagon across to California
    a.wagonPos = 93;
    a.journeyState = 'arrived';
    music.wagonSuccess();
    addScore(25);
    state.feedback.act1 = { type: 'ok', msg: '🎉 Safe crossing! Now stamp the 1851 treaty seal to finish Act 1.' };
    render();
    animTimer = setTimeout(() => {
      if (unmounted) return;
      a.stage = 2;
      render();
    }, 650);
  }

  function tryOpenBrassSafe() {
    const a = state.a2;
    const acres = SAFE_ACRE_STOPS[a.acreIdx];
    const year = SAFE_YEAR_STOPS[a.yearIdx];
    if (acres !== 160) {
      recordMistake('act2', `${acres} acres didn’t click! Zoom into Homestead Certificate No. 1 on the left and read the words “One Hundred and…”`);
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
    state.feedback.act2 = { type: 'ok', msg: '🔓 CLUNK! Safe open (160 acres • 1874). Now rescue your Plains plot!' };
    render();
  }

  function applyFarmTool(zoneId) {
    const a = state.a2;
    const z = FARM_ZONES.find((x) => x.id === zoneId);
    if (!z || a.zonesSolved[zoneId]) return;
    if (a.activeTool === 'logs') {
      recordMistake('act2', 'Almost no pine trees grow on the Great Plains — hauling timber costs a fortune! Look at the Nebraska Sod House photo.');
      render();
      return;
    }
    if (a.activeTool !== z.correctTool) {
      recordMistake('act2', 'That invention solves a different Plains problem — check which hazard needs turf walls, deep water, or cattle fencing!');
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
    } else {
      state.feedback.act2 = { type: 'ok', msg: `✅ ${z.title} solved!` };
    }
    render();
  }

  function tipDominoes() {
    const a = state.a3;
    if (a.slots.some((s) => !s)) {
      state.feedback.act3 = { type: 'err', msg: '🁢 Stand 4 dominoes on the track first!' };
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
    state.feedback.act3 = { type: 'ok', msg: '🁢 Clack-clack-clack! All 4 dominoes toppled in order!' };
    render();
    animTimer = setTimeout(() => {
      if (unmounted) return;
      a.stage = 2;
      state.activeTab.act3 = 1; // Switch directly to Red Horse's 1881 drawing!
      render();
    }, 650);
  }

  function stampPressColumn(stampId) {
    const a = state.a4;
    if (a.solved) return;
    const plate = A4_PRESS_PLATES[a.plateIdx];
    if (!plate) return;
    if (stampId !== plate.correctStamp) {
      recordMistake('act4', `Wrong ink stamp for “${plate.headline}” — read the photo brief under the pocket glass!`);
      render();
      return;
    }
    music.stampThud();
    a.stamped[plate.id] = stampId;
    addScore(15);
    const nextUnstamped = A4_PRESS_PLATES.findIndex((p) => !a.stamped[p.id]);
    if (nextUnstamped === -1) {
      a.solved = true;
      addScore(20);
      state.feedback.act4 = null;
      setTimeout(() => !unmounted && music.chime(), 180);
    } else {
      a.plateIdx = nextUnstamped;
      state.feedback.act4 = { type: 'ok', msg: `🗞️ THUD! Stamped onto the 1890 front page (${Object.keys(a.stamped).length}/4).` };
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
      setTimeout(() => {
        if (!img.isConnected) return;
        img.src = f.img;
        img.alt = f.alt;
        if (blur) blur.style.backgroundImage = `url('${f.img}')`;
        if (cap) cap.textContent = f.caption;
        img.classList.remove('awf-fading');
      }, 360);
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

    shellEl.addEventListener('click', (e) => {
      const t = e.target;
      // Wake era soundtrack on first user click unless clicking mute
      if (!t.closest('#awf-mute-btn')) {
        music.wake(STEP_MUSIC[state.step] || 'gold_fever');
      }

      if (t.closest('#awf-dismiss-toast')) {
        state.gateToast = '';
        render();
        return;
      }
      if (t.closest('#awf-mute-btn')) {
        music.setMuted(!music.muted);
        render();
        return;
      }
      if (t.closest('#awf-fs-btn')) return toggleFullscreen();
      if (t.closest('#awf-close-btn')) {
        if (typeof ctx.onCloseModal === 'function') ctx.onCloseModal();
        return;
      }

      // Pin/toggle pocket lens for touch devices (no auto-answer!)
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

      // Act 3 Stage 2: Click directly on Red Horse's drawing to spot fallen blue-coated soldiers!
      const pocketStage = t.closest('[data-pocket-stage="a3_redhorse"]');
      if (pocketStage && state.step === 'act3' && state.a3.stage === 2 && !state.a3.solved) {
        const img = pocketStage.querySelector('[data-pocket-img]');
        const { sRect, drawW, drawH, offX, offY } = imageDrawBox(pocketStage, img);
        if (drawW && drawH) {
          const px = ((e.clientX - sRect.left - offX) / drawW) * 100;
          const py = ((e.clientY - sRect.top - offY) / drawH) * 100;
          if (px >= 2 && px <= 44 && py >= 12 && py <= 76) {
            state.a3.eyewitnessFound = true;
            state.a3.solved = true;
            state.feedback.act3 = null;
            addScore(25);
            music.chime();
            render();
          } else {
            state.feedback.act3 = {
              type: 'err',
              msg: '🔍 Not quite there — look on the LEFT side of Red Horse’s drawing and click the fallen soldiers wearing dark blue cavalry trousers!',
            };
            music.click();
            render();
          }
        }
        return;
      }

      // Navigation
      const stepBtn = t.closest('[data-awf-step]');
      if (stepBtn) return goTo(stepBtn.getAttribute('data-awf-step'));
      if (t.closest('#awf-start-cinema')) return goTo('prologue');
      if (t.closest('#awf-skip-to-act1')) return goTo('act1');

      // Source tabs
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
        } else if (state.step === 'finale') {
          state.finaleBeat = Math.min(FINALE.length, state.finaleBeat + 1);
          if (state.finaleBeat === FINALE.length) music.chime();
          render();
        }
        return;
      }
      const proDot = t.closest('[data-awf-pro-dot]');
      if (proDot) {
        state.prologueIdx = Number(proDot.getAttribute('data-awf-pro-dot')) || 0;
        state.frameIdx = 0;
        render();
        return;
      }
      const endDot = t.closest('[data-awf-end-dot]');
      if (endDot) {
        state.finaleBeat = Number(endDot.getAttribute('data-awf-end-dot')) || 0;
        state.frameIdx = 0;
        render();
        return;
      }

      // ---- ACT 1 EVENTS ----
      const dep = t.closest('[data-a1-depart]');
      if (dep && !state.a1.solved) {
        state.a1.depart = dep.getAttribute('data-a1-depart');
        state.a1.journeyState = 'idle';
        state.a1.wagonPos = 6;
        state.feedback.act1 = null;
        music.click();
        render();
        return;
      }
      const rte = t.closest('[data-a1-route]');
      if (rte && !state.a1.solved) {
        state.a1.route = rte.getAttribute('data-a1-route');
        state.a1.journeyState = 'idle';
        state.a1.wagonPos = 6;
        state.feedback.act1 = null;
        music.click();
        render();
        return;
      }
      const crate = t.closest('[data-a1-crate]');
      if (crate && !state.a1.solved) {
        const cid = crate.getAttribute('data-a1-crate');
        if (state.a1.cargo.has(cid)) state.a1.cargo.delete(cid);
        else state.a1.cargo.add(cid);
        state.a1.journeyState = 'idle';
        state.a1.wagonPos = 6;
        state.feedback.act1 = null;
        music.creak();
        render();
        return;
      }
      if (t.closest('#awf-a1-launch')) {
        launchWagonJourney();
        return;
      }
      const treatyBtn = t.closest('[data-a1-treaty]');
      if (treatyBtn && !state.a1.solved) {
        if (treatyBtn.getAttribute('data-a1-treaty') === 'laramie') {
          state.a1.solved = true;
          state.feedback.act1 = null;
          addScore(25);
          music.chime();
        } else {
          recordMistake('act1', 'The Dawes Act came in 1887! In 1851 the government signed the Fort Laramie Treaty.');
        }
        render();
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
      const zoneBtn = t.closest('[data-a2-zone]');
      if (zoneBtn && !state.a2.solved) {
        applyFarmTool(zoneBtn.getAttribute('data-a2-zone'));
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
        state.a1 = { stage: 1, depart: 'may', route: 'trail', cargo: new Set(), wagonPos: 6, journeyState: 'idle', solved: false };
        state.a2 = { stage: 1, acreIdx: 0, yearIdx: 1, activeTool: 'sod', zonesSolved: { shelter: false, water: false, fence: false }, solved: false };
        state.a3 = { stage: 1, slots: [null, null, null, null], tipped: false, eyewitnessFound: false, solved: false };
        state.a4 = { plateIdx: 0, stamped: {}, solved: false };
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
    if (animTimer) {
      clearTimeout(animTimer);
      animTimer = null;
    }
    music.destroy();
    if (disconnectObserver) {
      disconnectObserver.disconnect();
      disconnectObserver = null;
    }
    document.removeEventListener('fullscreenchange', onFsChange);
    window.removeEventListener('keydown', onEsc);
    if (document.fullscreenElement && shellEl && document.fullscreenElement === shellEl) {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  render();
  return teardown;
}

export default mountAmericanWestGoldRush;
