/**
 * THE FRONTIER CHRONICLE (1849–1890): GOLD, SOD & THE PLAINS
 * Official History Escape Room • Edexcel GCSE Paper 2 Option P3 (`american_west`)
 *
 * v4 Gold Standard Edition (HistoryStep Escape Room Engine SKILL.md v4):
 *  - Zero penalty meters & zero punitive Gold Seal gates (retired v3 Pressure meter)
 *  - Full `sessionStorage` persistence under `hh_er_american_west_v4_state`
 *  - Distanced reporter framing across 4 canonical GCSE acts (L2, L4, L5, L8, L11, L12)
 *  - Dynamic 6-movement period chamber score (`american_west_music.js`)
 *  - Precision `106px` (2.5×) Pocket Magnifying Glass with ZERO auto-detect
 *  - Live HTML Act Briefings with inline Tier-3 Glossary Tooltips & Studio MP3 Read Aloud
 *  - 20m Soft Pacing Timer + Hide Timer / Extra Time + Graceful Timeout → Debrief
 *  - 6s Diagnostic Cooldown on wrong submissions + 3-Tier Non-Punitive NPC Hint Ladder
 *  - BDA (2023) Easy Read mode + ADHD Line Focus + embeddedInArcade fullscreen suppression
 *  - Mandatory 4-Step Automated Post-Escape Self-Debrief + Unit Bridge
 */

import './american_west_gold_rush.css';
import {
  renderEscapeBrandBarHTML,
  renderEscapeCoverSealHTML,
  renderTaskDirectiveBannerHTML,
  renderHistoricalCaseFileHTML,
  renderAtmosphericCinemaHTML,
  renderWorkbookCodeCardHTML,
  createEscapeCinemaVoicePlayer,
  renderEscapeA11yToolbarHTML,
  bindEscapeA11yDelegation,
  renderGlossaryTermHTML,
  renderSourceReadAloudButtonHTML,
  stopEscapeReadAloud,
  createSoftPacingTimer,
  renderSoftPacingClockHTML,
  createThreeTierHintController,
  renderThreeTierHintPanelHTML,
  createDiagnosticCooldown,
  renderDiagnosticCooldownHTML,
  renderAutomatedSelfDebriefHTML,
  bindAutomatedSelfDebrief,
  parseEscapePreviewParams,
  createDoorwayPushController,
  renderDoorwayPushBannerHTML,
} from './escape_room_brand.js';
import { createEscapeRoomAmbience } from './escape_room_ambience.js';
import { FrontierMusicEngine } from './american_west_music.js';
import { saveArcadePersonalBest } from '../arcade/arcade_audio.js';

const UNIT_ID = 'american_west';
const GAME_ID = 'american_west_gold_rush';
const STORAGE_KEY = 'hh_er_american_west_v4_state';
const IMG = '/images/american_west/';
const VERDICT_PHRASE = 'GOLD RAIL WIRE AND FORCE CLOSED THE PLAINS BY 1890';

const STEPS = [
  { id: 'cover', label: '⛏️ Cover' },
  { id: 'prologue', label: '🎬 Opening' },
  { id: 'act1', label: '1. Trail (1849)' },
  { id: 'act2', label: '2. Plains (1869)' },
  { id: 'act3', label: '3. Pahá Sápa (1876)' },
  { id: 'act4', label: '4. Press (1890)' },
  { id: 'finale', label: '🎬 Debrief' },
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
    credit: 'HISTORYSTEP PRESENTS • CALIFORNIA, 1848',
    heading: 'Gold at Sutter’s Mill',
    vignette: 'gold',
    frames: [
      {
        img: `${IMG}l02_sB_california_forty_niners.jpg`,
        alt: 'Coloured 1850s clipper-ship card headed California showing miners digging with picks and shovels',
        caption: '🏛️ 1850s Clipper-Ship Card • Miners dig for Californian gold with picks, shovels and wheelbarrows.',
      },
      {
        img: `${IMG}l04_p3_old_oregon_trail_map.jpg`,
        alt: 'Archival engraved map of the western United States showing the overland Oregon Trail route from Missouri to the Pacific',
        caption: '🗺️ Archival Map • The 2,000-mile overland trail from Missouri across the Plains and mountains.',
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
    text: 'Many white Americans believed it was their God-given “Manifest Destiny” to settle the whole continent. Yet the Great Plains were already home to the Lakota, Cheyenne and other nations. Their lives depended on the buffalo, and their sacred Black Hills — Pahá Sápa — lay in the west.',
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
    text: 'You are a reporter for The Frontier Chronicle covering forty turbulent years from 1849 to 1890. Audit four historical challenges using real photographs, maps, patents and Lakota artwork — starting on the riverbank at Independence, Missouri.',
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
    text: 'On 29 December 1890 at Wounded Knee Creek, 7th Cavalry soldiers surrounded Spotted Elk’s band of Lakota in the snow. Around 250 to 300 men, women and children were killed and buried in a mass grave. Armed resistance on the Plains had ended.',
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
// ROOM SOURCES & PUZZLE CONFIGS
// ===========================================================================
const ROOM_SOURCES = {
  act1: [
    {
      id: 'a1_trail',
      tab: '🗺️ Overland Trail Map',
      img: `${IMG}l04_p3_old_oregon_trail_map.jpg`,
      alt: 'Archival engraved map of the western United States showing the overland Oregon Trail route across the Plains and mountains',
      caption: '🗺️ 2,000 miles at ~15 miles a day takes 4–5 months. Oxen need green spring grass on the prairie.',
    },
    {
      id: 'a1_donner',
      tab: '🏔️ Donner Pass (Sierra)',
      img: `${IMG}l02_p2_donner_pass_sierra.jpg`,
      alt: 'Donner Lake surrounded by steep Sierra Nevada mountains',
      caption: '📷 Donner Lake: in 1846 the Donner Party took the untested Hastings Shortcut and got trapped by early autumn snow.',
    },
  ],
  act2_safe: [
    {
      id: 'a2_cert',
      tab: '📜 1868 Homestead Certificate',
      img: `${IMG}l05_p2_homestead_certificate.jpg`,
      alt: 'Homestead Certificate No. 1 issued to Daniel Freeman for 160 acres',
      caption: '🏛️ Homestead Certificate No. 1 • Issued January 1868 after 5 years of farming to prove up a claim under the 1862 Homestead Act. Zoom into the middle lines to read the plot size.',
    },
    {
      id: 'a2_wire',
      tab: '⛓️ Glidden’s Wire Patent',
      img: `${IMG}l05_sD_glidden_barbed_wire.jpg`,
      alt: 'J. F. Glidden Patent No. 157,124 for Wire-Fences dated Nov 24, 1874',
      caption: '🏛️ J. F. Glidden’s Barbed-Wire Patent • Zoom into the top heading to read the exact year it was patented.',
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
      caption: '🗺️ The Second Fort Laramie Treaty (1868) promised the Great Sioux Reservation — including Pahá Sápa — to the Lakota.',
    },
    {
      id: 'a3_redhorse',
      tab: '🪶 Red Horse’s 1881 Drawing',
      img: `${IMG}l11_sA_red_horse_ledger_bighorn.png`,
      alt: 'Red Horse 1881 Lakota ledger drawing of the Battle of the Greasy Grass, an eyewitness sheet depicting the approach of US soldiers and the clash with Lakota warriors.',
      caption: '🏛️ Red Horse (Miniconjou Lakota chief, 1881 • Smithsonian Plate 8900) • Eyewitness ledger drawing of the June 1876 battle at Greasy Grass / Little Bighorn.',
    },
  ],
};

// Live HTML briefings inside each act (inline Tier-3 glossary + Studio MP3 Read Aloud)
const ACT_BRIEFINGS = {
  act1: {
    audioUrl: '/audio/labs/escape_cinema/aw_act_1.mp3',
    plainText:
      'Driven by Manifest Destiny and gold fever, forty-niners walked 2,000 miles from Independence, Missouri. Timber-wheeled wagons relied on oxen that needed fresh prairie grass and had to clear the Sierra Nevada before autumn snow. As emigrant traffic grew across Plains hunting grounds, the US government sought formal treaties offering yearly annuities to protect travellers.',
    renderHTML: () =>
      `Driven by ${renderGlossaryTermHTML(
        'Manifest Destiny',
        'The belief held by many white Americans that God wanted them to settle all land from the Atlantic to the Pacific.',
      )} and gold fever, forty-niners walked 2,000 miles from Missouri. Wagons relied on oxen that needed fresh prairie grass and had to clear the mountains before autumn snow. As traffic grew across Plains hunting grounds, US officials sought treaties offering yearly ${renderGlossaryTermHTML(
        'annuities',
        'Yearly payments of food, goods, or money promised by the US government to Native nations.',
      )} for safe passage.`,
  },
  act2: {
    audioUrl: '/audio/labs/escape_cinema/aw_act_2.mp3',
    plainText:
      'In 1862, Congress passed both the Pacific Railroad Act and the Homestead Act to settle the Great Plains. Settlers could claim 160 acres for a $10 fee and farm for five years. Later, the 1873 Timber Culture Act offered 160 extra free acres to families who planted 40 acres of trees.',
    renderHTML: () =>
      `In 1862, Congress passed both the <strong>Pacific Railroad Act</strong> and the ${renderGlossaryTermHTML(
        'Homestead Act',
        'An 1862 law offering 160 acres of public land for a $10 filing fee if settlers lived on and farmed it for five years.',
      )} to settle the Great Plains. Later, the ${renderGlossaryTermHTML(
        'Timber Culture Act',
        'An 1873 law granting 160 extra free acres to homesteaders who planted 40 acres of trees for wood and windbreaks.',
      )} helped expand viable farms to 320 acres on dry prairie soil.`,
  },
  act3: {
    audioUrl: '/audio/labs/escape_cinema/aw_act_3.mp3',
    plainText:
      'The Great Sioux Reservation protected Pahá Sápa, the sacred Black Hills, under the Second Fort Laramie Treaty. Yet rumours of wealth, competing claims, and army pressure turned a peace agreement into war across the northern Plains. Red Horse, a Miniconjou Lakota chief, later drew what he witnessed.',
    renderHTML: () =>
      `The Great Sioux Reservation protected ${renderGlossaryTermHTML(
        'Pahá Sápa',
        'The Lakota name for the sacred Black Hills, placed inside the Great Sioux Reservation in 1868.',
      )} under the ${renderGlossaryTermHTML(
        'Second Fort Laramie Treaty',
        'The treaty ending Red Cloud’s War that closed the Bozeman Trail and set up the Great Sioux Reservation (separate from the earlier 1851 agreement).',
      )}. Competing claims to the hills and growing army pressure turned peace into conflict — later recorded firsthand by Lakota chief Red Horse.`,
  },
  act4: {
    audioUrl: '/audio/labs/escape_cinema/aw_act_4.mp3',
    plainText:
      'Four forces closed the frontier by 1890: commercial hide hunting, winter blizzards and wire fencing, forced cultural assimilation and land allotment, and US military force. Examine each primary image below carefully to match all four press stamps.',
    renderHTML: () =>
      `Four connected forces closed the frontier by 1890. Inspect each historical image carefully to identify the exact turning point — including forced ${renderGlossaryTermHTML(
        'assimilation',
        'US policy aimed at erasing Indigenous languages, beliefs, and tribal councils so Native peoples lived like white Americans.',
      )} and the 1887 ${renderGlossaryTermHTML(
        'Dawes Act',
        'An 1887 law splitting shared tribal reservations into private 160-acre plots and selling surplus land to white settlers.',
      )} — before choosing its press stamp.`,
  },
};

// 3-Tier Non-Punitive NPC Hint Ladder (Senior Chronicle Archivist • 45s gate or wrong attempt)
const HINT_STAGES = {
  act1: {
    label: 'Act 1 • 1849 Overland Trail',
    tiers: {
      tier1: 'Check the Overland Trail Map and Donner Pass captions. Oxen need green spring grass, and your wooden axle snaps above 1,500 lb.',
      tier2: 'Compare the crate weights carefully against your 1,500 lb axle limit, and recall which treaty was signed on the Plains in September 1851.',
      tier3: 'Exact setup: Late April / May + Main California Trail + Oxen, Flour & Bacon, Picks & Pan. At Fort Laramie, choose the First Fort Laramie Treaty (September 1851), or click below to apply.',
    },
    guidedLabel: 'Apply Guided Solution & Unlock Act 2',
  },
  act2: {
    label: 'Act 2 • 1862–74 Homestead & Wire',
    tiers: {
      tier1: 'Step 1: zoom into Homestead Certificate No. 1 for plot size, then check the top heading of Glidden’s Patent for the year. Step 2: match each prairie problem to its invention.',
      tier2: 'Look at the acre count granted under the 1862 Homestead Act and check the month/year at the top of Joseph Glidden’s patent drawing.',
      tier3: 'Safe dials: 160 acres and 1874. Homestead: Sod Bricks → Hillside Shelter, Wind Pump → Prairie Wellhead, Barbed Wire → Wheat Field Edge. Click below to confirm.',
    },
    guidedLabel: 'Apply Guided Solution & Unlock Act 3',
  },
  act3: {
    label: 'Act 3 • 1868–76 Pahá Sápa',
    tiers: {
      tier1: 'Order the four dominoes by cause and date from 1868 to June 1876. Leave out any law passed after 1876. On Red Horse’s drawing, inspect the left half and right half separately.',
      tier2: 'The 1887 Dawes Act happened eleven years after Little Bighorn. On Red Horse’s 1881 sheet, the left half shows horseshoe tracks and the right half shows mounted fighters pursuing cavalry.',
      tier3: 'Order: 1868 Second Fort Laramie Treaty → 1874 Gold → 1875–76 Refusal → June 1876 Battle. Then verify horseshoe tracks (left) and mounted Lakota warriors (right). Click below to confirm.',
    },
    guidedLabel: 'Apply Guided Solution & Unlock Act 4',
  },
  act4: {
    label: 'Act 4 • 1871–90 Closing the Frontier',
    tiers: {
      tier1: 'Zoom into the background of each historical image before choosing a stamp. Look for stacked hides, unfenced cattle, matching school uniforms, and painted words on the snowy sign.',
      tier2: 'Distinguish what destroyed Plains livelihoods (hides and fencing/weather), what attacked Indigenous culture (boarding schools), and where military force was used in Dec 1890.',
      tier3: 'Matches: Image 1 → Buffalo Destroyed, Image 2 → Fences & Big Die-Up, Image 3 → Assimilation & Dawes, Image 4 → US Military Force. Click below to print the 1890 edition.',
    },
    guidedLabel: 'Apply Guided Solution & Open Finale Debrief',
  },
};

// Act 1 Cargo Crates (Max safe axle load = 1,500 lb)
const A1_CARGO = [
  { id: 'oxen', icon: '🐂', name: 'Oxen Team', lbs: 400, essential: true, desc: 'Prairie-grass pulling team' },
  { id: 'food', icon: '🥓', name: '5 Months Flour & Bacon', lbs: 600, essential: true, desc: 'Basic trail rations' },
  { id: 'tools', icon: '⛏️', name: 'Picks, Shovels & Pan', lbs: 300, essential: true, desc: 'Placer mining equipment' },
  { id: 'piano', icon: '🪑', name: 'Heavy Oak Dresser', lbs: 800, essential: false, desc: 'Solid oak furniture' },
  { id: 'suits', icon: '🎩', name: 'Trunk of Silk Suits', lbs: 450, essential: false, desc: 'Fine clothing for San Francisco' },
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

// Act 3 Dominoes
const A3_DOMINOES = [
  { id: 'treaty', year: '1868', short: 'Second Fort Laramie Treaty promises Pahá Sápa to the Lakota forever.' },
  { id: 'dawes', year: '1887', short: 'Dawes Act splits reservations into 160-acre private plots.' },
  { id: 'gold', year: '1874', short: 'Custer’s expedition reports gold; thousands of miners trespass.' },
  { id: 'battle', year: 'June 1876', short: 'Lakota & Cheyenne defeat Custer at Greasy Grass / Little Bighorn.' },
  { id: 'refuse', year: '1875–76', short: 'Lakota refuse to sell Pahá Sápa; US orders bands onto reservations.' },
];
const A3_ORDER = ['treaty', 'gold', 'refuse', 'battle'];

// Act 4 Printing Press (ZERO SPOILERS before stamping!)
const A4_PRESS_PLATES = [
  {
    id: 'p_buffalo',
    stepLabel: 'PHOTOGRAPH 1 OF 4',
    archiveLabel: 'Dodge City Yard, Kansas (c. 1878)',
    img: `${IMG}l12_p1_buffalo_hides_dodge_city.jpg`,
    alt: 'Enormous stack of buffalo hides in a yard at Dodge City, Kansas, c. 1878',
    preCaption: '🏛️ US National Archives • Dodge City, Kansas (c. 1878). Zoom in to see what is piled up behind the man.',
    headline: 'Buffalo Herds Wiped Out (1871–83)',
    clue: 'After 1871 tanners turned hides into factory drive belts. Hunters and railways wiped out the southern (1875) and northern (1883) herds.',
    correctStamp: 'buffalo',
  },
  {
    id: 'p_range',
    stepLabel: 'ARCHIVAL PAINTING 2 OF 4 (1912)',
    archiveLabel: 'Charles M. Russell Oil Painting (1912)',
    img: `${IMG}l09_p2_russell_smoking_cattle_1912.jpg`,
    alt: 'Charles M. Russell 1912 oil painting of cowboys herding cattle across open unfenced Plains country',
    preCaption: '🏛️ Charles M. Russell Oil Painting (1912) • Inspect the cattle and unfenced grassland — what ended this way of ranching by 1887?',
    headline: 'Big Die-Up (1886–87) & Barbed Wire Close the Range',
    clue: 'Freezing blizzards in 1886–87 (“The Big Die-Up”) and Glidden’s 1874 barbed-wire fences ended unfenced open-range cattle drives.',
    correctStamp: 'range',
  },
  {
    id: 'p_assim',
    stepLabel: 'PHOTOGRAPH 3 OF 4',
    archiveLabel: 'Pennsylvania School Assembly (c. 1900)',
    img: `${IMG}l12_p2_carlisle_indian_school.jpg`,
    alt: 'Hundreds of Native American children in uniform with short hair assembled outside Carlisle Industrial School, c. 1900',
    preCaption: '🏛️ Archival Photograph (Carlisle, Pennsylvania, c. 1900) • Zoom in on the children’s haircuts and matching uniforms.',
    headline: 'Carlisle School & 1887 Dawes Act Attack Culture',
    clue: 'Carlisle Boarding School (from 1879) banned Native languages, while the 1887 Dawes Act split tribal reservations into private 160-acre plots.',
    correctStamp: 'assim',
  },
  {
    id: 'p_force',
    stepLabel: 'PHOTOGRAPH 4 OF 4',
    archiveLabel: 'South Dakota Prairie Sign (1940 Photo)',
    img: `${IMG}l11_p3_wounded_knee_site_church.jpg`,
    alt: '1940 photograph of a weathered roadside sign on a snowy South Dakota hill',
    preCaption: '🏛️ John Vachon (1940) • Zoom in with your archival magnifier to read the words painted on the weathered wooden sign.',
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

function readPersistedState() {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function clearPersistedState() {
  try {
    if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(STORAGE_KEY);
  } catch (_) {}
}

function readA11yFlag(key) {
  try {
    if (typeof sessionStorage === 'undefined') return false;
    return sessionStorage.getItem(key) === '1';
  } catch (_) {
    return false;
  }
}

function defaultState() {
  return {
    step: 'cover',
    score: 0,
    gateToast: '',
    prologueIdx: 0,
    finaleBeat: 0,
    frameIdx: 0,
    timeUpNotice: false,
    activeTab: { act1: 0, act2: 0, act3: 0 },
    feedback: { act1: null, act2: null, act3: null, act4: null },
    a1: {
      stage: 1,
      depart: null,
      route: null,
      cargo: new Set(),
      wagonPos: 6,
      legLabel: 'Ready at Independence, Missouri',
      journeyState: 'idle',
      laramiePassed: false,
      shakeStamp: 0,
      solved: false,
    },
    a2: {
      stage: 1,
      acreIdx: 0,
      yearIdx: 1,
      activeTool: 'sod',
      zonesSolved: { shelter: false, water: false, fence: false },
      solved: false,
    },
    a3: {
      stage: 1,
      slots: [null, null, null, null],
      tipped: false,
      cluesFound: { horseshoes: false, warriors: false },
      clueRings: [],
      solved: false,
    },
    a4: {
      plateIdx: 0,
      stamped: {},
      thudStamp: 0,
      solved: false,
    },
    debrief: {
      savedResponse: '',
      selectedChoice: '',
      submitted: false,
      selfChecks: [false, false],
    },
  };
}

// ===========================================================================
// MOUNT
// ===========================================================================
export function mountAmericanWestGoldRush(container, poolsOrOptions = {}, maybeCtx = null) {
  if (!container) return () => {};
  const ctx =
    maybeCtx ||
    (poolsOrOptions &&
    ('autoFullscreen' in poolsOrOptions ||
      'onCloseModal' in poolsOrOptions ||
      'embeddedInArcade' in poolsOrOptions)
      ? poolsOrOptions
      : {});

  const embeddedInArcade = Boolean(ctx.embeddedInArcade);
  let shellEl = null;
  let unmounted = false;
  let disconnectObserver = null;
  let montageTimer = null;
  let hintTickTimer = null;
  let lastHintCanReveal = {};
  const timers = new Set();

  const { previewAll, requestedRoom } = parseEscapePreviewParams({
    cover: 'cover',
    prologue: 'prologue',
    '1': 'act1', act1: 'act1',
    '2': 'act2', act2: 'act2',
    '3': 'act3', act3: 'act3',
    '4': 'act4', act4: 'act4',
    finale: 'finale',
    debrief: 'finale',
  });

  const SCENE_BY_STEP = {
    cover: 'oregon_trail',
    prologue: 'oregon_trail',
    act1: 'oregon_trail',
    act2: 'plains_homestead',
    act3: 'black_hills',
    act4: 'press_1890',
    finale: 'west_finale',
  };

  const DOORWAY_PULL = {
    act1: { next: 'act2', line: 'Rolling off the Oregon Trail onto the open Nebraska Plains (1869)…' },
    act2: { next: 'act3', line: 'Homestead staked — riding north toward Pahá Sápa / the Black Hills (1876)…' },
    act3: { next: 'act4', line: 'Entering the 1890 frontier newsroom as the printing press turns…' },
    act4: { next: 'finale', line: 'Special Edition locked in — stepping into the 3-scene finale…' },
  };

  const isHostAlive = () => !unmounted && container.isConnected && (!shellEl || shellEl.isConnected);
  const music = new FrontierMusicEngine(isHostAlive);
  const ambience = createEscapeRoomAmbience();
  const voicePlayer = createEscapeCinemaVoicePlayer();
  let lastClipId = '';

  const state = defaultState();
  state.autoPushPaused = false;
  state.isFullscreen = !embeddedInArcade && Boolean(ctx.autoFullscreen);

  // Restore saved session state safely (converting Sets cleanly)
  const saved = readPersistedState();
  if (saved && typeof saved === 'object') {
    if (typeof saved.step === 'string' && STEPS.some((s) => s.id === saved.step)) state.step = saved.step;
    if (typeof saved.score === 'number') state.score = saved.score;
    if (typeof saved.prologueIdx === 'number') state.prologueIdx = saved.prologueIdx;
    if (typeof saved.finaleBeat === 'number') state.finaleBeat = saved.finaleBeat;
    if (saved.timeUpNotice) state.timeUpNotice = true;
    if (saved.activeTab && typeof saved.activeTab === 'object') {
      state.activeTab = { ...state.activeTab, ...saved.activeTab };
    }
    if (saved.a1 && typeof saved.a1 === 'object') {
      const safeStage = saved.a1.stage === 'rolling' ? 1 : saved.a1.stage;
      state.a1 = {
        ...state.a1,
        ...saved.a1,
        stage: safeStage || 1,
        journeyState: saved.a1.stage === 'rolling' ? 'idle' : saved.a1.journeyState || 'idle',
        cargo: new Set(Array.isArray(saved.a1.cargo) ? saved.a1.cargo : []),
      };
    }
    if (saved.a2 && typeof saved.a2 === 'object') {
      state.a2 = {
        ...state.a2,
        ...saved.a2,
        zonesSolved: { ...state.a2.zonesSolved, ...(saved.a2.zonesSolved || {}) },
      };
    }
    if (saved.a3 && typeof saved.a3 === 'object') {
      state.a3 = {
        ...state.a3,
        ...saved.a3,
        slots: Array.isArray(saved.a3.slots) && saved.a3.slots.length === 4 ? [...saved.a3.slots] : [null, null, null, null],
        cluesFound: { ...state.a3.cluesFound, ...(saved.a3.cluesFound || {}) },
        clueRings: Array.isArray(saved.a3.clueRings) ? [...saved.a3.clueRings] : [],
      };
    }
    if (saved.a4 && typeof saved.a4 === 'object') {
      state.a4 = {
        ...state.a4,
        ...saved.a4,
        stamped: saved.a4.stamped && typeof saved.a4.stamped === 'object' ? { ...saved.a4.stamped } : {},
      };
    }
    if (saved.debrief && typeof saved.debrief === 'object') {
      state.debrief = {
        ...state.debrief,
        ...saved.debrief,
        selfChecks: Array.isArray(saved.debrief.selfChecks) ? [...saved.debrief.selfChecks] : [false, false],
      };
    }
  }

  // ------------------------------------------------------------- V4 CONTROLLERS
  const hintCtrl = createThreeTierHintController({
    stages: {
      act1: { label: HINT_STAGES.act1.label },
      act2: { label: HINT_STAGES.act2.label },
      act3: { label: HINT_STAGES.act3.label },
      act4: { label: HINT_STAGES.act4.label },
    },
    waitGateSeconds: 45,
  });

  if (saved?.hints && typeof saved.hints === 'object') {
    Object.keys(HINT_STAGES).forEach((sid) => {
      if (saved.hints[sid]) hintCtrl.restoreStage(sid, saved.hints[sid]);
    });
  }

  function persistState() {
    try {
      if (typeof sessionStorage === 'undefined') return;
      const hintSnap = {};
      Object.keys(HINT_STAGES).forEach((sid) => {
        const hs = hintCtrl.getStageState(sid);
        hintSnap[sid] = {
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
      const payload = {
        step: state.step,
        score: state.score,
        prologueIdx: state.prologueIdx,
        finaleBeat: state.finaleBeat,
        timeUpNotice: state.timeUpNotice,
        activeTab: state.activeTab,
        a1: {
          ...state.a1,
          cargo: Array.from(state.a1.cargo),
        },
        a2: state.a2,
        a3: state.a3,
        a4: state.a4,
        debrief: state.debrief,
        hints: hintSnap,
      };
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function patchClockDOM(snap) {
    if (!shellEl) return;
    const slot = shellEl.querySelector('.awf-clock-slot');
    if (slot) slot.innerHTML = renderSoftPacingClockHTML(snap);
  }

  function patchCooldownDOM() {
    if (!shellEl) return;
    const cooling = cooldown.isCoolingDown();
    const slot = shellEl.querySelector('.awf-cooldown-slot');
    if (slot) {
      slot.innerHTML = cooling
        ? renderDiagnosticCooldownHTML({
            remainingSec: cooldown.getRemainingSeconds(),
            feedbackMessage: cooldown.getFeedback(),
            heading: 'Pause & Check the Evidence',
          })
        : '';
    }
    const lockTargets = shellEl.querySelectorAll(
      '#awf-a1-launch, [data-a1-treaty], #awf-a2-open-safe, #awf-a3-tip, [data-a4-stamp]',
    );
    lockTargets.forEach((btn) => {
      if (btn.id === 'awf-a1-launch' && state.a1.stage === 'rolling') return;
      btn.disabled = cooling;
      btn.classList.toggle('is-cooling', cooling);
    });
  }

  function patchHintPanelDOM() {
    if (!shellEl || !state.step.startsWith('act')) return;
    const stageId = state.step;
    if (!HINT_STAGES[stageId]) return;
    const st = hintCtrl.getStageState(stageId);
    const slot = shellEl.querySelector('.awf-hint-slot');
    if (!slot) return;
    const prevCan = Boolean(lastHintCanReveal[stageId]);
    if (st.canRevealNext !== prevCan) {
      lastHintCanReveal[stageId] = st.canRevealNext;
      slot.innerHTML = renderHintPanelForAct(stageId);
      return;
    }
    const chip = slot.querySelector('.hh-er-hint-wait-chip span');
    if (chip && st.nextTier && st.waitRemainingSec > 0) {
      chip.textContent = `Next Senior Chronicle Archivist nudge ready in ${st.waitRemainingSec}s (or after checking your answer)`;
    }
  }

  const softTimer = createSoftPacingTimer({
    targetMinutes: 20,
    mode: 'countup',
    onTick: (snap) => {
      patchClockDOM(snap);
    },
    onTargetReached: () => {
      if (unmounted) return;
      state.timeUpNotice = true;
      state.finaleBeat = FINALE.length;
      state.step = 'finale';
      state.gateToast = '';
      softTimer.pause();
      stopVoice();
      stopEscapeReadAloud();
      persistState();
      render();
    },
  });

  const cooldown = createDiagnosticCooldown({
    cooldownSeconds: 6,
    onTick: () => patchCooldownDOM(),
    onReady: () => patchCooldownDOM(),
  });

  // ------------------------------------------------------------- AUDIO
  function stopVoice() {
    voicePlayer.stop();
    music.setDucked(false);
  }

  function canAutoPush() {
    return (
      !unmounted &&
      !previewAll &&
      !state.autoPushPaused &&
      !shellEl?.classList.contains('hh-er-bda-mode')
    );
  }

  const doorPush = createDoorwayPushController({
    durationMs: 3200,
    canAutoPush,
    onAdvance: (nextStep) => {
      if (!unmounted) goTo(nextStep);
    },
  });

  function triggerAwfDoorPush(actId) {
    const info = DOORWAY_PULL[actId];
    if (!info) return;
    ambience.playSfx('door_rumble');
    doorPush.trigger(info.next, info.line);
  }

  function renderAwfDoorPushHTML(actId) {
    const info = DOORWAY_PULL[actId];
    if (!info) return '';
    const ps = doorPush.getState();
    const active = ps.active && ps.targetStep === info.next;
    return renderDoorwayPushBannerHTML({
      active,
      line: info.line,
      continueLabel: 'Enter Now →',
      continueClass: 'awf-next-btn',
      continueAttrs: `data-awf-step="${info.next}"`,
      stayAttrs: 'data-hh-cancel-push="1"',
    });
  }

  function playVoice(clipId, onEnded = null) {
    stopEscapeReadAloud();
    stopVoice();
    if (!clipId || music.muted || unmounted) return;
    lastClipId = clipId;
    music.setDucked(true);
    ambience.setDucked(true);
    voicePlayer.play(clipId, () => {
      music.setDucked(false);
      ambience.setDucked(false);
      if (!unmounted && typeof onEnded === 'function') onEnded();
    });
  }

  function playPrologueClip(idx) {
    playVoice(`aw_pro_${idx + 1}`, () => {
      if (!canAutoPush() || state.step !== 'prologue' || state.prologueIdx !== idx) return;
      after(1400, () => {
        if (!canAutoPush() || state.step !== 'prologue' || state.prologueIdx !== idx) return;
        if (idx < PROLOGUE.length - 1) {
          state.prologueIdx = idx + 1;
          state.frameIdx = 0;
          persistState();
          render();
          playPrologueClip(state.prologueIdx);
        } else {
          goTo('act1');
        }
      });
    });
  }

  function playFinaleClip(idx) {
    if (idx < 0 || idx >= FINALE.length) return;
    playVoice(`aw_end_${idx + 1}`, () => {
      if (!canAutoPush() || state.step !== 'finale' || state.finaleBeat !== idx) return;
      after(1400, () => {
        if (!canAutoPush() || state.step !== 'finale' || state.finaleBeat !== idx) return;
        state.finaleBeat = Math.min(FINALE.length, idx + 1);
        state.frameIdx = 0;
        persistState();
        render();
        if (state.finaleBeat < FINALE.length) playFinaleClip(state.finaleBeat);
        else ambience.setScene(null);
      });
    });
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

  // ------------------------------------------------------------- HELPERS
  const solvedMap = () => ({
    act1: state.a1.solved,
    act2: state.a2.solved,
    act3: state.a3.solved,
    act4: state.a4.solved,
  });
  const locksCracked = () => Object.values(solvedMap()).filter(Boolean).length;

  if (requestedRoom) {
    state.step = requestedRoom;
  } else if (previewAll && state.step === 'cover') {
    state.step = 'act1';
  }

  function isUnlocked(step) {
    if (previewAll) return true;
    if (['cover', 'prologue', 'act1'].includes(step)) return true;
    if (step === 'act2') return state.a1.solved;
    if (step === 'act3') return state.a2.solved;
    if (step === 'act4') return state.a3.solved;
    if (step === 'finale') return state.a4.solved || state.timeUpNotice;
    return true;
  }

  function addScore(n) {
    state.score += n;
    try {
      saveArcadePersonalBest(UNIT_ID, GAME_ID, 'all', state.score);
    } catch (_) {}
  }

  function recordDiagnosticMistake(act, misconception, msg) {
    hintCtrl.recordWrongAttempt(act, misconception);
    music.wrong();
    state.feedback[act] = null;
    cooldown.trigger(msg);
    persistState();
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
        title: 'First Fort Laramie Treaty (Sept 1851)',
        lockedLabel: 'Lock 1 • 1849 Trail Record',
        lockedHint: 'Cross the Sierra Nevada in Act 1 to unlock.',
        collected: state.a1.solved,
        summary: 'Promised Plains nations $50,000/yr annuities for safe wagon passage — distinct from the 1868 treaty.',
      },
      {
        title: '1862 Acts, 1873 Timber & 1874 Wire',
        lockedLabel: 'Lock 2 • Plains Survival Record',
        lockedHint: 'Crack the safe and build the homestead in Act 2.',
        collected: state.a2.solved,
        summary: 'Pacific Railroad & Homestead Acts (160 acres), 1873 Timber Culture Act (+160 acres for trees), sod houses, wind pumps and barbed wire.',
      },
      {
        title: 'Second Treaty (1868) & Greasy Grass (1876)',
        lockedLabel: 'Lock 3 • Pahá Sápa Record',
        lockedHint: 'Tip the dominoes and verify 2 clues in Red Horse’s drawing.',
        collected: state.a3.solved,
        summary: '1874 gold broke the 1868 treaty; Lakota defeated Custer in June 1876, recorded firsthand by Red Horse (1881).',
      },
      {
        title: '1890 Special Edition: Frontier Closed',
        lockedLabel: 'Lock 4 • Printing Press Record',
        lockedHint: 'Stamp all four columns on the 1890 press in Act 4.',
        collected: state.a4.solved,
        summary: 'Buffalo slaughter (1871–83), Big Die-Up & wire, Carlisle / 1887 Dawes Act and Wounded Knee (29 Dec 1890).',
      },
    ];
  }

  function applyGuidedBypass(stageId) {
    cooldown.reset();
    if (stageId === 'act1' && !state.a1.solved) {
      state.a1.depart = 'may';
      state.a1.route = 'trail';
      state.a1.cargo = new Set(['oxen', 'food', 'tools']);
      state.a1.laramiePassed = true;
      state.a1.wagonPos = 93;
      state.a1.journeyState = 'arrived';
      state.a1.legLabel = 'Guided Crossing Complete • Sutter’s Mill (1849)';
      state.a1.solved = true;
      state.feedback.act1 = { type: 'ok', msg: '✅ Archivist Guide verified: April/May window, 1,300 lb essentials, 1851 First Fort Laramie Treaty and main trail.' };
      hintCtrl.markSolved('act1');
      addScore(25);
    } else if (stageId === 'act2' && !state.a2.solved) {
      state.a2.acreIdx = SAFE_ACRE_STOPS.indexOf(160);
      state.a2.yearIdx = SAFE_YEAR_STOPS.indexOf(1874);
      state.a2.stage = 2;
      state.a2.zonesSolved = { shelter: true, water: true, fence: true };
      state.a2.solved = true;
      state.feedback.act2 = { type: 'ok', msg: '✅ Archivist Guide verified: 160 acres (1862 Homestead Act), 1874 barbed wire, sod house and wind pump.' };
      hintCtrl.markSolved('act2');
      addScore(25);
    } else if (stageId === 'act3' && !state.a3.solved) {
      state.a3.slots = [...A3_ORDER];
      state.a3.tipped = true;
      state.a3.stage = 2;
      state.a3.cluesFound = { horseshoes: true, warriors: true };
      state.a3.clueRings = [
        { id: 'horseshoes', imgX: 25, imgY: 50, label: 'Cavalry Tracks' },
        { id: 'warriors', imgX: 74, imgY: 74, label: 'Mounted Warriors' },
      ];
      state.a3.solved = true;
      state.activeTab.act3 = 1;
      state.feedback.act3 = { type: 'ok', msg: '✅ Archivist Guide verified: 1868 → 1874 → 1875–76 → June 1876 and both Red Horse eyewitness clues.' };
      hintCtrl.markSolved('act3');
      addScore(25);
    } else if (stageId === 'act4' && !state.a4.solved) {
      A4_PRESS_PLATES.forEach((p) => {
        state.a4.stamped[p.id] = p.correctStamp;
      });
      state.a4.solved = true;
      state.feedback.act4 = { type: 'ok', msg: '✅ Archivist Guide verified: all four columns stamped for the 1890 Special Edition.' };
      hintCtrl.markSolved('act4');
      addScore(25);
    }
    music.chime();
    persistState();
    render();
  }

  // ------------------------------------------------------------- NAVIGATION
  function syncMusicForStep(step) {
    music.setMode(STEP_MUSIC[step] || 'gold_fever');
  }

  function goTo(step, opts = {}) {
    if (!isUnlocked(step)) {
      music.click();
      const need = { act2: 'Act 1', act3: 'Act 2', act4: 'Act 3', finale: 'Act 4' }[step] || 'the previous act';
      state.gateToast = `🔒 Finish ${need} first to unlock this era!`;
      render();
      return;
    }
    doorPush.clear();
    state.gateToast = '';
    clearTimers();
    if (state.a1.stage === 'rolling') {
      state.a1.stage = 1;
      state.a1.journeyState = 'idle';
    }
    cooldown.reset();
    stopVoice();
    ambience.setDucked(false);
    stopEscapeReadAloud();
    state.step = step;
    state.frameIdx = 0;
    ambience.setScene(SCENE_BY_STEP[step] ?? null);

    if (step === 'prologue') {
      softTimer.pause();
      state.prologueIdx = 0;
    } else if (step === 'finale') {
      softTimer.pause();
      state.finaleBeat = state.timeUpNotice && !state.a4.solved ? FINALE.length : 0;
    } else if (step.startsWith('act')) {
      hintCtrl.enterStage(step);
      lastHintCanReveal[step] = hintCtrl.getStageState(step).canRevealNext;
      softTimer.start();
    } else {
      softTimer.pause();
    }

    music.wake(STEP_MUSIC[step] || 'gold_fever');
    if (!opts.skipPersist) persistState();
    render();

    if (step === 'prologue') playPrologueClip(0);
    else if (step === 'finale' && state.finaleBeat < FINALE.length) playFinaleClip(0);
    if (shellEl) shellEl.scrollTop = 0;
  }

  function toggleFullscreen() {
    if (embeddedInArcade) return;
    state.isFullscreen = !state.isFullscreen;
    if (typeof ctx.onFullscreenChange === 'function') ctx.onFullscreenChange(state.isFullscreen);
    if (state.isFullscreen) {
      const isMobileViewport = typeof window !== 'undefined' && window.innerWidth <= 932;
      if (!isMobileViewport && shellEl?.requestFullscreen && !document.fullscreenElement) shellEl.requestFullscreen().catch(() => {});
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

  // ------------------------------------------------------------- POCKET GLASS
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
                ? `🎯 <strong>Zoom &amp; Click (${rings.length}/2 found):</strong> click both clues on Red Horse’s drawing or use the inspect buttons below.`
                : '🔍 Move the <strong>2.5× archival magnifier</strong> over the source to inspect fine details.'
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
    const half = 53;
    lens.style.left = `${x}px`;
    lens.style.top = `${y}px`;
    lens.style.backgroundSize = `${drawW * zoom}px ${drawH * zoom}px`;
    lens.style.backgroundPosition = `${-(x - offX) * zoom + half}px ${-(y - offY) * zoom + half}px`;
    stage.classList.add('is-zooming');
  }

  // ------------------------------------------------------------- CHROME & COVER
  function renderTopBarHTML() {
    const timerSnap = softTimer.getSnapshot();
    const bdaMode = shellEl ? shellEl.classList.contains('hh-er-bda-mode') : readA11yFlag('hh_er_bda_mode');
    const lineFocus = shellEl ? shellEl.classList.contains('hh-er-line-focus') : readA11yFlag('hh_er_line_focus');

    return `
      ${renderEscapeBrandBarHTML({
        eraTag: 'GCSE • THE AMERICAN WEST c1835–c1895',
        seriesLabel: 'Official Escape Room',
        locksCracked: locksCracked(),
        totalLocks: 4,
        a11yControlsHTML: renderEscapeA11yToolbarHTML({
          bdaMode,
          lineFocus,
          timerHidden: timerSnap.hidden,
          showTimerToggle: true,
        }),
        timerHTML: `<span class="awf-clock-slot">${renderSoftPacingClockHTML(timerSnap)}</span>`,
        extraBadge: `<div class="awf-music-pill" title="Period soundtrack changes automatically in every era"><span>🎵 ${esc(music.getTrackLabel())}</span></div>`,
      })}
      <div class="awf-topbar">
        <div class="awf-nav-pills awf-steps" role="navigation" aria-label="Escape Room Acts">
          ${STEPS.map((s) => {
            const done = solvedMap()[s.id];
            const locked = !isUnlocked(s.id);
            return `<button type="button" class="awf-step-pill ${state.step === s.id ? 'is-active' : ''} ${done ? 'is-done' : ''} ${locked ? 'is-locked' : ''}" data-awf-step="${s.id}">${done ? '✓ ' : locked ? '🔒 ' : ''}${s.label}</button>`;
          }).join('')}
        </div>
        <div class="awf-controls">
          <span class="awf-score">⭐ ${state.score} pts</span>
          ${
            state.step.startsWith('act') && solvedMap()[state.step]
              ? `<button type="button" class="awf-ctrl-btn" data-awf-replay="1" title="Listen to this act’s summary debrief">🔊 Summary</button>`
              : ''
          }
          <button type="button" class="awf-ctrl-btn" id="awf-mute-btn">${music.muted ? '🔇 Sound Off' : '🔊 Sound On'}</button>
          ${
            !embeddedInArcade
              ? `<button type="button" class="awf-ctrl-btn" id="awf-fs-btn">${state.isFullscreen ? '⤢ Exit Full Screen' : '⛶ Full Screen'}</button>`
              : ''
          }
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
      { step: 'act1', year: '1849 • Act 1', name: 'Cross the Sierra', sub: '3-leg trail & 1851 treaty', done: state.a1.solved },
      { step: 'act2', year: '1869 • Act 2', name: 'Plains Homestead', sub: 'Homestead safe & Plains farm', done: state.a2.solved },
      { step: 'act3', year: '1876 • Act 3', name: 'Pahá Sápa Dominoes', sub: '1868 treaty & Red Horse', done: state.a3.solved },
      { step: 'act4', year: '1890 • Act 4', name: 'The Printing Press', sub: 'Headline ink stamps', done: state.a4.solved },
      { step: 'finale', year: '1890 • Debrief', name: 'Historian’s Report', sub: 'Finale & 4-step debrief', done: state.a4.solved && state.debrief.submitted },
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
            ${renderEscapeCoverSealHTML('HISTORYSTEP • OFFICIAL ESCAPE ROOM')}
            <h2 class="awf-title">THE FRONTIER CHRONICLE <span>(1849–1890)</span></h2>
            <div class="awf-subtitle">Gold, Sod &amp; the Plains</div>
            <p class="awf-sub">
              You are a newspaper reporter investigating the American West from 1849 to 1890.
              Guide a wagon across three trail legs, build a Plains homestead,
              trace the <strong>Black Hills (Pahá Sápa)</strong> crisis, and print the 1890 special edition.
            </p>
            <div class="awf-cta-stack">
              <button type="button" class="awf-primary-cta" id="awf-start-cinema">🎬 WATCH ARCHIVE OPENING</button>
              <button type="button" class="awf-secondary-cta" id="awf-skip-to-act1">⚡ Skip Opening Credits → Act 1: 1849 Wagon Trail</button>
              <button type="button" class="awf-secondary-cta awf-reset-cover-btn" id="awf-reset-btn">↺ Reset Saved Progress</button>
            </div>
          </div>
        </div>
        ${renderTrailStripHTML()}
      </div>
    `;
  }

  // ------------------------------------------------------------- CINEMA & SHARED BLOCKS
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
        ? `<button type="button" class="awf-primary-cta awf-cta-auto" id="awf-cinema-next">📋 Open Historian’s Case Report →</button>`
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
      topLeftLabel: isPrologue ? 'HISTORYSTEP • FRONTIER ARCHIVE CINEMA' : scene.credit,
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
        ${isPrologue ? `<button type="button" class="awf-secondary-cta awf-cta-auto" data-awf-step="act1">Skip to Act 1 →</button>` : `<button type="button" class="awf-secondary-cta awf-cta-auto" id="awf-reset-btn">↺ Play Again</button>`}
      `,
      dotAttr: isPrologue ? 'data-awf-pro-dot' : 'data-awf-end-dot',
      bottomRightLabel: 'Period American West Studio Cast & Chamber Score • 100% Authentic Archival Plates',
      extraFooterHTML: isPrologue ? renderTrailStripHTML() : '',
    });
  }

  function renderBriefingCardHTML(actId) {
    const b = ACT_BRIEFINGS[actId];
    if (!b) return '';
    return `
      <div class="awf-briefing-card" role="note" aria-label="Archive Briefing">
        <div class="awf-briefing-head">
          <span>📰 REPORTER’S ARCHIVE BRIEFING</span>
          ${renderSourceReadAloudButtonHTML({
            targetSelector: `#awf-brief-${actId}`,
            text: b.plainText,
            audioUrl: b.audioUrl,
            label: 'Read Aloud',
          })}
        </div>
        <p class="awf-briefing-copy" id="awf-brief-${actId}">${b.renderHTML()}</p>
      </div>
    `;
  }

  function renderHintPanelForAct(actId) {
    const cfg = HINT_STAGES[actId];
    if (!cfg) return '';
    return renderThreeTierHintPanelHTML({
      stageId: actId,
      npcName: 'Senior Chronicle Archivist',
      npcRole: 'Frontier Archive Guide',
      stageState: hintCtrl.getStageState(actId),
      tiers: cfg.tiers,
      guidedActionLabel: cfg.guidedLabel,
      guidedBypassAttr: 'data-hh-guided-unlock',
    });
  }

  function renderCleanSourceDeskHTML({ tabKey, list, clickableId = null, rings = [], actId = '', extraHTML = '' }) {
    const idx = Math.min(state.activeTab[tabKey] || 0, list.length - 1);
    const src = list[idx];
    return `
      <div class="awf-desk">
        <div class="awf-desk-head">
          <span>🔍 ARCHIVAL SOURCE DESK (${list.length} SOURCES)</span>
          <span class="awf-desk-count">2.5× Archival Magnifier</span>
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
        ${extraHTML}
        ${actId ? renderBriefingCardHTML(actId) : ''}
      </div>
    `;
  }

  function renderFeedbackAndCooldownHTML(act) {
    const fb = state.feedback[act];
    const fbHTML = fb
      ? `<div class="awf-feedback ${fb.type === 'ok' ? 'is-ok' : 'is-err'}" role="status">${fb.msg}</div>`
      : '';
    const cooling = cooldown.isCoolingDown();
    const cdHTML = cooling
      ? renderDiagnosticCooldownHTML({
          remainingSec: cooldown.getRemainingSeconds(),
          feedbackMessage: cooldown.getFeedback(),
          heading: 'Pause & Check the Evidence',
        })
      : '';
    return `${fbHTML}<div class="awf-cooldown-slot">${cdHTML}</div>`;
  }

  // ===========================================================================
  // ACT 1 (1849): LIVE 3-LEG TRAIL JOURNEY + 1851 FORT LARAMIE DILEMMA
  // ===========================================================================
  function renderAct1HTML() {
    const a = state.a1;
    const lbs = cargoWeight();
    const overloaded = lbs > MAX_SAFE_LBS;
    const sagPx = Math.min(11, Math.round(lbs / 180));
    const shaking = Date.now() - a.shakeStamp < 600;
    const cooling = cooldown.isCoolingDown();

    const wagonSVG = `
      <svg viewBox="0 0 54 32" class="awf-wagon-svg" aria-hidden="true">
        <path d="M8 17 C8 5, 36 5, 36 17 Z" fill="${a.journeyState === 'blizzard' ? '#dbeafe' : '#fef3c7'}" stroke="${a.journeyState === 'blizzard' ? '#93c5fd' : '#d97706'}" stroke-width="1.6" />
        <line x1="16" y1="7" x2="16" y2="17" stroke="#d97706" stroke-width="1" opacity="0.55" />
        <line x1="27" y1="7" x2="27" y2="17" stroke="#d97706" stroke-width="1" opacity="0.55" />
        <rect x="6" y="17" width="32" height="7" rx="1.5" fill="#92400e" stroke="#fde68a" stroke-width="1.2" />
        <line x1="38" y1="20" x2="48" y2="20" stroke="#fde68a" stroke-width="1.6" />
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
          <span>${a.route === 'hastings' ? '⚠️ Hastings Shortcut' : a.route === 'trail' ? '🛤️ Main California Trail' : '🧭 Choose a route'}</span>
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
          ✅ <strong>Sutter’s Mill Reached!</strong> Key takeaway: 1849 migrants left in <strong>late April / May</strong> with <strong>oxen</strong>, avoided the <strong>1846 Donner Party</strong> shortcut, and later saw the <strong>First Fort Laramie Treaty (September 1851)</strong> separate from the 1868 treaty in Act 3.
        </div>
        ${renderAwfDoorPushHTML('act1')}
      `;
    } else if (a.stage === 'laramie') {
      rightHTML = `
        ${trailMapBar}
        <div class="awf-dilemma-card">
          <div class="awf-step-label">🪶 FLASH-FORWARD DISPATCH • FIRST PLAINS PEACE COUNCIL (CONSEQUENCE OF THE 1849 TRAIL RUSH)</div>
          <p class="awf-help">Roughly half of the 1849ers travelled overland (the rest sailed via Panama or Cape Horn). As heavy wagon traffic surged across Lakota and Cheyenne hunting grounds by 1851, which agreement offered yearly payments so emigrants could cross safely and the US could build forts?</p>
          <div class="awf-choice-group">
            <button type="button" class="awf-choice" data-a1-treaty="laramie" ${cooling ? 'disabled' : ''}>📜 <strong>First Fort Laramie Treaty (September 1851)</strong> — $50,000/yr annuities for safe wagon passage &amp; forts</button>
            <button type="button" class="awf-choice" data-a1-treaty="second" ${cooling ? 'disabled' : ''}>🪶 <strong>Second Fort Laramie Treaty (1868)</strong> — closed the Bozeman Trail after Red Cloud’s War</button>
            <button type="button" class="awf-choice" data-a1-treaty="dawes" ${cooling ? 'disabled' : ''}>📄 <strong>Dawes Act (1887)</strong> — divided tribal reservations into 160-acre private plots</button>
          </div>
        </div>
      `;
    } else {
      const busy = a.stage === 'rolling';
      rightHTML = `
        ${trailMapBar}
        <div class="awf-sim-controls">
          <div class="awf-sim-row">
            <span class="awf-field-label">1. Departure Window &amp; Route:</span>
            <div class="awf-seg-group">
              <button type="button" class="awf-seg-btn ${a.depart === 'march' ? 'is-active' : ''}" data-a1-depart="march" ${busy ? 'disabled' : ''}>❄️ March</button>
              <button type="button" class="awf-seg-btn ${a.depart === 'may' ? 'is-active' : ''}" data-a1-depart="may" ${busy ? 'disabled' : ''}>🌱 Late Apr / May</button>
              <button type="button" class="awf-seg-btn ${a.depart === 'august' ? 'is-active' : ''}" data-a1-depart="august" ${busy ? 'disabled' : ''}>🍂 August</button>
            </div>
            <div class="awf-seg-group">
              <button type="button" class="awf-seg-btn ${a.route === 'hastings' ? 'is-active' : ''}" data-a1-route="hastings" ${busy ? 'disabled' : ''}>⛰️ Hastings Shortcut</button>
              <button type="button" class="awf-seg-btn ${a.route === 'trail' ? 'is-active' : ''}" data-a1-route="trail" ${busy ? 'disabled' : ''}>🛤️ Main California Trail</button>
            </div>
          </div>

          <div class="awf-wagon-gauge-box ${overloaded ? 'is-overloaded' : ''}">
            <div class="awf-wagon-gauge-top">
              <span>📦 <strong>2. Pack Wagon Bed</strong> (max 1,500 lb)</span>
              <span><strong>${lbs} / ${MAX_SAFE_LBS} lb</strong> ${overloaded ? '⚠️ OVERLOADED' : ''}</span>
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

          <button type="button" class="awf-primary-cta ${cooling ? 'is-cooling' : ''}" id="awf-a1-launch" ${busy || cooling ? 'disabled' : ''}>
            ${busy ? 'Wagon Departing West…' : 'Depart Independence, Missouri →'}
          </button>
        </div>
      `;
    }

    return `
      <div class="awf-room-wrap">
        <div class="awf-room-grid">
          ${renderCleanSourceDeskHTML({ tabKey: 'act1', list: ROOM_SOURCES.act1, actId: 'act1' })}
          <div class="awf-puzzle-card is-compact-act1 ${shaking ? 'is-shaking' : ''}">
            <div class="awf-room-header">
              <div>
                <div class="awf-room-kicker">ACT 1 OF 4 • LOCK #1 • 1849 OVERLAND TRAIL</div>
                <h3 class="awf-room-title">Cross the Sierra Before First Snow</h3>
              </div>
              <span class="awf-lock-pill ${a.solved ? 'is-open' : ''}">${a.solved ? '🔓 CRACKED' : '🔒 LOCKED'}</span>
            </div>
            ${renderTaskDirectiveBannerHTML({
              whatToDo: 'Choose a departure window, route, and supplies under 1,500 lb, then resolve the Fort Laramie treaty dilemma.',
              whyItMatters: 'Timing, wagon weight, tested routes, and early US–Plains treaties shaped the 1849 gold rush.',
              solved: a.solved,
            })}
            ${rightHTML}
            ${renderFeedbackAndCooldownHTML('act1')}
            <div class="awf-hint-slot">${renderHintPanelForAct('act1')}</div>
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({ items: caseFileItems() })}
      </div>
    `;
  }

  // ===========================================================================
  // ACT 2 (1862–74): BRASS SAFE -> AUTHENTIC 3-PLATE ARCHIVAL HOMESTEAD BOARD
  // ===========================================================================
  function renderSVGHomesteadHTML() {
    const z = state.a2.zonesSolved;
    const plates = [
      {
        zone: 'shelter',
        built: z.shelter,
        img: `${IMG}l05_banner_sod_house_nebraska.jpg`,
        alt: 'Solomon D. Butcher 1880s archival photograph of a homestead family outside a turf sod house in Nebraska',
        unbuiltKicker: '1. TIMBER-SCARCE PRAIRIE',
        unbuiltAction: 'Select to Build Shelter',
        builtBadge: '✓ SOD HOUSE • NEBRASKA (1880s)',
        builtCaption: 'Turf bricks stacked from prairie roots',
        aria: 'Shelter zone: build Sod House using Nebraska archival plate',
      },
      {
        zone: 'water',
        built: z.water,
        img: `${IMG}l05_p3_windmill_sod_farm.jpg`,
        alt: 'Library of Congress archival photograph LC-USZ62-20366 of a Nebraska sod house with a wooden wind pump tower',
        unbuiltKicker: '2. ARID PLAINS SUBSOIL',
        unbuiltAction: 'Select Water Supply Zone',
        builtBadge: '✓ PLAINS WIND PUMP (1880s)',
        builtCaption: 'Self-governing mill drew deep groundwater',
        aria: 'Water supply zone: install Plains invention using archival plate',
      },
      {
        zone: 'fence',
        built: z.fence,
        img: z.fence
          ? `${IMG}l09_sD_barbed_wire_close_up.jpg`
          : `${IMG}l06_p1_texas_longhorn.jpg`,
        alt: z.fence
          ? 'Modern reference photograph of twisted steel barbed wire showing Joseph Glidden’s 1874 barb pattern'
          : 'Photograph of a Texas longhorn steer grazing on open prairie pasture',
        unbuiltKicker: '3. OPEN-RANGE CATTLE',
        unbuiltAction: 'Select Crop Field Edge',
        builtBadge: '✓ 1874 GLIDDEN BARBED WIRE (Modern Reference Photo)',
        builtCaption: 'Enclosed 160-acre crops from roaming herds',
        aria: 'Crop field zone: install 1874 Glidden barbed wire fence',
        alert: !z.fence,
      },
    ];

    return `
      <div class="awf-homestead-board" role="group" aria-label="160-acre Great Plains homestead archival solutions board">
        ${plates
          .map(
            (p) => `
          <button type="button"
                  class="awf-photo-zone ${p.built ? 'is-built' : ''} ${p.alert ? 'is-alert' : ''}"
                  data-a2-zone="${p.zone}"
                  aria-label="${p.aria}">
            <span class="awf-photo-zone-frame">
              <img src="${p.img}" alt="${p.alt}" class="awf-photo-zone-img archival-image" loading="lazy" />
              ${
                p.built
                  ? ''
                  : `<span class="awf-photo-zone-overlay">
                       <span class="awf-photo-zone-kicker">${p.unbuiltKicker}</span>
                       <span class="awf-photo-zone-action">${p.unbuiltAction}</span>
                     </span>`
              }
            </span>
            <span class="awf-photo-zone-foot">
              <span class="awf-photo-zone-badge">${p.built ? p.builtBadge : 'AWAITING SOLUTION'}</span>
              <span class="awf-photo-zone-cap">${p.built ? p.builtCaption : 'Pick matching Plains invention above'}</span>
            </span>
          </button>
        `,
          )
          .join('')}
      </div>
    `;
  }

  function renderAct2HTML() {
    const a = state.a2;
    const deskList = a.stage === 1 && !a.solved ? ROOM_SOURCES.act2_safe : ROOM_SOURCES.act2_farm;
    const curAcres = SAFE_ACRE_STOPS[a.acreIdx];
    const curYear = SAFE_YEAR_STOPS[a.yearIdx];
    const cooling = cooldown.isCoolingDown();

    let rightHTML = '';
    if (a.solved) {
      rightHTML = `
        ${renderSVGHomesteadHTML()}
        <div class="awf-solved-chip">
          ✅ <strong>160-Acre Homestead Thriving!</strong> Alongside the <strong>1862 Pacific Railroad Act</strong>, the <strong>1862 Homestead Act</strong> granted <strong>160 acres</strong> and the <strong>1873 Timber Culture Act</strong> added 160 more for planting trees. Settlers used <strong>sod houses</strong>, <strong>wind pumps</strong>, and <strong>1874 barbed wire</strong>.
        </div>
        ${renderAwfDoorPushHTML('act2')}
      `;
    } else if (a.stage === 1) {
      rightHTML = `
        <div class="awf-safe-vault">
          <div class="awf-safe-title">🔐 STEP 1 OF 2 • NEBRASKA LAND-OFFICE BRASS SAFE</div>
          <p class="awf-help">Use the <strong>2.5× archival magnifier</strong> on the two documents on the left to read the exact numbers, then spin both dials.</p>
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
          <button type="button" class="awf-primary-cta ${cooling ? 'is-cooling' : ''}" id="awf-a2-open-safe" ${cooling ? 'disabled' : ''}>🔓 SPIN THE BRASS HANDLE</button>
        </div>
      `;
    } else {
      rightHTML = `
        <div class="awf-step-label">STEP 2 OF 2 • BUILD YOUR 160-ACRE PLAINS HOMESTEAD</div>
        <p class="awf-help">Select a Plains invention below, then click the matching zone on the prairie scene.</p>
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
          ${renderCleanSourceDeskHTML({ tabKey: 'act2', list: deskList, actId: 'act2' })}
          <div class="awf-puzzle-card">
            <div class="awf-room-header">
              <div>
                <div class="awf-room-kicker">ACT 2 OF 4 • LOCK #2 • 1860s–1870s GREAT PLAINS</div>
                <h3 class="awf-room-title">The Brass Patent Safe &amp; Sod Farm</h3>
              </div>
              <span class="awf-lock-pill ${a.solved ? 'is-open' : ''}">${a.solved ? '🔓 CRACKED' : '🔒 LOCKED'}</span>
            </div>
            ${renderTaskDirectiveBannerHTML({
              whatToDo:
                a.stage === 1 && !a.solved
                  ? 'Zoom into Certificate No. 1 and Glidden’s Patent to read both exact numbers and unlock the safe.'
                  : 'Pick an invention and click the matching Plains challenge card below (Timber-Scarce Prairie, Arid Subsoil, or Open-Range Cattle).',
              whyItMatters: '1862 Pacific Railroad & Homestead Acts, the 1873 Timber Culture Act, sod houses, wind pumps, and barbed wire.',
              solved: a.solved,
            })}
            ${rightHTML}
            ${renderFeedbackAndCooldownHTML('act2')}
            <div class="awf-hint-slot">${renderHintPanelForAct('act2')}</div>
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
    const cooling = cooldown.isCoolingDown();

    let rightHTML = '';
    if (a.solved) {
      rightHTML = `
        <div class="awf-solved-chip">
          ✅ <strong>Key Takeaway Locked In:</strong> <strong>Second Fort Laramie Treaty (1868)</strong> → <strong>1874 gold discovery</strong> → <strong>1875–76 refusal to sell Pahá Sápa</strong> → <strong>June 1876 Greasy Grass / Little Bighorn</strong> (recorded firsthand by Lakota chief <strong>Red Horse</strong> in 1881).
        </div>
        ${renderAwfDoorPushHTML('act3')}
      `;
    } else if (a.stage === 1) {
      rightHTML = `
        <div class="awf-step-label">STEP 1 OF 2 • SET UP &amp; TIP THE 4 DOMINOES</div>
        <p class="awf-help">Tap 4 tiles below in cause-and-effect order — one tile belongs to a later era. Tap a standing domino to remove it.</p>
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
        <button type="button" class="awf-primary-cta ${cooling ? 'is-cooling' : ''}" id="awf-a3-tip" ${cooling || a.tipped ? 'disabled' : ''}>${a.tipped ? '✓ DOMINOES TOPPLED' : '▶ PUSH THE FIRST DOMINO!'}</button>
      `;
    } else {
      rightHTML = `
        <div class="awf-solved-chip">✅ Dominoes toppled in exact causal order!</div>
        <div class="awf-step-label">STEP 2 OF 2 • TWO-CLUE ARTWORK DETECTIVE (${a.clueRings.length}/2 FOUND)</div>
        <div class="awf-detective-prompt">
          <p>Use your <strong>2.5× archival magnifier</strong> on <strong>Red Horse’s 1881 Lakota drawing</strong> on the left. Click <strong>BOTH eyewitness details</strong> on the drawing — or use the keyboard inspect buttons below it:</p>
          <div class="awf-clue-checklist">
            <div class="awf-clue-check ${a.cluesFound.horseshoes ? 'is-found' : ''}">
              <span>${a.cluesFound.horseshoes ? '✅' : '🔍'}</span>
              <span>${
                a.cluesFound.horseshoes
                  ? '<strong>Clue 1 (Left side):</strong> Three sweeping bands of horseshoe tracks showing the approaching 7th Cavalry column'
                  : '<strong>Clue 1:</strong> Find how Red Horse shows the approaching US 7th Cavalry column'
              }</span>
            </div>
            <div class="awf-clue-check ${a.cluesFound.warriors ? 'is-found' : ''}">
              <span>${a.cluesFound.warriors ? '✅' : '🔍'}</span>
              <span>${
                a.cluesFound.warriors
                  ? '<strong>Clue 2 (Right side):</strong> Mounted Lakota warriors pursuing 7th Cavalry riders with arrows and lances'
                  : '<strong>Clue 2:</strong> Find how Red Horse shows the clash itself'
              }</span>
            </div>
          </div>
        </div>
      `;
    }

    const redHorseInspectHTML = needClick
      ? `<div class="awf-a11y-inspect-bar" role="group" aria-label="Keyboard and screen-reader clue inspect controls">
          <span class="awf-a11y-inspect-label">⌨️ Keyboard &amp; Screen-Reader Inspect:</span>
          <div class="awf-a11y-inspect-btns">
            <button type="button"
                    class="awf-a11y-inspect-btn ${a.cluesFound.horseshoes ? 'is-found' : ''}"
                    data-a3-inspect="horseshoes"
                    aria-label="Inspect Clue 1: Find how Red Horse shows the approaching US 7th Cavalry column"
                    ${a.cluesFound.horseshoes ? 'aria-pressed="true"' : 'aria-pressed="false"'}>
              ${a.cluesFound.horseshoes ? '✓ Clue 1 Verified' : 'Inspect Clue 1'}
            </button>
            <button type="button"
                    class="awf-a11y-inspect-btn ${a.cluesFound.warriors ? 'is-found' : ''}"
                    data-a3-inspect="warriors"
                    aria-label="Inspect Clue 2: Find how Red Horse shows the clash itself"
                    ${a.cluesFound.warriors ? 'aria-pressed="true"' : 'aria-pressed="false"'}>
              ${a.cluesFound.warriors ? '✓ Clue 2 Verified' : 'Inspect Clue 2'}
            </button>
          </div>
        </div>`
      : '';

    return `
      <div class="awf-room-wrap">
        <div class="awf-room-grid">
          ${renderCleanSourceDeskHTML({
            tabKey: 'act3',
            list: ROOM_SOURCES.act3,
            clickableId: needClick ? 'a3_redhorse' : null,
            rings: a.clueRings,
            actId: 'act3',
            extraHTML: redHorseInspectHTML,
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
                  : 'Inspect Red Horse’s 1881 drawing on the left and find both eyewitness details.',
              whyItMatters: 'How broken treaty promises over Pahá Sápa led to the Battle of the Greasy Grass / Little Bighorn.',
              solved: a.solved,
            })}
            ${rightHTML}
            ${renderFeedbackAndCooldownHTML('act3')}
            <div class="awf-hint-slot">${renderHintPanelForAct('act3')}</div>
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
    const cooling = cooldown.isCoolingDown();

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
        ${renderBriefingCardHTML('act4')}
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
          ✅ <strong>1890 Special Edition Printed!</strong> All 4 forces locked in: <strong>Buffalo Slaughter (1871–83)</strong>, <strong>Big Die-Up (1886–87) &amp; Wire</strong>, <strong>Carlisle &amp; 1887 Dawes Act</strong>, and <strong>Wounded Knee (29 Dec 1890)</strong>.
        </div>
        ${renderAwfDoorPushHTML('act4')}
      `;
    } else {
      rightHTML = `
        <div class="awf-step-label">INSPECT &amp; INK-STAMP ${plate.stepLabel}</div>
        <p class="awf-help">Inspect <strong>${plate.archiveLabel}</strong> with your archival magnifier first — then press the matching rubber stamp onto the 1890 front page.</p>
        <div class="awf-stamp-rack">
          ${A4_STAMPS.map(
            (st) => `
            <button type="button" class="awf-rubber-stamp ${cooling ? 'is-cooling' : ''}" data-a4-stamp="${st.id}" ${cooling ? 'disabled' : ''}>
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
              whatToDo: 'Inspect each photograph yourself and press the matching wooden stamp onto the 1890 front page.',
              whyItMatters: 'Four linked forces — land enclosure, government assimilation, armed conflict, and buffalo destruction — dismantled Plains independence between 1871 and 1890.',
              solved: a.solved,
            })}
            ${rightHTML}
            ${renderFeedbackAndCooldownHTML('act4')}
            <div class="awf-hint-slot">${renderHintPanelForAct('act4')}</div>
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({ items: caseFileItems() })}
      </div>
    `;
  }

  // ===========================================================================
  // FINALE CINEMA + MANDATORY 4-STEP AUTOMATED SELF-DEBRIEF
  // ===========================================================================
  const DEBRIEF_FACTS = [
    '1846 Donner Party & 1849 Trail: leave late April / May with oxen under 1,500 lb. First Fort Laramie Treaty signed September 1851.',
    '1862 Pacific Railroad Act & Homestead Act (160 acres). 1873 Timber Culture Act added 160 free acres for 40 acres of trees.',
    'Second Fort Laramie Treaty (1868) promised Pahá Sápa. Gold in 1874 broke it, leading to Greasy Grass / Little Bighorn (June 1876).',
    'Buffalo extermination (1871–83), Big Die-Up (1886–87), and 1874 barbed wire ended traditional herding and open-range ranching.',
    'Carlisle Boarding School (from 1879), the 1887 Dawes Act, and Wounded Knee (29 Dec 1890) dismantled Plains independence.',
  ];
  const DEBRIEF_RULE =
    'Never dismiss a primary source as “biased = useless”. Check provenance (who made it, when, and why) to see what evidence it uniquely preserves.';

  function renderFinaleHTML() {
    if (state.finaleBeat < FINALE.length) {
      return renderCinemaScene({
        scene: FINALE[state.finaleBeat],
        idx: state.finaleBeat,
        total: FINALE.length,
        kind: 'finale',
      });
    }

    const debriefHTML = renderAutomatedSelfDebriefHTML({
      title: 'Historian’s Case Report: The American West (1849–1890)',
      stageMode: 'gcse',
      telemetry: hintCtrl.getTelemetrySummary(),
      evidenceLocker: [
        {
          stageLabel: 'Act 1 • 1849 Overland Trail',
          aoTag: 'AO1 / AO2',
          substantive:
            'Migrants left Independence in late April or May with oxen and avoided the 1846 Donner shortcut. The September 1851 First Fort Laramie Treaty traded annuities for safe passage — distinct from the 1868 treaty.',
          disciplinary:
            'Chronology keeps early trail treaties (1851) distinct from later reservation treaties (1868).',
        },
        {
          stageLabel: 'Act 2 • 1862–74 Plains Settlement',
          aoTag: 'AO1 / AO2',
          substantive:
            'The 1862 Pacific Railroad and Homestead Acts (160 acres) accelerated settlement alongside the 1873 Timber Culture Act (+160 acres for planting trees). Sod houses, wind pumps and 1874 barbed wire solved Plains obstacles.',
          disciplinary:
            'Close inspection of certificates and patents verifies exact historical figures instead of guessing.',
        },
        {
          stageLabel: 'Act 3 • 1868–76 Pahá Sápa',
          aoTag: 'AO2 / AO3',
          substantive:
            'The Second Fort Laramie Treaty (1868) promised the Great Sioux Reservation. Custer’s 1874 gold report, 1875–76 refusal to sell, and June 1876 Greasy Grass / Little Bighorn shattered the agreement.',
          disciplinary:
            'Red Horse’s 1881 ledger drawing supplies eyewitness Lakota combat evidence where no US trooper survived Custer’s ridge.',
        },
        {
          stageLabel: 'Act 4 • 1871–90 Frontier Closed',
          aoTag: 'AO1 / AO2',
          substantive:
            'Buffalo slaughter (1871–83), the Big Die-Up (1886–87) and wire, Carlisle School (from 1879), the 1887 Dawes Act, and Wounded Knee (29 Dec 1890) dismantled Plains independence.',
          disciplinary:
            'Linking economic, environmental, cultural and military forces explains why change accelerated so sharply by 1890.',
        },
      ],
      beyondTheRoom:
        'Red Horse drew 41 ledger sheets in 1881 at Cheyenne River Agency alongside sign-language notes. Commissioned by an army surgeon, they still show a Lakota warrior’s view. In 1980, the US Supreme Court ruled the Black Hills were taken illegally. The Lakota refused the money: Pahá Sápa was never for sale.',
      coldTransfer: {
        type: 'typed',
        prompt:
          'Using provenance and context, explain why Chief Red Horse’s 1881 ledger drawing is highly useful to a historian studying the Battle of the Little Bighorn (Greasy Grass), even though it comes from one side. Write two concise sentences.',
        sentenceStarters: [
          'Red Horse’s drawing is useful because',
          'Although commissioned in 1881,',
          'It records Lakota evidence of',
        ],
        modelAnswer:
          'Red Horse’s 1881 drawing is highly useful because Custer’s 210-man detachment died on 25 June 1876. No US Army eyewitness survived the final fight. As a Miniconjou Lakota combatant, Red Horse kept rare direct evidence of the battle instead of later white myths.',
        selfCheckPrompts: [
          'Did you explain why Red Horse’s Lakota perspective is uniquely valuable (zero US survivors on Custer’s ridge)?',
          'Did you mention provenance (combatant eyewitness, 1881 drawing at Cheyenne River Agency)?',
        ],
      },
      revisionCard: {
        facts: DEBRIEF_FACTS,
        disciplinaryRule: DEBRIEF_RULE,
      },
      verificationPhrase: state.a4.solved ? VERDICT_PHRASE : '',
      verificationSlotLabel: 'OFFICIAL HISTORICAL VERDICT PHRASE',
      unitBridge: {
        unitId: UNIT_ID,
        unitLabel: 'GCSE American West',
        quizLabel: 'Play Unit Quiz',
      },
      savedResponse: state.debrief.savedResponse,
      selectedChoice: state.debrief.selectedChoice,
      submitted: state.debrief.submitted,
      selfChecks: state.debrief.selfChecks,
    });

    return `
      <div class="awf-room-wrap awf-debrief-wrap">
        ${
          state.timeUpNotice && !state.a4.solved
            ? `<div class="awf-feedback is-ok" role="status">⏱️ Your 20-minute target window finished smoothly. Your dossier has been sealed — review your progress and complete your Historian’s Case Report below.</div>`
            : ''
        }
        ${debriefHTML}
        <div class="awf-mastery-actions">
          <button type="button" class="awf-secondary-cta" data-awf-end-dot="0">🎬 Rewatch Finale</button>
          <button type="button" class="awf-secondary-cta" id="awf-reset-btn">↺ Play Again</button>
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
        recordDiagnosticMistake(
          'act1',
          'Taking the Hastings Shortcut or leaving in August traps wagons in Sierra Nevada snow.',
          a.route === 'hastings'
            ? 'Like the 1846 Donner Party, the untested Hastings Shortcut delayed you until autumn snow blocked Donner Pass!'
            : 'Leaving in August meant reaching the high Sierra Nevada in deep winter snow!',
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
        cooldown.reset();
        hintCtrl.markSolved('act1');
        addScore(25);
        music.wagonSuccess();
        triggerAwfDoorPush('act1');
        persistState();
        render();
      });
    });
  }

  function launchWagonJourney() {
    if (cooldown.isCoolingDown()) return;
    const a = state.a1;
    if (!a.depart || !a.route) {
      const missing =
        !a.depart && !a.route
          ? 'a departure window and a route'
          : !a.depart
            ? 'a departure window'
            : 'a route';
      state.feedback.act1 = {
        type: 'err',
        msg: `🧭 Pick ${missing} first before rolling west.`,
      };
      music.click();
      render();
      return;
    }
    const lbs = cargoWeight();
    if (lbs === 0) {
      state.feedback.act1 = { type: 'err', msg: '📦 Your wagon bed is empty! Pack supplies before rolling west.' };
      music.click();
      render();
      return;
    }
    if (lbs > MAX_SAFE_LBS) {
      a.wagonPos = 22;
      a.journeyState = 'axle';
      a.legLabel = 'Wooden axle snapped on the prairie!';
      a.shakeStamp = Date.now();
      music.creak();
      recordDiagnosticMistake(
        'act1',
        'Overloading a covered wagon above 1,500 lb snapped the wooden axle.',
        `${lbs} lb crushed your wooden axle (max ${MAX_SAFE_LBS} lb). Unload heavy luxuries like the oak dresser or silk suits.`,
      );
      render();
      return;
    }
    if (!a.cargo.has('oxen') || !a.cargo.has('food') || !a.cargo.has('tools') || a.cargo.size !== 3) {
      a.wagonPos = 30;
      a.journeyState = 'starve';
      a.legLabel = 'Stalled on the Plains!';
      recordDiagnosticMistake(
        'act1',
        'Forty-niner wagons needed oxen, five months of food, and digging tools.',
        'You stalled on the Plains! Leave heavy luxuries behind and pack only draught animals, months of dry food, and digging tools.',
      );
      render();
      return;
    }
    if (a.depart === 'march') {
      a.wagonPos = 24;
      a.journeyState = 'starve';
      a.legLabel = 'Stalled in March — no prairie grass!';
      recordDiagnosticMistake(
        'act1',
        'Leaving in March meant zero spring grass for oxen to graze.',
        'Too early! In March the prairie grass has not grown yet, so oxen starve before Fort Laramie. Try Late April / May.',
      );
      render();
      return;
    }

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
        a.legLabel = 'Paused at Fort Laramie (Treaty Dilemma)';
        music.click();
        persistState();
        render();
      } else {
        finishSierraCrossing();
      }
    });
  }

  function tryOpenBrassSafe() {
    if (cooldown.isCoolingDown()) return;
    const a = state.a2;
    const acres = SAFE_ACRE_STOPS[a.acreIdx];
    const year = SAFE_YEAR_STOPS[a.yearIdx];
    if (acres !== 160) {
      recordDiagnosticMistake(
        'act2',
        'Confusing the 1862 Homestead Act plot size (160 acres) with other numbers.',
        `${acres} acres did not click. Zoom into Homestead Certificate No. 1 and read “containing ___ acres”.`,
      );
      render();
      return;
    }
    if (year !== 1874) {
      recordDiagnosticMistake(
        'act2',
        'Misreading Joseph Glidden’s barbed-wire patent year (November 1874).',
        `${year} did not click. Switch to Glidden’s Wire Patent and zoom into the top date line (“NOV 24…”).`,
      );
      render();
      return;
    }
    cooldown.reset();
    music.safeOpen();
    addScore(25);
    a.stage = 2;
    state.activeTab.act2 = 0;
    state.feedback.act2 = { type: 'ok', msg: '🔓 Safe open (160 acres • 1874)! Now build your Plains homestead below.' };
    persistState();
    render();
  }

  function applyFarmTool(zoneId) {
    if (cooldown.isCoolingDown()) return;
    const a = state.a2;
    const meta = FARM_ZONE_META[zoneId];
    if (!meta || a.zonesSolved[zoneId]) return;
    if (a.activeTool === 'logs') {
      recordDiagnosticMistake(
        'act2',
        'Assuming Great Plains settlers had timber forests for log cabins.',
        'Almost no pine trees grow on the Great Plains — hauling timber cost a fortune! Check the Nebraska Sod House photo.',
      );
      render();
      return;
    }
    if (a.activeTool !== meta.correctTool) {
      recordDiagnosticMistake(
        'act2',
        'Matching the wrong Plains invention to shelter, water, or cattle fencing.',
        `Not quite for the ${meta.title}. Pick the invention built for ${zoneId === 'shelter' ? 'treeless shelter' : zoneId === 'water' ? 'deep groundwater' : 'roaming cattle'}.`,
      );
      render();
      return;
    }
    cooldown.reset();
    a.zonesSolved[zoneId] = true;
    addScore(10);
    if (zoneId === 'shelter') music.buildThud();
    else if (zoneId === 'water') music.windSpin();
    else music.wireTwang();

    if (Object.values(a.zonesSolved).every(Boolean)) {
      a.solved = true;
      hintCtrl.markSolved('act2');
      addScore(20);
      state.feedback.act2 = null;
      music.chime();
      triggerAwfDoorPush('act2');
    } else {
      state.feedback.act2 = { type: 'ok', msg: `✅ ${meta.solvedNote}` };
    }
    persistState();
    render();
  }

  function tipDominoes() {
    if (cooldown.isCoolingDown()) return;
    const a = state.a3;
    if (a.tipped) return;
    if (a.slots.some((s) => !s)) {
      state.feedback.act3 = { type: 'err', msg: '▶ Stand 4 dominoes on the track first.' };
      music.click();
      render();
      return;
    }
    if (a.slots.includes('dawes')) {
      recordDiagnosticMistake(
        'act3',
        'Placing the 1887 Dawes Act before the 1876 Battle of the Little Bighorn.',
        'The 1887 Dawes Act happened eleven years AFTER Little Bighorn. Tap that domino to remove it.',
      );
      render();
      return;
    }
    const ok = A3_ORDER.every((id, i) => a.slots[i] === id);
    if (!ok) {
      recordDiagnosticMistake(
        'act3',
        'Mixing up the 1868 → 1874 → 1875–76 → June 1876 Pahá Sápa causal sequence.',
        'The dominoes jammed! Check the order: 1868 Treaty → 1874 Gold → 1875–76 Refusal → June 1876 Battle.',
      );
      render();
      return;
    }
    cooldown.reset();
    a.tipped = true;
    music.dominoCascade();
    addScore(25);
    state.feedback.act3 = { type: 'ok', msg: '✅ All 4 dominoes toppled in exact causal order!' };
    persistState();
    render();
    after(650, () => {
      a.stage = 2;
      state.activeTab.act3 = 1;
      state.feedback.act3 = null;
      persistState();
      render();
    });
  }

  function verifyRedHorseClue(clueId, imgX = 50, imgY = 50) {
    const a = state.a3;
    if (a.solved) return;
    if (clueId === 'horseshoes' && !a.cluesFound.horseshoes) {
      a.cluesFound.horseshoes = true;
      a.clueRings.push({ id: 'horseshoes', imgX, imgY, label: 'Cavalry Tracks' });
      state.activeTab.act3 = 1;
      addScore(15);
      music.chime();
      if (a.cluesFound.warriors) {
        a.solved = true;
        hintCtrl.markSolved('act3');
        state.feedback.act3 = null;
        triggerAwfDoorPush('act3');
      } else {
        state.feedback.act3 = {
          type: 'ok',
          msg: '✅ Clue 1 verified! Three bands of horseshoe tracks show the approaching 7th Cavalry. Now find how Red Horse shows the clash itself.',
        };
      }
      persistState();
      render();
      return;
    }
    if (clueId === 'warriors' && !a.cluesFound.warriors) {
      a.cluesFound.warriors = true;
      a.clueRings.push({ id: 'warriors', imgX, imgY, label: 'Mounted Warriors' });
      state.activeTab.act3 = 1;
      addScore(15);
      music.chime();
      if (a.cluesFound.horseshoes) {
        a.solved = true;
        hintCtrl.markSolved('act3');
        state.feedback.act3 = null;
        triggerAwfDoorPush('act3');
      } else {
        state.feedback.act3 = {
          type: 'ok',
          msg: '✅ Clue 2 verified! Mounted Lakota warriors pursue 7th Cavalry riders. Now find how Red Horse shows the approaching cavalry column.',
        };
      }
      persistState();
      render();
    }
  }

  function handleRedHorseClick(pocketStage, e) {
    const a = state.a3;
    const img = pocketStage.querySelector('[data-pocket-img]');
    const { sRect, drawW, drawH, offX, offY } = imageDrawBox(pocketStage, img);
    if (!drawW || !drawH) return;
    const px = ((e.clientX - sRect.left - offX) / drawW) * 100;
    const py = ((e.clientY - sRect.top - offY) / drawH) * 100;

    // Clue 1: Left half — three bands of horseshoe tracks (7th Cavalry column)
    const hitHorseshoes = px >= 2 && px <= 49 && py >= 4 && py <= 95;
    // Clue 2: Right half — mounted Lakota warriors pursuing 7th Cavalry riders
    const hitWarriors = px >= 51 && px <= 98 && py >= 4 && py <= 95;

    if (hitHorseshoes && !a.cluesFound.horseshoes) {
      verifyRedHorseClue('horseshoes', px, py);
      return;
    }

    if (hitWarriors && !a.cluesFound.warriors) {
      verifyRedHorseClue('warriors', px, py);
      return;
    }

    const hint = !a.cluesFound.horseshoes
      ? '🔍 Try inspecting the left half of Red Horse’s drawing.'
      : '🔍 Try inspecting the right half of Red Horse’s drawing.';
    state.feedback.act3 = { type: 'err', msg: hint };
    music.click();
    render();
  }

  function stampPressColumn(stampId) {
    if (cooldown.isCoolingDown()) return;
    const a = state.a4;
    if (a.solved) return;
    const plate = A4_PRESS_PLATES[a.plateIdx];
    if (!plate || a.stamped[plate.id]) return;
    if (stampId !== plate.correctStamp) {
      recordDiagnosticMistake(
        'act4',
        `Mismatched ${plate.archiveLabel} with the wrong frontier-closing cause.`,
        `Wrong stamp for ${plate.archiveLabel}. Use your 2.5× archival magnifier to examine what the image shows before stamping again.`,
      );
      render();
      return;
    }
    cooldown.reset();
    if (plate.id !== 'p_force') {
      music.stampThud();
    } else {
      music.click();
    }
    a.stamped[plate.id] = stampId;
    a.thudStamp = Date.now();
    addScore(15);
    const nextUnstamped = A4_PRESS_PLATES.findIndex((p) => !a.stamped[p.id]);
    if (nextUnstamped === -1) {
      a.solved = true;
      softTimer.pause();
      hintCtrl.markSolved('act4');
      addScore(20);
      state.feedback.act4 = null;
      triggerAwfDoorPush('act4');
      after(200, () => music.chime());
    } else {
      state.feedback.act4 = {
        type: 'ok',
        msg: `🗞️ Logged “${plate.headline}” (${Object.keys(a.stamped).length}/4). Moving to Image ${nextUnstamped + 1}…`,
      };
      after(420, () => {
        if (!a.solved && a.stamped[plate.id]) {
          a.plateIdx = nextUnstamped;
          persistState();
          render();
        }
      });
    }
    persistState();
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

  function ensureHintTicker() {
    if (hintTickTimer) return;
    hintTickTimer = setInterval(() => {
      if (unmounted || !isHostAlive()) {
        clearInterval(hintTickTimer);
        hintTickTimer = null;
        return;
      }
      patchHintPanelDOM();
    }, 1000);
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
      bindEscapeA11yDelegation(shellEl, {
        onToggleTimer: (hidden) => {
          softTimer.setHidden(hidden);
          patchClockDOM(softTimer.getSnapshot());
        },
      });
      bindAutomatedSelfDebrief(shellEl, {
        onSubmitColdTransfer: ({ responseText, selectedChoice }) => {
          state.debrief.savedResponse = responseText;
          state.debrief.selectedChoice = selectedChoice;
          state.debrief.submitted = true;
          persistState();
          render();
        },
        onToggleSelfCheck: (idx, checked) => {
          state.debrief.selfChecks[idx] = checked;
          persistState();
        },
        buildRevisionCardText: () => {
          const lines = [
            'HistoryStep — The American West (1849–1890) Revision Card',
            ...DEBRIEF_FACTS.map((f) => `• ${f}`),
            `Key Historical Rule: ${DEBRIEF_RULE}`,
          ];
          if (state.debrief.savedResponse) lines.push(`My Takeaway: ${state.debrief.savedResponse}`);
        if (state.a4.solved) lines.push(`Verdict Code: ${VERDICT_PHRASE}`);
          return lines.join('\n');
        },
        buildPrintableHTML: () => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>HistoryStep — American West Revision Card</title>
<style>body{font-family:Arial,sans-serif;color:#1e293b;padding:28px;line-height:1.55;}h1{font-size:20px;margin:0 0 12px;}li{margin-bottom:6px;}.rule,.verdict{margin-top:14px;padding:10px 12px;border:1px solid #94a3b8;border-radius:6px;background:#fdfbf4;}</style>
</head><body>
<h1>HistoryStep — The American West (1849–1890) Revision Card</h1>
<ul>${DEBRIEF_FACTS.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
<div class="rule"><strong>Key Historical Rule:</strong> ${esc(DEBRIEF_RULE)}</div>
${state.debrief.savedResponse ? `<div class="rule"><strong>Your Cold-Transfer Answer:</strong> ${esc(state.debrief.savedResponse)}</div>` : ''}
${state.a4.solved ? `<div class="verdict"><strong>Verification Phrase:</strong> “${esc(VERDICT_PHRASE)}”</div>` : ''}
<script>window.print();</script></body></html>`,
      });
      bindEvents();
      setupDisconnectObserver();
      ensureHintTicker();
    }

    if (state.step.startsWith('act')) {
      hintCtrl.enterStage(state.step);
      lastHintCanReveal[state.step] = hintCtrl.getStageState(state.step).canRevealNext;
      softTimer.start();
    }

    shellEl.classList.toggle('is-fullscreen', !embeddedInArcade && state.isFullscreen);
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
      ambience.unlock();
      if (t.closest('[data-hh-cancel-push]')) {
        doorPush.cancel();
        render();
        return;
      }
      if (!t.closest('#awf-mute-btn')) {
        music.wake(STEP_MUSIC[state.step] || 'gold_fever');
      }

      // Stop cinema voiceover before Read Aloud starts so voices never overlap
      if (t.closest('[data-hh-read-aloud]')) {
        stopVoice();
        return;
      }

      if (t.closest('[data-hh-timer-extra]')) {
        const nextExtra = softTimer.toggleExtraTime();
        patchClockDOM(softTimer.getSnapshot());
        shellEl.querySelectorAll('[data-hh-a11y="timer"]').forEach((btn) => {
          btn.classList.toggle('is-active', nextExtra);
          btn.setAttribute('aria-pressed', nextExtra ? 'true' : 'false');
          const sp = btn.querySelector('span');
          if (sp) sp.textContent = nextExtra ? 'Extra Time On' : 'Hide Timer / Extra Time';
        });
        return;
      }

      const hintBtn = t.closest('[data-hh-hint-reveal]');
      if (hintBtn) {
        const stageId = hintBtn.getAttribute('data-hh-hint-reveal');
        hintCtrl.revealNextTier(stageId);
        lastHintCanReveal[stageId] = hintCtrl.getStageState(stageId).canRevealNext;
        music.click();
        persistState();
        const slot = shellEl.querySelector('.awf-hint-slot');
        if (slot) slot.innerHTML = renderHintPanelForAct(stageId);
        return;
      }

      const guidedBtn = t.closest('[data-hh-guided-unlock]');
      if (guidedBtn) {
        applyGuidedBypass(guidedBtn.getAttribute('data-hh-guided-unlock'));
        return;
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
        ambience.setMuted(nextMuted);
        if (nextMuted) {
          music.setDucked(false);
          ambience.setDucked(false);
          stopEscapeReadAloud();
        } else {
          ambience.setScene(SCENE_BY_STEP[state.step] ?? null);
        }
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

      const pocketStage = t.closest('[data-pocket-stage="a3_redhorse"]');
      if (pocketStage && state.step === 'act3' && state.a3.stage === 2 && !state.a3.solved) {
        handleRedHorseClick(pocketStage, e);
        return;
      }

      const inspectBtn = t.closest('[data-a3-inspect]');
      if (inspectBtn && state.step === 'act3' && state.a3.stage === 2 && !state.a3.solved) {
        const clueId = inspectBtn.getAttribute('data-a3-inspect');
        const coords = clueId === 'horseshoes' ? [25, 50] : [74, 74];
        verifyRedHorseClue(clueId, coords[0], coords[1]);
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
        persistState();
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
          persistState();
          render();
          playPrologueClip(state.prologueIdx);
        } else if (state.step === 'finale') {
          state.finaleBeat = Math.min(FINALE.length, state.finaleBeat + 1);
          stopVoice();
          if (state.finaleBeat < FINALE.length) playFinaleClip(state.finaleBeat);
          else music.chime();
          persistState();
          render();
        }
        return;
      }
      const proDot = t.closest('[data-awf-pro-dot]');
      if (proDot) {
        state.prologueIdx = Number(proDot.getAttribute('data-awf-pro-dot')) || 0;
        state.frameIdx = 0;
        persistState();
        render();
        playPrologueClip(state.prologueIdx);
        return;
      }
      const endDot = t.closest('[data-awf-end-dot]');
      if (endDot) {
        state.finaleBeat = Number(endDot.getAttribute('data-awf-end-dot')) || 0;
        state.frameIdx = 0;
        persistState();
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
        persistState();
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
        persistState();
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
        persistState();
        render();
        return;
      }
      if (t.closest('#awf-a1-launch') && state.a1.stage === 1) {
        launchWagonJourney();
        return;
      }
      const treatyBtn = t.closest('[data-a1-treaty]');
      if (treatyBtn && state.a1.stage === 'laramie') {
        if (cooldown.isCoolingDown()) return;
        const picked = treatyBtn.getAttribute('data-a1-treaty');
        if (picked === 'laramie') {
          cooldown.reset();
          state.a1.laramiePassed = true;
          state.feedback.act1 = {
            type: 'ok',
            msg: '📜 First Fort Laramie Treaty (September 1851) signed! Safe passage agreed — rolling toward Donner Pass…',
          };
          addScore(15);
          music.chime();
          persistState();
          finishSierraCrossing();
        } else if (picked === 'second') {
          recordDiagnosticMistake(
            'act1',
            'Confusing the First Fort Laramie Treaty (Sept 1851) with the Second Fort Laramie Treaty (1868).',
            'That treaty ended Red Cloud’s War later in 1868! Re-read the 1851 Fort Laramie flash-forward dispatch above.',
          );
          render();
        } else {
          recordDiagnosticMistake(
            'act1',
            'Confusing the 1851 First Fort Laramie Treaty with the 1887 Dawes Act.',
            'That land-allotment law came much later in 1887! Re-read the 1851 agreement about safe wagon passage.',
          );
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
        persistState();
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
        persistState();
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
          persistState();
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
        persistState();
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
        persistState();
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
        cooldown.reset();
        softTimer.reset();
        hintCtrl.reset();
        lastHintCanReveal = {};
        const fresh = defaultState();
        Object.keys(fresh).forEach((k) => {
          state[k] = fresh[k];
        });
        clearPersistedState();
        goTo('cover', { skipPersist: true });
        return;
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
    doorPush.destroy();
    stopMontage();
    if (hintTickTimer) {
      clearInterval(hintTickTimer);
      hintTickTimer = null;
    }
    clearTimers();
    cooldown.destroy();
    softTimer.destroy();
    ambience.destroy();
    stopEscapeReadAloud();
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

  ambience.setScene(SCENE_BY_STEP[state.step] ?? null);
  render();
  return teardown;
}

export default mountAmericanWestGoldRush;
