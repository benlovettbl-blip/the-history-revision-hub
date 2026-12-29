/**
 * THE SUITCASE ON PLATFORM FOUR: A Child's Wartime Home Front Journey (1939–1945) — v2.1
 * Flagship Key Stage 2 (Ages 9–11) Interactive Storybook Adventure & National UK Evacuation Lab
 *
 * v2.1 Upgrades & Bug Fixes:
 *  - 35/35 100% Studio-voiced scene hotspots & objects (zero silent clicks!) + 1-tap `🔊 Replay` in dialogue bar.
 *  - True task-based stage completion (`isStepTrulyComplete`) — green checkmarks reflect real mastery, never mere tab visits.
 *  - Score-farming guards + partial recovery credit (+6 pts) & crisp red `.is-wrong` badge on Stage 6 Fact Checks.
 *  - 7-Region Accurate All-UK Evacuation Map (`uk_homefront_svg_map.js` v2 — England, Scotland, Wales & Belfast NI + moving train).
 *  - Tactile 3-Dial Brass Enigma Rotor Puzzle deduced from a 6:00 AM Weather-Crib Clue Card on Stage 5.
 *  - Stage 6 Dignified VE Day Panorama + 4-Step Automated Self-Debrief + Printable Historian Certificate.
 *  - 2-tap `"↺ Sure?"` reset confirmation guard so primary pupils never wipe progress by accident.
 */

import './ww2_homefront.css';
import {
  isCoarseTouchUI,
  createScrollLockManager,
  createSessionPersistence,
  createStageAssetPreloader,
  bindNativeFullscreenSync,
} from './story_lab_engine.js';
import { Ww2HomeFrontAudioDirector } from './ww2_homefront_music.js';
import { mountWw2HomeFrontFX } from './ww2_homefront_fx.js';
import { renderUkHomeFrontMapSVG } from './uk_homefront_svg_map.js';
import {
  renderPlatformEvidenceDeskHTML,
  renderCountryBilletDeskHTML,
  renderBlitzEvidenceDeskHTML,
  renderRationEvidenceDeskHTML,
  renderBletchleyEvidenceDeskHTML,
} from './ww2_archival_desk.js';
import { saveArcadePersonalBest } from '../arcade/arcade_audio.js';
import {
  renderEscapeBrandBarHTML,
  renderEscapeCoverSealHTML,
  renderTaskDirectiveBannerHTML,
  renderAtmosphericCinemaHTML,
  createEscapeCinemaVoicePlayer,
  renderEscapeA11yToolbarHTML,
  bindEscapeA11yDelegation,
  renderGlossaryTermHTML,
  createSoftPacingTimer,
  renderSoftPacingClockHTML,
  createDiagnosticCooldown,
  renderDiagnosticCooldownHTML,
  createThreeTierHintController,
  renderThreeTierHintPanelHTML,
  renderAutomatedSelfDebriefHTML,
  bindAutomatedSelfDebrief,
  parseEscapePreviewParams,
  createDoorwayPushController,
  renderDoorwayPushBannerHTML,
} from './escape_room_brand.js';
import { createEscapeRoomAmbience } from './escape_room_ambience.js';

const SESSION_SAVE_KEY = 'hh_ww2_homefront_session_v2';

const preloadNextStage = createStageAssetPreloader({
  cover: [
    '/units/ks2_ww2/assets/evacuees_railway_1939.jpg',
    '/audio/labs/ww2_homefront/beat0_guard_suitcase.mp3',
  ],
  beat0: [
    '/units/ks2_ww2/assets/evacuee_feeding_farm_pigs_devon_1941.jpg',
    '/audio/labs/ww2_homefront/beat1_farmer_welcome.mp3',
  ],
  beat1: [
    '/units/ks2_ww2/assets/anderson_shelter_family.jpg',
    '/audio/labs/ww2_homefront/beat2_warden_blackout.mp3',
  ],
  beat2: [
    '/units/ks2_ww2/assets/housewife_ration_book_grocer_1941.jpg',
    '/audio/labs/ww2_homefront/beat3_grocer_welcome.mp3',
  ],
  beat3: [
    '/units/ks2_ww2/assets/bletchley_park_wrens.jpg',
    '/audio/labs/ww2_homefront/beat4_wren_welcome.mp3',
  ],
  beat4: [
    '/images/upgraded/ks2-ww2/l10_banner_ve_day_whitehall_colour_tr2876.jpg',
    '/audio/labs/ww2_homefront/beat5_veday_bells.mp3',
    '/audio/labs/ww2_homefront/beat5_iwm_quest.mp3',
  ],
});

const STEPS = [
  { id: 'cover', short: '🚂 Cover', mob: '🚂 Cover' },
  { id: 'prologue', short: '🎬 Opening', mob: '🎬 Opening' },
  { id: 'beat0', short: '1. Platform', mob: '1/6 Station' },
  { id: 'beat1', short: '2. Billet', mob: '2/6 Billet' },
  { id: 'beat2', short: '3. Blitz', mob: '3/6 Blitz' },
  { id: 'beat3', short: '4. Rations', mob: '4/6 Rations' },
  { id: 'beat4', short: '5. Enigma', mob: '5/6 Code' },
  { id: 'beat5', short: '6. VE Day', mob: '6/6 VE Day' },
  { id: 'epilogue', short: '🎬 Ending', mob: '🎬 Ending' },
];

const WW2_PROLOGUE_SLIDES = [
  {
    voClip: 'ww2_pro_1',
    credit: 'HISTORYSTEP PRESENTS • 1 SEPTEMBER 1939',
    heading: 'Operation Pied Piper',
    img: '/units/ks2_ww2/assets/evacuees_railway_1939.jpg',
    alt: 'Imperial War Museums photograph of British evacuee children carrying suitcases and gas-mask boxes on a railway platform in September 1939',
    caption: 'Imperial War Museums • 1.5 million children, mothers, and teachers evacuated in the first three days',
    narration:
      'As war looms over Europe, special steam trains roll out from Britain’s big cities. Every child wears a brown luggage label on their coat and carries a small suitcase into the unknown countryside.',
  },
  {
    voClip: 'ww2_pro_2',
    credit: 'AUTUMN 1940 • BRITAIN GOES DARK',
    heading: 'Blackout & The Blitz',
    img: '/units/ks2_ww2/assets/anderson_shelter_family.jpg',
    alt: 'Imperial War Museums photograph of a British family outside their corrugated-steel garden Anderson air-raid shelter',
    caption: 'Imperial War Museums • Six bolted corrugated-steel sheets covered in garden soil saved thousands of lives',
    narration:
      'Thirty-eight million gas masks are issued across Britain. After sunset, ARP Wardens patrol pitch-dark streets while families shelter inside corrugated-steel Anderson shelters in their back gardens.',
  },
  {
    voClip: 'ww2_pro_3',
    credit: '1940–1945 • THE BATTLE OF THE ATLANTIC',
    heading: 'Fair Shares & Weekly Rations',
    img: '/units/ks2_ww2/assets/housewife_ration_book_grocer_1941.jpg',
    alt: 'Imperial War Museums 1941 photograph of a British shopper handing her ration book across the village grocer counter',
    caption: 'Imperial War Museums (1941) • Ration books ensured rich and poor shared scarce imported food fairly',
    narration:
      'Out in the Atlantic, U-boats hunt merchant ships bringing food to Britain. Every citizen registers at a local shop—sharing 1 egg, 2 oz butter, 4 oz bacon, and 8 oz sugar per week, while growing unrationed vegetables!',
  },
  {
    voClip: 'ww2_pro_4',
    credit: 'STATION X • BLETCHLEY PARK, BUCKINGHAMSHIRE',
    heading: 'The Secret Listeners',
    img: '/units/ks2_ww2/assets/bletchley_park_wrens.jpg',
    alt: 'Imperial War Museums photograph of Women’s Royal Naval Service (WRNS) operators working codebreaking machines at Bletchley Park',
    caption: 'Imperial War Museums • Over 75% of Bletchley Park’s staff were women bound by the Official Secrets Act',
    narration:
      'Inside quiet country huts, thousands of women and codebreakers race each morning to unlock German Enigma rotors and protect Allied convoys. Crack all four wartime locks to reach Victory in Europe Day!',
  },
];

const WW2_EPILOGUE_SLIDES = [
  {
    voClip: 'ww2_end_1',
    credit: 'FINALE SCENE 1 OF 3 • 8 MAY 1945, WHITEHALL',
    heading: 'Church Bells Ring Again',
    img: '/images/upgraded/ks2-ww2/l10_banner_ve_day_whitehall_colour_tr2876.jpg',
    alt: 'Imperial War Museums colour photograph (TR 2876) of VE Day crowds waving flags in Whitehall on 8 May 1945',
    caption: 'Imperial War Museums (TR 2876) • Rare 1945 colour photograph of VE Day crowds in Whitehall, London',
    narration:
      'At 3:00 PM on 8 May 1945, Prime Minister Winston Churchill broadcasts that the war in Europe is over. After nearly six years of silence, church bells ring out across every town and village in Britain.',
  },
  {
    voClip: 'ww2_end_2',
    credit: 'FINALE SCENE 2 OF 3 • AFTER THE STREET PARTIES',
    heading: 'Nine More Years of Ration Books',
    img: '/units/ks2_ww2/assets/ration_book_coupons_1940.jpg',
    alt: 'Authentic wartime Ministry of Food ration book coupons',
    caption: 'Ministry of Food Archive • Food rationing did not end completely until July 1954',
    narration:
      'Neighbours hung red, white, and blue bunting across bombed streets—yet peace did not bring plenty overnight. War in Asia continued until August 1945, and British families used ration books until July 1954!',
  },
  {
    voClip: 'ww2_end_3',
    credit: 'FINALE SCENE 3 OF 3 • THIRTY YEARS OF SILENCE',
    heading: 'The Secret Kept Until the 1970s',
    img: '/units/ks2_ww2/assets/bombe_bletchley_park.jpg',
    alt: 'Electromechanical Bombe codebreaking machine operated at Bletchley Park',
    caption: 'The National Museum of Computing, Bletchley Park • Modern working Bombe reconstruction (original machines operated here 1940–45)',
    narration:
      'When Bletchley Park’s Wrens and codebreakers went home in 1945, they never breathed a word to their families for thirty years. You have mastered every lock of The Home Front Escape!',
  },
];

const ROTOR_WHEELS = [
  ['A', 'B', 'C', 'D'],
  ['P', 'Q', 'R', 'S'],
  ['J', 'K', 'L', 'M'],
];
const TARGET_ROTORS = ['B', 'R', 'K'];

const WEATHER_CRIB_CLUES = [
  { rotor: 1, initial: 'B', rest: 'altic Sea fog' },
  { rotor: 2, initial: 'R', rest: 'ain at dawn' },
  { rotor: 3, initial: 'K', rest: 'iel harbour clear' },
];

const BLITZ_HAZARDS = [
  {
    id: 'blackout',
    icon: '🪟',
    title: 'Glowing Parlor Window',
    alertLabel: '⚠ LIGHT LEAK',
    doneLabel: '✓ BLACKOUT SEALED',
    doneNote: 'Heavy black curtains stopped night bombers using street light to aim.',
  },
  {
    id: 'tape',
    icon: '💥',
    title: 'Exposed Front Window Glass',
    alertLabel: '⚠ SHATTER RISK',
    doneLabel: '✓ BLAST-TAPED',
    doneNote: 'Gummed paper strips reduced flying shattered glass splinters.',
  },
  {
    id: 'stirrup',
    icon: '🔥',
    title: 'Roof Incendiary Spark',
    alertLabel: '⚠ FIRE SPARK',
    doneLabel: '✓ SPARK DOUSED',
    doneNote: 'Fire-watchers pumped water onto incendiary sparks before fires spread.',
  },
  {
    id: 'anderson',
    icon: '🕳️',
    title: 'Open Back-Garden Trench',
    alertLabel: '⚠ NO BLAST COVER',
    doneLabel: '✓ SHELTER BOLTED',
    doneNote: 'Curved steel buried under 15 inches of garden soil absorbed shockwaves.',
  },
];

const BLITZ_TOOLS = [
  { id: 'tape', icon: '🩹', label: 'Crisscross Gummed Tape' },
  { id: 'anderson', icon: '🛡️', label: 'Corrugated-Steel Anderson Sheets' },
  { id: 'blackout', icon: '🖤', label: 'Heavy Blackout Curtain' },
  { id: 'stirrup', icon: '🧯', label: 'Red Stirrup-Pump & Sand' },
];

const RATION_COUNTER_PARCELS = [
  {
    id: 'egg',
    icon: '🥚',
    name: 'Fresh Shell Egg (1 / week)',
    clue: 'Scarce weekly protein controlled in your buff ration book.',
    tray: 'coupon',
    voice: 'beat3_egg_butter',
    fact: 'Just 1 fresh shell egg per person a week! In 1941 families used British egg substitute powder; US dried egg arrived from June 1942.',
  },
  {
    id: 'woolton_veg',
    icon: '🥕',
    name: 'Carrots & Potatoes (Garden Plot)',
    clue: 'Grown at home across parks, lawns, and school playing fields.',
    tray: 'free',
    voice: 'beat3_woolton_pie',
    fact: 'Home-grown carrots and potatoes were NEVER rationed—families dug up gardens to grow their own!',
  },
  {
    id: 'butter_bacon',
    icon: '🧈',
    name: 'Butter (2 oz) & Bacon (4 oz)',
    clue: 'Heavily imported by Atlantic merchant ships dodging U-boats.',
    tray: 'coupon',
    voice: 'beat3_egg_butter',
    fact: '2 oz (~57g) butter and 4 oz (~113g) bacon per adult each week kept scarce imports shared fairly.',
  },
  {
    id: 'cabbage_pie',
    icon: '🥬',
    name: 'Woolton Pie Root Veg',
    clue: 'Cabbage, turnip, and cauliflower baked in a wartime pastry lid.',
    tray: 'free',
    voice: 'beat3_woolton_pie',
    fact: 'Zero coupons needed! Woolton Pie used unrationed British root vegetables to save meat and imported grain.',
  },
  {
    id: 'sugar_tea',
    icon: '🍬',
    name: 'Sugar (8 oz) & Tea (2 oz)',
    clue: 'Shipped long distances from overseas across wartime sea lanes.',
    tray: 'coupon',
    voice: 'beat3_sugar_tea',
    fact: '8 oz (~227g) sugar and 2 oz tea per week had to be weighed carefully on the grocer’s brass scales.',
  },
];

const WW2_HINT_CONFIG = {
  beat0: {
    label: 'Lock 1 • Platform & Map',
    tier1:
      'Check the official 1939 packing list. Every ten-year-old had to carry their own suitcase alone.',
    tier2:
      'Pack the gas-mask box, spare clothes, sandwiches, and small toy. Leave the heavy gramophone out, then click 2 UK cities on the map.',
    tier3:
      'Operation Pied Piper moved 1.5 million people in three days. Click below to confirm the 4 items and 2 routes and unlock Lock 1.',
  },
  beat1: {
    label: 'Stage 2 • Billet & Kindertransport',
    tier1:
      'Compare Source A and Source B on the left. Look closely at who travelled alone without parents.',
    tier2:
      'British evacuees stayed inside Britain during the quiet Phoney War. Kindertransport children fled Nazi danger alone.',
    tier3:
      'Both journeys were very different. Click below to confirm both answers and continue to the Blitz shelter stage.',
  },
  beat2: {
    label: 'Lock 2 • Blitz Shelters',
    tier1:
      'Tap an ARP tool first, then tap the matching night hazard (or drag a tool onto a hazard!). Switch to Source B for Step 2.',
    tier2:
      'Blackout curtain seals the glowing window; gummed tape protects glass; stirrup-pump douses sparks; steel sheets cover the trench. Flats used indoor Morrison shelters.',
    tier3:
      'After Black Saturday (7 September 1940), over 2 million Anderson shelters, Morrison cages, and Tube stations saved lives. Click below to unlock Lock 2.',
  },
  beat3: {
    label: 'Lock 3 • Ration Vault',
    tier1:
      'Sort all 5 food parcels into Coupon Required (imported/scarce) or Zero-Coupon Basket (home-grown Dig for Victory).',
    tier2:
      'Carrots, potatoes, and Woolton Pie root veg were grown at home (zero coupons). Check Source A on the left for the four weekly adult ration weights (eggs, butter, bacon, sugar)!',
    tier3:
      'Britain imported over half to two-thirds of its food by ship, so ration books lasted from 1940 to 1954. Set 1-2-4-8 or click below to unlock the Ration Vault.',
  },
  beat4: {
    label: 'Lock 4 • Enigma Rotors',
    tier1:
      'Read the 6:00 AM Weather-Crib Clue Card above the brass rotors. Focus on each bold first letter.',
    tier2:
      'Match the first letter of each daily weather word on the Clue Card (1st, 2nd, 3rd) onto Rotors 1, 2, and 3.',
    tier3:
      'Polish codebreakers and Alan Turing helped Hut 8 crack Enigma, and staff kept silent for ~30 years. Click below to unlock Lock 4.',
  },
};

const WW2_VERIFICATION_PHRASE = 'MILLIONS EVACUATED SHARED RATIONS AND BROKE ENIGMA';

// Wartime Enamel Character Medallions (zero AI cartoon faces — AGENTS.md §6.2)
const SPEAKER_AVATARS = {
  clara: { icon: '🧳', bg: 'radial-gradient(circle at 30% 30%, #1d4ed8, #172554)', border: '#93c5fd' },
  guard: { icon: '🚂', bg: 'radial-gradient(circle at 30% 30%, #15803d, #052e16)', border: '#86efac' },
  warden: { icon: '⛑️', bg: 'radial-gradient(circle at 30% 30%, #334155, #0f172a)', border: '#fde047' },
  farmer: { icon: '🌾', bg: 'radial-gradient(circle at 30% 30%, #a16207, #422006)', border: '#fde68a' },
  lotte: { icon: '🧸', bg: 'radial-gradient(circle at 30% 30%, #7e22ce, #3b0764)', border: '#d8b4fe' },
  mum: { icon: '☕', bg: 'radial-gradient(circle at 30% 30%, #9a3412, #431407)', border: '#fdba74' },
  grocer: { icon: '⚖️', bg: 'radial-gradient(circle at 30% 30%, #0f766e, #042f2e)', border: '#5eead4' },
  wren: { icon: '🔐', bg: 'radial-gradient(circle at 30% 30%, #1e3a8a, #0f172a)', border: '#fbbf24' },
};

let cachedWw2Json = null;
async function loadWw2HomeFrontData() {
  if (cachedWw2Json) return cachedWw2Json;
  const res = await fetch('/data/interactive_labs/ww2HomeFront.json');
  if (!res.ok) throw new Error(`Failed to load ww2HomeFront.json (${res.status})`);
  cachedWw2Json = await res.json();
  return cachedWw2Json;
}

function hitZoneHTML({ id = '', key = '', dataAttr = '', x, y, w = 14, h = 22, found = false, ariaLabel }) {
  return `
    <button type="button"
            ${id ? `id="${id}"` : ''}
            ${key ? `data-hz-key="${key}"` : ''}
            ${dataAttr}
            class="ww2-hit-zone ${found ? 'is-found' : ''}"
            style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;"
            aria-label="${ariaLabel}">
      <span class="ww2-glint-dot"></span>
    </button>
  `;
}

export function mountWw2HomeFront(stageEl, _pools = {}, ctx = {}) {
  if (!stageEl) return () => {};

  const { previewAll, requestedRoom } = parseEscapePreviewParams({
    cover: 'cover',
    prologue: 'prologue',
    '0': 'beat0', '1': 'beat0', beat0: 'beat0',
    '2': 'beat1', beat1: 'beat1',
    '3': 'beat2', beat2: 'beat2',
    '4': 'beat3', beat3: 'beat3',
    '5': 'beat4', beat4: 'beat4',
    '6': 'beat5', beat5: 'beat5',
    debrief: 'beat5',
    epilogue: 'epilogue',
  });

  const SCENE_BY_STEP = {
    cover: 'station_1939',
    prologue: 'station_1939',
    beat0: 'station_1939',
    beat1: 'station_1939',
    beat2: 'blitz_shelter',
    beat3: 'ration_shop',
    beat4: 'bletchley_hut',
    beat5: 've_finale',
    epilogue: 've_finale',
  };

  const DOORWAY_PULL = {
    beat0: { next: 'beat1', line: 'All aboard Platform Four — pulling out toward Meadowbrook Farm…' },
    beat1: { next: 'beat2', line: 'Air-raid sirens sound in the distance — entering the 1940 Blitz Shelter…' },
    beat2: { next: 'beat3', line: 'All clear sounded — stepping into the 1941 village ration shop…' },
    beat3: { next: 'beat4', line: 'Ration Vault open — travelling under Official Secrets Act to Bletchley Park Hut 8…' },
    beat4: { next: 'beat5', line: 'Ultra alert sent! Stepping forward to VE Day — 8 May 1945…' },
  };

  const audio = new Ww2HomeFrontAudioDirector();
  const ambience = createEscapeRoomAmbience();
  const cinemaVoice = createEscapeCinemaVoicePlayer();
  let cinemaAdvanceTimer = null;
  const lastCompleteMap = {};
  const persistence = createSessionPersistence(SESSION_SAVE_KEY);
  const instanceSvgUid = `uk${Math.random().toString(36).slice(2, 7)}`;

  let shellEl = null;
  let activeFx = null;
  let data = null;
  let unmounted = false;
  let shimmerTimeout = null;
  let resetArmTimeout = null;
  let hintPollInterval = null;
  let mountedSceneSignature = '';

  const scrollLock = createScrollLockManager(() => shellEl);

  const state = {
    step: requestedRoom || (previewAll ? 'beat0' : ctx.startAtBeat0 ? 'beat0' : 'cover'),
    autoPushPaused: false,
    isFullscreen: Boolean(ctx.autoFullscreen),
    bdaMode: false,
    lineFocus: false,
    timerHidden: true,
    hintShimmer: false,
    resetArmed: false,
    score: 0,
    xpAwarded: false,

    avatarKey: 'clara',
    speakerName: 'Clara (Age 10) • 1939 Evacuee Narrator',
    speechText:
      'Tap any voice button on the left to hear Platform Four—or press BEGIN 1939 HOME FRONT JOURNEY!',
    lastVoClipId: 'cover_clara_welcome',

    coverSpotsFound: new Set(),
    prologueIdx: 0,
    epilogueIdx: 0,
    deskPlateIdx: { beat1: 0, beat2: 0, beat3: 0, beat4: 0 },
    reviewStep1Open: { beat2: false, beat3: false },

    // Beat 0: Platform Suitcase Packing + 7-Region All-UK Evacuation Map
    beat0Tab: 'pack', // 'pack' | 'map'
    b0MapVisited: false,
    packedItems: new Set(),
    gramophoneTried: false,
    stationExtrasFound: new Set(),
    selectedRouteId: 'london',
    visitedRoutes: new Set(['london']),

    // Beat 1: Country Farm Billet & Kindertransport Friend Lotte
    billetSpotsFound: new Set(),
    kinderQ1: null, // 'refugee' | 'holiday'
    kinderQ2: null, // 'phoney' | 'stayed6'

    // Beat 2: 1940 Blitz Night & Anderson Shelter Cutaway (Tactile Tool-to-Hazard Board)
    blitzChecks: new Set(), // 'blackout' | 'tape' | 'stirrup' | 'anderson'
    selectedBlitzTool: '',
    selectedBlitzHazard: '',
    blitzBoardNote: '',
    blackoutShut: false,
    morrisonAnswer: null, // 'morrison' | 'tent'

    // Beat 3: 1941 Village Grocer & Coupon Tray + 4-Dial Weekly Ration Weight Lock (1-2-4-8)
    rationBasket: new Set(), // 'egg' | 'woolton_veg' | 'butter_bacon' | 'cabbage_pie' | 'sugar_tea'
    activeRationId: 'egg',
    rationTrayNote: '',
    rationExtrasFound: new Set(),
    unrationedQuiz: null, // 'veg' | 'bacon'
    rationDials: [3, 6, 8, 2], // Target: [1 Egg, 2oz Butter, 4oz Bacon, 8oz Sugar]
    rationVaultUnlocked: false,

    // Beat 4: Women at War & Bletchley Park 3-Rotor + Cipher Desk
    bletchleySpotsFound: new Set(),
    cipherStepIdx: 0,
    solvedCipherIds: new Set(),
    wrongCipherOpt: '',
    rotors: ['A', 'P', 'M'],
    rotorsRewarded: false,

    // Beat 5: VE Day 1945 Truth Check, Self-Debrief & Live Imperial War Museums Archive Quest
    factAnswers: {}, // { fc1: true/false, ... }
    fcCredited: new Set(),
    fcHadWrong: new Set(),
    iwmBounty1: null, // '1.5m' | '50k'
    iwmBounty2: null, // '1954' | '1945'
    debriefResponse: '',
    debriefChoice: '',
    debriefSubmitted: false,
    debriefSelfChecks: [false, false],
  };

  function renderClockSlotInnerHTML() {
    if (state.step === 'cover' || state.step === 'prologue') return '';
    const snap = pacingTimer.getSnapshot();
    if (snap.hidden) return '';
    return renderSoftPacingClockHTML(snap, { allowExtraTimeToggle: true });
  }

  function renderCooldownInnerHTML() {
    const sec = diagCooldown.getRemainingSeconds();
    const msg = diagCooldown.getFeedback();
    if (sec <= 0 && !msg) return '';
    return renderDiagnosticCooldownHTML({
      remainingSec: sec,
      feedbackMessage: msg,
      heading: 'Pause & Check the Clues',
    });
  }

  function updateCooldownSlotsOnly() {
    if (unmounted || !shellEl) return;
    const html = renderCooldownInnerHTML();
    shellEl.querySelectorAll('.ww2-cooldown-slot').forEach((slot) => {
      slot.innerHTML = html;
    });
  }

  function renderHintSlotInnerHTML() {
    if (!WW2_HINT_CONFIG[state.step] || isStepTrulyComplete(state.step)) return '';
    const cfg = WW2_HINT_CONFIG[state.step];
    const stageState = hintCtrl.getStageState(state.step);
    return renderThreeTierHintPanelHTML({
      stageId: state.step,
      npcName: 'Museum Archivist',
      npcRole: 'Home Front Guide',
      stageState,
      tiers: cfg,
      guidedActionLabel: 'Confirm Guided Answer & Unlock Step',
      guidedBypassAttr: 'data-hh-guided-unlock',
    });
  }

  function updateHintSlotOnly() {
    if (unmounted || !shellEl) return;
    const slot = shellEl.querySelector('#ww2-hint-slot');
    if (slot) slot.innerHTML = renderHintSlotInnerHTML();
  }

  function updateBrandBarOnly() {
    if (unmounted || !shellEl) return;
    const brandSlot = shellEl.querySelector('#ww2-brandbar-slot');
    if (brandSlot) brandSlot.innerHTML = renderWw2BrandBarHTML();
  }

  const pacingTimer = createSoftPacingTimer({
    targetMinutes: 18,
    mode: 'countup',
    startHidden: false,
    onTick: (snap) => {
      if (unmounted || !shellEl) return;
      const clockSlot = shellEl.querySelector('#ww2-clock-slot');
      if (clockSlot) {
        clockSlot.innerHTML =
          state.step === 'cover' || state.step === 'prologue' || snap.hidden
            ? ''
            : renderSoftPacingClockHTML(snap, { allowExtraTimeToggle: true });
      }
    },
    onTargetReached: () => {
      if (unmounted || state.step === 'beat5' || state.step === 'epilogue') return;
      setStep('beat5');
    },
  });

  const diagCooldown = createDiagnosticCooldown({
    cooldownSeconds: 5,
    onTick: () => updateCooldownSlotsOnly(),
    onReady: () => {
      updateCooldownSlotsOnly();
      if (!unmounted && state.step === 'beat3') updateLab(false);
    },
  });

  const hintCtrl = createThreeTierHintController({
    stages: WW2_HINT_CONFIG,
    waitGateSeconds: 45,
    onUpdate: () => updateHintSlotOnly(),
  });

  function canAutoPush() {
    return (
      !unmounted &&
      !previewAll &&
      !state.autoPushPaused &&
      !shellEl?.classList.contains('hh-er-bda-mode')
    );
  }

  function clearCinemaTimer() {
    if (cinemaAdvanceTimer) {
      clearTimeout(cinemaAdvanceTimer);
      cinemaAdvanceTimer = null;
    }
  }

  const doorPush = createDoorwayPushController({
    durationMs: 3200,
    canAutoPush,
    onAdvance: (nextStep) => {
      if (!unmounted) setStep(nextStep);
    },
  });

  function renderWw2DoorPushHTML(beatId) {
    const info = DOORWAY_PULL[beatId];
    if (!info) return '';
    const ps = doorPush.getState();
    const active = ps.active && ps.targetStep === info.next;
    return renderDoorwayPushBannerHTML({
      active,
      line: info.line,
      continueLabel: 'Enter Now →',
      continueClass: 'ww2-next-btn',
      continueAttrs: `data-step-jump="${info.next}"`,
      stayAttrs: 'data-hh-cancel-push="1"',
    });
  }

  function playWw2CinemaClip(kind, idx) {
    const prefix = kind === 'epilogue' ? 'ww2_end' : 'ww2_pro';
    const maxLen = kind === 'epilogue' ? WW2_EPILOGUE_SLIDES.length : WW2_PROLOGUE_SLIDES.length;
    clearCinemaTimer();
    audio.setCinemaDuck(true);
    ambience.setDucked(true);
    cinemaVoice.play(`${prefix}_${idx + 1}`, () => {
      audio.setCinemaDuck(false);
      ambience.setDucked(false);
      if (!canAutoPush() || state.step !== kind) return;
      cinemaAdvanceTimer = setTimeout(() => {
        cinemaAdvanceTimer = null;
        if (!canAutoPush() || state.step !== kind) return;
        if (kind === 'prologue') {
          if (state.prologueIdx < maxLen - 1) {
            state.prologueIdx += 1;
            updateLab(false);
            playWw2CinemaClip('prologue', state.prologueIdx);
          } else {
            setStep('beat0');
          }
        } else if (kind === 'epilogue') {
          if (state.epilogueIdx < maxLen - 1) {
            state.epilogueIdx += 1;
            updateLab(false);
            playWw2CinemaClip('epilogue', state.epilogueIdx);
          } else {
            setStep('beat5');
          }
        }
      }, 1400);
    });
  }

  function syncHintCompletion(stepId) {
    if (WW2_HINT_CONFIG[stepId] && isStepTrulyComplete(stepId)) {
      const wasDone = Boolean(lastCompleteMap[stepId]);
      lastCompleteMap[stepId] = true;
      hintCtrl.markSolved(stepId);
      if (!wasDone && state.step === stepId && DOORWAY_PULL[stepId]) {
        ambience.playSfx('door_rumble');
        doorPush.trigger(DOORWAY_PULL[stepId].next, DOORWAY_PULL[stepId].line);
      }
    }
  }

  function triggerGentleCooldown(stepId, feedbackMsg, misconceptionMsg) {
    if (WW2_HINT_CONFIG[stepId]) {
      hintCtrl.recordWrongAttempt(stepId, misconceptionMsg || feedbackMsg);
    }
    diagCooldown.trigger(feedbackMsg);
    updateCooldownSlotsOnly();
  }

  function syncPacingTimerForStep(stepId) {
    if (stepId === 'cover' || stepId === 'prologue' || stepId === 'beat5' || stepId === 'epilogue') {
      pacingTimer.pause();
    } else {
      pacingTimer.start();
    }
  }

  function areRotorsLocked() {
    return (
      state.rotors[0] === TARGET_ROTORS[0] &&
      state.rotors[1] === TARGET_ROTORS[1] &&
      state.rotors[2] === TARGET_ROTORS[2]
    );
  }

  function areRationDialsCorrect() {
    return (
      state.rationDials[0] === 1 &&
      state.rationDials[1] === 2 &&
      state.rationDials[2] === 4 &&
      state.rationDials[3] === 8
    );
  }

  function countWw2LocksCracked() {
    let n = 0;
    if (isStepTrulyComplete('beat0')) n += 1;
    if (isStepTrulyComplete('beat2')) n += 1;
    if (isStepTrulyComplete('beat3')) n += 1;
    if (isStepTrulyComplete('beat4')) n += 1;
    return n;
  }

  function isVerificationPhraseUnlocked() {
    if (!data) return false;
    const allFactChecksCorrect = data.factChecks.every((fc) => state.factAnswers[fc.id] === fc.isTrue);
    const allArchiveChecksCorrect = state.iwmBounty1 === '1.5m' && state.iwmBounty2 === '1954';
    return countWw2LocksCracked() >= 4 && allFactChecksCorrect && allArchiveChecksCorrect;
  }

  function renderWw2BrandBarHTML() {
    return renderEscapeBrandBarHTML({
      eraTag: 'KS2–KS3 • BRITAIN 1939–1945',
      seriesLabel: 'Official Escape Room',
      locksCracked: countWw2LocksCracked(),
      totalLocks: 4,
      timerHTML: `<span id="ww2-clock-slot">${renderClockSlotInnerHTML()}</span>`,
      a11yControlsHTML: renderEscapeA11yToolbarHTML({
        bdaMode: state.bdaMode,
        lineFocus: state.lineFocus,
        timerHidden: state.timerHidden,
        showTimerToggle: true,
      }),
    });
  }

  function isStepTrulyComplete(stepId) {
    if (!data) return false;
    if (stepId === 'beat0') return state.packedItems.size >= 4 && state.visitedRoutes.size >= 2;
    if (stepId === 'beat1') return state.kinderQ1 === 'refugee' && state.kinderQ2 === 'phoney';
    if (stepId === 'beat2') return state.blitzChecks.size >= 4 && state.morrisonAnswer === 'morrison';
    if (stepId === 'beat3')
      return state.rationBasket.size >= RATION_COUNTER_PARCELS.length && state.rationVaultUnlocked;
    if (stepId === 'beat4') return state.solvedCipherIds.size >= data.bletchleyClues.length;
    if (stepId === 'beat5') {
      const allFactsCorrect = data.factChecks.every((fc) => state.factAnswers[fc.id] === fc.isTrue);
      return allFactsCorrect && state.iwmBounty1 === '1.5m' && state.iwmBounty2 === '1954';
    }
    return false;
  }

  function syncBestScore() {
    if (state.score > 0) {
      saveArcadePersonalBest('ks2_ww2', 'ww2_homefront', 'all', state.score);
    }
  }

  function addPoints(pts) {
    state.score += pts;
    syncBestScore();
  }

  function saveSession() {
    persistence.save({
      step: state.step,
      score: state.score,
      xpAwarded: state.xpAwarded,
      coverSpotsFound: [...state.coverSpotsFound],
      beat0Tab: state.beat0Tab,
      b0MapVisited: state.b0MapVisited,
      packedItems: [...state.packedItems],
      gramophoneTried: state.gramophoneTried,
      stationExtrasFound: [...state.stationExtrasFound],
      selectedRouteId: state.selectedRouteId,
      visitedRoutes: [...state.visitedRoutes],
      billetSpotsFound: [...state.billetSpotsFound],
      kinderQ1: state.kinderQ1,
      kinderQ2: state.kinderQ2,
      blitzChecks: [...state.blitzChecks],
      blackoutShut: state.blackoutShut,
      morrisonAnswer: state.morrisonAnswer,
      rationBasket: [...state.rationBasket],
      rationExtrasFound: [...state.rationExtrasFound],
      unrationedQuiz: state.unrationedQuiz,
      rationDials: state.rationDials,
      rationVaultUnlocked: state.rationVaultUnlocked,
      bletchleySpotsFound: [...state.bletchleySpotsFound],
      cipherStepIdx: state.cipherStepIdx,
      solvedCipherIds: [...state.solvedCipherIds],
      rotors: state.rotors,
      rotorsRewarded: state.rotorsRewarded,
      factAnswers: state.factAnswers,
      fcCredited: [...state.fcCredited],
      fcHadWrong: [...state.fcHadWrong],
      iwmBounty1: state.iwmBounty1,
      iwmBounty2: state.iwmBounty2,
      debriefResponse: state.debriefResponse,
      debriefChoice: state.debriefChoice,
      debriefSubmitted: state.debriefSubmitted,
      debriefSelfChecks: state.debriefSelfChecks,
      hintTelemetry: hintCtrl.getTelemetrySummary().stages.map((s) => ({
        stageId: s.stageId,
        label: s.label,
        startedAt: s.startedAt,
        lastRevealAt: s.lastRevealAt,
        wrongAttempts: s.wrongAttempts,
        revealedTier: s.revealedTier,
        completed: s.completed,
        completionMode: s.completionMode,
        misconceptions: s.misconceptions,
      })),
    });
  }

  function hydrateSession() {
    const saved = persistence.load();
    if (!saved || typeof saved !== 'object') return;
    if (STEPS.some((s) => s.id === saved.step) && !requestedRoom) state.step = saved.step;
    if (typeof saved.score === 'number') state.score = saved.score;
    state.xpAwarded = Boolean(saved.xpAwarded);
    if (Array.isArray(saved.coverSpotsFound)) state.coverSpotsFound = new Set(saved.coverSpotsFound);
    if (saved.beat0Tab === 'pack' || saved.beat0Tab === 'map') state.beat0Tab = saved.beat0Tab;
    state.b0MapVisited = Boolean(saved.b0MapVisited);
    if (Array.isArray(saved.packedItems)) state.packedItems = new Set(saved.packedItems);
    state.gramophoneTried = Boolean(saved.gramophoneTried);
    if (Array.isArray(saved.stationExtrasFound)) state.stationExtrasFound = new Set(saved.stationExtrasFound);
    if (typeof saved.selectedRouteId === 'string') state.selectedRouteId = saved.selectedRouteId;
    if (Array.isArray(saved.visitedRoutes)) state.visitedRoutes = new Set(saved.visitedRoutes);
    if (Array.isArray(saved.billetSpotsFound)) state.billetSpotsFound = new Set(saved.billetSpotsFound);
    if (saved.kinderQ1) state.kinderQ1 = saved.kinderQ1;
    if (saved.kinderQ2) state.kinderQ2 = saved.kinderQ2;
    if (Array.isArray(saved.blitzChecks)) state.blitzChecks = new Set(saved.blitzChecks);
    state.blackoutShut = Boolean(saved.blackoutShut);
    if (saved.morrisonAnswer) state.morrisonAnswer = saved.morrisonAnswer;
    if (Array.isArray(saved.rationBasket)) state.rationBasket = new Set(saved.rationBasket);
    if (Array.isArray(saved.rationExtrasFound)) state.rationExtrasFound = new Set(saved.rationExtrasFound);
    if (saved.unrationedQuiz) state.unrationedQuiz = saved.unrationedQuiz;
    if (Array.isArray(saved.rationDials) && saved.rationDials.length === 4) {
      state.rationDials = saved.rationDials.map((n) => Number(n) || 1);
    }
    state.rationVaultUnlocked = Boolean(saved.rationVaultUnlocked);
    if (Array.isArray(saved.bletchleySpotsFound)) state.bletchleySpotsFound = new Set(saved.bletchleySpotsFound);
    if (typeof saved.cipherStepIdx === 'number') state.cipherStepIdx = saved.cipherStepIdx;
    if (Array.isArray(saved.solvedCipherIds)) state.solvedCipherIds = new Set(saved.solvedCipherIds);
    if (Array.isArray(saved.rotors) && saved.rotors.length === 3) state.rotors = saved.rotors;
    state.rotorsRewarded = Boolean(saved.rotorsRewarded);
    if (saved.factAnswers && typeof saved.factAnswers === 'object') state.factAnswers = saved.factAnswers;
    if (Array.isArray(saved.fcCredited)) state.fcCredited = new Set(saved.fcCredited);
    if (Array.isArray(saved.fcHadWrong)) state.fcHadWrong = new Set(saved.fcHadWrong);
    if (saved.iwmBounty1) state.iwmBounty1 = saved.iwmBounty1;
    if (saved.iwmBounty2) state.iwmBounty2 = saved.iwmBounty2;
    if (typeof saved.debriefResponse === 'string') state.debriefResponse = saved.debriefResponse;
    if (typeof saved.debriefChoice === 'string') state.debriefChoice = saved.debriefChoice;
    state.debriefSubmitted = Boolean(saved.debriefSubmitted);
    if (Array.isArray(saved.debriefSelfChecks)) {
      state.debriefSelfChecks = [Boolean(saved.debriefSelfChecks[0]), Boolean(saved.debriefSelfChecks[1])];
    }
    if (Array.isArray(saved.hintTelemetry)) {
      saved.hintTelemetry.forEach((snap) => {
        if (snap && snap.stageId && WW2_HINT_CONFIG[snap.stageId]) {
          hintCtrl.restoreStage(snap.stageId, snap);
        }
      });
    }
  }

  hydrateSession();
  if (state.step === 'beat0') {
    state.avatarKey = 'guard';
    state.speakerName = 'Mr Higgins • Platform Four Railway Guard';
    state.speechText =
      'Welcome to Platform Four! Complete Step 1 (pack the 4 official evacuee items on the right) and Step 2 (trace 2 UK train routes on the map) to unlock Lock #1!';
    state.lastVoClipId = 'beat0_guard_suitcase';
  } else if (state.step === 'beat1') {
    state.avatarKey = 'farmer';
    state.speakerName = 'Mr Oakley • Meadowbrook Farm Host';
    state.speechText =
      'Welcome to the countryside! Compare Source A (Devon Farm) and Source B (Kindertransport) on the left, then answer both questions on the right!';
    state.lastVoClipId = 'beat1_farmer_welcome';
  } else if (state.step === 'beat2') {
    state.avatarKey = 'warden';
    state.speakerName = 'ARP Warden Miller • Night Patrol (1940)';
    state.speechText = state.blackoutShut
      ? 'Blackout curtain sealed! Finish checking all 4 Blitz safety items and answer Step 2 about indoor shelters to unlock Lock #2!'
      : 'Air-raid patrol! Follow Step 1 on the right to seal the blackout and check all 4 Blitz protections, then solve Step 2 to unlock Lock #2!';
    state.lastVoClipId = state.blackoutShut ? 'beat2_blackout_shut' : 'beat2_warden_blackout';
  } else if (state.step === 'beat3') {
    state.avatarKey = 'grocer';
    state.speakerName = 'Mrs Wilkins • Village Grocer (1941)';
    state.speechText =
      'Morning, my dears! Sort all 5 food parcels across my counter (coupon vs. zero-coupon), then check Source A to dial the weekly adult limits for Lock #3!';
    state.lastVoClipId = 'beat3_grocer_welcome';
  } else if (state.step === 'beat4') {
    state.avatarKey = 'wren';
    state.speakerName = 'Leading Wren Miss Bennett • Bletchley Park Hut 8';
    state.speechText =
      'Hush—Official Secrets Act! Over three-quarters of Bletchley Park staff are women. Follow the 3 Enigma steps on the right to unlock Lock #4!';
    state.lastVoClipId = 'beat4_wren_welcome';
  } else if (state.step === 'beat5') {
    state.avatarKey = 'clara';
    state.speakerName = 'Clara • VE Day (8 May 1945)';
    state.speechText =
      '8 May 1945 brought joy mixed with sorrow. Complete your Historian’s Report and the Imperial War Museums archive checks below.';
    state.lastVoClipId = 'beat5_veday_bells';
  }
  if (WW2_HINT_CONFIG[state.step]) {
    hintCtrl.enterStage(state.step);
  }
  syncPacingTimerForStep(state.step);

  const fsController = bindNativeFullscreenSync({
    getShellEl: () => shellEl,
    onExternalExit: () => {
      if (state.isFullscreen) {
        state.isFullscreen = false;
        ctx.onFullscreenChange?.(false);
        updateLab(false);
      }
    },
  });

  function resolveMusicModeForState() {
    if (state.step === 'cover') return 'platform';
    if (state.step === 'beat0') return state.beat0Tab === 'map' ? 'pied_piper' : 'platform';
    if (state.step === 'beat1') return 'pastoral';
    if (state.step === 'beat2') return state.blackoutShut ? 'shelter_cosy' : 'nightwatch';
    if (state.step === 'beat3') return 'wireless_swing';
    if (state.step === 'beat4') {
      return data && state.solvedCipherIds.size >= data.bletchleyClues.length ? 'veday' : 'bletchley';
    }
    return 'veday';
  }

  function syncMusicMode() {
    audio.setMode(resolveMusicModeForState());
  }

  function say(avatarKey, speakerName, text, voClipId = null) {
    state.avatarKey = avatarKey;
    state.speakerName = speakerName;
    state.speechText = text;
    if (voClipId) {
      state.lastVoClipId = voClipId;
      audio.playVoice(voClipId);
    } else {
      audio.stopVoice();
      state.lastVoClipId = '';
    }
  }

  function destroyFx() {
    if (activeFx) {
      activeFx.destroy();
      activeFx = null;
    }
    mountedSceneSignature = '';
  }

  function triggerHintPulse() {
    state.hintShimmer = true;
    shellEl?.classList.add('ww2-hint-shimmer');
    if (shimmerTimeout) clearTimeout(shimmerTimeout);
    shimmerTimeout = setTimeout(() => {
      if (unmounted) return;
      state.hintShimmer = false;
      shellEl?.classList.remove('ww2-hint-shimmer');
    }, 1900);
  }

  function setStep(nextStep) {
    doorPush.clear();
    clearCinemaTimer();
    state.step = nextStep;
    state.resetArmed = false;
    diagCooldown.reset();
    ambience.setScene(SCENE_BY_STEP[nextStep] ?? null);
    if (WW2_HINT_CONFIG[nextStep]) {
      hintCtrl.enterStage(nextStep);
      lastCompleteMap[nextStep] = isStepTrulyComplete(nextStep);
    }
    syncPacingTimerForStep(nextStep);

    if (nextStep === 'prologue') {
      audio.stopVoice();
      syncMusicMode();
      saveSession();
      preloadNextStage(nextStep);
      updateLab(true);
      playWw2CinemaClip('prologue', state.prologueIdx);
      return;
    }

    if (nextStep === 'epilogue') {
      audio.stopVoice();
      syncMusicMode();
      saveSession();
      preloadNextStage(nextStep);
      updateLab(true);
      playWw2CinemaClip('epilogue', state.epilogueIdx);
      return;
    }

    cinemaVoice.stop();
    audio.setCinemaDuck(false);
    ambience.setDucked(false);

    if (nextStep === 'cover') {
      say(
        'clara',
        'Clara (Age 10) • 1939 Evacuee Narrator',
        '1 September 1939! Mum pinned brown labels to our coats and walked us to Platform Four. Watch the Opening or jump straight into Room 1!',
        'cover_clara_welcome',
      );
    } else if (nextStep === 'beat0') {
      say(
        'guard',
        'Mr Higgins • Platform Four Railway Guard',
        'Welcome to Platform Four! Complete Step 1 (pack the 4 official evacuee items on the right) and Step 2 (trace 2 UK train routes on the map) to unlock Lock #1!',
        'beat0_guard_suitcase',
      );
    } else if (nextStep === 'beat1') {
      say(
        'farmer',
        'Mr Oakley • Meadowbrook Farm Host',
        'Welcome to the countryside! Compare Source A (Devon Farm) and Source B (Kindertransport) on the left, then answer both questions on the right!',
        'beat1_farmer_welcome',
      );
    } else if (nextStep === 'beat2') {
      say(
        'warden',
        'ARP Warden Miller • Night Patrol (1940)',
        state.blackoutShut
          ? 'Blackout curtain sealed! Finish checking all 4 Blitz safety items and answer Step 2 about indoor shelters to unlock Lock #2!'
          : 'Air-raid patrol! Follow Step 1 on the right to seal the blackout and check all 4 Blitz protections, then solve Step 2 to unlock Lock #2!',
        state.blackoutShut ? 'beat2_blackout_shut' : 'beat2_warden_blackout',
      );
    } else if (nextStep === 'beat3') {
      say(
        'grocer',
        'Mrs Wilkins • Village Grocer (1941)',
        'Morning, my dears! Sort all 5 food parcels across my counter (coupon vs. zero-coupon), then check Source A to dial the weekly adult limits for Lock #3!',
        'beat3_grocer_welcome',
      );
    } else if (nextStep === 'beat4') {
      say(
        'wren',
        'Leading Wren Miss Bennett • Bletchley Park Hut 8',
        'Hush—Official Secrets Act! Over three-quarters of Bletchley Park staff are women. Follow the 3 Enigma steps on the right to unlock Lock #4!',
        'beat4_wren_welcome',
      );
    } else if (nextStep === 'beat5') {
      say(
        'clara',
        'Clara • VE Day (8 May 1945)',
        '8 May 1945 brought joy mixed with sorrow—celebrating peace while remembering over 380,000 British forces and 67,000 civilians killed. File your report below.',
        'beat5_veday_bells',
      );
      if (!state.xpAwarded) {
        state.xpAwarded = true;
        addPoints(35);
      }
    }

    syncMusicMode();
    saveSession();
    preloadNextStage(nextStep);
    updateLab(true);
  }

  function resetAdventure() {
    doorPush.clear();
    clearCinemaTimer();
    Object.keys(lastCompleteMap).forEach((k) => {
      delete lastCompleteMap[k];
    });
    cinemaVoice.stop();
    audio.setCinemaDuck(false);
    persistence.clear();
    state.step = 'cover';
    state.resetArmed = false;
    state.score = 0;
    state.xpAwarded = false;
    state.coverSpotsFound.clear();
    state.prologueIdx = 0;
    state.epilogueIdx = 0;
    state.deskPlateIdx = { beat1: 0, beat2: 0, beat3: 0, beat4: 0 };
    state.reviewStep1Open = { beat2: false, beat3: false };
    state.beat0Tab = 'pack';
    state.b0MapVisited = false;
    state.packedItems.clear();
    state.gramophoneTried = false;
    state.stationExtrasFound.clear();
    state.selectedRouteId = 'london';
    state.visitedRoutes = new Set(['london']);
    state.billetSpotsFound.clear();
    state.kinderQ1 = null;
    state.kinderQ2 = null;
    state.blitzChecks.clear();
    state.selectedBlitzTool = '';
    state.selectedBlitzHazard = '';
    state.blitzBoardNote = '';
    state.blackoutShut = false;
    state.morrisonAnswer = null;
    state.rationBasket.clear();
    state.activeRationId = RATION_COUNTER_PARCELS[0].id;
    state.rationTrayNote = '';
    state.rationExtrasFound.clear();
    state.unrationedQuiz = null;
    state.rationDials = [3, 6, 8, 2];
    state.rationVaultUnlocked = false;
    state.bletchleySpotsFound.clear();
    state.cipherStepIdx = 0;
    state.solvedCipherIds.clear();
    state.wrongCipherOpt = '';
    state.rotors = ['A', 'P', 'M'];
    state.rotorsRewarded = false;
    state.factAnswers = {};
    state.fcCredited.clear();
    state.fcHadWrong.clear();
    state.iwmBounty1 = null;
    state.iwmBounty2 = null;
    state.debriefResponse = '';
    state.debriefChoice = '';
    state.debriefSubmitted = false;
    state.debriefSelfChecks = [false, false];
    diagCooldown.reset();
    hintCtrl.reset();
    pacingTimer.reset();
    pacingTimer.pause();
    syncMusicMode();
    say(
      'clara',
      'Clara (Age 10) • 1939 Evacuee Narrator',
      'Fresh 1939 suitcase ready on Platform Four! Watch the Opening or jump straight to Room 1.',
      'cover_clara_welcome',
    );
    updateLab(true);
  }

  function openPrintableCertificate() {
    if (typeof window === 'undefined') return;
    const win = window.open('', '_blank', 'width=860,height=640');
    if (!win) return;
    const dateStr = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    win.document.write(`<!DOCTYPE html>
      <html lang="en"><head><meta charset="utf-8"><title>Junior Home Front Historian Certificate</title>
      <style>
        body { font-family: Georgia, serif; background: #f8fafc; margin: 0; padding: 28px; text-align: center; color: #0f172a; }
        .cert { max-width: 720px; margin: 0 auto; padding: 36px 40px; background: #fffbeb; border: 6px double #b45309; border-radius: 16px; box-shadow: 0 12px 30px rgba(0,0,0,0.12); }
        .kicker { font-family: system-ui, sans-serif; font-size: 12px; font-weight: 800; letter-spacing: 1.5px; color: #92400e; text-transform: uppercase; }
        h1 { font-size: 30px; margin: 10px 0 6px; color: #1e293b; }
        .medal { font-size: 44px; margin: 8px 0; }
        .sub { font-size: 16px; color: #334155; margin-bottom: 18px; }
        .pillars { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 16px 0 22px; font-family: system-ui, sans-serif; font-size: 12px; font-weight: 700; }
        .pill { padding: 5px 12px; border-radius: 999px; background: #dcfce7; border: 1px solid #16a34a; color: #14532d; }
        .line { display: inline-block; width: 260px; border-bottom: 2px solid #334155; margin: 14px 0 4px; height: 24px; }
        @media print { .no-print { display: none; } body { background: #fff; padding: 0; } }
      </style></head><body>
      <div class="cert">
        <div class="kicker">HistoryStep • Key Stage 2 British Home Front (1939–1945)</div>
        <div class="medal">🏅</div>
        <h1>Junior Home Front Historian Medal</h1>
        <p class="sub">Awarded for completing <em>The Suitcase on Platform Four</em> &amp; verifying primary records in the Imperial War Museums Archive</p>
        <div><span class="line"></span><div style="font-size:12px;color:#475569;">Historian’s Name</div></div>
        <div class="pillars">
          <span class="pill">${isStepTrulyComplete('beat0') ? '✓' : '○'} 1939 Evacuation Suitcase &amp; Atlas</span>
          <span class="pill">${isStepTrulyComplete('beat1') ? '✓' : '○'} Kindertransport Empathy</span>
          <span class="pill">${isStepTrulyComplete('beat2') ? '✓' : '○'} 1940 Blitz &amp; Shelters</span>
          <span class="pill">${isStepTrulyComplete('beat3') ? '✓' : '○'} 1941 Fair-Shares Rationing</span>
          <span class="pill">${isStepTrulyComplete('beat4') ? '✓' : '○'} Bletchley Park Enigma Crib</span>
          <span class="pill">${state.iwmBounty1 === '1.5m' && state.iwmBounty2 === '1954' ? '✓' : '○'} IWM Archive Verified (${state.score} pts)</span>
        </div>
        <div style="font-size:13px;color:#475569;">Completed on ${dateStr}</div>
        <div class="no-print" style="margin-top:20px;">
          <button onclick="window.print()" style="padding:10px 22px;font-weight:800;border-radius:8px;border:none;background:#d97706;color:#fff;cursor:pointer;">🖨️ Print / Save as PDF</button>
        </div>
      </div></body></html>`);
    win.document.close();
  }

  function getSceneSignature() {
    if (!data) return 'loading';
    if (state.step === 'prologue') return `prologue:${state.prologueIdx}`;
    if (state.step === 'epilogue') return `epilogue:${state.epilogueIdx}`;
    if (state.step === 'beat0') return `beat0:${state.beat0Tab}`;
    return state.step;
  }

  function renderTopBarInnerHTML() {
    const curIdx = Math.max(0, STEPS.findIndex((s) => s.id === state.step));
    const prevStepId = curIdx > 0 ? STEPS[curIdx - 1].id : '';
    const nextStepId = curIdx < STEPS.length - 1 ? STEPS[curIdx + 1].id : '';

    return `
      <div class="ww2-step-strip" role="tablist" aria-label="Home Front Adventure Stages">
        ${STEPS.map((s) => {
          const done = isStepTrulyComplete(s.id);
          const cls = state.step === s.id ? 'is-active' : done ? 'is-done' : '';
          return `<button type="button" class="ww2-step-pill ${cls}" data-step-jump="${s.id}">${done && state.step !== s.id ? '✓ ' : ''}${s.short}</button>`;
        }).join('')}
      </div>

      <div class="ww2-mobile-step-nav">
        <button type="button" class="ww2-mob-arrow-btn" data-step-jump="${prevStepId}" ${!prevStepId ? 'disabled' : ''} aria-label="Previous Stage">
          <i class="fa-solid fa-chevron-left"></i>
        </button>
        <select id="ww2-mobile-step-select" class="ww2-mobile-step-select" aria-label="Jump to Adventure Stage">
          ${STEPS.map((s) => {
            const done = isStepTrulyComplete(s.id);
            return `<option value="${s.id}" ${state.step === s.id ? 'selected' : ''}>${done && state.step !== s.id ? '✓ ' : ''}${s.mob}</option>`;
          }).join('')}
        </select>
        <button type="button" class="ww2-mob-arrow-btn" data-step-jump="${nextStepId}" ${!nextStepId ? 'disabled' : ''} aria-label="Next Stage">
          <i class="fa-solid fa-chevron-right"></i>
        </button>
      </div>

      <div class="ww2-ctrl-group">
        <span class="ww2-score-chip" title="Home Front Historian Points">🏅 ${state.score}<span class="ww2-score-verb"> pts</span></span>
        <button type="button" class="ww2-icon-btn ${!audio.muted ? 'is-active' : ''}" id="ww2-mute-btn" title="1940s Soundtrack: ${audio.getActiveTrackTitle()} — Click to Mute/Unmute">
          <i class="fa-solid ${audio.muted ? 'fa-volume-xmark' : 'fa-music'}"></i>
          <span class="ww2-btn-lbl">${audio.muted ? 'Muted' : 'Music'}</span>
        </button>
        ${
          state.score > 0 || state.step !== 'cover'
            ? `<button type="button" class="ww2-icon-btn ww2-hide-narrow ${state.resetArmed ? 'is-armed-warn' : ''}" id="ww2-reset-btn" title="${state.resetArmed ? 'Click again to confirm restart' : 'Restart 1939 Journey'}">
                 <i class="fa-solid fa-rotate-left"></i>${state.resetArmed ? ' <span class="ww2-btn-lbl">Sure?</span>' : ''}
               </button>`
            : ''
        }
        ${
          ctx.embeddedInArcade
            ? ''
            : `<button type="button" class="ww2-icon-btn ${state.isFullscreen ? 'is-active' : ''}" id="ww2-fs-btn" title="${state.isFullscreen ? 'Exit Full-Screen' : 'Full-Screen'}">
                 <i class="fa-solid ${state.isFullscreen ? 'fa-compress' : 'fa-expand'}"></i>
                 <span class="ww2-btn-lbl">${state.isFullscreen ? 'Exit' : 'Full-Screen'}</span>
               </button>`
        }
        ${
          ctx.onCloseModal
            ? `<button type="button" class="ww2-icon-btn" id="ww2-close-modal-btn" style="border-color:#ef4444;color:#fecaca;" title="Return to Lesson">
                 <i class="fa-solid fa-xmark"></i> <span class="ww2-btn-lbl">Close</span>
               </button>`
            : ''
        }
      </div>
    `;
  }

  function getContextHintLabel() {
    if (isStepTrulyComplete(state.step)) return '✅ Stage Complete — Ready to Advance!';
    if (state.step === 'beat0') {
      return state.beat0Tab === 'map'
        ? `🗺️ Step 2 of 2: Click 2+ UK Cities (${Math.min(2, state.visitedRoutes.size)}/2)`
        : `🧳 Step 1 of 2: Pack 4 Items (${state.packedItems.size}/4)`;
    }
    if (state.step === 'beat1') return '🤝 Compare Source A & B → Answer 2 Questions';
    if (state.step === 'beat2') return '🔦 Complete Step 1 & Step 2 on the right';
    if (state.step === 'beat3') return '📔 Stamp Rations → Crack Ration Vault';
    if (state.step === 'beat4') return `🔐 Decode Enigma (${state.solvedCipherIds.size}/3 Steps)`;
    if (state.step === 'beat5') return '🏅 Solve Part 1 & Part 2 below';
    return '🎯 Follow Your Task on the right';
  }

  function renderSpeechInnerHTML() {
    const av = SPEAKER_AVATARS[state.avatarKey] || SPEAKER_AVATARS.clara;
    return `
      <div class="ww2-avatar-medallion" style="background:${av.bg};border:2px solid ${av.border};display:flex;align-items:center;justify-content:center;font-size:1.3rem;line-height:1;" aria-hidden="true">${av.icon}</div>
      <div style="flex:1;min-width:0;">
        <div class="ww2-speech-speaker">
          <span>${state.speakerName} <span class="ww2-composite-badge">Composite Wartime Voice</span></span>
          <span style="display:inline-flex;align-items:center;gap:6px;">
            ${
              state.lastVoClipId
                ? `<button type="button" class="ww2-replay-vo-btn" data-replay-vo="1" title="Listen to character voice line again">
                     <i class="fa-solid fa-volume-high"></i> Replay
                   </button>`
                : ''
            }
            <span class="ww2-speech-hint-chip">${getContextHintLabel()}</span>
          </span>
        </div>
        <p class="ww2-speech-text">“${state.speechText}”</p>
      </div>
    `;
  }

  function renderCoverCastChipsHTML() {
    const spots = [
      { key: 'children', icon: '👧', label: 'Clara & Arthur' },
      { key: 'guard', icon: '🚂', label: 'Guard Higgins' },
      { key: 'suitcase', icon: '🧳', label: '1939 Suitcase' },
      { key: 'warden', icon: '🪖', label: 'ARP Warden' },
      { key: 'engine', icon: '🛤️', label: 'Pied Piper Train' },
    ];
    return spots
      .map((s) => {
        const seen = state.coverSpotsFound.has(s.key);
        return `
          <button type="button" class="ww2-cast-chip ${seen ? 'is-found' : ''}" data-cover-spot="${s.key}" data-hz-key="cov_${s.key}">
            <span>${s.icon}</span>
            <span>${s.label}</span>
            <span class="ww2-cast-status">${seen ? '✓' : '🔊'}</span>
          </button>
        `;
      })
      .join('');
  }

  function renderCoverSceneHTML() {
    return `
      <div class="ww2-cover-wrap">
        <div class="ww2-cover-launchpad">
          <div class="ww2-cover-visual-col">
            <div class="ww2-cover-art-box" id="ww2-fx-stage" style="background:#060911;">
              <img src="/units/ks2_ww2/assets/banner_unit_hero.jpg"
                   alt="Imperial War Museums archival photograph of British evacuee children carrying cardboard gas-mask boxes and suitcases on a 1939 railway platform"
                   class="ww2-diorama-img" />
              <div class="ww2-cover-plate-badge">📷 Imperial War Museums • Operation Pied Piper Evacuees (September 1939)</div>
            </div>
          </div>

          <div class="ww2-cover-info-col">
            <div>
              ${renderEscapeCoverSealHTML('HISTORYSTEP • OFFICIAL ESCAPE ROOM')}
              <div class="ww2-cover-kicker">🔐 VOICED 4-LOCK HOME FRONT ESCAPE ROOM • BRITAIN 1939–1945</div>
              <h2 class="ww2-cover-title">THE HOME FRONT ESCAPE (1939–1945)</h2>
              <p class="ww2-cover-sub">
                Watch the <strong>Studio-voiced 1939–1945 archival opening</strong>, then step onto Platform Four and crack <strong>four real historical locks</strong>: pack an official evacuee suitcase, pass the Blitz shelter inspection, unlock the <strong>1941 Ration Vault</strong>, and set <strong>Bletchley Park’s Enigma Rotors</strong>!
              </p>
              <div class="ww2-cover-pills-row">
                <span class="ww2-cover-pill">🎬 Voiced 1939 Cinema</span>
                <span class="ww2-cover-pill">🔒 Lock 1: Platform &amp; Map</span>
                <span class="ww2-cover-pill">🔒 Lock 2: Blitz Shelter</span>
                <span class="ww2-cover-pill">🔒 Lock 3: Ration Vault</span>
                <span class="ww2-cover-pill">🔒 Lock 4: Enigma Rotors</span>
                <span class="ww2-cover-pill">🎊 Voiced VE Day Ending</span>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:8px;">
              <button type="button" class="ww2-start-cta" id="ww2-start-cinema-btn" style="width:100%;">
                🎬 WATCH VOICED 1939 CINEMATIC OPENING &amp; ENTER ROOM 1
              </button>
              <button type="button" class="hh-er-cover-secondary-cta" data-enter-beat0="1">
                ⚡ Skip Opening Credits → Jump Straight to Room 1 (Platform Four)
              </button>
            </div>
          </div>
        </div>

        <div class="ww2-escape-trail-strip" aria-label="4-Lock Home Front Escape Trail">
          <span class="ww2-trail-node"><strong>🔒 Lock 1:</strong> Pack 1939 Suitcase &amp; UK Map</span>
          <span class="ww2-trail-arrow" aria-hidden="true">→</span>
          <span class="ww2-trail-node"><strong>🤝 Stage 2:</strong> Farm &amp; Kindertransport</span>
          <span class="ww2-trail-arrow" aria-hidden="true">→</span>
          <span class="ww2-trail-node"><strong>🔒 Lock 2:</strong> 1940 Blitz Shelters</span>
          <span class="ww2-trail-arrow" aria-hidden="true">→</span>
          <span class="ww2-trail-node"><strong>🔒 Lock 3:</strong> 1941 Ration Vault</span>
          <span class="ww2-trail-arrow" aria-hidden="true">→</span>
          <span class="ww2-trail-node"><strong>🔒 Lock 4:</strong> Bletchley Enigma Rotors</span>
          <span class="ww2-trail-arrow" aria-hidden="true">→</span>
          <span class="ww2-trail-node is-finale"><strong>🏅 Finale:</strong> VE Day 1945 Medal</span>
        </div>
      </div>
    `;
  }

  function renderWw2PrologueHTML() {
    const slide = WW2_PROLOGUE_SLIDES[state.prologueIdx] || WW2_PROLOGUE_SLIDES[0];
    const isLast = state.prologueIdx >= WW2_PROLOGUE_SLIDES.length - 1;
    return renderAtmosphericCinemaHTML({
      topLeftLabel: 'HISTORYSTEP • 1939 HOME FRONT ARCHIVE CINEMA',
      topRightLabel: `SCENE ${state.prologueIdx + 1} OF ${WW2_PROLOGUE_SLIDES.length} • 🎙️ STUDIO VOICEOVER`,
      slideIndex: state.prologueIdx,
      totalSlides: WW2_PROLOGUE_SLIDES.length,
      vignetteTone: 'gold',
      imgSrc: slide.img,
      imgAlt: slide.alt,
      caption: slide.caption,
      credit: slide.credit,
      heading: slide.heading,
      narrationHTML: `<p style="margin:0;">${slide.narration}</p>`,
      actionsHTML: `
        ${
          !isLast
            ? `<button type="button" class="ww2-start-cta" style="width:auto;padding:10px 20px;" id="ww2-prologue-next">Next Scene →</button>`
            : `<button type="button" class="ww2-start-cta" style="width:auto;padding:11px 22px;" data-enter-beat0="1">🚂 ENTER ROOM 1: PLATFORM FOUR →</button>`
        }
        <button type="button" class="hh-er-cover-secondary-cta" style="width:auto;padding:10px 14px;" id="ww2-cinema-replay-vo">🔊 Replay Voiceover</button>
        ${!isLast ? `<button type="button" class="hh-er-cover-secondary-cta" style="width:auto;padding:10px 16px;" data-enter-beat0="1">Skip Prologue →</button>` : ''}
      `,
      dotAttr: 'data-ww2-prologue-idx',
      bottomRightLabel: 'British Studio Narration • Imperial War Museums Archival Plates',
    });
  }

  function renderWw2EpilogueHTML() {
    const slide = WW2_EPILOGUE_SLIDES[state.epilogueIdx] || WW2_EPILOGUE_SLIDES[0];
    const isLast = state.epilogueIdx >= WW2_EPILOGUE_SLIDES.length - 1;
    return renderAtmosphericCinemaHTML({
      topLeftLabel: 'HISTORYSTEP • 8 MAY 1945 VE DAY CINEMATIC ENDING',
      topRightLabel: `FINALE ${state.epilogueIdx + 1} OF ${WW2_EPILOGUE_SLIDES.length} • 🎙️ STUDIO VOICEOVER`,
      slideIndex: state.epilogueIdx,
      totalSlides: WW2_EPILOGUE_SLIDES.length,
      vignetteTone: 'emerald',
      imgSrc: slide.img,
      imgAlt: slide.alt,
      caption: slide.caption,
      credit: slide.credit,
      heading: slide.heading,
      narrationHTML: `<p style="margin:0;">${slide.narration}</p>`,
      actionsHTML: `
        ${
          !isLast
            ? `<button type="button" class="ww2-start-cta" style="width:auto;padding:10px 20px;" id="ww2-epilogue-next">Next Finale Scene →</button>`
            : `<button type="button" class="ww2-start-cta" style="width:auto;padding:11px 22px;" data-step-jump="beat5">🏅 Return to Home Front Medal &amp; Workbook Code →</button>`
        }
        <button type="button" class="hh-er-cover-secondary-cta" style="width:auto;padding:10px 14px;" id="ww2-cinema-replay-vo">🔊 Replay Voiceover</button>
      `,
      dotAttr: 'data-ww2-epilogue-idx',
      bottomRightLabel: 'VE Day 1945 Epilogue • Imperial War Museums Archive',
    });
  }

  function renderCoverQuoteInnerHTML(fallbackHint = '') {
    return `
      <div style="font-size:0.72rem;font-weight:900;color:#fbbf24;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:2px;">
        ${state.speakerName} <span style="color:#94a3b8;font-weight:700;text-transform:none;">• Clues found: ${state.coverSpotsFound.size}/5</span>
      </div>
      <div style="font-size:0.86rem;color:#f1f5f9;font-weight:700;line-height:1.34;">
        “${state.speechText}”
        ${fallbackHint && state.coverSpotsFound.size === 0 ? `<span style="color:#fde68a;font-size:0.78rem;display:block;margin-top:2px;">${fallbackHint}</span>` : ''}
      </div>
    `;
  }

  function renderBeat0RightHTML() {
    const totalRoutes = data.evacuationRoutes.length;
    const officialDone = state.packedItems.size >= 4;
    const routesDone = state.visitedRoutes.size >= 2;
    const lock1Solved = officialDone && routesDone;

    if (state.beat0Tab === 'pack') {
      return `
        <div class="ww2-card-panel">
        ${renderTaskDirectiveBannerHTML({
          kicker: officialDone
            ? '✅ STEP 1 OF 2 COMPLETE!'
            : `🎯 YOUR TASK • STEP 1 OF 2 (${state.packedItems.size}/4 PACKED)`,
          whatToDo: officialDone
            ? 'All 4 official suitcase items are packed! Click the orange button below for Step 2: Trace 2 UK Evacuation Routes.'
            : 'Pack the 4 essential items children carried — leave the unsuitable item behind.',
          whyItMatters: `Under ${renderGlossaryTermHTML('Operation Pied Piper', 'The plan that moved 1.5 million children, mothers, and teachers out of cities in September 1939.')}, every ten-year-old had to carry their own bag to the village ${renderGlossaryTermHTML('billeting', 'Finding a safe village home for an evacuee child to stay in during the war.')} hall.`,
          solved: officialDone,
        })}

        <div class="ww2-cooldown-slot" id="ww2-cooldown-slot">${renderCooldownInnerHTML()}</div>

          <div style="margin-top:10px;">
            ${data.suitcaseItems
              .map((item, idx) => {
                const isPacked = state.packedItems.has(item.id);
                const isDecoyTried = !item.isOfficial && state.gramophoneTried;
                const cls = isPacked ? 'is-correct' : isDecoyTried ? 'is-selected-wrong' : '';
                const badge = isPacked ? '✓ PACKED' : isDecoyTried ? '✗ TOO HEAVY' : 'PACK';
                return `
                  <button type="button" class="ww2-choice-btn ${cls}" data-pack-item="${item.id}">
                    <span class="ww2-num-badge">${idx + 1}</span>
                    <div style="flex:1;min-width:0;">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:800;font-size:0.84rem;">
                        <span>${item.label}</span>
                        <span class="ww2-action-tag">${badge}</span>
                      </div>
                      ${
                        isPacked || isDecoyTried
                          ? `<div style="font-size:0.75rem;opacity:0.94;margin-top:3px;font-weight:600;">${item.note}</div>`
                          : ''
                      }
                    </div>
                  </button>
                `;
              })
              .join('')}
          </div>

          ${
            officialDone
              ? `<button type="button" class="ww2-next-btn" data-b0-switch="map">
                   🗺️ Go to Step 2 of 2: Trace UK Evacuation Map${state.b0MapVisited || state.visitedRoutes.size >= 2 ? ` (${Math.min(2, state.visitedRoutes.size)}/2 Cities)` : ''} <i class="fa-solid fa-arrow-right"></i>
                 </button>`
              : `<div class="ww2-lock-progress-foot">🔒 Pack ${4 - state.packedItems.size} more official item${4 - state.packedItems.size === 1 ? '' : 's'} to unlock Step 2 (UK Evacuation Map).</div>`
          }
        </div>
      `;
    }

    const activeRoute =
      data.evacuationRoutes.find((r) => r.id === state.selectedRouteId) || data.evacuationRoutes[0];

    let mapKicker = `🎯 YOUR TASK • STEP 2 OF 2 (${Math.min(2, state.visitedRoutes.size)}/2 CITIES)`;
    let mapWhat =
      'London is shown first. Click at least 1 more UK target city on the map (or the city buttons below) to trace Operation Pied Piper trains!';
    if (routesDone && !officialDone) {
      mapKicker = `⚠️ ALMOST UNLOCKED • FINISH STEP 1 (${state.packedItems.size}/4 PACKED)`;
      mapWhat =
        'Great map work! Click "Step 1: Pack 1939 Suitcase" above to finish packing all 4 official evacuee items.';
    } else if (lock1Solved) {
      mapKicker = '✅ LOCK #1 UNLOCKED!';
      mapWhat =
        'Suitcase packed (4/4) and UK evacuation routes traced! Click the button below to board the train to Stage 2.';
    }

    return `
      <div class="ww2-card-panel">
        ${renderTaskDirectiveBannerHTML({
          kicker: mapKicker,
          whatToDo: mapWhat,
          solved: lock1Solved,
        })}

        <div class="ww2-route-info-card" style="margin-top:10px;">
          <div style="font-size:0.88rem;font-weight:900;color:#fef08a;margin-bottom:3px;">
            🔴 Evacuating From: ${activeRoute.city}
          </div>
          <div style="font-size:0.8rem;font-weight:800;color:#86efac;margin-bottom:5px;">
            🟢 Safe Countryside Area: ${activeRoute.destName} (${activeRoute.evacuees})
          </div>
          <p style="margin:0 0 5px;font-size:0.79rem;color:#e2e8f0;line-height:1.36;">
            <strong>Why evacuate?</strong> ${activeRoute.riskReason}
          </p>
          <p style="margin:0;font-size:0.78rem;color:#cbd5e1;line-height:1.36;">
            <strong>Journey:</strong> ${activeRoute.receptionNote}
          </p>
        </div>

        <div style="font-size:0.73rem;color:#fde68a;font-weight:800;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.04em;">
          🚂 Click UK Target Cities (${state.visitedRoutes.size}/${totalRoutes} explored • Need 2+):
        </div>

        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;">
          ${data.evacuationRoutes
            .map((r) => {
              const isSel = r.id === state.selectedRouteId;
              const seen = state.visitedRoutes.has(r.id);
              const shortLabel = r.city.split('&')[0].split(',')[0].replace('Shipyards', '').trim();
              return `
                <button type="button" class="ww2-step-pill ${isSel ? 'is-active' : seen ? 'is-done' : ''}"
                        style="width:100%;text-align:center;font-size:0.74rem;"
                        data-route-btn="${r.id}">
                  ${seen ? '✓ ' : ''}${shortLabel}
                </button>
              `;
            })
            .join('')}
        </div>

        ${
          lock1Solved
            ? renderWw2DoorPushHTML('beat0')
            : routesDone && !officialDone
              ? `<button type="button" class="ww2-next-btn" data-b0-switch="pack" style="margin-top:11px;">
                   🧳 Return to Step 1: Pack 1939 Suitcase (${state.packedItems.size}/4) <i class="fa-solid fa-arrow-left"></i>
                 </button>`
              : `<div class="ww2-lock-progress-foot" style="margin-top:10px;">🔒 Click 1 more UK city above to unlock Lock #1!</div>`
        }
      </div>
    `;
  }

  function renderBeat1RightHTML() {
    const q1Right = state.kinderQ1 === 'refugee';
    const q2Right = state.kinderQ2 === 'phoney';
    const solvedCount = (q1Right ? 1 : 0) + (q2Right ? 1 : 0);
    const bothDone = q1Right && q2Right;

    return `
      <div class="ww2-card-panel">
        ${renderTaskDirectiveBannerHTML({
          kicker: bothDone
            ? '✅ STAGE 2 COMPLETE!'
            : `🎯 YOUR TASK • ANSWER 2 QUESTIONS (${solvedCount}/2 SOLVED)`,
          whatToDo: bothDone
            ? 'Both historical questions solved! Click below to enter Stage 3: The 1940 Blitz Shelter.'
            : 'Use the Source A and Source B tabs on the left to compare British farm evacuees with Kindertransport refugees, then answer Questions 1 and 2 below.',
          solved: bothDone,
        })}
        <div class="ww2-cooldown-slot" id="ww2-cooldown-slot">${renderCooldownInnerHTML()}</div>

        <div style="margin-top:10px;margin-bottom:10px;">
          <div style="font-size:0.8rem;font-weight:800;color:#fef3c7;margin-bottom:6px;">
            <span style="color:#fbbf24;">QUESTION 1 OF 2:</span> How was Lotte’s ${renderGlossaryTermHTML('Kindertransport', 'Rescue trains (Dec 1938 – Sept 1939) that brought nearly 10,000 mostly Jewish children to safety in Britain alone.')} journey (Source B) different from Clara’s British evacuation (Source A)?
          </div>
          <button type="button" class="ww2-choice-btn ${q1Right ? 'is-correct' : ''}" data-kinder-q1="refugee">
            <span>${q1Right ? '✅' : '🕊️'}</span>
            <span>Nearly 10,000 child refugees escaped Nazi persecution in Europe alone without their parents—and could not return home.</span>
          </button>
          <button type="button" class="ww2-choice-btn ${state.kinderQ1 === 'holiday' ? 'is-selected-wrong' : ''}" data-kinder-q1="holiday">
            <span>🏫</span>
            <span>They were sent by British families on a short school trip.</span>
          </button>
        </div>

        <div>
          <div style="font-size:0.8rem;font-weight:800;color:#fef3c7;margin-bottom:6px;">
            <span style="color:#fbbf24;">QUESTION 2 OF 2:</span> Why did thousands of British evacuees drift back home in late 1939 before the Blitz?
          </div>
          <button type="button" class="ww2-choice-btn ${q2Right ? 'is-correct' : ''}" data-kinder-q2="phoney">
            <span>${q2Right ? '✅' : '⏳'}</span>
            <span>During the quiet ‘Phoney War’ winter, heavy bombing hadn’t started yet and many missed home!</span>
          </button>
          <button type="button" class="ww2-choice-btn ${state.kinderQ2 === 'stayed6' ? 'is-selected-wrong' : ''}" data-kinder-q2="stayed6">
            <span>⚓</span>
            <span>Fighting only happened at sea during the whole war, so British cities were never bombed.</span>
          </button>
        </div>

        ${
          bothDone
            ? renderWw2DoorPushHTML('beat1')
            : `<div class="ww2-lock-progress-foot">🔒 Answer ${2 - solvedCount} more question${2 - solvedCount === 1 ? '' : 's'} to unlock Stage 3.</div>`
        }
      </div>
    `;
  }

  function applyBlitzMatch(toolId) {
    const hazard = BLITZ_HAZARDS.find((h) => h.id === toolId);
    if (!hazard) return;
    const isNew = !state.blitzChecks.has(toolId);
    state.blitzChecks.add(toolId);
    state.selectedBlitzTool = '';
    state.selectedBlitzHazard = '';
    state.blitzBoardNote = `✓ ${hazard.doneLabel}: ${hazard.doneNote}`;
    if (isNew) addPoints(10);

    if (toolId === 'blackout') {
      state.blackoutShut = true;
      syncMusicMode();
      audio.chimeSuccess();
      activeFx?.burst(17, 50, 'green');
      say(
        'warden',
        'ARP Warden Miller • Blackout Sealed!',
        'Much better—look at the house window now, completely dark! Heavy curtains, car headlamp hoods, and dimmed streetlamps hid cities from bombers.',
        'beat2_blackout_shut',
      );
    } else if (toolId === 'tape') {
      audio.suitcaseClick();
      activeFx?.burst(17, 30, 'gold');
      say(
        'warden',
        'ARP Warden Miller • Blast-Taped Windows',
        'Crisscross sticky paper tape won’t stop a direct hit, youngsters, yet it helps stop glass panes shattering into dangerous flying splinters!',
        'beat2_window_tape',
      );
    } else if (toolId === 'stirrup') {
      audio.suitcaseClick();
      activeFx?.burst(18, 78, 'gold');
      say(
        'warden',
        'ARP Warden Miller • Stirrup-Pump & Bucket',
        'Every street kept a hand-pumped water bucket and sandbags ready so fire-watchers could douse small incendiary sparks fast!',
        'beat2_stirrup_pump',
      );
    } else if (toolId === 'anderson') {
      audio.chimeSuccess();
      activeFx?.burst(76, 58, 'green');
      say(
        'mum',
        'Mum • Inside the Anderson Shelter',
        'Six curved corrugated-steel sheets bolted together under 15 inches of garden soil—damp in winter, yet strong enough to save thousands of lives!',
        'beat2_anderson_cocoa',
      );
    }
    if (state.blitzChecks.size >= 4 && state.morrisonAnswer !== 'morrison') {
      state.deskPlateIdx.beat2 = 1;
    }
    syncHintCompletion('beat2');
    saveSession();
    updateLab(false);
  }

  function renderBeat2RightHTML() {
    const step1Done = state.blitzChecks.size >= 4;
    const step2Done = state.morrisonAnswer === 'morrison';
    const allDone = step1Done && step2Done;
    const showStep1List = !step1Done || state.reviewStep1Open.beat2;

    let kicker = `🎯 YOUR TASK • STEP 1 OF 2 (${state.blitzChecks.size}/4 HAZARDS SEALED)`;
    let whatToDo =
      'Pair each ARP safety tool to its matching night hazard (tap tool → tap hazard, or drag a tool onto a hazard!).';
    if (step1Done && !step2Done) {
      kicker = '🎯 YOUR TASK • STEP 2 OF 2 (HOME SHELTER CHOICE)';
      whatToDo =
        'All 4 Blitz hazards sealed! Check Source B (Home Shelter Choice) on the left, then answer Step 2 below to unlock Lock #2.';
    } else if (allDone) {
      kicker = '✅ LOCK #2 UNLOCKED!';
      whatToDo =
        'All 4 Blitz hazards sealed and indoor Morrison shelter verified! Click below to enter Stage 4: 1941 Ration Shop.';
    }

    return `
      <div class="ww2-card-panel">
        ${renderTaskDirectiveBannerHTML({
          kicker,
          whatToDo,
          whyItMatters: `After Black Saturday (7 September 1940), councils gave out over 2 million Anderson shelters while each ${renderGlossaryTermHTML('ARP Warden', 'Air Raid Precautions volunteer who checked blackout curtains and helped keep streets safe during air raids.')} patrolled at night.`,
          solved: allDone,
        })}
        <div class="ww2-cooldown-slot" id="ww2-cooldown-slot">${renderCooldownInnerHTML()}</div>

        <div style="margin-top:10px;">
          ${
            step1Done && !showStep1List
              ? `
              <div class="ww2-compact-step-done">
                <span>✅ <strong>Step 1 Complete:</strong> Blackout curtain, window tape, stirrup-pump &amp; Anderson shelter matched (4/4).</span>
                <button type="button" class="ww2-mini-link-btn" data-toggle-review="beat2">Review</button>
              </div>
            `
              : `
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;flex-wrap:wrap;">
                <span style="font-size:0.74rem;font-weight:900;color:#fde047;text-transform:uppercase;">
                  🔦 Step 1 of 2: ARP Warden Blackout &amp; Hazard Board (${state.blitzChecks.size}/4)
                </span>
                ${
                  step1Done
                    ? `<button type="button" class="ww2-mini-link-btn" data-toggle-review="beat2">Collapse</button>`
                    : ''
                }
              </div>

              <div class="ww2-tool-tray" role="group" aria-label="ARP Safety Tools">
                ${BLITZ_TOOLS.map((t) => {
                  const used = state.blitzChecks.has(t.id);
                  const sel = state.selectedBlitzTool === t.id;
                  return `
                    <button type="button"
                            class="ww2-tool-chip ${used ? 'is-used' : ''} ${sel ? 'is-selected' : ''}"
                            data-blitz-tool="${t.id}"
                            draggable="${used ? 'false' : 'true'}"
                            aria-pressed="${sel}"
                            ${used ? 'disabled' : ''}>
                      <span>${used ? '✓' : sel ? '●' : t.displayIcon || t.icon}</span>
                      <span>${t.label}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              <div class="ww2-hazard-grid" role="group" aria-label="1940 Blitz Hazards">
                ${BLITZ_HAZARDS.map((h) => {
                  const done = state.blitzChecks.has(h.id);
                  const sel = state.selectedBlitzHazard === h.id;
                  return `
                    <button type="button"
                            class="ww2-hazard-slot ${done ? 'is-sealed' : ''} ${sel ? 'is-selected' : ''}"
                            data-blitz-hazard="${h.id}"
                            aria-pressed="${sel}"
                            ${done ? 'disabled' : ''}>
                      <div class="ww2-hazard-head">
                        <span>${h.icon} ${h.title}</span>
                        <span class="ww2-hazard-badge">${done ? h.doneLabel : sel ? '● SELECTED' : h.alertLabel}</span>
                      </div>
                      <small>${done ? h.doneNote : state.selectedBlitzTool ? 'Tap here to deploy selected ARP tool' : 'Select matching tool above'}</small>
                    </button>
                  `;
                }).join('')}
              </div>
              ${
                state.blitzBoardNote
                  ? `<div class="ww2-board-note ${state.blitzBoardNote.startsWith('✓') ? 'is-ok' : 'is-hint'}" role="status">${state.blitzBoardNote}</div>`
                  : ''
              }
            `
          }
        </div>

        <div style="margin-top:10px;padding-top:10px;border-top:1px solid #334155;">
          <div style="font-size:0.8rem;font-weight:800;color:#fef3c7;margin-bottom:6px;">
            <span style="color:#fbbf24;">STEP 2 OF 2:</span> What if a city family lived in an upstairs flat with NO garden (see Source B)?
          </div>
          <button type="button" class="ww2-choice-btn ${step2Done ? 'is-correct' : ''}" data-morrison-opt="morrison">
            <span>${step2Done ? '✅' : '🛏️'}</span>
            <span>They slept inside a heavy steel-topped indoor <strong>Morrison Shelter</strong> (or on Underground Tube platforms)!</span>
          </button>
          <button type="button" class="ww2-choice-btn ${state.morrisonAnswer === 'tent' ? 'is-selected-wrong' : ''}" data-morrison-opt="tent">
            <span>🪟</span>
            <span>Wait beside the front glass windows so you can watch the sky.</span>
          </button>
        </div>

        ${
          allDone
            ? renderWw2DoorPushHTML('beat2')
            : `<div class="ww2-lock-progress-foot">🔒 ${!step1Done ? `Seal ${4 - state.blitzChecks.size} more hazard${4 - state.blitzChecks.size === 1 ? '' : 's'} in Step 1` : 'Answer Step 2 above'} to unlock Lock #2!</div>`
        }
      </div>
    `;
  }

  function renderBeat3RightHTML() {
    const totalParcels = RATION_COUNTER_PARCELS.length;
    const step1Done = state.rationBasket.size >= totalParcels;
    const step2Done = state.rationVaultUnlocked;
    const stageReady = step1Done && step2Done;
    const showStep1List = !step1Done || state.reviewStep1Open.beat3;
    const activeParcel =
      RATION_COUNTER_PARCELS.find((p) => p.id === state.activeRationId && !state.rationBasket.has(p.id)) ||
      RATION_COUNTER_PARCELS.find((p) => !state.rationBasket.has(p.id)) ||
      RATION_COUNTER_PARCELS[0];

    let kicker = `🎯 YOUR TASK • STEP 1 OF 2 (${state.rationBasket.size}/${totalParcels} PARCELS SORTED)`;
    let whatToDo =
      'Sort all 5 food parcels across Mrs Wilkins’s counter: Imported/Scarce (snip coupon) vs. Home-Grown Dig for Victory (zero coupons).';
    if (step1Done && !step2Done) {
      kicker = '🎯 YOUR TASK • STEP 2 OF 2 (UNLOCK 1941 RATION VAULT)';
      whatToDo =
        'All 5 parcels sorted! Read Source A on the left to dial the 4 weekly adult limits, then press UNLOCK RATION VAULT!';
    } else if (stageReady) {
      kicker = '✅ LOCK #3 UNLOCKED!';
      whatToDo =
        '1941 Grocer’s Counter cleared and Vault Lock cracked! Click below to enter Bletchley Park.';
    }

    return `
      <div class="ww2-card-panel">
        ${renderTaskDirectiveBannerHTML({
          kicker,
          whatToDo,
          whyItMatters: `Britain imported over half to two-thirds of its food by ship, so every citizen used a ${renderGlossaryTermHTML('ration book', 'A small paper booklet of coupons that gave each person a fair weekly share of scarce food.')} from Jan 1940 to July 1954.`,
          solved: stageReady,
        })}
        <div class="ww2-cooldown-slot" id="ww2-cooldown-slot">${renderCooldownInnerHTML()}</div>

        <div style="margin-top:10px;">
          ${
            step1Done && !showStep1List
              ? `
              <div class="ww2-compact-step-done">
                <span>✅ <strong>Step 1 Complete:</strong> All 5 parcels sorted (3 Coupon-Rationed + 2 Zero-Coupon Home-Grown)! Check <strong>Source A</strong> for the adult weekly weights.</span>
                <button type="button" class="ww2-mini-link-btn" data-toggle-review="beat3">Review</button>
              </div>
            `
              : `
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;flex-wrap:wrap;">
                <span style="font-size:0.74rem;font-weight:900;color:#fde047;text-transform:uppercase;">
                  ⚖️ Step 1 of 2: 1941 Grocer’s Counter &amp; Coupon Tray (${state.rationBasket.size}/${totalParcels})
                </span>
                ${
                  step1Done
                    ? `<button type="button" class="ww2-mini-link-btn" data-toggle-review="beat3">Collapse</button>`
                    : ''
                }
              </div>

              <div class="ww2-parcel-strip" role="group" aria-label="Wartime Grocery Parcels">
                ${RATION_COUNTER_PARCELS.map((p) => {
                  const done = state.rationBasket.has(p.id);
                  const cur = !done && activeParcel?.id === p.id;
                  return `
                    <button type="button"
                            class="ww2-parcel-chip ${done ? 'is-done' : cur ? 'is-active' : ''}"
                            data-ration-pick="${p.id}"
                            ${done ? 'disabled' : ''}>
                      <span>${done ? '✓' : p.icon}</span>
                      <span>${p.name.split('(')[0].trim()}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              ${
                !step1Done && activeParcel
                  ? `
                  <div class="ww2-counter-card">
                    <div class="ww2-counter-parcel">
                      <span class="ww2-counter-icon">${activeParcel.icon}</span>
                      <div>
                        <strong>${activeParcel.name}</strong>
                        <p>${activeParcel.clue}</p>
                      </div>
                    </div>
                    <div class="ww2-ration-tray-row">
                      <button type="button" class="ww2-tray-btn is-coupon" data-ration-sort="coupon" ${diagCooldown.isCoolingDown() ? 'disabled' : ''}>
                        ✂️ Snip Ration Coupon<br><small>Imported / Scarce</small>
                      </button>
                      <button type="button" class="ww2-tray-btn is-free" data-ration-sort="free" ${diagCooldown.isCoolingDown() ? 'disabled' : ''}>
                        🌱 Zero-Coupon Basket<br><small>Home-Grown • Dig for Victory</small>
                      </button>
                    </div>
                  </div>
                `
                  : ''
              }
              ${
                state.rationTrayNote && !diagCooldown.isCoolingDown()
                  ? `<div class="ww2-board-note ${state.rationTrayNote.startsWith('✓') ? 'is-ok' : 'is-hint'}" role="status">${state.rationTrayNote}</div>`
                  : ''
              }
            `
          }
        </div>

        <div class="hh-er-dial-vault" aria-label="1941 Weekly Ration Weight Combination Lock">
          <div class="hh-er-dial-vault-head">
            <span class="hh-er-dial-title">🔐 STEP 2 OF 2 • LOCK #3: 1941 RATION VAULT</span>
            <span style="font-size:0.72rem;font-weight:900;color:${step2Done ? '#86efac' : '#fde68a'};">
              ${step2Done ? '🔓 UNLOCKED (1–2–4–8)!' : 'Check Source A for weekly adult limits'}
            </span>
          </div>
          <div class="hh-er-dial-grid">
            ${[
              { idx: 0, label: 'Fresh Eggs', unit: 'egg', target: 1 },
              { idx: 1, label: 'Butter', unit: 'oz', target: 2 },
              { idx: 2, label: 'Bacon / Ham', unit: 'oz', target: 4 },
              { idx: 3, label: 'Sugar', unit: 'oz', target: 8 },
            ]
              .map((d) => {
                const val = state.rationDials[d.idx];
                const metricCue = d.unit === 'oz' ? ` (~${Math.round(val * 28.35)}g)` : '';
                return `
                  <div class="hh-er-dial-cell ${step2Done ? 'is-locked-right' : ''}">
                    <span class="hh-er-dial-label">${d.label}</span>
                    <div class="hh-er-dial-controls">
                      <button type="button" class="hh-er-dial-btn" data-ration-dial="${d.idx}" data-ration-dir="-1" aria-label="Decrease ${d.label}">−</button>
                      <span class="hh-er-dial-readout"><span class="ww2-dial-val">${val}</span> ${d.unit}${metricCue}</span>
                      <button type="button" class="hh-er-dial-btn" data-ration-dial="${d.idx}" data-ration-dir="1" aria-label="Increase ${d.label}">+</button>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
          ${
            !step2Done
              ? `<button type="button" class="ww2-choice-btn" id="ww2-test-ration-vault-btn" ${step1Done && !diagCooldown.isCoolingDown() ? '' : 'disabled'} style="justify-content:center;background:rgba(245,158,11,0.18);border-color:#fbbf24;color:#fef3c7;font-weight:900;margin-bottom:0;${step1Done ? '' : 'opacity:0.55;'}">
                   ${step1Done ? '🔑 UNLOCK 1941 RATION VAULT' : '🔒 Sort all 5 parcels in Step 1 first'}
                 </button>`
              : `<div style="font-size:0.76rem;font-weight:800;color:#86efac;">✅ Spot on! 1 egg, 2 oz butter, 4 oz bacon &amp; 8 oz sugar per adult per week kept Britain fed!</div>`
          }
        </div>

        ${stageReady ? renderWw2DoorPushHTML('beat3') : ''}
      </div>
    `;
  }

  function renderRotorCabinetHTML(activeClueId = '') {
    const locked = areRotorsLocked();
    const isStep2 = activeClueId === 'bc2';
    const statusText = locked
      ? '🟢 ROTORS LOCKED (B – R – K)!'
      : isStep2
        ? '🔴 MATCH THE 3 WEATHER CLUES'
        : '🟢 ROTORS VERIFIED';
    const statusCol = locked ? '#86efac' : '#fde047';
    return `
      <div class="ww2-rotor-cabinet" style="${isStep2 && !locked ? 'border-color:#fbbf24;box-shadow:0 0 14px rgba(251,191,36,0.28);' : ''}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;font-size:0.72rem;font-weight:900;">
          <span style="color:#fde047;">⚙️ BRASS ENIGMA ROTOR DIALS</span>
          <span style="color:${statusCol};">${statusText}</span>
        </div>
        <div class="ww2-weather-crib-card" aria-label="6:00 AM Weather-Crib Clue Card">
          <div class="ww2-weather-crib-title">🌦️ 6:00 AM Weather-Crib Clue Card</div>
          <div class="ww2-weather-crib-note">Use the <strong>bold first letter</strong> of each weather clue to set Rotors 1, 2, and 3!</div>
          <div class="ww2-weather-crib-grid">
            ${WEATHER_CRIB_CLUES.map(
              (c) => `
              <div class="ww2-weather-crib-item">
                <span class="ww2-crib-rotor-tag">Rotor ${c.rotor}</span>
                <span class="ww2-crib-phrase"><strong class="ww2-crib-initial">${c.initial}</strong>${c.rest}</span>
              </div>
            `,
            ).join('')}
          </div>
        </div>
        <div class="ww2-rotor-grid">
          ${state.rotors
            .map((letter, idx) => {
              return `
                <div class="ww2-rotor-slot ${areRotorsLocked() ? 'is-locked' : ''}">
                  <div style="font-size:0.65rem;color:#cbd5e1;font-weight:800;">ROTOR ${idx + 1}${areRotorsLocked() ? ' ✓' : ''}</div>
                  <button type="button" class="ww2-rotor-step-btn" data-rotor-idx="${idx}" data-rotor-dir="1" aria-label="Spin Rotor ${idx + 1} Up">▲</button>
                  <div class="ww2-rotor-letter">${letter}</div>
                  <button type="button" class="ww2-rotor-step-btn" data-rotor-idx="${idx}" data-rotor-dir="-1" aria-label="Spin Rotor ${idx + 1} Down">▼</button>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  function renderBeat4RightHTML() {
    const allCracked = state.solvedCipherIds.size >= data.bletchleyClues.length;
    const activeClue =
      data.bletchleyClues[Math.min(state.cipherStepIdx, data.bletchleyClues.length - 1)];
    const rotorsLocked = areRotorsLocked();
    const isStep2 = activeClue?.id === 'bc2';
    const stepNum = Math.min(state.cipherStepIdx + 1, 3);
    const displayCipherLine =
      isStep2 && !rotorsLocked
        ? String(activeClue.cipherLine || '').replace(/\s*\(Setting:[^)]*\)/i, '   (Setting: ? – ? – ?)')
        : activeClue?.cipherLine || '';
    const displayQuestion =
      activeClue?.id === 'bc3'
        ? `Every Wren and codebreaker signed the ${renderGlossaryTermHTML('Official Secrets Act', 'A strict British law banning workers from telling anyone—even family—about secret war jobs.')}. How long did Bletchley Park staff keep their wartime work secret?`
        : activeClue?.question || '';

    let kicker = `🎯 YOUR TASK • ENIGMA STEP ${stepNum} OF 3 (LOCK #4)`;
    let whatToDo =
      `Step 1: Read the 6:00 AM German radio ${renderGlossaryTermHTML('intercept', 'A secret enemy radio message picked up and copied down by British listeners.')} below and choose the daily ${renderGlossaryTermHTML('crib', 'A guessed everyday phrase that codebreakers expected to find inside a secret message.')} codebreakers used.`;
    if (allCracked) {
      kicker = '✅ LOCK #4 UNLOCKED • ALL 4 ESCAPE LOCKS CRACKED!';
      whatToDo =
        'Ultra intelligence decoded and Atlantic food convoy saved! Click below for VE Day 1945 & your Historian’s Report.';
    } else if (isStep2 && !rotorsLocked) {
      kicker = '🎯 YOUR TASK • STEP 2A OF 3 (DECODE THE 3 ROTORS)';
      whatToDo =
        'Read the 6:00 AM Weather-Crib Clue Card below. Spin ▲ / ▼ on each rotor to match the bold first letter of each clue!';
    } else if (isStep2 && rotorsLocked) {
      kicker = '🎯 YOUR TASK • STEP 2B OF 3 (SELECT DECODED TARGET)';
      whatToDo =
        'Rotors locked! Now click which secret messages Hut 8 can read below.';
    } else if (activeClue?.id === 'bc3') {
      kicker = '🎯 YOUR TASK • STEP 3 OF 3 (OFFICIAL SECRETS ACT)';
      whatToDo =
        'Final question! Check Source A on the left: how long did Bletchley Park’s staff keep their work secret?';
    }

    return `
      <div class="ww2-card-panel ww2-beat4-card">
        ${renderTaskDirectiveBannerHTML({
          kicker,
          whatToDo,
          whyItMatters: `Polish codebreakers and Alan Turing helped Hut 8 crack ${renderGlossaryTermHTML('Enigma', 'A German machine that scrambled radio messages into secret codes with rotating wheels.')}. Around 75% (7,500) of 10,000 staff were women.`,
          solved: allCracked,
        })}
        <div class="ww2-cooldown-slot" id="ww2-cooldown-slot">${renderCooldownInnerHTML()}</div>

        ${
          !allCracked
            ? `
          <div style="display:flex;gap:6px;margin-top:10px;margin-bottom:4px;">
            ${[1, 2, 3]
              .map((n) => {
                const done = n <= state.solvedCipherIds.size;
                const cur = n === stepNum;
                return `<span class="ww2-mini-step-chip ${done ? 'is-done' : cur ? 'is-cur' : ''}">${done ? '✓' : `${n}.`} Step ${n}</span>`;
              })
              .join('')}
          </div>
          <div class="ww2-cipher-strip">${displayCipherLine}</div>
          ${isStep2 ? renderRotorCabinetHTML(activeClue.id) : ''}
          <p style="margin:0 0 9px;font-size:0.83rem;color:#f1f5f9;font-weight:700;line-height:1.36;">
            ${displayQuestion}
          </p>
          ${
            isStep2 && !rotorsLocked
              ? `<div class="ww2-lock-progress-foot" style="margin-bottom:8px;border-color:#f59e0b;color:#fde68a;">
                   ⚙️ Match each rotor above to the bold first letter of its weather clue to unlock the answers!
                 </div>`
              : ''
          }
          ${activeClue.options
            .map((opt) => {
              const isWrong = state.wrongCipherOpt === `${activeClue.id}:${opt.id}`;
              const disabledByRotors = isStep2 && !rotorsLocked;
              return `
                <button type="button"
                        class="ww2-choice-btn ${isWrong ? 'is-selected-wrong' : ''}"
                        style="${disabledByRotors ? 'opacity:0.52;' : ''}"
                        data-cipher-opt="${opt.id}">
                  <span>${opt.label}</span>
                </button>
              `;
            })
            .join('')}
        `
            : `
          <div style="margin-top:10px;">
            ${renderRotorCabinetHTML('done')}
          </div>
          <div class="ww2-cipher-strip" style="border-color:#22c55e;color:#86efac;">
            ✅ ULTRA ALERT SENT: ATLANTIC FOOD CONVOY SAFELY REROUTED AROUND U-BOATS!
          </div>
          <p style="margin:0 0 10px;font-size:0.83rem;color:#dcfce7;line-height:1.42;">
            Brilliant work! Polish codebreakers and Alan Turing’s team helped crack Enigma. Around <strong>75% (7,500) of Bletchley Park’s 10,000 staff were women</strong>—and they kept silent for roughly 30 years until the 1970s.
          </p>
          ${renderWw2DoorPushHTML('beat4')}
        `
        }
      </div>
    `;
  }

  function renderDebriefInnerHTML() {
    const phraseUnlocked = isVerificationPhraseUnlocked();
    const html = renderAutomatedSelfDebriefHTML({
      title: 'Home Front Historian’s Report (1939–1945)',
      stageMode: 'ks2',
      telemetry: hintCtrl.getTelemetrySummary(),
      evidenceLocker: [
        {
          stageLabel: '1. Operation Pied Piper (1939)',
          substantive:
            'From 1 September 1939, around 1.5 million children, mothers, and teachers left target cities in three days.',
          disciplinary:
            'Tracing maps and packing lists shows how families prepared for sudden evacuation.',
        },
        {
          stageLabel: '2. Kindertransport (1938–1939)',
          substantive:
            'Nearly 10,000 mostly Jewish child refugees arrived in Britain alone without their parents.',
          disciplinary:
            'Comparing two sources shows similar suitcases can hide very different journeys.',
        },
        {
          stageLabel: '3. The Blitz & Shelters (1940–1941)',
          substantive:
            'After Black Saturday (7 September 1940), over 2 million Anderson shelters, indoor Morrison cages, and Tube stations saved lives.',
          disciplinary:
            'Photos and diagrams reveal why houses and flats needed different shelters.',
        },
        {
          stageLabel: '4. Rationing & Dig for Victory',
          substantive:
            'Over half to two-thirds of Britain’s food came by ship. Ration books ran from Jan 1940 to July 1954 (1 egg, 2 oz butter, 4 oz bacon, 8 oz sugar).',
          disciplinary:
            'Real food rules and posters show how fair shares helped everyone eat.',
        },
        {
          stageLabel: '5. Bletchley Park (1941–1945)',
          substantive:
            'Polish codebreakers and Alan Turing helped build the Bombe. Around 75% (7,500) of 10,000 staff were women who kept silent until the 1970s.',
          disciplinary:
            'Spotting daily habits like morning weather reports helped crack secret codes.',
        },
      ],
      beyondTheRoom:
        'VE Day (8 May 1945) brought joy mixed with sorrow. Over 380,000 British forces and 67,000 civilians were killed. War in Asia lasted until August 1945, and food rationing ended in July 1954.',
      coldTransfer: {
        type: 'rank_justify',
        prompt:
          'Which Home Front effort kept Britain’s families going strongest during the war? Pick one and write one clear sentence explaining why.',
        options: [
          {
            value: 'Air-raid shelters & blackout',
            label: 'Air-raid shelters & blackout checks (protecting families during bombing raids)',
          },
          {
            value: 'Rationing & Dig for Victory',
            label: 'Rationing & Dig for Victory (sharing scarce imported food fairly)',
          },
          {
            value: 'Bletchley Park codebreaking',
            label: 'Bletchley Park codebreaking (guiding food ships safely past U-boats)',
          },
        ],
        sentenceStarters: [
          'I chose this because',
          'This mattered most because',
          'Without this, families would have',
        ],
        modelAnswer:
          'I chose rationing and Dig for Victory because over half to two-thirds of Britain’s food arrived by ship. Fair weekly shares and unrationed garden vegetables helped rich and poor families stay fed until rationing ended in July 1954.',
        selfCheckPrompts: [
          'Did you pick one Home Front effort and explain the wartime problem it solved?',
          'Did you back up your choice with one real number, date, or shelter name?',
        ],
      },
      revisionCard: {
        facts: [
          '1 Sept 1939: Operation Pied Piper moved 1.5 million people in three days.',
          'Dec 1938 – Sept 1939: Nearly 10,000 Kindertransport child refugees arrived alone.',
          '7 Sept 1940 (Black Saturday): The Blitz began; over 2 million Anderson shelters were handed out.',
          'Jan 1940 – July 1954: Ration books shared food (1 egg, 2 oz butter, 4 oz bacon, 8 oz sugar).',
          'Bletchley Park: Polish codebreakers, Alan Turing & Bombe machine; ~75% (7,500) of 10,000 staff were women.',
          '8 May 1945 (VE Day): Joy mixed with sorrow — remembering over 380,000 British forces and 67,000 civilians killed.',
        ],
        disciplinaryRule:
          'Historians compare two sources side by side—photos, diagrams, and posters each reveal different clues about the past.',
      },
      verificationPhrase: phraseUnlocked ? WW2_VERIFICATION_PHRASE : '',
      verificationSlotLabel: 'KS2 WW2 ESCAPE VERIFICATION PHRASE',
      unitBridge: {
        unitId: 'ks2_ww2',
        unitLabel: 'KS2 World War II & The Home Front',
        quizLabel: 'Play KS2 Quiz',
      },
      savedResponse: state.debriefResponse,
      selectedChoice: state.debriefChoice,
      submitted: state.debriefSubmitted,
      selfChecks: state.debriefSelfChecks,
    });
    if (phraseUnlocked) return html;
    const gateNote = `<div class="ww2-clue-note" style="margin:0 0 10px;" data-hh-verification-gate="locked">🔒 Complete all 4 locks and the VE Day checks above to unlock your Homework Verification Phrase.</div>`;
    return html.replace(
      /(<div class="hh-er-debrief-step">\s*<div class="hh-er-debrief-step-head">Step 4)/,
      `${gateNote}$1`,
    );
  }

  function updateDebriefSlotOnly() {
    if (unmounted || !shellEl) return;
    const slot = shellEl.querySelector('#ww2-debrief-slot');
    if (slot) slot.innerHTML = renderDebriefInnerHTML();
  }

  function renderBeat5InnerHTML() {
    const factsSolvedCount = data.factChecks.filter(
      (f) => state.factAnswers[f.id] === f.isTrue,
    ).length;
    const bountySolvedCount =
      (state.iwmBounty1 === '1.5m' ? 1 : 0) + (state.iwmBounty2 === '1954' ? 1 : 0);
    const allFactsRight = factsSolvedCount === data.factChecks.length;
    const medalUnlocked = allFactsRight && bountySolvedCount === 2;
    const totalFinalSolved = factsSolvedCount + bountySolvedCount;

    const pillars = [
      { label: '1939 Suitcase (4/4)', ok: state.packedItems.size >= 4 },
      { label: 'All-UK Atlas', ok: state.visitedRoutes.size >= 2 },
      { label: 'Kindertransport Check', ok: isStepTrulyComplete('beat1') },
      { label: 'Blitz Blackout & Shelter', ok: isStepTrulyComplete('beat2') },
      { label: '1941 Ration Vault', ok: isStepTrulyComplete('beat3') },
      { label: 'Bletchley Enigma Crib', ok: isStepTrulyComplete('beat4') },
      { label: 'VE Day Truth Check', ok: allFactsRight },
      { label: 'IWM Archive Bounties', ok: bountySolvedCount === 2 },
    ];

    return `
      <div style="margin-bottom:12px;">
        ${renderTaskDirectiveBannerHTML({
          kicker: medalUnlocked
            ? '🏅 JUNIOR HOME FRONT HISTORIAN MEDAL UNLOCKED!'
            : `🎯 FINAL STAGE TASK • ${totalFinalSolved} OF 5 ARCHIVE CHECKS SOLVED`,
          whatToDo: medalUnlocked
            ? 'All 5 VE Day and Imperial War Museums checks solved! Complete your Historian’s Report below, print your Certificate, or watch the Voiced 1945 Ending.'
            : 'Finish Part 1 (TRUE or MYTH) and Part 2 (2 Imperial War Museums checks) below, then complete your 4-step Historian’s Report underneath.',
          whyItMatters:
            '8 May 1945 brought joy mixed with sorrow: families cheered peace in Europe while remembering over 380,000 British forces and 67,000 civilians killed.',
          solved: medalUnlocked,
        })}
        <div class="ww2-cooldown-slot" id="ww2-cooldown-slot">${renderCooldownInnerHTML()}</div>
      </div>

      <!-- PART 1: 3-CARD WARTIME FACT OR MYTH CHECK -->
      <div class="ww2-card-panel" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <span style="font-size:0.78rem;font-weight:900;color:#fbbf24;text-transform:uppercase;letter-spacing:0.5px;">
            🕊️ PART 1 OF 2: VE DAY (8 MAY 1945) — TRUE OR WARTIME MYTH?
          </span>
          <span style="font-size:0.75rem;font-weight:800;color:#86efac;">
            Verified: ${factsSolvedCount} / ${data.factChecks.length}
          </span>
        </div>

        <div class="ww2-clue-note" style="margin-bottom:10px;">
          🕊️ <strong>Joy Mixed with Sorrow (8 May 1945):</strong> Families celebrated peace in Europe while remembering <strong>over 380,000 British forces and 67,000 civilians killed</strong>. War in Asia continued until August 1945—and food rationing lasted until July 1954.
        </div>

        <div class="ww2-stamp-grid">
          ${data.factChecks
            .map((fc, idx) => {
              const ans = state.factAnswers[fc.id];
              const answered = typeof ans === 'boolean';
              const right = answered && ans === fc.isTrue;
              const trueCls =
                answered && ans === true ? (fc.isTrue ? 'is-done' : 'is-wrong') : '';
              const mythCls =
                answered && ans === false ? (!fc.isTrue ? 'is-done' : 'is-wrong') : '';
              return `
                <div style="background:#0f172a;border:1.5px solid ${answered ? (right ? '#22c55e' : '#ef4444') : '#334155'};border-radius:12px;padding:11px 12px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">
                  <p style="margin:0;font-size:0.83rem;font-weight:700;color:#f8fafc;line-height:1.36;">
                    <span style="color:#fbbf24;">#${idx + 1}:</span> “${fc.statement}”
                  </p>
                  <div style="display:flex;gap:6px;">
                    <button type="button" class="ww2-step-pill ${trueCls}"
                            style="flex:1;" data-fc-id="${fc.id}" data-fc-val="true">
                      ✅ TRUE
                    </button>
                    <button type="button" class="ww2-step-pill ${mythCls}"
                            style="flex:1;" data-fc-id="${fc.id}" data-fc-val="false">
                      🚫 MYTH
                    </button>
                  </div>
                  ${
                    answered
                      ? `<div style="font-size:0.76rem;color:${right ? '#bbf7d0' : '#fecaca'};line-height:1.35;">
                           ${right ? '🌟 Spot-on! ' : '❌ Not quite — tap the other stamp! '}${fc.note}
                         </div>`
                      : ''
                  }
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

      <!-- PART 2: LIVE IMPERIAL WAR MUSEUMS (IWM) ONLINE ARCHIVE QUEST -->
      <div class="ww2-archive-quest-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
          <span style="font-size:0.78rem;font-weight:900;color:#7dd3fc;text-transform:uppercase;letter-spacing:0.6px;">
            🏛️ PART 2 OF 2: IMPERIAL WAR MUSEUMS (IWM) ARCHIVE VERIFICATION
          </span>
          <span style="font-size:0.76rem;font-weight:900;color:${bountySolvedCount === 2 ? '#fde047' : '#bae6fd'};">
            Archive Questions: ${bountySolvedCount} / 2
          </span>
        </div>

        <p style="margin:0;font-size:0.83rem;color:#e2e8f0;line-height:1.42;">
          Verify two real figures from the official <strong>Imperial War Museums</strong> records (open the IWM links or read the classroom summary box below):
        </p>

        <div class="ww2-ext-link-row">
          <a href="https://www.iwm.org.uk/history/the-evacuated-children-of-the-second-world-war"
             target="_blank" rel="noopener noreferrer" class="ww2-ext-link-btn is-primary">
            <i class="fa-solid fa-train"></i> 1. Open IWM Evacuated Children File <i class="fa-solid fa-arrow-up-right-from-square" style="font-size:0.7rem;"></i>
          </a>
          <a href="https://www.iwm.org.uk/history/what-you-need-to-know-about-rationing-in-the-second-world-war"
             target="_blank" rel="noopener noreferrer" class="ww2-ext-link-btn">
            <i class="fa-solid fa-book"></i> 2. Open IWM Wartime Rationing File <i class="fa-solid fa-arrow-up-right-from-square" style="font-size:0.7rem;"></i>
          </a>
        </div>

        <details open style="background:rgba(15,23,42,0.72);border:1px solid rgba(56,189,248,0.45);border-radius:10px;padding:8px 12px;margin-bottom:11px;">
          <summary style="cursor:pointer;font-size:0.78rem;font-weight:800;color:#7dd3fc;">
            📜 Official IWM Archive Extracts (Quick Reference)
          </summary>
          <div style="margin-top:7px;font-size:0.79rem;color:#e2e8f0;line-height:1.42;display:grid;gap:6px;">
            <div>• <strong>IWM Evacuated Children Record:</strong> Under <em>Operation Pied Piper</em> (beginning 1 September 1939), <strong>1.5 million</strong> schoolchildren, mothers with infants, and teachers were evacuated from British cities in the first <strong>three days</strong>.</div>
            <div>• <strong>IWM Wartime Rationing Record:</strong> Food rationing began in January 1940 and lasted 14 years—finally ending completely in <strong>July 1954</strong> when meat came off ration nine years after VE Day.</div>
          </div>
        </details>

        <div class="ww2-stamp-grid">
          <div style="background:rgba(15,23,42,0.85);border:1.5px solid #334155;border-radius:11px;padding:11px 12px;">
            <div style="font-size:0.8rem;font-weight:800;color:#fef3c7;margin-bottom:6px;">
              🔎 Question A: How many people were evacuated in the first THREE days of Operation Pied Piper (Sept 1939)?
            </div>
            <button type="button" class="ww2-choice-btn ${state.iwmBounty1 === '1.5m' ? 'is-correct' : ''}" data-bounty1="1.5m">
              <span>🚂</span> <span><strong>1.5 million</strong> children, mothers &amp; teachers</span>
            </button>
            <button type="button" class="ww2-choice-btn ${state.iwmBounty1 === '50k' ? 'is-selected-wrong' : ''}" data-bounty1="50k">
              <span>🚌</span> <span>Only <strong>50,000</strong> people in total</span>
            </button>
          </div>

          <div style="background:rgba(15,23,42,0.85);border:1.5px solid #334155;border-radius:11px;padding:11px 12px;">
            <div style="font-size:0.8rem;font-weight:800;color:#fef3c7;margin-bottom:6px;">
              🔎 Question B: In which year did wartime food rationing finally end completely in Britain?
            </div>
            <button type="button" class="ww2-choice-btn ${state.iwmBounty2 === '1954' ? 'is-correct' : ''}" data-bounty2="1954">
              <span>🥩</span> <span><strong>1954</strong> (nine whole years after VE Day!)</span>
            </button>
            <button type="button" class="ww2-choice-btn ${state.iwmBounty2 === '1945' ? 'is-selected-wrong' : ''}" data-bounty2="1945">
              <span>🕊️</span> <span><strong>May 1945</strong> (the morning after VE Day)</span>
            </button>
          </div>
        </div>

        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="ww2-start-cta" id="ww2-watch-ending-btn" style="flex:1;">
            🎬 Watch 3-Scene Voiced VE Day Cinematic Ending →
          </button>
        </div>

        ${
          medalUnlocked
            ? `<div class="ww2-cert-card">
                 <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                   <div style="font-size:0.94rem;font-weight:900;color:#fde047;">
                     🏅 Junior Home Front Historian Medal Awarded! • Final Score: ${state.score} pts
                   </div>
                   <button type="button" class="ww2-icon-btn" id="ww2-print-cert-btn" style="border-color:#fde047;color:#fef08a;">
                     <i class="fa-solid fa-print"></i> <span>Print Certificate</span>
                   </button>
                 </div>
                 <div class="ww2-cert-pillars">
                   ${pillars
                     .map(
                       (p) =>
                         `<span class="ww2-cert-pill ${p.ok ? '' : 'is-pending'}">${p.ok ? '✓' : '○'} ${p.label}</span>`,
                     )
                     .join('')}
                 </div>
                 <div style="font-size:0.78rem;color:#dcfce7;">
                   Saved automatically to your KS2 World War II Revision Arcade Personal Best!
                 </div>
               </div>`
            : ''
        }
      </div>

      <!-- PART 3: COLLAPSIBLE 3-COLUMN HISTORIAN DEBRIEF -->
      <details class="ww2-archive-drawer">
        <summary>
          <span>📂 Open Complete 1939–1945 Home Front Historian Summary</span>
          <i class="fa-solid fa-chevron-down"></i>
        </summary>
        <div class="ww2-debrief-grid">
          <div class="ww2-debrief-col">
            <h4 style="margin:0 0 6px;color:#fde047;font-size:0.84rem;">🚂 Key Wartime Facts</h4>
            <ul style="margin:0;padding-left:17px;font-size:0.78rem;color:#e2e8f0;line-height:1.42;">
              ${data.debriefColumns.homeFrontFacts.map((x) => `<li style="margin-bottom:5px;">${x}</li>`).join('')}
            </ul>
          </div>
          <div class="ww2-debrief-col">
            <h4 style="margin:0 0 6px;color:#86efac;font-size:0.84rem;">🧳 Real Artefacts vs Story</h4>
            <ul style="margin:0;padding-left:17px;font-size:0.78rem;color:#e2e8f0;line-height:1.42;">
              ${data.debriefColumns.storyCharacters.map((x) => `<li style="margin-bottom:5px;">${x}</li>`).join('')}
            </ul>
          </div>
          <div class="ww2-debrief-col">
            <h4 style="margin:0 0 6px;color:#93c5fd;font-size:0.84rem;">⚖️ Deeper Historical Thinking</h4>
            <ul style="margin:0;padding-left:17px;font-size:0.78rem;color:#e2e8f0;line-height:1.42;">
              ${data.debriefColumns.nuanceAndMyths.map((x) => `<li style="margin-bottom:5px;">${x}</li>`).join('')}
            </ul>
          </div>
        </div>
      </details>
    `;
  }

  function renderStageSceneHTML(sig) {
    if (sig === 'cover') {
      return renderCoverSceneHTML();
    }
    if (sig.startsWith('prologue:')) {
      return renderWw2PrologueHTML();
    }
    if (sig.startsWith('epilogue:')) {
      return renderWw2EpilogueHTML();
    }

    if (sig === 'beat5') {
      return `
        <div class="ww2-body">
          <div class="ww2-speech-box" id="ww2-speech-slot">${renderSpeechInnerHTML()}</div>
          <div class="ww2-veday-banner" id="ww2-fx-stage">
            <img src="/images/upgraded/ks2-ww2/l10_banner_ve_day_whitehall_colour_tr2876.jpg"
                 alt="Imperial War Museums colour photograph (TR 2876) of 8 May 1945 VE Day crowds in Whitehall" />
            <div class="ww2-veday-banner-overlay">
              <div style="font-size:0.7rem;font-weight:900;color:#fde047;letter-spacing:1px;text-transform:uppercase;">
                🕊️ 8 MAY 1945 • VICTORY IN EUROPE DAY
              </div>
              <div style="font-family:'Playfair Display',Georgia,serif;font-size:clamp(1.02rem,2.1vw,1.4rem);font-weight:900;color:#ffffff;">
                Joy Mixed with Sorrow: Six Years After Platform Four
              </div>
              <div style="font-size:0.74rem;color:#e2e8f0;margin-top:2px;">
                Remembering over 380,000 British forces and 67,000 civilians killed alongside the return of peace.
              </div>
            </div>
          </div>
          <div id="ww2-beat5-slot" style="margin-bottom:14px;">${renderBeat5InnerHTML()}</div>
          <div id="ww2-debrief-slot">${renderDebriefInnerHTML()}</div>
        </div>
      `;
    }

    let leftWorkspaceHTML = '';
    let subtabBarHTML = '';

    if (sig === 'beat0:pack') {
      subtabBarHTML = `
        <div class="ww2-subtab-bar" id="ww2-b0-subtab-slot">
          ${renderBeat0SubtabInnerHTML()}
        </div>
      `;
      leftWorkspaceHTML = `
        <div id="ww2-fx-stage">
          <div id="ww2-svg-stage-slot">
            ${renderPlatformEvidenceDeskHTML({
              packedItems: state.packedItems,
              stationExtrasFound: state.stationExtrasFound,
            })}
          </div>
        </div>
      `;
    } else if (sig === 'beat0:map') {
      subtabBarHTML = `
        <div class="ww2-subtab-bar" id="ww2-b0-subtab-slot">
          ${renderBeat0SubtabInnerHTML()}
        </div>
      `;
      leftWorkspaceHTML = `
        <div>
          <div class="ww2-map-frame" id="ww2-map-slot">
            ${renderUkHomeFrontMapSVG({
              routes: data.evacuationRoutes,
              selectedRouteId: state.selectedRouteId,
              visitedRoutes: state.visitedRoutes,
              svgUid: instanceSvgUid,
            })}
          </div>
          <div class="ww2-scene-caption-strip" id="ww2-caption-slot">${renderCaptionInnerHTML()}</div>
        </div>
      `;
    } else if (sig === 'beat1') {
      leftWorkspaceHTML = `
        <div id="ww2-fx-stage">
          <div id="ww2-svg-stage-slot">
            ${renderCountryBilletDeskHTML({
              billetSpotsFound: state.billetSpotsFound,
              activePlateIdx: state.deskPlateIdx.beat1,
            })}
          </div>
        </div>
      `;
    } else if (sig === 'beat2') {
      leftWorkspaceHTML = `
        <div id="ww2-fx-stage">
          <div id="ww2-svg-stage-slot">
            ${renderBlitzEvidenceDeskHTML({
              blitzChecks: state.blitzChecks,
              blackoutShut: state.blackoutShut,
              activePlateIdx: state.deskPlateIdx.beat2,
            })}
          </div>
        </div>
      `;
    } else if (sig === 'beat3') {
      leftWorkspaceHTML = `
        <div id="ww2-fx-stage">
          <div id="ww2-svg-stage-slot">
            ${renderRationEvidenceDeskHTML({
              rationBasket: state.rationBasket,
              rationExtrasFound: state.rationExtrasFound,
              activePlateIdx: state.deskPlateIdx.beat3,
            })}
          </div>
        </div>
      `;
    } else if (sig === 'beat4') {
      leftWorkspaceHTML = `
        <div id="ww2-fx-stage">
          <div id="ww2-svg-stage-slot">
            ${renderBletchleyEvidenceDeskHTML({
              bletchleySpotsFound: state.bletchleySpotsFound,
              solvedCount: state.solvedCipherIds.size,
              activePlateIdx: state.deskPlateIdx.beat4,
            })}
          </div>
        </div>
      `;
    }

    return `
      <div class="ww2-body">
        <div class="ww2-speech-box" id="ww2-speech-slot">${renderSpeechInnerHTML()}</div>
        ${subtabBarHTML}
        <div class="ww2-split">
          ${leftWorkspaceHTML}
          <div class="ww2-right-col">
            <div id="ww2-right-slot">${renderRightSlotHTML()}</div>
            <div id="ww2-hint-slot">${renderHintSlotInnerHTML()}</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderBeat0SubtabInnerHTML() {
    const step1Done = state.packedItems.size >= 4;
    const step2Done = state.visitedRoutes.size >= 2;
    const showMapCount = state.b0MapVisited || state.visitedRoutes.size >= 2;
    return `
      <button type="button" class="ww2-step-pill ${state.beat0Tab === 'pack' ? 'is-active' : step1Done ? 'is-done' : ''}" data-b0-switch="pack">
        <span class="ww2-lbl-full">${step1Done ? '✓ ' : ''}🧳 Step 1 of 2: Pack 1939 Suitcase (${state.packedItems.size}/4)</span>
        <span class="ww2-lbl-short">${step1Done ? '✓ ' : ''}🧳 Step 1: Suitcase (${state.packedItems.size}/4)</span>
      </button>
      <button type="button" class="ww2-step-pill ${state.beat0Tab === 'map' ? 'is-active' : step2Done ? 'is-done' : ''}" data-b0-switch="map">
        <span class="ww2-lbl-full">${step2Done ? '✓ ' : ''}🗺️ Step 2 of 2: UK Evacuation Map${showMapCount ? ` (${Math.min(2, state.visitedRoutes.size)}/2 Cities)` : ''}</span>
        <span class="ww2-lbl-short">${step2Done ? '✓ ' : ''}🗺️ Step 2: UK Map${showMapCount ? ` (${Math.min(2, state.visitedRoutes.size)}/2)` : ''}</span>
      </button>
    `;
  }

  function renderCaptionInnerHTML() {
    if (state.step === 'beat0' && state.beat0Tab === 'pack') {
      return `
        <span><strong>Platform Four (1 Sept 1939)</strong> • Operation Pied Piper</span>
        <span class="ww2-caption-mid">Official items packed: <strong>${state.packedItems.size}/4</strong></span>
      `;
    }
    if (state.step === 'beat0' && state.beat0Tab === 'map') {
      return `
        <span><strong>National 1939 Evacuation Map</strong> • England, Scotland, Wales &amp; NI</span>
        <span class="ww2-caption-mid">Tap any of the 7 red target cities!</span>
      `;
    }
    if (state.step === 'beat1') {
      return `
        <span><strong>Meadowbrook Farm (Autumn 1939)</strong> • Billeting &amp; Kindertransport</span>
        <span class="ww2-caption-mid">Clues explored: <strong>${state.billetSpotsFound.size}/5</strong></span>
      `;
    }
    if (state.step === 'beat2') {
      return `
        <span><strong>The Blitz (Sept 1940 – May 1941)</strong> • Blackout &amp; Anderson Shelter</span>
        <span class="ww2-caption-mid">Blackout status: <strong style="color:${state.blackoutShut ? '#86efac' : '#fde047'};">${state.blackoutShut ? 'CURTAIN SEALED ✓' : 'LIGHT LEAKING!'}</strong></span>
      `;
    }
    if (state.step === 'beat3') {
      return `
        <span><strong>Village Grocer (1941)</strong> • Fair Shares &amp; Dig for Victory</span>
        <span class="ww2-caption-mid">Basket: <strong>${state.rationBasket.size}/4</strong> portions</span>
      `;
    }
    return `
      <span><strong>Bletchley Park Hut 8 &amp; Courtyard (1943–1945)</strong></span>
      <span class="ww2-caption-mid">Enigma steps cracked: <strong>${state.solvedCipherIds.size}/3</strong></span>
    `;
  }

  function renderRightSlotHTML() {
    if (state.step === 'beat0') return renderBeat0RightHTML();
    if (state.step === 'beat1') return renderBeat1RightHTML();
    if (state.step === 'beat2') return renderBeat2RightHTML();
    if (state.step === 'beat3') return renderBeat3RightHTML();
    if (state.step === 'beat4') return renderBeat4RightHTML();
    return '';
  }

  function syncHitZoneFoundClasses() {
    if (!shellEl) return;
    const foundLookup = {
      cov_engine: state.coverSpotsFound.has('engine'),
      cov_guard: state.coverSpotsFound.has('guard'),
      cov_suitcase: state.coverSpotsFound.has('suitcase'),
      cov_children: state.coverSpotsFound.has('children'),
      cov_warden: state.coverSpotsFound.has('warden'),
      b0_guard: state.stationExtrasFound.has('guard'),
      b0_carriage: state.stationExtrasFound.has('carriage'),
      pack_gasmask: state.packedItems.has('gasmask'),
      pack_clothes_wash: state.packedItems.has('clothes_wash'),
      pack_sandwiches: state.packedItems.has('sandwiches'),
      pack_teddy: state.packedItems.has('teddy'),
      pack_gramophone: state.gramophoneTried,
      b1_horse: state.billetSpotsFound.has('horse'),
      b1_farmer: state.billetSpotsFound.has('farmer'),
      b1_orchard: state.billetSpotsFound.has('orchard'),
      b1_lotte: state.billetSpotsFound.has('lotte'),
      b1_case: state.billetSpotsFound.has('lotte_case'),
      b2_tape: state.blitzChecks.has('tape'),
      b2_blackout: state.blitzChecks.has('blackout'),
      b2_stirrup: state.blitzChecks.has('stirrup'),
      b2_anderson: state.blitzChecks.has('anderson'),
      b3_book: state.rationExtrasFound.has('book'),
      b3_grocer: state.rationExtrasFound.has('grocer'),
      b3_wireless: state.rationExtrasFound.has('wireless'),
      rat_egg: state.rationBasket.has('egg'),
      rat_butter_bacon: state.rationBasket.has('butter_bacon'),
      rat_sugar_tea: state.rationBasket.has('sugar_tea'),
      rat_woolton_veg: state.rationBasket.has('woolton_veg'),
      b4_bombe: state.bletchleySpotsFound.has('bombe'),
      b4_wren: state.bletchleySpotsFound.has('wren'),
      b4_cipher: state.bletchleySpotsFound.has('cipher'),
      b4_veday_door: state.bletchleySpotsFound.has('veday_door'),
    };

    shellEl.querySelectorAll('[data-hz-key]').forEach((btn) => {
      const k = btn.getAttribute('data-hz-key');
      btn.classList.toggle('is-found', Boolean(foundLookup[k]));
    });
  }

  function mountSceneFxIfNeeded(sig) {
    const fxStage = shellEl?.querySelector('#ww2-fx-stage');
    if (!fxStage) return;
    let preset = 'cover';
    if (sig === 'beat0:pack') preset = 'station';
    else if (sig === 'beat1') preset = 'countryside';
    else if (sig === 'beat2') preset = 'blitz_shelter';
    else if (sig === 'beat3') preset = 'kitchen_ration';
    else if (sig === 'beat4') preset = 'bletchley_veday';
    else if (sig === 'beat5') preset = 'veday_banner';

    activeFx = mountWw2HomeFrontFX(fxStage, preset, () => ({
      blackoutShut: state.blackoutShut,
    }));
  }

  function updateLab(scrollToTop = false) {
    if (unmounted || !shellEl) return;

    shellEl.classList.toggle('ww2-is-fullscreen', state.isFullscreen);

    if (!data) {
      shellEl.querySelector('#ww2-stage-slot').innerHTML = `
        <div style="padding:48px 20px;text-align:center;color:#fde68a;font-weight:800;">
          🚂 Loading 1939–1945 Home Front Storybook...
        </div>
      `;
      return;
    }

    const doMutate = () => {
      const brandSlot = shellEl.querySelector('#ww2-brandbar-slot');
      if (brandSlot) brandSlot.innerHTML = renderWw2BrandBarHTML();
      const topSlot = shellEl.querySelector('#ww2-topbar-slot');
      if (topSlot) topSlot.innerHTML = renderTopBarInnerHTML();

      const nextSig = getSceneSignature();
      const stageSlot = shellEl.querySelector('#ww2-stage-slot');

      if (nextSig !== mountedSceneSignature) {
        destroyFx();
        mountedSceneSignature = nextSig;
        if (stageSlot) stageSlot.innerHTML = renderStageSceneHTML(nextSig);
        mountSceneFxIfNeeded(nextSig);
      } else {
        const speechSlot = shellEl.querySelector('#ww2-speech-slot');
        if (speechSlot) speechSlot.innerHTML = renderSpeechInnerHTML();

        const coverQuoteSlot = shellEl.querySelector('#ww2-cover-quote-slot');
        if (coverQuoteSlot) coverQuoteSlot.innerHTML = renderCoverQuoteInnerHTML();

        const coverCastSlot = shellEl.querySelector('#ww2-cover-cast-slot');
        if (coverCastSlot) coverCastSlot.innerHTML = renderCoverCastChipsHTML();

        const svgStageSlot = shellEl.querySelector('#ww2-svg-stage-slot');
        if (svgStageSlot) {
          if (nextSig === 'beat0:pack') {
            svgStageSlot.innerHTML = renderPlatformEvidenceDeskHTML({
              packedItems: state.packedItems,
              stationExtrasFound: state.stationExtrasFound,
            });
          } else if (nextSig === 'beat1') {
            svgStageSlot.innerHTML = renderCountryBilletDeskHTML({
              billetSpotsFound: state.billetSpotsFound,
              activePlateIdx: state.deskPlateIdx.beat1,
            });
          } else if (nextSig === 'beat2') {
            svgStageSlot.innerHTML = renderBlitzEvidenceDeskHTML({
              blitzChecks: state.blitzChecks,
              blackoutShut: state.blackoutShut,
              activePlateIdx: state.deskPlateIdx.beat2,
            });
          } else if (nextSig === 'beat3') {
            svgStageSlot.innerHTML = renderRationEvidenceDeskHTML({
              rationBasket: state.rationBasket,
              rationExtrasFound: state.rationExtrasFound,
              activePlateIdx: state.deskPlateIdx.beat3,
            });
          } else if (nextSig === 'beat4') {
            svgStageSlot.innerHTML = renderBletchleyEvidenceDeskHTML({
              bletchleySpotsFound: state.bletchleySpotsFound,
              solvedCount: state.solvedCipherIds.size,
              activePlateIdx: state.deskPlateIdx.beat4,
            });
          }
        }

        const b0SubtabSlot = shellEl.querySelector('#ww2-b0-subtab-slot');
        if (b0SubtabSlot) b0SubtabSlot.innerHTML = renderBeat0SubtabInnerHTML();

        const mapSlot = shellEl.querySelector('#ww2-map-slot');
        if (mapSlot) {
          mapSlot.innerHTML = renderUkHomeFrontMapSVG({
            routes: data.evacuationRoutes,
            selectedRouteId: state.selectedRouteId,
            visitedRoutes: state.visitedRoutes,
            svgUid: instanceSvgUid,
          });
        }

        const rightSlot = shellEl.querySelector('#ww2-right-slot');
        if (rightSlot) rightSlot.innerHTML = renderRightSlotHTML();

        const hintSlot = shellEl.querySelector('#ww2-hint-slot');
        if (hintSlot) hintSlot.innerHTML = renderHintSlotInnerHTML();

        const captionSlot = shellEl.querySelector('#ww2-caption-slot');
        if (captionSlot) captionSlot.innerHTML = renderCaptionInnerHTML();

        const debriefSlot = shellEl.querySelector('#ww2-debrief-slot');
        if (debriefSlot) debriefSlot.innerHTML = renderDebriefInnerHTML();

        const beat5Slot = shellEl.querySelector('#ww2-beat5-slot');
        if (beat5Slot) beat5Slot.innerHTML = renderBeat5InnerHTML();

        syncHitZoneFoundClasses();
      }
    };

    if (scrollToTop) {
      doMutate();
      scrollLock.scrollToTopOnStepChange(state.isFullscreen);
    } else {
      scrollLock.preserve(doMutate);
    }
  }

  // Mount persistent `.ww2-shell` ONCE
  stageEl.innerHTML = `
    <div class="ww2-shell ${state.isFullscreen ? 'ww2-is-fullscreen' : ''}">
      <div id="ww2-brandbar-slot"></div>
      <div class="ww2-topbar" id="ww2-topbar-slot"></div>
      <div id="ww2-stage-slot"></div>
    </div>
  `;
  shellEl = stageEl.querySelector('.ww2-shell');
  audio.bindHost(shellEl);
  cinemaVoice.bindHost(shellEl);
  scrollLock.bindShellPointerGuards(shellEl);

  bindEscapeA11yDelegation(shellEl, {
    onToggleBda: (next) => {
      state.bdaMode = next;
    },
    onToggleLineFocus: (next) => {
      state.lineFocus = next;
    },
    onToggleTimer: (nextHidden) => {
      state.timerHidden = nextHidden;
      pacingTimer.setHidden(nextHidden);
      const clockSlot = shellEl.querySelector('#ww2-clock-slot');
      if (clockSlot) clockSlot.innerHTML = renderClockSlotInnerHTML();
    },
  });
  state.bdaMode = shellEl.classList.contains('hh-er-bda-mode');
  state.lineFocus = shellEl.classList.contains('hh-er-line-focus');
  state.timerHidden = pacingTimer.getSnapshot().hidden;

  bindAutomatedSelfDebrief(shellEl, {
    onSubmitColdTransfer: ({ responseText, selectedChoice }) => {
      state.debriefResponse = responseText;
      state.debriefChoice = selectedChoice;
      state.debriefSubmitted = true;
      saveSession();
      updateDebriefSlotOnly();
    },
    onToggleSelfCheck: (idx, checked) => {
      if (idx >= 0 && idx < 2) {
        state.debriefSelfChecks[idx] = checked;
        saveSession();
      }
    },
    buildRevisionCardText: () =>
      [
        'HistoryStep — Home Front Revision Card (1939–1945)',
        '• 1 Sept 1939: Operation Pied Piper moved 1.5 million people in 3 days.',
        '• Dec 1938 – Sept 1939: Nearly 10,000 Kindertransport child refugees arrived alone.',
        '• 7 Sept 1940 (Black Saturday): The Blitz began; over 2 million Anderson shelters issued.',
        '• Jan 1940 – July 1954: Ration books shared scarce food (1 egg, 2 oz butter, 4 oz bacon, 8 oz sugar).',
        '• Bletchley Park: Polish codebreakers, Alan Turing & Bombe machine; ~75% (7,500) of 10,000 staff were women.',
        '• 8 May 1945 (VE Day): Joy mixed with sorrow — remembering over 380,000 forces & 67,000 civilians killed.',
        state.debriefChoice || state.debriefResponse
          ? `My takeaway: ${[state.debriefChoice, state.debriefResponse].filter(Boolean).join(' — ')}`
          : '',
        isVerificationPhraseUnlocked() ? `Verification Phrase: ${WW2_VERIFICATION_PHRASE}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
  });

  hintPollInterval = setInterval(() => {
    if (unmounted || !shellEl || !WW2_HINT_CONFIG[state.step] || isStepTrulyComplete(state.step)) {
      return;
    }
    const snap = hintCtrl.getStageState(state.step);
    if (snap.nextTier && !snap.canRevealNext) {
      updateHintSlotOnly();
    } else if (snap.nextTier && snap.canRevealNext) {
      const btn = shellEl.querySelector('#ww2-hint-slot [data-hh-hint-reveal]');
      if (!btn) updateHintSlotOnly();
    }
  }, 1000);

  let hostDisconnectObserver = null;
  const teardownLab = () => {
    if (unmounted) return;
    unmounted = true;
    doorPush.destroy();
    clearCinemaTimer();
    if (hostDisconnectObserver) {
      hostDisconnectObserver.disconnect();
      hostDisconnectObserver = null;
    }
    if (shimmerTimeout) clearTimeout(shimmerTimeout);
    if (resetArmTimeout) clearTimeout(resetArmTimeout);
    if (hintPollInterval) {
      clearInterval(hintPollInterval);
      hintPollInterval = null;
    }
    pacingTimer.destroy();
    diagCooldown.destroy();
    ambience.destroy();
    scrollLock.dispose();
    fsController.dispose();
    destroyFx();
    cinemaVoice.destroy();
    audio.destroy();
  };

  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined' && document.body) {
    hostDisconnectObserver = new MutationObserver(() => {
      if (shellEl && !shellEl.isConnected) {
        teardownLab();
      }
    });
    hostDisconnectObserver.observe(document.body, { childList: true, subtree: true });
  }

  // Unlock & start 1940s background soundtrack on first pointer/keyboard gesture anywhere inside the lab
  shellEl.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.target.closest('#ww2-mute-btn')) {
        audio.wake(resolveMusicModeForState());
        ambience.unlock();
      }
    },
    { passive: true },
  );
  shellEl.addEventListener('keydown', (e) => {
    if (!e.target.closest('#ww2-mute-btn')) {
      audio.wake(resolveMusicModeForState());
    }
  });

  shellEl.addEventListener('change', (e) => {
    const sel = e.target.closest('#ww2-mobile-step-select');
    if (sel && sel.value) {
      setStep(sel.value);
    }
  });

  shellEl.addEventListener('dragstart', (e) => {
    const toolEl = e.target.closest('[data-blitz-tool]');
    if (!toolEl) return;
    const tid = toolEl.getAttribute('data-blitz-tool');
    if (tid && e.dataTransfer) {
      e.dataTransfer.setData('text/plain', tid);
      e.dataTransfer.effectAllowed = 'move';
    }
    state.selectedBlitzTool = tid || '';
  });

  shellEl.addEventListener('dragover', (e) => {
    if (e.target.closest('[data-blitz-hazard]')) {
      e.preventDefault();
    }
  });

  shellEl.addEventListener('drop', (e) => {
    const hazEl = e.target.closest('[data-blitz-hazard]');
    if (!hazEl || !data) return;
    e.preventDefault();
    const hId = hazEl.getAttribute('data-blitz-hazard');
    const tid = e.dataTransfer?.getData('text/plain') || state.selectedBlitzTool;
    if (!hId || !tid || state.blitzChecks.has(hId)) return;
    if (tid === hId) {
      applyBlitzMatch(hId);
    } else {
      state.selectedBlitzTool = tid;
      state.blitzBoardNote = 'Not a match for that hazard — check the ARP tool job and try another slot!';
      audio.softWarn();
      updateLab(false);
    }
  });

  shellEl.addEventListener('click', (e) => {
    if (!data) return;

    // Extra Time toggle inside soft pacing clock pill
    if (e.target.closest('[data-hh-timer-extra]')) {
      pacingTimer.toggleExtraTime();
      return;
    }

    // 3-Tier Non-Punitive NPC Hint Ladder reveal
    const hintRevealBtn = e.target.closest('[data-hh-hint-reveal]');
    if (hintRevealBtn) {
      const sId = hintRevealBtn.getAttribute('data-hh-hint-reveal');
      if (sId && WW2_HINT_CONFIG[sId]) {
        audio.suitcaseClick();
        hintCtrl.revealNextTier(sId);
        saveSession();
      }
      return;
    }

    // Tier 3 Guided Unlock Bypass (zero penalties, no deadlocks across beat0–beat4)
    const guidedBtn = e.target.closest('[data-hh-guided-unlock]');
    if (guidedBtn) {
      const sId = guidedBtn.getAttribute('data-hh-guided-unlock');
      if (!sId || !WW2_HINT_CONFIG[sId]) return;
      diagCooldown.reset();
      if (sId === 'beat0') {
        ['gasmask', 'clothes_wash', 'sandwiches', 'teddy'].forEach((id) => state.packedItems.add(id));
        state.visitedRoutes.add('london');
        state.visitedRoutes.add('midlands');
        state.b0MapVisited = true;
        state.beat0Tab = 'map';
        say(
          'guard',
          'Museum Archivist • Guided Unlock Complete',
          'You confirmed the 4 official suitcase items and 2 UK evacuation routes. Lock #1 is open whenever you are ready.',
        );
      } else if (sId === 'beat1') {
        state.kinderQ1 = 'refugee';
        state.kinderQ2 = 'phoney';
        say(
          'lotte',
          'Museum Archivist • Guided Unlock Complete',
          'You linked the Kindertransport rescue trains and the quiet Phoney War winter. Stage 2 is complete.',
        );
      } else if (sId === 'beat2') {
        ['blackout', 'tape', 'stirrup', 'anderson'].forEach((id) => state.blitzChecks.add(id));
        state.blackoutShut = true;
        state.morrisonAnswer = 'morrison';
        syncMusicMode();
        say(
          'warden',
          'Museum Archivist • Guided Unlock Complete',
          'Blackout, window tape, stirrup-pump, Anderson shelter, and indoor Morrison shelter confirmed. Lock #2 is open.',
        );
      } else if (sId === 'beat3') {
        RATION_COUNTER_PARCELS.forEach((p) => state.rationBasket.add(p.id));
        state.unrationedQuiz = 'veg';
        state.rationDials = [1, 2, 4, 8];
        state.rationVaultUnlocked = true;
        say(
          'grocer',
          'Museum Archivist • Guided Unlock Complete',
          'All five parcels sorted and the 1–2–4–8 weekly adult shares confirmed. Lock #3 is open.',
        );
      } else if (sId === 'beat4') {
        state.rotors = ['B', 'R', 'K'];
        state.rotorsRewarded = true;
        data.bletchleyClues.forEach((c) => state.solvedCipherIds.add(c.id));
        state.cipherStepIdx = data.bletchleyClues.length - 1;
        syncMusicMode();
        say(
          'wren',
          'Museum Archivist • Guided Unlock Complete',
          'Weather crib matched (B–R–K), Bombe unlocked, and the ~30-year secrecy confirmed. Lock #4 is open.',
        );
      }
      hintCtrl.markSolved(sId);
      audio.chimeSuccess();
      saveSession();
      updateLab(false);
      return;
    }

    // Replay current voice clip
    if (e.target.closest('[data-replay-vo]')) {
      if (state.lastVoClipId) audio.playVoice(state.lastVoClipId);
      return;
    }

    // Print Certificate
    if (e.target.closest('#ww2-print-cert-btn')) {
      openPrintableCertificate();
      return;
    }

    // Toggle Source A / Source B plate on single museum frame
    const plateTab = e.target.closest('[data-desk-plate]');
    if (plateTab) {
      const key = plateTab.getAttribute('data-desk-key');
      const idx = Number(plateTab.getAttribute('data-desk-plate')) || 0;
      if (key && Object.prototype.hasOwnProperty.call(state.deskPlateIdx, key)) {
        state.deskPlateIdx[key] = idx;
        audio.suitcaseClick();
        updateLab(false);
      }
      return;
    }

    // Expand/collapse completed Step 1 review list
    const revBtn = e.target.closest('[data-toggle-review]');
    if (revBtn) {
      const key = revBtn.getAttribute('data-toggle-review');
      if (key && Object.prototype.hasOwnProperty.call(state.reviewStep1Open, key)) {
        state.reviewStep1Open[key] = !state.reviewStep1Open[key];
        audio.suitcaseClick();
        updateLab(false);
      }
      return;
    }

    if (e.target.closest('[data-hh-cancel-push]')) {
      doorPush.cancel();
      updateLab(false);
      return;
    }

    // 1. Step navigation
    const stepBtn = e.target.closest('[data-step-jump]');
    if (stepBtn) {
      const target = stepBtn.getAttribute('data-step-jump');
      if (target) {
        audio.suitcaseClick();
        setStep(target);
      }
      return;
    }

    if (e.target.closest('#ww2-cinema-replay-vo')) {
      const kind = state.step === 'epilogue' ? 'epilogue' : 'prologue';
      const idx = kind === 'epilogue' ? state.epilogueIdx : state.prologueIdx;
      playWw2CinemaClip(kind, idx);
      return;
    }

    if (e.target.closest('#ww2-start-cinema-btn')) {
      state.prologueIdx = 0;
      setStep('prologue');
      return;
    }

    if (e.target.closest('#ww2-prologue-next')) {
      if (state.prologueIdx < WW2_PROLOGUE_SLIDES.length - 1) {
        state.prologueIdx += 1;
        audio.suitcaseClick();
        updateLab(false);
        playWw2CinemaClip('prologue', state.prologueIdx);
      }
      return;
    }

    const ww2ProDot = e.target.closest('[data-ww2-prologue-idx]');
    if (ww2ProDot) {
      state.prologueIdx = Number(ww2ProDot.getAttribute('data-ww2-prologue-idx')) || 0;
      updateLab(false);
      playWw2CinemaClip('prologue', state.prologueIdx);
      return;
    }

    if (e.target.closest('#ww2-watch-ending-btn')) {
      state.epilogueIdx = 0;
      setStep('epilogue');
      return;
    }

    if (e.target.closest('#ww2-epilogue-next')) {
      if (state.epilogueIdx < WW2_EPILOGUE_SLIDES.length - 1) {
        state.epilogueIdx += 1;
        audio.chimeSuccess();
        updateLab(false);
        playWw2CinemaClip('epilogue', state.epilogueIdx);
      }
      return;
    }

    const ww2EpDot = e.target.closest('[data-ww2-epilogue-idx]');
    if (ww2EpDot) {
      state.epilogueIdx = Number(ww2EpDot.getAttribute('data-ww2-epilogue-idx')) || 0;
      updateLab(false);
      playWw2CinemaClip('epilogue', state.epilogueIdx);
      return;
    }

    if (e.target.closest('[data-enter-beat0], #ww2-start-btn')) {
      cinemaVoice.stop();
      audio.setCinemaDuck(false);
      audio.trainWhistle();
      setStep('beat0');
      return;
    }

    if (e.target.closest('#ww2-mute-btn')) {
      const nowMuted = audio.toggleMute();
      cinemaVoice.setMuted(nowMuted);
      ambience.setMuted(nowMuted);
      if (nowMuted) ambience.setDucked(false);
      else ambience.setScene(SCENE_BY_STEP[state.step] ?? null);
      updateLab(false);
      return;
    }

    // 2-Tap Reset Safeguard
    if (e.target.closest('#ww2-reset-btn')) {
      if (!state.resetArmed) {
        state.resetArmed = true;
        audio.softWarn();
        if (resetArmTimeout) clearTimeout(resetArmTimeout);
        resetArmTimeout = setTimeout(() => {
          if (unmounted) return;
          state.resetArmed = false;
          updateLab(false);
        }, 3500);
        updateLab(false);
      } else {
        if (resetArmTimeout) clearTimeout(resetArmTimeout);
        resetAdventure();
      }
      return;
    }

    if (e.target.closest('#ww2-fs-btn')) {
      state.isFullscreen = !state.isFullscreen;
      if (state.isFullscreen) fsController.requestFs();
      else fsController.exitFs();
      ctx.onFullscreenChange?.(state.isFullscreen);
      updateLab(false);
      return;
    }

    if (e.target.closest('#ww2-close-modal-btn')) {
      ctx.onCloseModal?.();
      return;
    }

    // 2. Cover hotspots (5/5 uniquely voiced!)
    const covSpot = e.target.closest('[data-cover-spot]');
    if (covSpot) {
      const spot = covSpot.getAttribute('data-cover-spot');
      if (!state.coverSpotsFound.has(spot)) {
        state.coverSpotsFound.add(spot);
        addPoints(5);
      }
      if (spot === 'engine') {
        audio.trainWhistle();
        activeFx?.burst(15, 42, 'gold');
        say(
          'guard',
          'Historian Note • Operation Pied Piper',
          'In just three days of September 1939, special steam trains carried 1.5 million children, mothers, and teachers out of target cities!',
          'cover_engine_steam',
        );
      } else if (spot === 'guard') {
        audio.trainWhistle();
        activeFx?.burst(35, 55, 'gold');
        say(
          'guard',
          'Mr Higgins • Station Guard',
          'All aboard the Operation Pied Piper special! Hold your little brother’s hand tight, keep your suitcase close, and wave bravely!',
          'cover_guard_whistle',
        );
      } else if (spot === 'suitcase') {
        audio.suitcaseClick();
        activeFx?.burst(52, 82, 'gold');
        say(
          'clara',
          'Clara • Our Packed Leather Suitcase',
          'Inside our battered brown suitcase we’ve tucked clean woollen socks, a bar of soap, and a stamped postcard ready to send Mum our safe village address!',
          'cover_arthur_suitcase',
        );
      } else if (spot === 'children') {
        audio.suitcaseClick();
        activeFx?.burst(63, 65, 'gold');
        say(
          'clara',
          'Clara & Arthur • 1939 Evacuees',
          '1 September 1939! Mum pinned brown labels to our coats, handed us our gas-mask boxes, and walked us to Platform Four.',
          'cover_clara_welcome',
        );
      } else if (spot === 'warden') {
        audio.suitcaseClick();
        activeFx?.burst(84, 52, 'gold');
        say(
          'warden',
          'ARP Warden Miller • Home Front Watch',
          'Those silver searchlights will watch over the city skies tonight while your steam train carries you safely to the countryside.',
          'cover_warden_lantern',
        );
      }
      saveSession();
      updateLab(false);
      return;
    }

    // 3. Stage 1 (Beat 0): Suitcase Packing & 7-Region UK Map
    const b0Switch = e.target.closest('[data-b0-switch]');
    if (b0Switch) {
      const nextTab = b0Switch.getAttribute('data-b0-switch');
      state.beat0Tab = nextTab;
      syncMusicMode();
      if (nextTab === 'map') {
        state.b0MapVisited = true;
        audio.trainWhistle();
        say(
          'guard',
          '1939 All-UK Evacuation Atlas',
          'Evacuation happened right across the UK! Tap London, the Midlands, Liverpool, Glasgow, Tyneside, Belfast, or the South Coast.',
          'beat0_uk_map_intro',
        );
      }
      saveSession();
      updateLab(false);
      return;
    }

    const b0Extra = e.target.closest('[data-b0-extra]');
    if (b0Extra) {
      const k = b0Extra.getAttribute('data-b0-extra');
      if (!state.stationExtrasFound.has(k)) {
        state.stationExtrasFound.add(k);
        addPoints(5);
      }
      if (k === 'guard') {
        audio.trainWhistle();
        activeFx?.burst(15, 48, 'gold');
        say(
          'guard',
          'Mr Higgins • Station Guard',
          'Pack the four items from the official Ministry list before I blow my brass whistle—and leave heavy furniture behind!',
          'beat0_guard_suitcase',
        );
      } else {
        audio.suitcaseClick();
        activeFx?.burst(46, 45, 'gold');
        say(
          'clara',
          'Clara • Carriage Window',
          'Whole school classes travelled together with their teachers, waving bravely without knowing which village family would choose them!',
          'beat0_carriage_wave',
        );
      }
      saveSession();
      updateLab(false);
      return;
    }

    const packBtn = e.target.closest('[data-pack-item]');
    if (packBtn) {
      const itemId = packBtn.getAttribute('data-pack-item');
      const item = data.suitcaseItems.find((x) => x.id === itemId);
      if (!item) return;

      if (!item.isOfficial) {
        if (diagCooldown.isCoolingDown()) return;
        state.gramophoneTried = true;
        audio.softWarn();
        activeFx?.burst(88, 76, 'gold');
        triggerGentleCooldown(
          'beat0',
          'Too heavy to carry! Ten-year-olds had to carry their own bags from the train to the village billeting hall.',
          'Remember children had to carry their own suitcase alone.',
        );
        say(
          'guard',
          'Mr Higgins • Too Heavy!',
          'Too heavy to carry! A brass gramophone could not be carried to the village Billeting Hall—every ten-year-old had to carry their own suitcase.',
          'beat0_gramophone_heavy',
        );
      } else {
        diagCooldown.reset();
        const wasNew = !state.packedItems.has(item.id);
        state.packedItems.add(item.id);
        if (wasNew) addPoints(10);
        audio.suitcaseClick();
        activeFx?.burst(64, 76, 'green');

        const itemVoMap = {
          gasmask: 'beat0_gasmask_packed',
          clothes_wash: 'beat0_clothes_packed',
          sandwiches: 'beat0_sandwiches_packed',
          teddy: 'beat0_teddy_packed',
        };

        if (state.packedItems.size >= 4 && wasNew) {
          audio.chimeSuccess();
          say(
            'clara',
            'Clara • Suitcase Packed (4/4)!',
            'All four official Ministry items packed! Now tap Step 2 of 2: UK Evacuation Map to trace steam trains right across Britain!',
            'beat0_suitcase_ready',
          );
        } else {
          say('clara', `Packed: ${item.label}`, item.note, itemVoMap[item.id] || null);
        }
        syncHintCompletion('beat0');
      }
      saveSession();
      updateLab(false);
      return;
    }

    const routeNode = e.target.closest('[data-route-id], [data-route-btn]');
    if (routeNode) {
      const rId = routeNode.getAttribute('data-route-id') || routeNode.getAttribute('data-route-btn');
      const route = data.evacuationRoutes.find((r) => r.id === rId);
      if (route) {
        if (!state.visitedRoutes.has(rId)) {
          state.visitedRoutes.add(rId);
          addPoints(8);
        }
        state.selectedRouteId = rId;
        audio.trainWhistle();
        say(
          'guard',
          `${route.city} ➔ ${route.destName}`,
          `${route.evacuees.toUpperCase()}: ${route.receptionNote}`,
        );
        syncHintCompletion('beat0');
        saveSession();
        updateLab(false);
      }
      return;
    }

    // 4. Stage 2 (Beat 1): Country Billet & Kindertransport (5/5 uniquely voiced!)
    const billetSpot = e.target.closest('[data-billet-spot]');
    if (billetSpot) {
      const s = billetSpot.getAttribute('data-billet-spot');
      if (!state.billetSpotsFound.has(s)) {
        state.billetSpotsFound.add(s);
        addPoints(6);
      }
      audio.suitcaseClick();
      if (s === 'horse') {
        activeFx?.burst(16, 36, 'gold');
        say(
          'farmer',
          'Mr Oakley • Captain the Shire Horse',
          'Steady there, old Captain! Many city youngsters stepping off the train had never seen a real Shire horse, cow, or laying hen in their lives!',
          'beat1_horse_captain',
        );
      } else if (s === 'farmer') {
        activeFx?.burst(34, 46, 'gold');
        say(
          'farmer',
          'Mr Oakley • Meadowbrook Farm',
          'Welcome to Meadowbrook Farm! Mind old Captain the Shire horse—he loves a crisp orchard apple, and Mrs Oakley has warm bread waiting indoors.',
          'beat1_farmer_welcome',
        );
      } else if (s === 'lotte') {
        activeFx?.burst(78, 60, 'gold');
        say(
          'lotte',
          'Lotte (Age 10) • Kindertransport Refugee from Prague',
          'Lotte escaped Nazi-occupied Prague on a Kindertransport train. Nearly 10,000 unaccompanied children found safety in British foster homes.',
          'beat1_lotte_story',
        );
      } else if (s === 'lotte_case') {
        activeFx?.burst(64, 80, 'gold');
        say(
          'clara',
          'Clara • Two Very Different Suitcases',
          'I can post a letter home to Mum and Dad tonight—whereas Lotte holds one precious photograph of her parents behind closed borders.',
          'beat1_lotte_photo',
        );
      } else {
        activeFx?.burst(65, 34, 'green');
        say(
          'farmer',
          'Mr Oakley • Orchard Harvest',
          'With young farmhands away in uniform, evacuees pitched right in—picking orchard apples, collecting warm eggs, and bringing in the harvest!',
          'beat1_orchard_harvest',
        );
      }
      saveSession();
      updateLab(false);
      return;
    }

    const kQ1 = e.target.closest('[data-kinder-q1]');
    if (kQ1) {
      if (diagCooldown.isCoolingDown()) return;
      const v = kQ1.getAttribute('data-kinder-q1');
      if (v === 'refugee') {
        diagCooldown.reset();
        if (state.kinderQ1 !== 'refugee') addPoints(15);
        state.kinderQ1 = 'refugee';
        audio.chimeSuccess();
        say(
          'lotte',
          'Historian Check • The Kindertransport (1938–1939)',
          'Spot-on. Operation Pied Piper moved children inside Britain away from bombs, whereas the Kindertransport rescued Jewish children from Nazi persecution.',
          'beat1_lotte_story',
        );
        syncHintCompletion('beat1');
      } else {
        state.kinderQ1 = 'holiday';
        audio.softWarn();
        triggerGentleCooldown(
          'beat1',
          'Check Source B: Kindertransport children fled Nazi danger alone without parents—not on a school trip.',
          'Kindertransport refugees were not on a school trip.',
        );
        say(
          'lotte',
          'Think Carefully...',
          'Remember: Kindertransport children were refugees escaping persecution in Germany, Austria, and Czechoslovakia—not on a school trip.',
        );
      }
      saveSession();
      updateLab(false);
      return;
    }

    const kQ2 = e.target.closest('[data-kinder-q2]');
    if (kQ2) {
      if (diagCooldown.isCoolingDown()) return;
      const v = kQ2.getAttribute('data-kinder-q2');
      if (v === 'phoney') {
        diagCooldown.reset();
        if (state.kinderQ2 !== 'phoney') addPoints(15);
        state.kinderQ2 = 'phoney';
        audio.chimeSuccess();
        say(
          'farmer',
          'Mr Oakley • The Phoney War (Autumn 1939 – Spring 1940)',
          'Exactly right! Few bombs fell on British cities during the first winter, so thousands drifted home—until the Blitz began in September 1940!',
        );
        syncHintCompletion('beat1');
      } else {
        state.kinderQ2 = 'stayed6';
        audio.softWarn();
        triggerGentleCooldown(
          'beat1',
          'Remember: The Blitz bombed British cities heavily from September 1940! Few bombs fell in winter 1939, which people called the Phoney War.',
          'British cities were bombed during the Blitz—the quiet winter of 1939 was the Phoney War.',
        );
        say('farmer', 'Not Quite!', 'British cities were heavily bombed during the Blitz from September 1940—try the Phoney War answer!');
      }
      saveSession();
      updateLab(false);
      return;
    }

    // 5. Stage 3 (Beat 2): Blitz Night & Anderson Shelter Cutaway (4/4 voiced!)
    // Beat 3: 4-Dial Weekly Ration Weight Lock (1 Egg, 2oz Butter, 4oz Bacon, 8oz Sugar)
    const rDialBtn = e.target.closest('[data-ration-dial]');
    if (rDialBtn && !state.rationVaultUnlocked) {
      const idx = Number(rDialBtn.getAttribute('data-ration-dial'));
      const dir = Number(rDialBtn.getAttribute('data-ration-dir'));
      if (idx >= 0 && idx <= 3) {
        const nextVal = Math.max(1, Math.min(12, state.rationDials[idx] + dir));
        state.rationDials[idx] = nextVal;
        audio.suitcaseClick();
        saveSession();
        updateLab(false);
      }
      return;
    }

    if (e.target.closest('#ww2-test-ration-vault-btn')) {
      if (diagCooldown.isCoolingDown() || state.rationBasket.size < RATION_COUNTER_PARCELS.length) return;
      if (areRationDialsCorrect()) {
        diagCooldown.reset();
        state.rationVaultUnlocked = true;
        addPoints(20);
        audio.chimeSuccess();
        say(
          'grocer',
          'Mrs Wilkins • Lock #3 Cracked (1–2–4–8)!',
          'Brilliant! 1 fresh egg, 2 oz butter, 4 oz bacon, and 8 oz sugar per week—Lock #3 is open and Bletchley Park awaits!',
        );
        syncHintCompletion('beat3');
      } else {
        audio.buzzerWrong();
        triggerGentleCooldown(
          'beat3',
          'Not quite! Check Source A on the left to match the four weekly adult food weights (Eggs, Butter, Bacon, Sugar).',
          'Match the four adult weekly ration weights on Source A.',
        );
        say(
          'grocer',
          'Mrs Wilkins • Check Your Weekly Weights!',
          'Not quite! Tap the food cards above to check the real 1941 adult weekly limits: Eggs, Butter, Bacon, and Sugar!',
        );
      }
      saveSession();
      updateLab(false);
      return;
    }

    const blitzToolBtn = e.target.closest('[data-blitz-tool]');
    if (blitzToolBtn) {
      const tid = blitzToolBtn.getAttribute('data-blitz-tool');
      if (!tid || state.blitzChecks.has(tid)) return;
      if (state.selectedBlitzHazard) {
        if (state.selectedBlitzHazard === tid) {
          applyBlitzMatch(tid);
        } else {
          state.selectedBlitzTool = tid;
          state.blitzBoardNote = 'That tool fits a different hazard — tap the matching hazard below!';
          audio.softWarn();
          updateLab(false);
        }
      } else {
        state.selectedBlitzTool = state.selectedBlitzTool === tid ? '' : tid;
        state.blitzBoardNote = '';
        audio.suitcaseClick();
        updateLab(false);
      }
      return;
    }

    const blitzHazardBtn = e.target.closest('[data-blitz-hazard]');
    if (blitzHazardBtn) {
      const hid = blitzHazardBtn.getAttribute('data-blitz-hazard');
      if (!hid || state.blitzChecks.has(hid)) return;
      if (state.selectedBlitzTool) {
        if (state.selectedBlitzTool === hid) {
          applyBlitzMatch(hid);
        } else {
          state.selectedBlitzHazard = hid;
          state.blitzBoardNote = 'Not quite the right tool for that hazard — pick another ARP tool above!';
          audio.softWarn();
          updateLab(false);
        }
      } else {
        state.selectedBlitzHazard = state.selectedBlitzHazard === hid ? '' : hid;
        state.blitzBoardNote = '';
        audio.suitcaseClick();
        updateLab(false);
      }
      return;
    }

    const blitzBtn = e.target.closest('[data-blitz-check]');
    if (blitzBtn) {
      const checkId = blitzBtn.getAttribute('data-blitz-check');
      if (checkId) applyBlitzMatch(checkId);
      return;
    }

    const morBtn = e.target.closest('[data-morrison-opt]');
    if (morBtn) {
      if (diagCooldown.isCoolingDown()) return;
      const v = morBtn.getAttribute('data-morrison-opt');
      if (v === 'morrison') {
        diagCooldown.reset();
        if (state.morrisonAnswer !== 'morrison') addPoints(15);
        state.morrisonAnswer = 'morrison';
        audio.chimeSuccess();
        say(
          'mum',
          'Indoor Morrison Table Shelter (1941)',
          'Spot-on! Families without gardens used a heavy steel-topped Morrison cage in the living room—it doubled as a dinner table by day!',
        );
        syncHintCompletion('beat2');
      } else {
        state.morrisonAnswer = 'tent';
        audio.softWarn();
        triggerGentleCooldown(
          'beat2',
          'Never wait by glass windows during an air raid—flying glass was dangerous! Check Source B for how families in flats stayed safe.',
          'Glass windows were dangerous during bombings; flats used indoor Morrison shelters.',
        );
        say('warden', 'ARP Warden Miller', 'Step away from those glass windows! City flat-dwellers used indoor steel Morrison table-cages or Underground stations.');
      }
      saveSession();
      updateLab(false);
      return;
    }

    // 6. Stage 4 (Beat 3): 1941 Village Grocer & Ration Counter (7/7 voiced!)
    const b3Extra = e.target.closest('[data-b3-extra]');
    if (b3Extra) {
      const k = b3Extra.getAttribute('data-b3-extra');
      if (!state.rationExtrasFound.has(k)) {
        state.rationExtrasFound.add(k);
        addPoints(5);
      }
      audio.suitcaseClick();
      if (k === 'book' || k === 'grocer') {
        activeFx?.burst(32, 58, 'gold');
        say(
          'grocer',
          'Mrs Wilkins • Buff Ration Book',
          'Every man, woman, and child registered with a local shopkeeper! Coupons made sure wealthy shoppers couldn’t buy up all the scarce food.',
          'beat3_grocer_welcome',
        );
      } else {
        activeFx?.burst(89, 40, 'gold');
        say(
          'grocer',
          '1940s Kitchen Wireless • “The Kitchen Front”',
          'Every morning at 8:15 AM, families gathered round the wireless for The Kitchen Front to hear clever recipes like carrot fudge and eggless sponge!',
          'beat3_kitchen_wireless',
        );
      }
      saveSession();
      updateLab(false);
      return;
    }

    const ratPickBtn = e.target.closest('[data-ration-pick]');
    if (ratPickBtn) {
      const pid = ratPickBtn.getAttribute('data-ration-pick');
      if (pid && !state.rationBasket.has(pid)) {
        state.activeRationId = pid;
        state.rationTrayNote = '';
        audio.suitcaseClick();
        updateLab(false);
      }
      return;
    }

    const ratSortBtn = e.target.closest('[data-ration-sort]');
    if (ratSortBtn) {
      if (diagCooldown.isCoolingDown()) return;
      const tray = ratSortBtn.getAttribute('data-ration-sort');
      const parcel =
        RATION_COUNTER_PARCELS.find((p) => p.id === state.activeRationId && !state.rationBasket.has(p.id)) ||
        RATION_COUNTER_PARCELS.find((p) => !state.rationBasket.has(p.id));
      if (!parcel) return;
      if (tray === parcel.tray) {
        diagCooldown.reset();
        state.rationBasket.add(parcel.id);
        addPoints(10);
        state.rationTrayNote = `✓ ${parcel.fact}`;
        audio.rationScaleClink();
        activeFx?.burst(parcel.tray === 'free' ? 84 : 45, 76, 'green');
        say(parcel.tray === 'free' ? 'clara' : 'grocer', `Sorted: ${parcel.name}`, parcel.fact, parcel.voice);
        const nextParcel = RATION_COUNTER_PARCELS.find((p) => !state.rationBasket.has(p.id));
        if (nextParcel) {
          state.activeRationId = nextParcel.id;
        } else {
          state.unrationedQuiz = 'veg';
          state.deskPlateIdx.beat3 = 0;
        }
        syncHintCompletion('beat3');
      } else {
        state.rationTrayNote =
          parcel.tray === 'coupon'
            ? `Try the Coupon tray! ${parcel.name} arrived in scarce ships and needed coupons.`
            : `Try the Zero-Coupon Basket! ${parcel.name} was grown at home in Dig for Victory plots.`;
        audio.softWarn();
        triggerGentleCooldown(
          'beat3',
          state.rationTrayNote,
          `Mis-sorted ${parcel.name} between coupon-rationed imports and home-grown veg.`,
        );
      }
      saveSession();
      updateLab(false);
      return;
    }

    const ratBtn = e.target.closest('[data-ration-item]');
    if (ratBtn) {
      const id = ratBtn.getAttribute('data-ration-item');
      const item = data.rationItems.find((x) => x.id === id);
      if (!item) return;
      if (!state.rationBasket.has(id)) {
        state.rationBasket.add(id);
        addPoints(10);
      }
      audio.rationScaleClink();
      activeFx?.burst(id === 'woolton_veg' ? 84 : 45, 76, 'green');
      if (id === 'woolton_veg') {
        say('clara', `Unrationed: ${item.name}`, item.fact, 'beat3_woolton_pie');
      } else if (id === 'egg' || id === 'butter_bacon') {
        say('grocer', `Weighed: ${item.name}`, item.fact, 'beat3_egg_butter');
      } else {
        say('grocer', `Weighed: ${item.name}`, item.fact, 'beat3_sugar_tea');
      }
      if (state.rationBasket.size >= 4 && state.unrationedQuiz !== 'veg') {
        state.deskPlateIdx.beat3 = 1;
      }
      syncHintCompletion('beat3');
      saveSession();
      updateLab(false);
      return;
    }

    const ratQuiz = e.target.closest('[data-ration-quiz]');
    if (ratQuiz) {
      if (diagCooldown.isCoolingDown()) return;
      const v = ratQuiz.getAttribute('data-ration-quiz');
      if (v === 'veg') {
        diagCooldown.reset();
        if (state.unrationedQuiz !== 'veg') addPoints(15);
        state.unrationedQuiz = 'veg';
        audio.chimeSuccess();
        say(
          'clara',
          'Dig for Victory! (1941)',
          'Spot-on! School playing fields, railway embankments, and even the dry moat at the Tower of London were dug up to grow unrationed vegetables!',
          'beat3_woolton_pie',
        );
        syncHintCompletion('beat3');
      } else {
        state.unrationedQuiz = 'bacon';
        audio.softWarn();
        triggerGentleCooldown(
          'beat3',
          'Bread and potatoes were not banned! Check Source B: home-grown vegetables needed zero coupons in Dig for Victory plots.',
          'Bread and potatoes were never banned—British vegetables were grown at home.',
        );
        say('grocer', 'Mrs Wilkins Smiles!', 'Bread and potatoes were never banned! Families grew fresh vegetables at home so they needed zero coupons.');
      }
      saveSession();
      updateLab(false);
      return;
    }

    // 7. Stage 5 (Beat 4): Women at War & Bletchley Park 3-Rotor + Cipher Desk
    const rotorBtn = e.target.closest('[data-rotor-idx]');
    if (rotorBtn) {
      const rIdx = Number(rotorBtn.getAttribute('data-rotor-idx'));
      const dir = Number(rotorBtn.getAttribute('data-rotor-dir')) || 1;
      const wheel = ROTOR_WHEELS[rIdx];
      if (wheel) {
        const curPos = Math.max(0, wheel.indexOf(state.rotors[rIdx]));
        state.rotors[rIdx] = wheel[(curPos + dir + wheel.length) % wheel.length];
        audio.rotorClick();
        if (areRotorsLocked() && !state.rotorsRewarded) {
          state.rotorsRewarded = true;
          addPoints(15);
          audio.chimeSuccess();
          activeFx?.burst(54, 67, 'green');
          say(
            'wren',
            'Leading Wren Miss Bennett • Rotors Locked (B - R - K)!',
            'Clicks into place! All three brass rotors match today’s weather crib—now choose what secret messages Britain can read!',
          );
        }
        saveSession();
        updateLab(false);
      }
      return;
    }

    const blSpot = e.target.closest('[data-bletchley-spot]');
    if (blSpot) {
      const s = blSpot.getAttribute('data-bletchley-spot');
      if (!state.bletchleySpotsFound.has(s)) {
        state.bletchleySpotsFound.add(s);
        addPoints(6);
      }
      audio.morseBeep();
      if (s === 'bombe') {
        activeFx?.burst(18, 46, 'gold');
        say(
          'wren',
          'Polish Codebreakers, Alan Turing & the Bombe',
          'Before war began, Polish codebreakers gave vital Enigma clues to Britain. Alan Turing and Gordon Welchman built the Bombe machine to test settings fast!',
          'beat4_bombe_drums',
        );
      } else if (s === 'wren' || s === 'cipher') {
        activeFx?.burst(48, 60, 'gold');
        say(
          'wren',
          'Leading Wren Miss Bennett • Hut 8',
          'German Enigma machines scrambled every letter billions of ways—yet human habits like daily 6:00 AM weather forecasts gave us our breakthrough!',
          'beat4_wren_welcome',
        );
      } else {
        say(
          'clara',
          'Through the Hut Doors • 8 May 1945',
          'Crack our 3-step convoy alert so food ships stay safe and you can reach the VE Day 1945 Historian’s Report!',
          'beat4_veday_peek',
        );
      }
      saveSession();
      updateLab(false);
      return;
    }

    const cipBtn = e.target.closest('[data-cipher-opt]');
    if (cipBtn) {
      if (diagCooldown.isCoolingDown()) return;
      const optId = cipBtn.getAttribute('data-cipher-opt');
      const clue = data.bletchleyClues[state.cipherStepIdx];
      if (!clue) return;
      const chosen = clue.options.find((o) => o.id === optId);
      if (!chosen) return;

      if (clue.id === 'bc2' && chosen.correct && !areRotorsLocked()) {
        audio.softWarn();
        say(
          'wren',
          'Spin the 3 Brass Rotor Dials First!',
          'Read the 6:00 AM Weather-Crib Clue Card above. Match each bold first letter on Rotors 1, 2, and 3 to unlock the setting!',
        );
        updateLab(false);
        return;
      }

      if (chosen.correct) {
        diagCooldown.reset();
        state.wrongCipherOpt = '';
        const wasNew = !state.solvedCipherIds.has(clue.id);
        state.solvedCipherIds.add(clue.id);
        if (wasNew) addPoints(15);
        audio.morseBeep();
        audio.chimeSuccess();
        activeFx?.burst(54, 65, 'green');
        if (state.cipherStepIdx < data.bletchleyClues.length - 1) {
          state.cipherStepIdx += 1;
          state.deskPlateIdx.beat4 = state.cipherStepIdx === 1 ? 1 : 0;
          say('wren', 'Leading Wren Miss Bennett', clue.explain);
        } else {
          syncMusicMode();
          say('wren', 'Enigma Convoy Alert Decoded!', clue.explain, 'beat4_code_cracked');
        }
        syncHintCompletion('beat4');
      } else {
        state.wrongCipherOpt = `${clue.id}:${optId}`;
        audio.softWarn();
        triggerGentleCooldown(
          'beat4',
          'Check Sources A & B: think what routine report German ships sent at 6:00 AM and how long staff kept silent.',
          'Check the daily 6:00 AM weather crib and the 30-year secrecy rule.',
        );
        say('wren', 'Try the Other Rotor Match!', 'Think what routine report naval ships needed at 6:00 AM every morning—and why Atlantic convoys mattered!');
      }
      saveSession();
      updateLab(false);
      return;
    }

    // 8. Stage 6 (Beat 5): VE Day Truth Check & Live IWM Archive Quest
    const fcBtn = e.target.closest('[data-fc-id]');
    if (fcBtn) {
      if (diagCooldown.isCoolingDown()) return;
      const fcId = fcBtn.getAttribute('data-fc-id');
      const val = fcBtn.getAttribute('data-fc-val') === 'true';
      const item = data.factChecks.find((x) => x.id === fcId);
      if (item) {
        state.factAnswers[fcId] = val;
        if (val === item.isTrue) {
          diagCooldown.reset();
          if (!state.fcCredited.has(fcId)) {
            state.fcCredited.add(fcId);
            addPoints(state.fcHadWrong.has(fcId) ? 6 : 12);
          }
          audio.chimeSuccess();
        } else {
          state.fcHadWrong.add(fcId);
          audio.softWarn();
          triggerGentleCooldown(
            'beat5',
            item.note,
            'Double-check the VE Day and rationing timeline.',
          );
        }
        say('clara', 'VE Day Historian Check', item.note);
        saveSession();
        updateLab(false);
      }
      return;
    }

    const b1Btn = e.target.closest('[data-bounty1]');
    if (b1Btn) {
      if (diagCooldown.isCoolingDown()) return;
      const v = b1Btn.getAttribute('data-bounty1');
      if (v === '1.5m') {
        diagCooldown.reset();
        if (state.iwmBounty1 !== '1.5m') addPoints(25);
        state.iwmBounty1 = '1.5m';
        audio.chimeSuccess();
        say(
          'guard',
          'IWM Archive Verified!',
          'Confirmed in the Imperial War Museums record: 1.5 million people were evacuated in the first three days of Operation Pied Piper!',
          state.iwmBounty2 === '1954' ? 'beat5_iwm_quest' : null,
        );
      } else {
        state.iwmBounty1 = '50k';
        audio.softWarn();
        triggerGentleCooldown(
          'beat5',
          'Check the IWM Evacuated Children extract above — Operation Pied Piper moved far more than 50,000 people in three days!',
          'Operation Pied Piper evacuated 1.5 million people in three days.',
        );
        say('guard', 'Check the IWM Evacuated Children File!', 'Look at the opening paragraph on the IWM page—it was far larger than 50,000!');
      }
      saveSession();
      updateLab(false);
      return;
    }

    const b2Btn = e.target.closest('[data-bounty2]');
    if (b2Btn) {
      if (diagCooldown.isCoolingDown()) return;
      const v = b2Btn.getAttribute('data-bounty2');
      if (v === '1954') {
        diagCooldown.reset();
        if (state.iwmBounty2 !== '1954') addPoints(25);
        state.iwmBounty2 = '1954';
        audio.chimeSuccess();
        say(
          'grocer',
          'IWM Archive Verified!',
          'Confirmed! Wartime rationing began in January 1940 and finally ended in July 1954—nine whole years after VE Day!',
          'beat5_iwm_quest',
        );
      } else {
        state.iwmBounty2 = '1945';
        audio.softWarn();
        triggerGentleCooldown(
          'beat5',
          'Check the IWM Rationing extract above — food rationing continued nine years after VE Day, until July 1954!',
          'Rationing ended in July 1954, not May 1945.',
        );
        say('grocer', 'Check the IWM Rationing File!', 'Have a peek at the IWM Rationing guide—rationing lasted several years into the 1950s!');
      }
      saveSession();
      updateLab(false);
    }
  });

  // Load dataset & boot
  updateLab(false);
  loadWw2HomeFrontData()
    .then((json) => {
      if (unmounted) return;
      data = json;
      syncMusicMode();
      preloadNextStage(state.step);
      updateLab(false);
    })
    .catch((err) => {
      if (unmounted || !shellEl) return;
      shellEl.querySelector('#ww2-stage-slot').innerHTML = `
        <div style="padding:32px;text-align:center;color:#fca5a5;">
          Could not load Home Front data (${err.message}).
        </div>
      `;
    });

  ambience.setScene(SCENE_BY_STEP[state.step] ?? null);
  return teardownLab;
}
