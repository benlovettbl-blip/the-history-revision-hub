/**
 * THE 1086 DOMESDAY SURVEY: SOLENT & FAREHAM ARCHIVE (v4 Gold Standard)
 *
 * Archival Investigation & Escape Room across Norman Hampshire (1066–1086):
 *  1. Master Guy of Winchester (Royal Domesday Scribe) & dignified historical composite voices.
 *  2. 7 Focused Investigation Stages:
 *      - Cover -> 1. Solent 1086 -> 2. Fareham -> 3. 1066 Shift -> 4. Trial -> 5. Cottage #3 -> 6. Latin -> 7. Final Seal
 *  3. Grand Exchequer Report + Itemized Silver-Penny Ledger + Rank Title + Printable 1086 Commissioner Warrant.
 *  4. Genuine 3-Option Historical Thinking Questions + 4-Step Automated Self-Debrief.
 *  5. Audio Stop-on-Transition + `🔊 Replay` / `⏹ Stop` pills + 8 medieval stage soundtracks.
 *  6. In-Game Folio 46v & Titchfield Hundred Archive Modal (100% firewall-safe).
 *  7. Printable Class Read-Aloud Script & Studio Voice Cast (`🎭 Class Script`).
 */

import './domesday_stubitone.css';
import { DomesdayAudioDirector } from './domesday_music.js';
import { mountLivingDioramaFX } from './domesday_living_fx.js';
import { renderSolentGisSvgHTML } from './solent_svg_map.js';
import { resolveAudioUrl } from '../engine/assets.js';
import {
  CHARTER_AUTH_SLIPS,
  renderCharterAuthDeskHTML,
  renderFarehamArchivalVaultLeftHTML,
  renderTaxVaultDialHTML,
  renderAssizeArchivalDeskHTML,
  renderStubbingtonArchivalDeskHTML,
} from './domesday_escape_puzzles.js';
import { saveArcadePersonalBest } from '../arcade/arcade_audio.js';
import {
  renderEscapeBrandBarHTML,
  renderEscapeCoverSealHTML,
  renderAtmosphericCinemaHTML,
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

const SESSION_SAVE_KEY = 'hh_domesday_session_v3';

function resolveInitialStageMode(ctx = {}) {
  if (ctx.stageMode === 'gcse' || ctx.unitId === 'anglo_saxon_norman') return 'gcse';
  return 'ks3';
}

const HINT_STAGE_DEFS = {
  beat0: {
    label: '1. 1086 Charter Desk & Solent Map',
    tiers: {
      tier1:
        'Compare the dates of the tools mentioned in Clauses A, B, and C. Which clause names technology from centuries AFTER 1086?',
      tier2:
        'Check which writ clause describes record-making tools that did not exist in medieval England (compare printing presses and muskets with sheepskin parchment).',
      tier3:
        'Clause B is the planted anachronism (printing arrived in England in 1476, muskets in the 1500s). Click below to flag it and check 2 coastal towns on the Solent map.',
    },
    guidedLabel: 'Confirm Anachronism & Unlock Room 2',
  },
  beat1: {
    label: '2. Fareham Tax Vault & Servi',
    tiers: {
      tier1:
        'Read Fareham Evidence Slips A, B, and C separately on the left. Match each brass dial to its matching real 1086 count.',
      tier2:
        'Compare Reeve Odo’s claim of 2 mills against Bishop Walkelin’s tally in Slip A, then check oak-wood pannage rent (Slip B) and enslaved workers beside plough-oxen (Slip C).',
      tier3:
        'Walkthrough: Fareham’s Folio 40v (Hampshire 2,15) entry records 5 watermills, woodland for 13 pigs, and 10 enslaved servi who owned zero land and stayed unnamed. Confirm below to proceed.',
    },
    guidedLabel: 'Confirm Fareham Figures & Unlock Stage 3',
  },
  beat2: {
    label: '3. 1066 Shift Map',
    tiers: {
      tier1:
        'Drag the 1066↔1086 X-Ray slider past 60% and compare who held each manor before and after Hastings. For Clue #2, look west for a Crown shield.',
      tier2:
        'Compare who held each manor before 1066 and in 1086 using the shield legend. Notice which single estate passed straight from king to king, and why values dropped when armies moved through.',
      tier3:
        'Walkthrough: 0 out of 6 private Saxon owners kept their estates; Titchfield stayed royal; and invading armies trampled crops after 1066. Confirm below to unlock Stage 4.',
    },
    guidedLabel: 'Confirm 1066 Land-Shift Findings & Unlock Stage 4',
  },
  beat3: {
    label: '4. Winchester Royal Trial',
    tiers: {
      tier1:
        'Click Wulf of Fareham and the Viking Raid card on the left. Compare what Fareham truly earned (£16) against Bishop Walkelin’s demand (£20).',
      tier2:
        'King Edward had cut Fareham’s tax from 30 hides to 20 because of coastal Viking raids. Think whether royal clerks hid that £4 gap or wrote it down.',
      tier3:
        'Walkthrough: Real 1086 commissioners kept the 20-hide Viking discount AND recorded in Latin that Fareham “cannot bear” £20. Confirm below to record the historical verdict.',
    },
    guidedLabel: 'Record Real 1086 Verdict & Unlock Stage 5',
  },
  beat4: {
    label: '5. Cottage #3',
    tiers: {
      tier1:
        'Interview Edith, the 5 children, Grandma, and the farm pets on the left. Remember Domesday usually named only the head of each household.',
      tier2:
        'If 1 cottage held around 5 real people (husband, wife, children, elders), multiply 9 Stubbington households by ~5 to estimate the true village size.',
      tier3:
        'Walkthrough: Domesday was a royal tax register, not a modern census—9 households meant roughly 40–50 real people. Confirm below to unlock Stage 6.',
    },
    guidedLabel: 'Confirm Household Estimate & Unlock Stage 6',
  },
  beat5: {
    label: '6. Folio 46v Latin',
    tiers: {
      tier1:
        'Use the Scribe Key above the clues: match past-tense “held” (tenuit), Roman numerals for villagers/smallholders (v & iiij), and “T.R.E.” (in 1066).',
      tier2:
        'Compare the Latin verb tense for former ownership ("tenuit"), the household counts ("villani" & "bordarii"), and the three valuations across 1066–1086 ("T.R.E.").',
      tier3:
        'Walkthrough: Lines 2, 4, and 6 prove Saxon dispossession, 9 peasant households, and a 10-shilling rise under Sheriff Hugh de Port. Confirm below to enter Stage 7.',
    },
    guidedLabel: 'Confirm Folio 46v Lines & Enter Stage 7',
  },
};

const STAGE_PRELOAD_MAP = {
  cover: ['/images/medieval_england/plate_2_1_bayeux_castle_building.jpg'],
  beat0: ['/images/medieval_england/luttrell_psalter_watermill_detail_f181r.jpg'],
  beat1: ['/images/medieval_england/tres_riches_heures_ox_plough_f3v.jpg'],
  beat2: [
    '/images/medieval_england/source_a_bayeux_harold_oath.jpg',
    '/audio/labs/domesday/beat3_villager_plea.mp3',
  ],
  beat3: [
    '/images/medieval_england/tres_riches_heures_peasant_hearth_f2v.jpg',
    '/audio/labs/domesday/beat4_monk_myth.mp3',
  ],
  beat4: ['/audio/labs/domesday/beat5_stubitone_latin.mp3'],
  beat5: ['/audio/labs/domesday/beat5_debrief_historian.mp3'],
};

const preloadedUrls = new Set();
function preloadUpcomingStageAssets(stepId) {
  const list = STAGE_PRELOAD_MAP[stepId];
  if (!list || typeof window === 'undefined') return;
  const run = () => {
    list.forEach((url) => {
      if (preloadedUrls.has(url)) return;
      preloadedUrls.add(url);
      if (/\.(webp|jpe?g|png)$/i.test(url)) {
        const img = new Image();
        img.decoding = 'async';
        img.src = url;
      } else if (url.endsWith('.mp3')) {
        fetch(resolveAudioUrl(url), { cache: 'force-cache' }).catch(() => {});
      }
    });
  };
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(run, { timeout: 1200 });
  } else {
    setTimeout(run, 420);
  }
}

const STEPS = [
  { id: 'cover', short: '🏰 Cover', mob: '🏰 Cover' },
  { id: 'prologue', short: '🎬 Opening', mob: '🎬 Opening' },
  { id: 'beat0', short: '1. Solent 1086', mob: '1/7 Solent 1086' },
  { id: 'beat1', short: '2. Fareham', mob: '2/7 Fareham' },
  { id: 'beat2', short: '3. 1066 Shift', mob: '3/7 1066 Shift' },
  { id: 'beat3', short: '4. Trial', mob: '4/7 Trial' },
  { id: 'beat4', short: '5. Cottage #3', mob: '5/7 Cottage #3' },
  { id: 'beat5', short: '6. Latin', mob: '6/7 Latin' },
  { id: 'beat6', short: '7. Final Seal', mob: '7/7 Final Seal' },
  { id: 'epilogue', short: '🎬 Ending', mob: '🎬 Ending' },
];

const DOMESDAY_EPILOGUE_SLIDES = [
  {
    voClip: 'domesday_end_1',
    credit: 'FINALE SCENE 1 OF 3 • AUGUST 1086, WINCHESTER TREASURY',
    heading: '13,418 Settlements Locked in Ink',
    img: '/images/medieval_england/source_b_great_domesday_book.jpg',
    alt: 'Authentic Latin text of Great Domesday Book recording hides, ploughs, villagers, and enslaved workers',
    caption: 'Great Domesday Book (1086) • Carried into King William’s royal treasury chest at Winchester',
    narration:
      'In less than nine months, royal commissioners rode across England and bound over 13,000 towns, manors, and hamlets into crisp Latin parchment—the most complete medieval survey in Europe.',
  },
  {
    voClip: 'domesday_end_2',
    credit: 'FINALE SCENE 2 OF 3 • THE NORMAN LAND REVOLUTION',
    heading: 'Barely 13 English Lords Remained',
    img: '/images/medieval_england/source_e_william_conqueror_seal.jpg',
    alt: 'The Great Seal of King William I enthroned and mounted',
    caption: 'Great Seal of William I • Proof of the total transfer of wealth at the top of English society',
    narration:
      'Domesday proved a total revolution at the top of society: out of roughly 180–200 tenants-in-chief holding land directly from King William, barely two or three were English (with native thegns losing over 80% of England’s land). Saxon freemen like Godwin of Stubbington vanished, replaced by Norman barons like Sheriff Hugh of Port.',
  },
  {
    voClip: 'domesday_end_3',
    credit: 'FINALE SCENE 3 OF 3 • 940 YEARS LATER ON THE SOLENT',
    heading: 'Our Names Were Never Forgotten',
    img: '/images/medieval_england/portchester_castle_keep.jpg',
    alt: 'Portchester Castle Norman keep beside Fareham and Stubbington on the Solent',
    caption: 'Portchester & The Solent Today • Linked across nine centuries by Hampshire Folio 46v',
    narration:
      '“The Great Wax Seal is yours! Nine hundred and forty years later, Stubbington and Fareham still stand beside the Solent—and thanks to Folio 46v, our peasant families and ploughs live on in history.”',
  },
];

const DOMESDAY_PROLOGUE_SLIDES = [
  {
    credit: 'HISTORYSTEP PRESENTS • CHRISTMAS 1085',
    heading: 'The King Wants Every Penny Counted',
    img: '/images/medieval_england/source_e_william_conqueror_seal.jpg',
    alt: 'The Great Seal of King William I showing him enthroned with sword and orb and mounted as a Norman knight',
    caption: 'Great Seal of King William I (c. 1066–1087) • Enthroned as King of England and mounted as Duke of Normandy',
    narration:
      'In late 1085, fear of a Viking invasion led by King Cnut IV (Knut IV) of Denmark gripped England. Forced to billet hired mercenaries and raise geld tax fast, King William met his council at Gloucester at Christmas 1085 and ordered royal clerks to audit every manor in England.',
  },
  {
    credit: 'SPRING 1086 • THE GREAT SURVEY',
    heading: '“Not One Ox, Cow, or Pig Escaped”',
    img: '/images/medieval_england/source_b_great_domesday_book.jpg',
    alt: 'Authentic Latin text of Great Domesday Book recording hides, ploughs, villagers, smallholders, and enslaved workers',
    caption: 'Great Domesday Book (1086) • Written in abbreviated Latin so royal clerks could audit tax values at a glance',
    narration:
      'English villagers called it “Domesday”—the Day of Judgement—because there was no appeal. Clerks recorded who owned each village under King Edward in 1066, who held it now, and how much tax it could pay.',
  },
  {
    credit: 'THE SOLENT SHORE • HAMPSHIRE FOLIO 46v',
    heading: 'Norman Rule Over Fareham & Stubbington',
    img: '/images/medieval_england/portchester_castle_keep.jpg',
    alt: 'The stone Norman keep of Portchester Castle rising above the Hampshire Solent shore',
    caption: 'Portchester Castle, Hampshire • Norman power guarding the Solent right beside Fareham and Stubbington',
    narration:
      'Along the Hampshire coast, Saxon landowners like Godwin of Stubbington have been wiped out and replaced by Norman lords, sheriffs, and bishops—while ordinary peasants plough the same muddy fields under heavier rents.',
  },
  {
    credit: '1086 TIME-TRAVEL ESCAPE • MEET YOUR GUIDE',
    heading: 'Crack All 4 Locks to Return Home',
    img: '/images/medieval_england/tres_riches_heures_peasant_hearth_f2v.jpg',
    alt: 'Illuminated medieval manuscript painting of a peasant family warming themselves by a cottage hearth in winter',
    caption: 'Très Riches Heures (c. 1412) • Everyday peasant households—the real people behind Domesday’s Latin numbers',
    narration:
      'Step into the Winchester Exchequer Archive: spot the forged anachronism at the 1086 Charter Desk, crack Reeve Odo’s 3-dial tax vault, map the 1066 land dispossession, and decode genuine Folio 46v Latin to complete the audit.',
  },
];

// Heraldic & Wax-Seal Character Medallions (zero AI cartoon faces — AGENTS.md §6.2)
const SPEAKER_AVATARS = {
  guy: { icon: '🪶', bg: 'radial-gradient(circle at 30% 30%, #991b1b, #450a0a)', border: '#fbbf24' },
  bennet: { icon: '📜', bg: 'radial-gradient(circle at 30% 30%, #3f6212, #1a2e05)', border: '#d6c096' },
  odo: { icon: '⚙️', bg: 'radial-gradient(circle at 30% 30%, #92400e, #451a03)', border: '#fbbf24' },
  hugh: { icon: '⚔️', bg: 'radial-gradient(circle at 30% 30%, #7f1d1d, #3b0764)', border: '#f59e0b' },
  villager: { icon: '🌾', bg: 'radial-gradient(circle at 30% 30%, #166534, #052e16)', border: '#86efac' },
  edith: { icon: '🍲', bg: 'radial-gradient(circle at 30% 30%, #b45309, #451a03)', border: '#fde68a' },
  grandma: { icon: '🧶', bg: 'radial-gradient(circle at 30% 30%, #6b21a8, #2e1065)', border: '#d8b4fe' },
  gyrth: { icon: '🐂', bg: 'radial-gradient(circle at 30% 30%, #475569, #0f172a)', border: '#cbd5e1' },
  monk: { icon: '🕯️', bg: 'radial-gradient(circle at 30% 30%, #57534e, #1c1917)', border: '#fde047' },
};

const STAMP_CHALLENGES = [
  {
    id: 'st1',
    claim:
      'Fareham had 10 enslaved workers ("servi") listed alongside plough-oxen and 5 watermills.',
    isReal: true,
    note: 'VERIFIED 1086 RECORD! Recorded verbatim in the 1086 Hampshire Domesday folio under Bishop Walkelin of Winchester.',
  },
  {
    id: 'st2',
    claim:
      'The 1086 Domesday Book recorded the name of every woman, child, and poor villager in England like a modern population census.',
    isReal: false,
    note: 'HISTORICAL MYTH! Domesday was a royal feudal tax register, not a census—it named landholders and counted mostly male heads of household, leaving roughly 75–80% of real people unrecorded.',
  },
  {
    id: 'st3',
    claim:
      'King Edward gave Fareham a 20-hide tax discount because of coastal Viking raids, and 1086 scribes wrote Fareham "cannot bear" £20.',
    isReal: true,
    note: 'VERIFIED 1086 RECORD! Both famous quotes are written directly in Fareham’s 1086 Domesday Book entry!',
  },
];

// Genuine Latin Code-Breaker Clues (ZERO quoted giveaway Latin answers in the prompt — pupils use the Scribe Key!)
const LATIN_CLUE_MISSIONS = [
  {
    id: 'lc1',
    targetIdx: 1,
    badge: 'Clue 1 of 3 • Wiped-Out Saxon Owner',
    prompt:
      'Use the Scribe Key above to TAP the Latin line proving an English freeman HELD Stubbington in the past before Norman Sheriff Hugh took over!',
    hintWrong:
      'Check the Scribe Key for the past-tense verb meaning "held" (not "ten’" on Line 1, which means holds NOW)!',
    solvedNote:
      'Cracked! "Godwinus tenuit de rege E." = Saxon Godwin HELD it freely under King Edward—before Sheriff Hugh wiped him out!',
  },
  {
    id: 'lc2',
    targetIdx: 3,
    badge: 'Clue 2 of 3 • Count the 9 Peasant Households',
    prompt:
      'Now TAP the Latin line where medieval Roman numerals add up to Stubbington’s 9 peasant households (5 villagers + 4 smallholders)!',
    hintWrong:
      'Use the Scribe Key to hunt for the Latin words for "villagers" and "smallholders" (remember medieval clerks wrote 4 as "iiij")!',
    solvedNote:
      'Cracked! "v vill’i & iiij bord’" = 5 villagers + 4 smallholders = Stubbington’s 9 taxed households!',
  },
  {
    id: 'lc3',
    targetIdx: 5,
    badge: 'Clue 3 of 3 • Follow the Money (£2 10s → £3)',
    prompt:
      'Finally, TAP the Latin line proving Stubbington’s yearly cash value rose by 10 shillings between 1066 and Sheriff Hugh’s takeover!',
    hintWrong:
      'Check the Scribe Key for the Latin abbreviations for "£ pounds", "shillings", and "in 1066"!',
    solvedNote:
      'All 3 Folio 46v Clues Cracked! Stubbington rose from £2 10s in 1066 ("T.R.E.") to £3 ("iii lib’") under Sheriff Hugh!',
  },
];

// Curated Classroom Voice-Acting Roles for the in-browser Drama Booth & Printable Script
const DRAMA_CAST_SCRIPT = [
  {
    clipId: 'cover_guy_quill',
    role: 'Master Guy of Winchester (Royal Exchequer Scribe)',
    direction: 'Crisp, authoritative Norman Exchequer official presenting the inquiry.',
    line: 'Careful! This royal goose-quill is sharper than a Norman broadsword—one stroke of my Latin ink can tax your entire village!',
  },
  {
    clipId: 'beat2_hugh_boast',
    role: 'Sheriff Hugh de Port (Norman Baron)',
    direction: 'Commanding, confident Norman landholder surveying his Hampshire estates.',
    line: "Godwin's Stubbington farm? Mine! Wickham? Mine! Fifty-four Hampshire manors? ALL MINE! Best conquest ever!",
  },
  {
    clipId: 'beat3_villager_plea',
    role: 'Wulf of Fareham (Sworn Villager Witness)',
    direction: 'Earnest, urgent villager pleading before the royal court.',
    line: "My Lord Commissioner, King Edward cut Fareham's tax from 30 hides to 20 because Viking raiders attacked us from the sea! Now Bishop Walkelin demands £20 when our town only makes £16!",
  },
  {
    clipId: 'beat4_five_kids',
    role: 'Edith of Stubbington (Mother at Cottage #3)',
    direction: 'Steady, sharp-witted Saxon mother highlighting her uncounted family.',
    line: 'Count them yourself! One toddler by the pot, two sharing pottage, and two stacking logs! Zero children are listed anywhere in your Domesday Book!',
  },
  {
    clipId: 'beat4_grandma',
    role: 'Grandma Eadgyth (Stubbington Elder)',
    direction: 'Warm, sharp-witted grandmother spinning wool by the fire.',
    line: "I remember Viking sails on the Solent under King Cnut, young clerk—yet because an old grandmother doesn't pay geld tax, your great book pretends I'm not even here!",
  },
  {
    clipId: 'beat4_monk_myth',
    role: 'Brother Aldwin (Winchester Chronicler)',
    direction: 'Measured, hushed candlelit chronicle reading.',
    line: "In my chronicle I complained that not one single ox, cow, or pig was left out of William's shameful book. Tap inside Stubbington Cottage Three to count who the scribes REALLY missed!",
  },
  {
    clipId: 'beat1_gyrth_servi',
    role: 'Gyrth (Enslaved Ploughman in Fareham)',
    direction: 'Calm, quiet, serious, and deeply dignified.',
    line: "The Bishop's scribe wrote all ten of us down on the parchment right beside the plough-oxen. In 1086 Fareham, enslaved workers own no land, and we cannot leave.",
  },
  {
    clipId: 'beat5_debrief_historian',
    role: 'Chief Royal Historian (Final Summary)',
    direction: 'Warm, authoritative BBC documentary presenter.',
    line: "Royal Audit complete! Every village statistic you investigated comes straight from the real 1086 Domesday Book, while our village voices represent the nameless locals whom King William's clerks left out.",
  },
];

const TITCHFIELD_HUNDRED_TABLE = [
  {
    place: 'Titchfield (Royal Capital)',
    lord: 'King William',
    households: 33,
    rank: 'Large royal manor (2 mills)',
  },
  {
    place: 'Wickham (Wicheham)',
    lord: 'Sheriff Hugh of Port',
    households: 26,
    rank: 'Crashed £10 → £4 after 1066',
  },
  {
    place: 'Funtley (Fontelei)',
    lord: 'Earl Roger of Shrewsbury',
    households: 22,
    rank: 'Medium valley settlement',
  },
  {
    place: 'Crofton (Croftone)',
    lord: 'Odo of Bayeux & Alfred',
    households: 17,
    rank: 'Coastal manor near Stubbington',
  },
  {
    place: 'Rowner (Ruwanore)',
    lord: 'William Mauduit',
    households: 14,
    rank: 'Crashed £3 10s → £1 10s',
  },
  {
    place: 'Stubbington (Stubitone)',
    lord: 'Sheriff Hugh of Port',
    households: 9,
    rank: 'Smallest 40% of England (Folio 46v)',
  },
  {
    place: 'Hook (Hoche)',
    lord: 'Hugh of Port / Royal',
    households: 8,
    rank: 'Small Solent shore hamlet',
  },
  {
    place: 'Meon (Mene)',
    lord: 'Hampshire Thanes / Crown',
    households: 2,
    rank: 'Tiniest hamlet in Hundred (2 households!)',
  },
];

let cachedDomesdayJson = null;
async function loadDomesdayData() {
  if (cachedDomesdayJson) return cachedDomesdayJson;
  const res = await fetch('/data/interactive_labs/localDomesday.json');
  if (!res.ok) throw new Error(`Failed to load localDomesday.json (${res.status})`);
  cachedDomesdayJson = await res.json();
  return cachedDomesdayJson;
}

function hitZoneHTML({
  id = '',
  key = '',
  dataAttr = '',
  x,
  y,
  w = 14,
  h = 22,
  found = false,
  ariaLabel,
}) {
  return `
    <button type="button"
            ${id ? `id="${id}"` : ''}
            ${key ? `data-hz-key="${key}"` : ''}
            ${dataAttr}
            class="dst-hit-zone ${found ? 'is-found' : ''}"
            style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;"
            aria-label="${ariaLabel}">
      <span class="dst-glint-dot"></span>
    </button>
  `;
}

function computeRankFromScore(score) {
  if (score >= 1000) {
    return {
      icon: '👑',
      title: 'King William’s Chief Domesday Commissioner',
      sub: 'Supreme Distinction • Master of Latin, Map Forensics & Hidden Peasant Voices!',
    };
  }
  if (score >= 780) {
    return {
      icon: '📜',
      title: 'Senior Royal Exchequer Scribe',
      sub: 'High Honours • Sharp-Eyed Investigator of 1086 Hampshire!',
    };
  }
  if (score >= 520) {
    return {
      icon: '⚖️',
      title: 'Sworn Titchfield Hundred Juror',
      sub: 'Solid Pass • Trusted Witness of the Solent Coast!',
    };
  }
  return {
    icon: '🪶',
    title: 'Apprentice Domesday Clerk',
    sub: 'Audit Complete • Revisit any stage above to strengthen your Silver Penny tally.',
  };
}

export function mountDomesdayStubitone(stageEl, _pools = {}, ctx = {}) {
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
    '7': 'beat6', beat6: 'beat6',
    debrief: 'beat6',
    epilogue: 'epilogue',
  });

  const SCENE_BY_STEP = {
    cover: 'norman_chancery',
    prologue: 'norman_chancery',
    beat0: 'solent_coast',
    beat1: 'norman_vault',
    beat2: 'solent_coast',
    beat3: 'norman_court',
    beat4: 'norman_hut',
    beat5: 'norman_chancery',
    beat6: 'norman_finale',
    epilogue: 'norman_finale',
  };

  const DOORWAY_PULL = {
    beat0: { next: 'beat1', line: 'Leaving the salt-marsh — entering Fareham’s brass tax vault (Room 2)…' },
    beat1: { next: 'beat2', line: 'Vault unsealed — rolling out the 1066 vs 1086 Solent land map (Room 3)…' },
    beat2: { next: 'beat3', line: 'Dispossession logged — stepping into the torch-lit Royal Assize Court (Room 4)…' },
    beat3: { next: 'beat4', line: 'Gavel down — walking south to Edith’s timber cottage in Stubbington (Room 5)…' },
    beat4: { next: 'beat5', line: 'Unrolling Folio 46v on the Winchester scribe desk (Room 6)…' },
    beat5: { next: 'beat6', line: 'Latin decoded — stamping the Final Exchequer Seal & Historian’s Report…' },
  };

  const audio = new DomesdayAudioDirector();
  const ambience = createEscapeRoomAmbience();
  const cinemaVoice = createEscapeCinemaVoicePlayer();
  let cinemaAdvanceTimer = null;
  const instanceSvgUid = `sol${Math.random().toString(36).slice(2, 7)}`;
  let activeFx = null;
  let data = null;
  let unmounted = false;
  let shimmerTimeout = null;
  let resetArmTimeout = null;
  let closeArmTimeout = null;
  let shellEl = null;
  let mountedSceneSignature = '';
  let enteredBrowserFs = false;
  let pointerDownSnap = null;
  let pointerDownPos = null;
  let pointerMovedDuringTap = false;
  let pointerDownTime = 0;

  const state = {
    step: requestedRoom || (previewAll ? 'beat0' : ctx.startAtBeat0 ? 'beat0' : 'cover'),
    autoPushPaused: false,
    stageMode: resolveInitialStageMode(ctx),
    isFullscreen: Boolean(ctx.autoFullscreen),
    hintShimmer: false,
    resetArmed: false,
    closeArmed: false,
    activeModal: null, // null | 'archive' | 'drama'
    gracefulTimeout: false,

    score: 0,
    xpAwarded: false,
    awardedKeys: new Set(),
    ledger: {
      cover: 0,
      beat0: 0,
      beat1: 0,
      beat2: 0,
      beat3: 0,
      beat4: 0,
      beat5: 0,
      beat6: 0,
      turnips: 0,
    },

    avatarKey: 'guy',
    speakerName: 'Master Guy of Winchester • Royal Domesday Scribe',
    speechText:
      'King William’s Exchequer clerks have opened the 1086 Hampshire inquiry. Complete all four archival locks across the Solent, Fareham, Winchester, and Stubbington to seal the royal return.',
    lastVoClipId: null,

    bennetSightings: new Set(),
    coverSecretsFound: new Set(),
    prologueIdx: 0,
    epilogueIdx: 0,

    // Room 1 (beat0): 1086 Royal Charter Authentication Desk + Coastal Rewind
    wrongCharterSlips: new Set(),
    charterSolved: false,
    selectedPinId: 'gosport',
    testedPinIds: new Set(),
    peekSwampAnyway: false,
    swampSecretsFound: new Set(),

    // Room 2 (beat1): Fareham 3-Dial Brass Tax Vault + Gyrth Servi Check
    beat1SubMode: 'hunt', // 'hunt' | 'servi'
    vaultDials: [2, 0, 0],
    vaultUnlocked: false,
    vaultFeedback: '',
    foundFarehamAssets: new Set(), // 'mills' | 'pigs' | 'church_meadow'
    farehamExtrasFound: new Set(),
    serviReflected: false,
    serviQuizAnswer: null, // 'mills_servi' | 'free_choice' | 'no_slaves'

    // Stage 3 (beat2): 3-Step Forensic 1066 Shift Map
    xraySplitPct: 43,
    selectedManorId: 'stubbington',
    showModernGhost: false,
    b2MissionIdx: 0,
    b2Solved: new Set(),
    b2WrongAttempt: '',

    // Stage 4 (beat3): Royal Assize Courtroom
    assizeSpotsHeard: new Set(),
    rulingVikings: null, // 'keep20' | 'hike30' | 'zero0'
    rulingBishop: null, // 'shame20' | 'force20' | 'arrest'
    assizeVerdictRevealed: false,

    // Stage 5 (beat4): Pure Inside Edith's Stubbington Hut #3
    hutPeopleGroups: new Set(['husband_head']),
    foundBlindSpots: new Set(),
    hutQuizAnswer: null, // 'only9' | 'about45' | 'over500'

    // Stage 6 (beat5): Pure Folio 46v Latin Code-Breaker
    translationPct: 0,
    activeChunkIdx: 0,
    b5ClueStep: 0,
    b5SolvedClues: new Set(),
    b5WrongChunkIdx: -1,

    // Stage 7 (beat6): Final Stamp Boss + 4-Step Self-Debrief + Archive Quest
    stampAnswers: {},
    archiveBounty1: null, // 'small40' | 'large20'
    archiveBounty2: null, // 'meon' | 'funtley'
    debriefResponse: '',
    debriefChoice: '',
    debriefSubmitted: false,
    debriefChecks: [false, false],
  };

  let lastHintWaitKey = '';

  const hintCtrl = createThreeTierHintController({
    stages: HINT_STAGE_DEFS,
    waitGateSeconds: 45,
    onUpdate: () => {
      syncHintSlotOnly();
    },
  });

  const cooldown = createDiagnosticCooldown({
    cooldownSeconds: 5,
    onTick: () => {
      syncCooldownSlotsOnly();
    },
    onReady: () => {
      syncCooldownSlotsOnly();
    },
  });

  const pacingTimer = createSoftPacingTimer({
    targetMinutes: 18,
    mode: 'countup',
    onTick: (snap) => {
      if (unmounted || !shellEl) return;
      const clockSlot = shellEl.querySelector('#dst-clock-slot');
      if (clockSlot) {
        clockSlot.innerHTML = renderSoftPacingClockHTML(snap, { allowExtraTimeToggle: false });
      }
      if (HINT_STAGE_DEFS[state.step]) {
        const hs = hintCtrl.getStageState(state.step);
        const key = `${state.step}:${hs.revealedTier}:${hs.canRevealNext}:${hs.waitRemainingSec}`;
        if (key !== lastHintWaitKey) {
          lastHintWaitKey = key;
          syncHintSlotOnly();
        }
      }
    },
    onTargetReached: () => {
      if (unmounted || state.step === 'beat6' || state.step === 'epilogue') return;
      state.gracefulTimeout = true;
      setSpeech(
        'guy',
        '18-Minute Target Reached — Dossier Sealed',
        'Your 18-minute study target is up, so your dossier has been calmly sealed! Take 2 minutes to complete your Historian’s Report below—nothing is lost.',
        'beat5_debrief_historian',
      );
      goToStep('beat6');
    },
  });

  function getCooldownHTML(heading = 'Pause & Check the Evidence') {
    const sec = cooldown.getRemainingSeconds();
    const msg = cooldown.getFeedback();
    if (sec <= 0 && !msg) return '';
    return renderDiagnosticCooldownHTML({ remainingSec: sec, feedbackMessage: msg, heading });
  }

  function syncCooldownSlotsOnly() {
    if (!shellEl) return;
    const cooling = cooldown.isCoolingDown();
    const html = getCooldownHTML();
    shellEl.querySelectorAll('[data-dst-cooldown-slot]').forEach((slot) => {
      const slotStage = slot.getAttribute('data-dst-cooldown-slot');
      slot.innerHTML = slotStage === state.step ? html : '';
    });
    if (state.step === 'beat0') {
      shellEl.querySelectorAll('[data-charter-slip]').forEach((btn) => {
        btn.disabled = state.charterSolved || cooling;
      });
    } else if (state.step === 'beat1') {
      const testBtn = shellEl.querySelector('#dst-btn-test-vault');
      if (testBtn) testBtn.disabled = state.vaultUnlocked || cooling;
      shellEl.querySelectorAll('[data-vault-dial]').forEach((btn) => {
        btn.disabled = state.vaultUnlocked || cooling;
      });
      shellEl.querySelectorAll('[data-servi-quiz]').forEach((btn) => {
        btn.disabled = cooling;
      });
    } else if (state.step === 'beat2') {
      shellEl.querySelectorAll('[data-b2-m1], [data-b2-m3]').forEach((btn) => {
        btn.disabled = cooling;
      });
    } else if (state.step === 'beat4') {
      shellEl.querySelectorAll('[data-hut-quiz]').forEach((btn) => {
        btn.disabled = cooling;
      });
    } else if (state.step === 'beat5') {
      shellEl.querySelectorAll('[data-chunk-idx]').forEach((row) => {
        row.setAttribute('aria-disabled', cooling ? 'true' : 'false');
        row.style.pointerEvents = cooling ? 'none' : '';
        row.style.opacity = cooling ? '0.78' : '';
      });
    }
  }

  function renderHintPanelForStage(stageId) {
    const def = HINT_STAGE_DEFS[stageId];
    if (!def) return '';
    return renderThreeTierHintPanelHTML({
      stageId,
      npcName: 'Royal Archivist',
      npcRole: state.stageMode === 'gcse' ? 'AO1–AO3 Archive Guide' : '1086 Archive Guide',
      stageState: hintCtrl.getStageState(stageId),
      tiers: def.tiers,
      guidedActionLabel: def.guidedLabel,
      guidedBypassAttr: 'data-hh-guided-unlock',
    });
  }

  function syncHintSlotOnly() {
    if (!shellEl) return;
    const slot = shellEl.querySelector('#dst-hint-slot');
    if (slot && HINT_STAGE_DEFS[state.step]) {
      slot.innerHTML = renderHintPanelForStage(state.step);
    }
  }

  function awardOnce(key, bucket, pts) {
    if (state.awardedKeys.has(key)) return false;
    state.awardedKeys.add(key);
    state.score += pts;
    if (state.ledger[bucket] !== undefined) {
      state.ledger[bucket] += pts;
    }
    saveArcadePersonalBest('medieval_england', 'domesday_stubitone', 'all', state.score);
    return true;
  }

  function computeHutPeopleCount() {
    let total = 1;
    if (state.hutPeopleGroups.has('edith')) total += 1;
    if (state.hutPeopleGroups.has('five_kids')) total += 5;
    if (state.hutPeopleGroups.has('grandma')) total += 1;
    return total;
  }

  function allFourLocksComplete() {
    return (
      isStepTrulyComplete('beat0') &&
      isStepTrulyComplete('beat1') &&
      isStepTrulyComplete('beat2') &&
      isStepTrulyComplete('beat5')
    );
  }

  function allThreeStampsCorrect() {
    return STAMP_CHALLENGES.every((x) => state.stampAnswers[x.id] === x.isReal);
  }

  function isStepTrulyComplete(stepId) {
    if (stepId === 'cover') return state.step !== 'cover' || state.coverSecretsFound.size >= 2;
    if (stepId === 'beat0') return state.charterSolved && state.testedPinIds.size >= 2;
    if (stepId === 'beat1')
      return state.vaultUnlocked && state.serviQuizAnswer === 'mills_servi';
    if (stepId === 'beat2') return state.b2Solved.size >= 3;
    if (stepId === 'beat3') return state.assizeVerdictRevealed;
    if (stepId === 'beat4') {
      return (
        computeHutPeopleCount() >= 8 &&
        state.foundBlindSpots.has('untaxed_pets') &&
        state.hutQuizAnswer === 'about45'
      );
    }
    if (stepId === 'beat5') return state.b5SolvedClues.size >= 3;
    if (stepId === 'beat6') return allFourLocksComplete() && allThreeStampsCorrect();
    return false;
  }

  function persistSessionState() {
    if (typeof sessionStorage === 'undefined') return;
    try {
      const hintSnapshots = {};
      Object.keys(HINT_STAGE_DEFS).forEach((id) => {
        hintSnapshots[id] = hintCtrl.getStageState(id);
      });
      const payload = {
        charterAuthVersion: 4,
        step: state.step,
        stageMode: state.stageMode,
        gracefulTimeout: state.gracefulTimeout,
        score: state.score,
        xpAwarded: state.xpAwarded,
        awardedKeys: [...state.awardedKeys],
        ledger: state.ledger,
        bennetSightings: [...state.bennetSightings],
        coverSecretsFound: [...state.coverSecretsFound],
        wrongCharterSlips: [...state.wrongCharterSlips],
        charterSolved: state.charterSolved,
        selectedPinId: state.selectedPinId,
        testedPinIds: [...state.testedPinIds],
        swampSecretsFound: [...state.swampSecretsFound],
        beat1SubMode: state.beat1SubMode,
        vaultDials: [...state.vaultDials],
        vaultUnlocked: state.vaultUnlocked,
        foundFarehamAssets: [...state.foundFarehamAssets],
        farehamExtrasFound: [...state.farehamExtrasFound],
        serviReflected: state.serviReflected,
        serviQuizAnswer: state.serviQuizAnswer,
        xraySplitPct: state.xraySplitPct,
        selectedManorId: state.selectedManorId,
        b2MissionIdx: state.b2MissionIdx,
        b2Solved: [...state.b2Solved],
        assizeSpotsHeard: [...state.assizeSpotsHeard],
        rulingVikings: state.rulingVikings,
        rulingBishop: state.rulingBishop,
        assizeVerdictRevealed: state.assizeVerdictRevealed,
        hutPeopleGroups: [...state.hutPeopleGroups],
        foundBlindSpots: [...state.foundBlindSpots],
        hutQuizAnswer: state.hutQuizAnswer,
        translationPct: state.translationPct,
        b5ClueStep: state.b5ClueStep,
        b5SolvedClues: [...state.b5SolvedClues],
        stampAnswers: state.stampAnswers,
        archiveBounty1: state.archiveBounty1,
        archiveBounty2: state.archiveBounty2,
        debriefResponse: state.debriefResponse,
        debriefChoice: state.debriefChoice,
        debriefSubmitted: state.debriefSubmitted,
        debriefChecks: state.debriefChecks,
        hintSnapshots,
      };
      sessionStorage.setItem(SESSION_SAVE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function getDefaultSpeechForStep(stepId) {
    if (stepId === 'cover') {
      return {
        avatarKey: 'guy',
        speakerName: 'Master Guy of Winchester • Royal Domesday Scribe',
        speechText:
          'King William’s Exchequer clerks have opened the 1086 Hampshire inquiry. Complete all four archival locks across the Solent, Fareham, Winchester, and Stubbington to seal the royal return.',
        voClipId: null,
      };
    }
    if (stepId === 'beat0') {
      return {
        avatarKey: 'guy',
        speakerName: 'Master Guy of Winchester • Stage 1 of 7',
        speechText:
          'Stage One: authenticate the 1086 Royal Writ by flagging the single planted anachronism, then inspect two Hampshire coastal settlements on the Solent map.',
        voClipId: null,
      };
    }
    if (stepId === 'beat1') {
      if (state.beat1SubMode === 'servi') {
        return {
          avatarKey: 'gyrth',
          speakerName: 'Gyrth • Enslaved Ploughman in Fareham (1 of 10 Servi)',
          speechText:
            'The Bishop’s scribe wrote all ten of us down on the parchment right beside the plough-oxen. In 1086 Fareham, enslaved workers own no land, and we cannot leave.',
          voClipId: 'beat1_gyrth_servi',
        };
      }
      return {
        avatarKey: 'odo',
        speakerName: 'Reeve Odo of Fareham • Stage 2 of 7',
        speechText:
          'I swear upon Saint Swithin’s relics, my Lord Commissioner—Fareham possesses barely two working watermills on the Wallington stream.',
        voClipId: null,
      };
    }
    if (stepId === 'beat2') {
      return {
        avatarKey: 'guy',
        speakerName: 'Master Guy of Winchester • Stage 3 of 7',
        speechText:
          'Stage Three: drag the brass 1066–1086 divider across the Solent map to compare Anglo-Saxon and Norman landholders, then solve all three map clues.',
        voClipId: null,
      };
    }
    if (stepId === 'beat3') {
      return {
        avatarKey: 'villager',
        speakerName: 'Wulf of Fareham • Stage 4 of 7 (Royal Courtroom)',
        speechText:
          'My Lord Commissioner, King Edward cut Fareham’s tax from thirty hides to twenty because Viking raiders attacked us from the sea! Now Norman Bishop Walkelin demands £20 when our whole town only makes £16!',
        voClipId: 'beat3_villager_plea',
      };
    }
    if (stepId === 'beat4') {
      return {
        avatarKey: 'monk',
        speakerName: 'Brother Aldwin • Stage 5 of 7 (Cottage #3)',
        speechText:
          'In my chronicle I complained that not one single ox, cow, or pig was left out of William’s shameful book. Inspect Stubbington Cottage Three to count who the scribes REALLY missed.',
        voClipId: 'beat4_monk_myth',
      };
    }
    if (stepId === 'beat5') {
      return {
        avatarKey: 'monk',
        speakerName: 'Great Domesday Folio 46v • Stage 6 of 7 (Crack the Latin)',
        speechText:
          'Behold Stubbington’s genuine 1086 entry on Folio 46: Hugo de Port tenet de rege Stubitone. Use the Scribe Key to tap the three matching Latin lines.',
        voClipId: 'beat5_stubitone_latin',
      };
    }
    if (stepId === 'beat6') {
      if (state.gracefulTimeout && Object.keys(state.stampAnswers).length < 3) {
        return {
          avatarKey: 'guy',
          speakerName: '18-Minute Target Reached — Historian’s Report Ready',
          speechText:
            'Your study timer reached 18 minutes, so your dossier is calmly sealed. Complete the 4-step Historian’s Report below—nothing is lost.',
          voClipId: 'beat5_debrief_historian',
        };
      }
      if (Object.keys(state.stampAnswers).length >= 3) {
        return {
          avatarKey: 'guy',
          speakerName: 'Royal Audit Complete — Filing the Historian’s Report',
          speechText:
            'Royal Audit complete! Every village statistic you investigated comes straight from the real 1086 Domesday Book, while our composite voices represent the unnamed locals left out.',
          voClipId: 'beat5_debrief_historian',
        };
      }
      return {
        avatarKey: 'guy',
        speakerName: 'Master Guy of Winchester • Stage 7 of 7 (Final Check)',
        speechText:
          'Final verification: classify each of these three claims as a Verified 1086 Record or a Historical Myth to affix the Great Seal and unlock your Historian’s Report.',
        voClipId: null,
      };
    }
    return getDefaultSpeechForStep('cover');
  }

  function hydrateSessionState() {
    if (ctx.freshSession || typeof sessionStorage === 'undefined') return;
    try {
      const raw = sessionStorage.getItem(SESSION_SAVE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return;
      if (s.step && STEPS.some((x) => x.id === s.step) && !requestedRoom) state.step = s.step;
      if (!ctx.stageMode && ctx.unitId !== 'anglo_saxon_norman' && (s.stageMode === 'ks3' || s.stageMode === 'gcse')) {
        state.stageMode = s.stageMode;
      }
      state.gracefulTimeout = Boolean(s.gracefulTimeout);
      if (typeof s.score === 'number') state.score = s.score;
      state.xpAwarded = Boolean(s.xpAwarded);
      if (Array.isArray(s.awardedKeys)) state.awardedKeys = new Set(s.awardedKeys);
      if (s.ledger && typeof s.ledger === 'object') state.ledger = { ...state.ledger, ...s.ledger };
      if (Array.isArray(s.bennetSightings)) state.bennetSightings = new Set(s.bennetSightings);
      if (Array.isArray(s.coverSecretsFound))
        state.coverSecretsFound = new Set(s.coverSecretsFound);
      // Safely migrate old v3 sessions (ignore retired charterTiles, preserve charterSolved!)
      if (Array.isArray(s.wrongCharterSlips)) {
        state.wrongCharterSlips = new Set(
          s.wrongCharterSlips.filter((id) => CHARTER_AUTH_SLIPS.some((sl) => sl.id === id)),
        );
      }
      state.charterSolved = Boolean(s.charterSolved);
      if (s.selectedPinId) state.selectedPinId = s.selectedPinId;
      if (Array.isArray(s.testedPinIds)) state.testedPinIds = new Set(s.testedPinIds);
      if (Array.isArray(s.swampSecretsFound))
        state.swampSecretsFound = new Set(s.swampSecretsFound);
      if (s.beat1SubMode) state.beat1SubMode = s.beat1SubMode;
      if (Array.isArray(s.vaultDials) && s.vaultDials.length === 3)
        state.vaultDials = [...s.vaultDials];
      state.vaultUnlocked = Boolean(s.vaultUnlocked);
      if (Array.isArray(s.foundFarehamAssets))
        state.foundFarehamAssets = new Set(s.foundFarehamAssets);
      if (Array.isArray(s.farehamExtrasFound))
        state.farehamExtrasFound = new Set(s.farehamExtrasFound);
      state.serviReflected = Boolean(s.serviReflected);
      state.serviQuizAnswer = s.serviQuizAnswer || null;
      if (typeof s.xraySplitPct === 'number') state.xraySplitPct = s.xraySplitPct;
      if (s.selectedManorId) state.selectedManorId = s.selectedManorId;
      if (typeof s.b2MissionIdx === 'number') state.b2MissionIdx = s.b2MissionIdx;
      if (Array.isArray(s.b2Solved)) state.b2Solved = new Set(s.b2Solved);
      if (Array.isArray(s.assizeSpotsHeard)) state.assizeSpotsHeard = new Set(s.assizeSpotsHeard);
      state.rulingVikings = s.rulingVikings || null;
      state.rulingBishop = s.rulingBishop || null;
      state.assizeVerdictRevealed = Boolean(s.assizeVerdictRevealed);
      if (Array.isArray(s.hutPeopleGroups)) state.hutPeopleGroups = new Set(s.hutPeopleGroups);
      if (Array.isArray(s.foundBlindSpots)) state.foundBlindSpots = new Set(s.foundBlindSpots);
      state.hutQuizAnswer = s.hutQuizAnswer || null;
      if (typeof s.translationPct === 'number') state.translationPct = s.translationPct;
      if (typeof s.b5ClueStep === 'number') state.b5ClueStep = s.b5ClueStep;
      if (Array.isArray(s.b5SolvedClues)) state.b5SolvedClues = new Set(s.b5SolvedClues);
      if (s.stampAnswers && typeof s.stampAnswers === 'object') state.stampAnswers = s.stampAnswers;
      state.archiveBounty1 = s.archiveBounty1 || null;
      state.archiveBounty2 = s.archiveBounty2 || null;
      if (typeof s.debriefResponse === 'string') state.debriefResponse = s.debriefResponse;
      if (typeof s.debriefChoice === 'string') state.debriefChoice = s.debriefChoice;
      state.debriefSubmitted = Boolean(s.debriefSubmitted);
      if (Array.isArray(s.debriefChecks) && s.debriefChecks.length === 2) {
        state.debriefChecks = [Boolean(s.debriefChecks[0]), Boolean(s.debriefChecks[1])];
      }
      if (s.hintSnapshots && typeof s.hintSnapshots === 'object') {
        Object.keys(HINT_STAGE_DEFS).forEach((id) => {
          if (s.hintSnapshots[id]) hintCtrl.restoreStage(id, s.hintSnapshots[id]);
        });
      }
      if (s.step && STEPS.some((x) => x.id === s.step)) {
        const sp = getDefaultSpeechForStep(state.step);
        state.avatarKey = sp.avatarKey;
        state.speakerName = sp.speakerName;
        state.speechText = sp.speechText;
        state.lastVoClipId = sp.voClipId;
      }
    } catch (_) {}
  }

  function resetAuditProgress() {
    try {
      sessionStorage.removeItem(SESSION_SAVE_KEY);
    } catch (_) {}
    doorPush.clear();
    clearCinemaTimer();
    cinemaVoice.stop();
    stopEscapeReadAloud();
    audio.stopVoice();
    cooldown.reset();
    hintCtrl.reset();
    pacingTimer.reset();
    state.step = 'cover';
    state.prologueIdx = 0;
    state.epilogueIdx = 0;
    state.xpAwarded = false;
    state.gracefulTimeout = false;
    state.resetArmed = false;
    state.closeArmed = false;
    state.activeModal = null;
    state.score = 0;
    state.awardedKeys.clear();
    state.ledger = {
      cover: 0,
      beat0: 0,
      beat1: 0,
      beat2: 0,
      beat3: 0,
      beat4: 0,
      beat5: 0,
      beat6: 0,
      turnips: 0,
    };
    state.bennetSightings.clear();
    state.coverSecretsFound.clear();
    state.wrongCharterSlips.clear();
    state.charterSolved = false;
    state.selectedPinId = 'gosport';
    state.testedPinIds.clear();
    state.peekSwampAnyway = false;
    state.swampSecretsFound.clear();
    state.beat1SubMode = 'hunt';
    state.vaultDials = [2, 0, 0];
    state.vaultUnlocked = false;
    state.vaultFeedback = '';
    state.foundFarehamAssets.clear();
    state.farehamExtrasFound.clear();
    state.serviReflected = false;
    state.serviQuizAnswer = null;
    state.xraySplitPct = 43;
    state.selectedManorId = 'stubbington';
    state.showModernGhost = false;
    state.b2MissionIdx = 0;
    state.b2Solved.clear();
    state.b2WrongAttempt = '';
    state.assizeSpotsHeard.clear();
    state.rulingVikings = null;
    state.rulingBishop = null;
    state.assizeVerdictRevealed = false;
    state.hutPeopleGroups = new Set(['husband_head']);
    state.foundBlindSpots.clear();
    state.hutQuizAnswer = null;
    state.translationPct = 0;
    state.activeChunkIdx = 0;
    state.b5ClueStep = 0;
    state.b5SolvedClues.clear();
    state.b5WrongChunkIdx = -1;
    state.stampAnswers = {};
    state.archiveBounty1 = null;
    state.archiveBounty2 = null;
    state.debriefResponse = '';
    state.debriefChoice = '';
    state.debriefSubmitted = false;
    state.debriefChecks = [false, false];
    lastHintWaitKey = '';
    pacingTimer.pause();
    audio.setMode('overture');
    const sp = getDefaultSpeechForStep('cover');
    setSpeech(sp.avatarKey, sp.speakerName, sp.speechText, sp.voClipId);
    mountedSceneSignature = '';
    render({ isStepNavigation: true });
  }

  hydrateSessionState();
  if (HINT_STAGE_DEFS[state.step]) {
    pacingTimer.start();
  }

  function cleanupFx() {
    if (activeFx) {
      activeFx.destroy();
      activeFx = null;
    }
  }

  function captureScrollSnapshot() {
    const modalEl = document.getElementById('hh-classroom-lab-modal');
    const mainEl = document.getElementById('main-content');
    return {
      winX: typeof window !== 'undefined' ? window.scrollX : 0,
      winY: typeof window !== 'undefined' ? window.scrollY : 0,
      shellTop: shellEl ? shellEl.scrollTop : 0,
      modalTop: modalEl ? modalEl.scrollTop : 0,
      mainTop: mainEl ? mainEl.scrollTop : 0,
    };
  }

  function restoreScrollSnapshot(snap) {
    if (!snap) return;
    if (shellEl && shellEl.scrollTop !== snap.shellTop) shellEl.scrollTop = snap.shellTop;
    const modalEl = document.getElementById('hh-classroom-lab-modal');
    if (modalEl && modalEl.scrollTop !== snap.modalTop) modalEl.scrollTop = snap.modalTop;
    const mainEl = document.getElementById('main-content');
    if (mainEl && mainEl.scrollTop !== snap.mainTop) mainEl.scrollTop = snap.mainTop;
    if (
      typeof window !== 'undefined' &&
      (window.scrollY !== snap.winY || window.scrollX !== snap.winX)
    ) {
      window.scrollTo(snap.winX, snap.winY);
    }
  }

  function preserveScrollPosition(mutatorFn) {
    const usePointerSnap =
      pointerDownSnap && !pointerMovedDuringTap && Date.now() - pointerDownTime < 800;
    const snap = usePointerSnap ? pointerDownSnap : captureScrollSnapshot();
    mutatorFn();
    restoreScrollSnapshot(snap);
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        if (!unmounted) restoreScrollSnapshot(snap);
      });
    }
  }

  function nudgeNextButtonIntoViewIfOffscreen() {
    if (!shellEl || typeof window === 'undefined') return;
    setTimeout(() => {
      if (unmounted || !shellEl) return;
      const btn = shellEl.querySelector('.dst-next-btn, .dst-victory-card');
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      if (rect.bottom > window.innerHeight + 18) {
        btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }, 90);
  }

  function scrollStageToTopOnStepChange() {
    if (shellEl) shellEl.scrollTop = 0;
    const modalEl = document.getElementById('hh-classroom-lab-modal');
    if (modalEl) modalEl.scrollTop = 0;
    if (!state.isFullscreen && !modalEl && shellEl && typeof window !== 'undefined') {
      const rect = shellEl.getBoundingClientRect();
      if (rect.top < 0) {
        window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - 12), behavior: 'instant' });
      }
    }
  }

  // Always stops previous speech immediately so audio NEVER bleeds across clicks or stages!
  function setSpeech(avatarKey, speaker, text, voClipId = null) {
    cinemaVoice.stop();
    stopEscapeReadAloud();
    audio.stopVoice();
    state.avatarKey = avatarKey || 'guy';
    state.speakerName = speaker;
    state.speechText = text;
    state.lastVoClipId = voClipId || null;
    if (voClipId) {
      audio.playVoice(voClipId);
    }
  }

  audio.onVoStateChange = () => {
    if (!unmounted && shellEl) {
      const spSlot = shellEl.querySelector('#dst-speech-slot');
      if (spSlot) spSlot.innerHTML = renderSpeechInnerHTML();
      const covSlot = shellEl.querySelector('#dst-cover-quote-slot');
      if (covSlot) covSlot.innerHTML = renderCoverQuoteInnerHTML();
    }
  };

  function triggerHintPulse() {
    state.hintShimmer = true;
    shellEl?.classList.add('dst-hint-shimmer');
    if (shimmerTimeout) clearTimeout(shimmerTimeout);
    shimmerTimeout = setTimeout(() => {
      state.hintShimmer = false;
      shellEl?.classList.remove('dst-hint-shimmer');
    }, 2200);
  }

  function resolveMusicMode() {
    if (state.step === 'cover') return 'overture';
    if (state.step === 'beat0') return 'marsh_shanty';
    if (state.step === 'beat1') return state.beat1SubMode === 'servi' ? 'solemn' : 'millwheel_jig';
    if (state.step === 'beat2') return 'norman_march';
    if (state.step === 'beat3') return 'assize';
    if (state.step === 'beat4') return 'hearth_pastoral';
    if (state.step === 'beat5') return 'scriptorium';
    return Object.keys(state.stampAnswers).length >= 3 ? 'victory_jubilee' : 'overture';
  }

  function getSceneSignature() {
    if (!data) return 'loading';
    if (state.step === 'beat0') return 'beat0';
    if (state.step === 'beat1') return `beat1:${state.beat1SubMode}`;
    if (state.step === 'beat6') {
      return `beat6:${Object.keys(state.stampAnswers).length >= 3 ? 'won' : 'stamps'}`;
    }
    return state.step;
  }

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
      if (!unmounted) goToStep(nextStep);
    },
  });

  function triggerDstDoorPush(beatId) {
    const info = DOORWAY_PULL[beatId];
    if (!info) return;
    ambience.playSfx('door_rumble');
    doorPush.trigger(info.next, info.line);
  }

  function renderDstDoorPushHTML(beatId) {
    const info = DOORWAY_PULL[beatId];
    if (!info) return '';
    const ps = doorPush.getState();
    const active = ps.active && ps.targetStep === info.next;
    return renderDoorwayPushBannerHTML({
      active,
      line: info.line,
      continueLabel: 'Enter Now →',
      continueClass: 'dst-next-btn',
      continueAttrs: `data-complete-next="${info.next}"`,
      stayAttrs: 'data-hh-cancel-push="1"',
    });
  }

  function playDstCinemaClip(kind, idx) {
    const prefix = kind === 'epilogue' ? 'domesday_end' : 'domesday_pro';
    const maxLen = kind === 'epilogue' ? DOMESDAY_EPILOGUE_SLIDES.length : DOMESDAY_PROLOGUE_SLIDES.length;
    clearCinemaTimer();
    audio.setCinemaDuck?.(true);
    ambience.setDucked(true);
    cinemaVoice.play(`${prefix}_${idx + 1}`, () => {
      audio.setCinemaDuck?.(false);
      ambience.setDucked(false);
      if (!canAutoPush() || state.step !== kind) return;
      cinemaAdvanceTimer = setTimeout(() => {
        cinemaAdvanceTimer = null;
        if (!canAutoPush() || state.step !== kind) return;
        if (kind === 'prologue') {
          if (state.prologueIdx < maxLen - 1) {
            state.prologueIdx += 1;
            mountedSceneSignature = '';
            render();
            playDstCinemaClip('prologue', state.prologueIdx);
          } else {
            goToStep('beat0');
          }
        } else if (kind === 'epilogue') {
          if (state.epilogueIdx < maxLen - 1) {
            state.epilogueIdx += 1;
            mountedSceneSignature = '';
            render();
            playDstCinemaClip('epilogue', state.epilogueIdx);
          } else {
            goToStep('beat6');
          }
        }
      }, 1400);
    });
  }

  function goToStep(nextStep) {
    doorPush.clear();
    clearCinemaTimer();
    cinemaVoice.stop();
    stopEscapeReadAloud();
    audio.stopVoice();
    audio.setCinemaDuck?.(false);
    ambience.setDucked(false);
    cooldown.reset();
    state.step = nextStep;
    state.resetArmed = false;
    state.closeArmed = false;
    lastHintWaitKey = '';
    ambience.setScene(SCENE_BY_STEP[nextStep] ?? null);

    if (HINT_STAGE_DEFS[nextStep]) {
      hintCtrl.enterStage(nextStep, HINT_STAGE_DEFS[nextStep].label);
      pacingTimer.start();
    } else {
      pacingTimer.pause();
    }

    if (nextStep === 'prologue') {
      audio.setMode('overture');
      persistSessionState();
      render({ isStepNavigation: true });
      playDstCinemaClip('prologue', state.prologueIdx);
      return;
    }
    if (nextStep === 'epilogue') {
      audio.setMode('victory_jubilee');
      persistSessionState();
      render({ isStepNavigation: true });
      playDstCinemaClip('epilogue', state.epilogueIdx);
      return;
    }
    audio.setMode(resolveMusicMode());

    if (nextStep === 'beat6') {
      if (allFourLocksComplete() && allThreeStampsCorrect()) {
        if (!state.xpAwarded) {
          state.xpAwarded = true;
          ctx.onRoundComplete?.();
        }
        saveArcadePersonalBest('medieval_england', 'domesday_stubitone', 'all', state.score);
      }
    }
    const sp = getDefaultSpeechForStep(nextStep);
    setSpeech(sp.avatarKey, sp.speakerName, sp.speechText, sp.voClipId);

    persistSessionState();
    preloadUpcomingStageAssets(nextStep);
    render({ isStepNavigation: true });
  }

  function toggleFullscreenMode() {
    state.isFullscreen = !state.isFullscreen;
    shellEl?.classList.toggle('dst-is-fullscreen', state.isFullscreen);
    ctx.onFullscreenChange?.(state.isFullscreen);
    if (state.isFullscreen) {
      const isMobileViewport = typeof window !== 'undefined' && window.innerWidth <= 932;
      if (!isMobileViewport && shellEl?.requestFullscreen) {
        shellEl
          .requestFullscreen()
          .then(() => {
            enteredBrowserFs = true;
          })
          .catch(() => {});
      }
    } else if (document.fullscreenElement && document.exitFullscreen) {
      enteredBrowserFs = false;
      document.exitFullscreen().catch(() => {});
    }
    syncHudOnly();
  }

  const onBrowserFsChange = () => {
    if (enteredBrowserFs && typeof document !== 'undefined' && !document.fullscreenElement) {
      enteredBrowserFs = false;
      state.isFullscreen = false;
      shellEl?.classList.remove('dst-is-fullscreen');
      ctx.onFullscreenChange?.(false);
      syncHudOnly();
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('fullscreenchange', onBrowserFsChange);
  }

  // =========================================================================
  // PRINTABLE CERTIFICATES & YEAR 7 CLASS DRAMA SCRIPT (100% ANONYMOUS)
  // =========================================================================
  function openPrintableCommissionerWarrant() {
    if (typeof window === 'undefined') return;
    const win = window.open('', '_blank', 'width=880,height=660');
    if (!win) return;
    const rank = computeRankFromScore(state.score);
    const dateStr = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    win.document.write(`<!DOCTYPE html>
      <html lang="en"><head><meta charset="utf-8"><title>1086 Royal Domesday Commissioner Warrant</title>
      <style>
        body { font-family: Georgia, serif; background: #f8fafc; margin: 0; padding: 24px; text-align: center; color: #1c1917; }
        .warrant { max-width: 760px; margin: 0 auto; padding: 32px 38px; background: #fffbeb; border: 7px double #92400e; border-radius: 16px; box-shadow: 0 12px 30px rgba(0,0,0,0.12); }
        .kicker { font-family: system-ui, sans-serif; font-size: 11px; font-weight: 900; letter-spacing: 1.5px; color: #9a3412; text-transform: uppercase; }
        h1 { font-size: 28px; margin: 8px 0 4px; color: #1c1917; }
        .rank { font-size: 18px; font-weight: bold; color: #15803d; margin: 6px 0 14px; }
        .line { display: inline-block; width: 280px; border-bottom: 2px solid #44403c; margin: 12px 0 4px; height: 24px; }
        .pills { display: flex; flex-wrap: wrap; justify-content: center; gap: 7px; margin: 14px 0 18px; font-family: system-ui, sans-serif; font-size: 11.5px; font-weight: 800; }
        .pill { padding: 4px 11px; border-radius: 999px; background: #dcfce7; border: 1px solid #16a34a; color: #14532d; }
        @media print { .no-print { display: none; } body { background: #fff; padding: 0; } }
      </style></head><body>
      <div class="warrant">
        <div class="kicker">HistoryStep • Key Stage 3 Medieval England (1066–1086)</div>
        <div style="font-size:42px;margin:6px 0;">${rank.icon}</div>
        <h1>Royal 1086 Domesday Commissioner Warrant</h1>
        <div class="rank">Official Rank: ${rank.title} (${state.score} Silver Pennies)</div>
        <p style="font-size:14.5px;color:#44403c;margin:0 0 8px;">Awarded for completing <em>The 1086 Domesday Survey: Stubitone</em> &amp; investigating genuine 1086 Hampshire Domesday records</p>
        <div><span class="line"></span><div style="font-size:12px;color:#57534e;">Royal Commissioner’s Name</div></div>
        <div class="pills">
          <span class="pill">${isStepTrulyComplete('beat0') ? '✓' : '○'} 1086 Solent Town Audit</span>
          <span class="pill">${isStepTrulyComplete('beat1') ? '✓' : '○'} Fareham’s 5 Mills &amp; 10 Servi</span>
          <span class="pill">${isStepTrulyComplete('beat2') ? '✓' : '○'} 1066 Saxon Land Shift</span>
          <span class="pill">${isStepTrulyComplete('beat3') ? '✓' : '○'} Fareham Viking Tax Verdict</span>
          <span class="pill">${isStepTrulyComplete('beat4') ? '✓' : '○'} Stubbington Hidden Households</span>
          <span class="pill">${isStepTrulyComplete('beat5') ? '✓' : '○'} Folio 46v Latin Decoded</span>
          <span class="pill">📜 Archival Field Notes: ${state.bennetSightings.size}/3</span>
        </div>
        <div style="font-size:12.5px;color:#57534e;">Sealed at Winchester • ${dateStr}</div>
        <div class="no-print" style="margin-top:18px;">
          <button onclick="window.print()" style="padding:10px 22px;font-weight:800;border-radius:8px;border:none;background:#b45309;color:#fff;cursor:pointer;">🖨️ Print / Save Warrant as PDF</button>
        </div>
      </div></body></html>`);
    win.document.close();
  }

  function openPrintableClassDramaScript() {
    if (typeof window === 'undefined') return;
    const win = window.open('', '_blank', 'width=900,height=720');
    if (!win) return;
    win.document.write(`<!DOCTYPE html>
      <html lang="en"><head><meta charset="utf-8"><title>1086 Domesday Class Voice-Acting Script</title>
      <style>
        body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 24px; color: #1c1917; background: #fff; }
        .wrap { max-width: 780px; margin: 0 auto; }
        h1 { font-family: Georgia, serif; font-size: 22px; margin: 4px 0; }
        .sub { font-size: 13px; color: #57534e; margin-bottom: 14px; border-bottom: 2px solid #b45309; padding-bottom: 8px; }
        .cue { border: 1.5px solid #d6d3d1; border-radius: 8px; padding: 8px 12px; margin-bottom: 8px; page-break-inside: avoid; }
        .role { font-weight: 900; font-size: 13px; color: #9a3412; }
        .dir { font-size: 11.5px; font-style: italic; color: #57534e; margin-bottom: 3px; }
        .line { font-family: Georgia, serif; font-size: 14px; font-weight: 700; color: #0f172a; }
        @media print { .no-print { display: none; } body { padding: 10px; } }
      </style></head><body>
      <div class="wrap">
        <div class="no-print" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;">
          <strong style="color:#9a3412;">HistoryStep • Year 7 Drama &amp; Oracy Extension</strong>
          <button onclick="window.print()" style="padding:8px 18px;font-weight:800;border-radius:8px;border:none;background:#ea580c;color:#fff;cursor:pointer;">🖨️ Print Class Script</button>
        </div>
        <h1>🎭 The 1086 Domesday Survey — Class Read-Aloud Script</h1>
        <div class="sub">Assign 8 pupils a historical voice for live classroom read-aloud during the 1086 audit.</div>
        ${DRAMA_CAST_SCRIPT.map(
          (c, i) => `
          <div class="cue">
            <div class="role">#${i + 1} • ${c.role}</div>
            <div class="dir">Acting tip: ${c.direction}</div>
            <div class="line">&ldquo;${c.line}&rdquo;</div>
          </div>
        `,
        ).join('')}
      </div></body></html>`);
    win.document.close();
  }

  // =========================================================================
  // PARTIAL HTML FRAGMENT BUILDERS
  // =========================================================================
  function getStageMicroHint() {
    if (state.step === 'beat0') {
      if (!state.charterSolved) {
        return '🎯 Step 1/2: Flag the 1 fake anachronism at the 1086 Charter Desk';
      }
      if (state.testedPinIds.size < 2) {
        return `🎯 Step 2/2: Tap ${2 - state.testedPinIds.size} more town${2 - state.testedPinIds.size === 1 ? '' : 's'} on the Solent map to rewind to 1086`;
      }
      return '✅ Stage 1 Complete — click the Enter Now button!';
    }
    if (state.step === 'beat1') {
      if (state.beat1SubMode === 'servi') {
        return state.serviQuizAnswer === 'mills_servi'
          ? '✅ Stage 2 Complete — click the Enter Now button!'
          : '🎯 Answer Gyrth’s quick check below to unlock Stage 3';
      }
      if (!state.vaultUnlocked) {
        return '🎯 Read Evidence Slips A–C, set the 3 brass dials (Mills / Pigs / Servi), then click Unlock';
      }
      return '✅ Vault cracked! Click Part B (10 Servi) to meet Gyrth';
    }
    if (state.step === 'beat2') {
      const done = state.b2Solved.size;
      if (done < 3) {
        return `🎯 Drag the 1066↔1086 X-Ray bar on the map, then answer the 3 clues (${done}/3 solved)`;
      }
      return '✅ Stage 3 Complete — click the Enter Now button!';
    }
    if (state.step === 'beat3') {
      if (state.assizeVerdictRevealed) return '✅ Verdict revealed — click Next Stage!';
      if (!state.rulingVikings || !state.rulingBishop) {
        return '🎯 Tap witnesses to hear both sides, pick BOTH Royal Rulings, then Slam the Gavel';
      }
      return '🎯 Both rulings picked — click SLAM THE GAVEL now!';
    }
    if (state.step === 'beat4') {
      const found = state.hutPeopleGroups.size - 1; // exclude husband_head
      const foundPets = state.foundBlindSpots.has('untaxed_pets');
      if (found < 3 || !foundPets) {
        return `🎯 Step 1/2: Check Hut #3 cards (${found}/3 family + ${foundPets ? 1 : 0}/1 farm check)`;
      }
      if (state.hutQuizAnswer !== 'about45') {
        return '🎯 Step 2/2: Answer the real Stubbington headcount question below';
      }
      return '✅ Stage 5 Complete — click the Enter Now button!';
    }
    if (state.step === 'beat5') {
      if (state.b5SolvedClues.size < 3) {
        return `🎯 Read the Scribe Key, then TAP the matching Latin line on the parchment (${state.b5SolvedClues.size}/3 cracked)`;
      }
      return '✅ All 3 Latin clues cracked — click Final Stage!';
    }
    if (state.step === 'beat6') {
      const stamped = Object.keys(state.stampAnswers).length;
      if (stamped < 3 && !state.gracefulTimeout) {
        return `🎯 Classify all 3 claims as Verified 1086 or Historical Myth (${stamped}/3 done)`;
      }
      return '📜 Complete your 4-step Historian’s Report & Case File Revision Card!';
    }
    return '🎯 Choose KS3 or GCSE mode, then press Watch Opening or Enter Room 1';
  }

  function renderMissionBannerHTML(text, progressText, isDone) {
    return `
      <div class="dst-mission-banner ${isDone ? 'is-complete' : ''}">
        <span>${isDone ? '✅' : '🎯'} ${text}</span>
        <span class="dst-mission-progress">${progressText}</span>
      </div>
    `;
  }

  function renderVoControlsHTML() {
    const playing = audio.isVoicePlaying();
    if (!state.lastVoClipId && !playing) return '';
    return `
      <span style="display:inline-flex;align-items:center;gap:5px;">
        ${
          playing
            ? `<button type="button" class="dst-vo-pill-btn" data-vo-act="stop" title="Stop current character voice">
                 <i class="fa-solid fa-stop"></i> Stop
               </button>`
            : ''
        }
        ${
          state.lastVoClipId
            ? `<button type="button" class="dst-vo-pill-btn" data-vo-act="replay" title="Replay character voice line">
                 <i class="fa-solid fa-volume-high"></i> Replay
               </button>`
            : ''
        }
      </span>
    `;
  }

  function renderTopBarInnerHTML() {
    const curIdx = Math.max(
      0,
      STEPS.findIndex((s) => s.id === state.step),
    );
    const prevStep = curIdx > 0 ? STEPS[curIdx - 1].id : '';
    const nextStep = curIdx < STEPS.length - 1 ? STEPS[curIdx + 1].id : '';

    return `
      <div class="dst-step-strip" role="tablist" aria-label="1086 Domesday Stages">
        ${STEPS.map((s) => {
          const isAct = state.step === s.id;
          const isDone = isStepTrulyComplete(s.id);
          return `
            <button type="button" role="tab" aria-selected="${isAct}"
                    class="dst-step-pill ${isAct ? 'is-active' : ''} ${isDone ? 'is-done' : ''}"
                    data-goto-step="${s.id}">
              ${isDone && !isAct ? '✓ ' : ''}${s.short}
            </button>
          `;
        }).join('')}
      </div>

      <div class="dst-mobile-step-nav" aria-label="Mobile Stage Switcher">
        <button type="button" class="dst-mob-arrow-btn" id="dst-mob-prev" ${prevStep ? `data-goto-step="${prevStep}"` : 'disabled'} aria-label="Previous Stage">
          <i class="fa-solid fa-chevron-left"></i>
        </button>
        <select id="dst-mob-step-select" class="dst-mobile-step-select" aria-label="Choose 1086 Domesday Stage">
          ${STEPS.map((s) => {
            const isAct = state.step === s.id;
            const isDone = isStepTrulyComplete(s.id);
            return `<option value="${s.id}" ${isAct ? 'selected' : ''}>${isDone && !isAct ? '✓ ' : ''}${s.mob}</option>`;
          }).join('')}
          ${state.score > 0 || state.step !== 'cover' ? `<option value="__reset__">↺ Restart Audit</option>` : ''}
        </select>
        <button type="button" class="dst-mob-arrow-btn" id="dst-mob-next" ${nextStep ? `data-goto-step="${nextStep}"` : 'disabled'} aria-label="Next Stage">
          <i class="fa-solid fa-chevron-right"></i>
        </button>
      </div>

      <div class="dst-ctrl-group">
        <span class="dst-score-chip" title="Your Silver Penny Score (carries over to Stage 7 Royal Rank!)">
          🪙 ${state.score}<span class="dst-score-verb"> pts</span> • ${state.bennetSightings.size >= 3 ? '📜 3/3★' : `📜 ${state.bennetSightings.size}/3`}
        </span>
        <button type="button" class="dst-icon-btn dst-hide-narrow" data-dst-action="drama" title="1086 Studio Cast & Printable Class Read-Aloud Script">
          <i class="fa-solid fa-masks-theater"></i>
          <span class="dst-btn-lbl">Class Script</span>
        </button>
        ${
          state.score > 0 || state.step !== 'cover'
            ? `<button type="button" class="dst-icon-btn dst-hide-narrow ${state.resetArmed ? 'is-armed-warn' : ''}" data-dst-action="reset" title="${state.resetArmed ? 'Click again to confirm restart' : 'Restart 1086 Audit'}" aria-label="Restart Audit">
                 <i class="fa-solid fa-rotate-left"></i>${state.resetArmed ? '<span class="dst-btn-lbl">Sure?</span>' : ''}
               </button>`
            : ''
        }
        <button type="button" class="dst-icon-btn ${audio.musicEnabled && !audio.muted ? 'is-active' : ''}" data-dst-action="music" title="Background Music: ${audio.getActiveTrackTitle()} — Click to toggle music while keeping character voices" aria-label="Toggle Background Music">
          <i class="fa-solid fa-music"></i>
          <span class="dst-btn-lbl">${audio.musicEnabled && !audio.muted ? 'Music On' : 'Music Off'}</span>
        </button>
        <button type="button" class="dst-icon-btn ${!audio.muted ? 'is-active' : ''}" data-dst-action="mute" title="${audio.muted ? 'Unmute All Audio & Voices' : 'Mute All Audio & Voices'}" aria-label="Toggle All Audio">
          <i class="fa-solid ${audio.muted ? 'fa-volume-xmark' : 'fa-volume-high'}"></i>
          <span class="dst-btn-lbl">${audio.muted ? 'Muted' : 'Voices'}</span>
        </button>
        ${
          !ctx.embeddedInArcade
            ? `<button type="button" id="dst-fs-btn" class="dst-icon-btn ${state.isFullscreen ? 'is-active' : ''}" data-dst-action="fs" title="Toggle Full-Screen View" aria-label="Toggle Full Screen">
                 <i class="fa-solid ${state.isFullscreen ? 'fa-compress' : 'fa-expand'}"></i>
                 <span class="dst-btn-lbl">${state.isFullscreen ? 'Windowed' : 'Full Screen'}</span>
               </button>`
            : ''
        }
        ${
          typeof ctx.onCloseModal === 'function'
            ? `<button type="button" class="dst-icon-btn ${state.closeArmed ? 'is-armed-warn' : ''}" data-dst-action="close" style="border-color:#ef4444;color:#fecaca;" aria-label="Close Adventure">
                 <i class="fa-solid fa-xmark"></i><span class="dst-btn-lbl">${state.closeArmed ? 'Exit?' : 'Close'}</span>
               </button>`
            : ''
        }
      </div>
    `;
  }

  function renderSpeechInnerHTML() {
    const av = SPEAKER_AVATARS[state.avatarKey] || SPEAKER_AVATARS.guy;
    const objectiveLine = getStageMicroHint();
    return `
      <div class="dst-avatar-medallion"
           style="background:${av.bg};border:2px solid ${av.border};display:flex;align-items:center;justify-content:center;font-size:1.35rem;line-height:1;"
           aria-hidden="true">${av.icon}</div>
      <div style="flex:1;min-width:0;">
        <div class="dst-speech-speaker">
          <span>🎙️ ${state.speakerName}</span>
          <span style="display:inline-flex;align-items:center;gap:6px;">
            ${renderVoControlsHTML()}
          </span>
        </div>
        <p class="dst-speech-text">&ldquo;${state.speechText}&rdquo;</p>
        <div class="dst-objective-strip" style="margin-top:6px;padding:5px 10px;border-radius:7px;background:rgba(120,53,15,0.13);border:1px solid rgba(120,53,15,0.38);color:#78350f;font-size:0.78rem;font-weight:800;line-height:1.35;">
          ${objectiveLine}
        </div>
      </div>
    `;
  }

  function renderSceneFooterBarHTML(secretFoundCount, secretTotalCount, captionText) {
    return `
      <div class="dst-scene-caption-strip" id="dst-scene-caption-slot">
        <span id="dst-scene-secret-tally">✨ <strong>Hotspots:</strong> ${secretFoundCount} / ${secretTotalCount}</span>
        <span class="dst-caption-mid" style="color:#a8a29e;">${captionText}</span>
        <button type="button" class="dst-icon-btn" data-action="hint-shimmer" style="min-height:30px;padding:3px 9px;font-size:0.72rem;">
          ✨ Flash Spots
        </button>
      </div>
    `;
  }

  function renderCoverQuoteInnerHTML() {
    return `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:3px;">
        <span style="font-size:0.71rem;font-weight:900;color:#fbbf24;text-transform:uppercase;">
          🎙️ ${state.speakerName} • (${state.coverSecretsFound.size}/6 Cast Previewed)
        </span>
        ${renderVoControlsHTML()}
      </div>
      <div style="font-size:0.84rem;font-weight:700;color:#fef3c7;line-height:1.34;">
        &ldquo;${state.speechText}&rdquo;
      </div>
    `;
  }

  function renderCoverCastChipsHTML() {
    return '';
  }

  function renderCoverHTML() {
    const isGcse = state.stageMode === 'gcse';
    const feudalTip = renderGlossaryTermHTML(
      'feudal system',
      'William’s land hierarchy: the King owned all England and leased manors to Norman barons in return for knights and loyalty.',
    );
    return `
      <div class="dst-cover-wrap">
        <div class="dst-cover-launchpad">
          <div class="dst-cover-visual-col">
            <div class="dst-cover-art-box" id="dst-fx-stage" data-fx-preset="cover" style="background:#060911;">
              <img src="/images/medieval_england/tres_riches_heures_ox_plough_f3v.jpg"
                   alt="Illuminated medieval manuscript painting of a peasant ploughing the manor fields with two oxen"
                   class="domesday-diorama-img" />
              <div class="dst-cover-plate-badge">🏛️ Illuminated Medieval Manuscript • Everyday Peasant Ploughmen Counted in the 1086 Domesday Book</div>
            </div>
          </div>

          <div class="dst-cover-info-col">
            <div>
              ${renderEscapeCoverSealHTML('HISTORYSTEP • OFFICIAL ESCAPE ROOM')}
              <div class="dst-mode-toggle" role="group" aria-label="Choose Key Stage Level">
                <button type="button" class="dst-mode-btn ${!isGcse ? 'is-active' : ''}" data-set-stage-mode="ks3" aria-pressed="${!isGcse}">
                  KS3 Medieval (Ages 11–14)
                </button>
                <button type="button" class="dst-mode-btn ${isGcse ? 'is-active' : ''}" data-set-stage-mode="gcse" aria-pressed="${isGcse}">
                  GCSE Norman (AO1–AO3)
                </button>
              </div>
              <div class="dst-lucas-kicker">⏳ 1086 TIME-TRAVEL ESCAPE ROOM • HAMPSHIRE FOLIO 46v</div>
              <h2 class="dst-lucas-title">ESCAPE THE 1086 DOMESDAY AUDIT</h2>
              <p class="dst-lucas-sub">
                ${
                  isGcse
                    ? `In 1085, <strong>King Knut IV of Denmark’s invasion threat</strong> forced William to billet French mercenaries and audit England’s wealth. Investigate Fareham, Winchester, and Stubbington across <strong>financial</strong> (<em>geld</em> tax), <strong>legal</strong> (sworn hundred juries &amp; land disputes), and <strong>military</strong> (knight quotas) significance—cracking all 4 historical escape locks.`
                    : `In late 1085, fear of a Viking invasion by <strong>King Cnut IV of Denmark</strong> pushed King William to count England’s wealth. Explore Fareham, Winchester, and Stubbington to see how Norman lords like <strong>Hugh de Port</strong> replaced Anglo-Saxon thegns under the ${feudalTip}—cracking all 4 historical escape locks.`
                }
              </p>

              <div class="dst-cover-pills-row">
                <span class="dst-cover-pill">🎬 1086 Cinematic Opening</span>
                <span class="dst-cover-pill">📜 Lock 1: 1086 Charter Desk</span>
                <span class="dst-cover-pill">🔐 Lock 2: 3-Dial Tax Vault</span>
                <span class="dst-cover-pill">🗺️ Lock 3: 1066 Land Shift</span>
                <span class="dst-cover-pill">🧾 Lock 4: Folio 46v Latin</span>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:8px;">
              <button type="button" class="dst-start-cta" id="dst-btn-start-cinema" style="width:100%;">
                🎬 WATCH 1086 CINEMATIC OPENING &amp; ENTER ROOM 1
              </button>
              <button type="button" class="hh-er-cover-secondary-cta" id="dst-btn-start-adventure">
                ⚡ Skip Opening Credits → Jump Straight to Room 1 (Lock #1)
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderPrologueHTML() {
    const slide = DOMESDAY_PROLOGUE_SLIDES[state.prologueIdx] || DOMESDAY_PROLOGUE_SLIDES[0];
    const isLast = state.prologueIdx >= DOMESDAY_PROLOGUE_SLIDES.length - 1;
    return renderAtmosphericCinemaHTML({
      topLeftLabel: 'HISTORYSTEP • 1086 DOMESDAY ARCHIVE CINEMA',
      topRightLabel: `SCENE ${state.prologueIdx + 1} OF ${DOMESDAY_PROLOGUE_SLIDES.length} • 🎙️ STUDIO VOICEOVER`,
      slideIndex: state.prologueIdx,
      totalSlides: DOMESDAY_PROLOGUE_SLIDES.length,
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
            ? `<button type="button" class="dst-start-cta" style="width:auto;padding:10px 20px;" id="dst-prologue-next">Next Scene →</button>`
            : `<button type="button" class="dst-start-cta" style="width:auto;padding:11px 22px;" id="dst-btn-start-adventure">⏳ ENTER ROOM 1: 1086 SOLENT LOCK →</button>`
        }
        <button type="button" class="hh-er-cover-secondary-cta" style="width:auto;padding:10px 14px;" id="dst-cinema-replay-vo">🔊 Replay Voiceover</button>
        <button type="button" class="hh-er-cover-secondary-cta" style="width:auto;padding:10px 16px;" data-dst-skip-prologue="1">Skip Prologue →</button>
      `,
      dotAttr: 'data-dst-prologue-idx',
      bottomRightLabel: 'British Studio Narration • 1086 Hampshire Folio 46v',
    });
  }

  function renderEpilogueHTML() {
    const slide = DOMESDAY_EPILOGUE_SLIDES[state.epilogueIdx] || DOMESDAY_EPILOGUE_SLIDES[0];
    const isLast = state.epilogueIdx >= DOMESDAY_EPILOGUE_SLIDES.length - 1;
    return renderAtmosphericCinemaHTML({
      topLeftLabel: 'HISTORYSTEP • 1086 CINEMATIC ENDING',
      topRightLabel: `FINALE ${state.epilogueIdx + 1} OF ${DOMESDAY_EPILOGUE_SLIDES.length} • 🎙️ STUDIO VOICEOVER`,
      slideIndex: state.epilogueIdx,
      totalSlides: DOMESDAY_EPILOGUE_SLIDES.length,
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
            ? `<button type="button" class="dst-start-cta" style="width:auto;padding:10px 20px;" id="dst-epilogue-next">Next Finale Scene →</button>`
            : `<button type="button" class="dst-start-cta" style="width:auto;padding:11px 22px;" data-goto-step="beat6">🏆 Return to Royal Seal &amp; Workbook Code →</button>`
        }
        <button type="button" class="hh-er-cover-secondary-cta" style="width:auto;padding:10px 14px;" id="dst-cinema-replay-vo">🔊 Replay Voiceover</button>
      `,
      dotAttr: 'data-dst-epilogue-idx',
      bottomRightLabel: '1086 Domesday Epilogue • Verified Archival Plates',
    });
  }

  // =========================================================================
  // STAGE 1 (beat0): BALANCED 2-COLUMN SOLENT REWIND + 1086 CHARTER DESK
  // =========================================================================
  function renderBeat0LeftMapAndPillsHTML() {
    const selPin = data.modernPins.find((p) => p.id === state.selectedPinId) || data.modernPins[0];
    const isTested = state.testedPinIds.has(selPin.id);
    const vanished = isTested && !selPin.existed1086;
    const selManor = data.manors.find((m) => m.id === state.selectedPinId);

    return `
      <div class="dst-map-frame" id="dst-solent-map-wrap">
        ${renderSolentGisSvgHTML({
          data,
          mode: 'swamp',
          rewound1086: state.testedPinIds.size > 0,
          selectedPinId: state.selectedPinId,
          testedPinIds: state.testedPinIds,
          svgUid: `${instanceSvgUid}-b0`,
        })}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
        ${data.modernPins
          .map((p) => {
            const tested = state.testedPinIds.has(p.id);
            const active = state.selectedPinId === p.id && tested;
            return `
              <button type="button" class="dst-step-pill ${active ? 'is-active' : ''} ${tested && !active ? 'is-done' : ''}" data-pick-pin="${p.id}">
                ${tested ? (p.existed1086 ? '🏠 ' : '🌊 ') : '📍 '}${p.modernName}
              </button>
            `;
          })
          .join('')}
      </div>
      ${
        isTested
          ? `
        <div style="margin-top:8px;padding:9px 12px;border-radius:10px;border:1.5px solid ${vanished ? '#ef4444' : '#22c55e'};background:${vanished ? 'rgba(127,29,29,0.28)' : 'rgba(20,83,45,0.28)'};">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:3px;">
            <strong style="font-size:0.88rem;color:${vanished ? '#fca5a5' : '#86efac'};">${selPin.headline}</strong>
            ${
              selManor
                ? `<span style="font-size:0.73rem;font-weight:800;color:#fde047;">🏠 ${selManor.households} Households • ⚙️ ${selManor.mills} Mills • ⚔️ ${selManor.lord1086}</span>`
                : ''
            }
          </div>
          <p style="margin:0;font-size:0.8rem;line-height:1.38;color:#f5f5f4;">${selPin.verdict}</p>
        </div>
      `
          : `
        <div style="margin-top:8px;padding:8px 11px;border-radius:10px;background:#1c1917;border:1px dashed #f59e0b;font-size:0.79rem;color:#fde68a;">
          🗺️ <strong>Part 2 — Hampshire Solent Rewind (${Math.min(2, state.testedPinIds.size)}/2 tested):</strong> Tap any <strong>2 coastal places</strong> above (try <strong>Gosport</strong> vs <strong>Stubbington</strong> or <strong>Fareham</strong>) to see which towns existed in 1086!
        </div>
      `
      }
    `;
  }

  function renderBeat0RightHeaderHTML() {
    const testedCount = Math.min(2, state.testedPinIds.size);
    const bothDone = state.charterSolved && testedCount >= 2;
    return renderMissionBannerHTML(
      '1) Flag the 1 fake anachronism in the 1086 Charter Desk below. 2) Tap 2 coastal places on the left map to unlock Room 2!',
      `Charter ${state.charterSolved ? '✓' : '0/1'} • Map ${testedCount}/2`,
      bothDone,
    );
  }

  function renderBeat0DossierCardHTML() {
    return '';
  }

  function renderBeat0HTML() {
    return `
      <div class="dst-body">
        <div class="dst-speech-box" id="dst-speech-slot" role="status" aria-live="polite">${renderSpeechInnerHTML()}</div>
        <div class="dst-split">
          <div id="dst-b0-left-slot">
            ${renderBeat0LeftMapAndPillsHTML()}
          </div>

          <div class="dst-card-panel">
            <div id="dst-b0-verdict-slot">${renderBeat0RightHeaderHTML()}</div>

            <div id="dst-svg-stage-slot">
              ${renderCharterAuthDeskHTML({
                stageMode: state.stageMode,
                wrongSlipIds: [...state.wrongCharterSlips],
                solved: state.charterSolved,
                fieldNote1Found: state.bennetSightings.has('swamp'),
                cooldownLocked: cooldown.isCoolingDown(),
                cooldownHTML: getCooldownHTML('Check the 1086 Dates'),
              })}
            </div>

            <div id="dst-b0-next-slot">
              ${
                state.charterSolved && state.testedPinIds.size >= 2
                  ? renderDstDoorPushHTML('beat0')
                  : `<div style="margin-top:8px;padding:7px 10px;border-radius:9px;background:#292524;border:1px solid #57534e;font-size:0.78rem;color:#fde68a;text-align:center;">
                       🔒 <strong>To unlock Room 2:</strong> ${!state.charterSolved ? 'Flag the 1 fake anachronism above' : '✓ Charter Authenticated'} &bull; ${state.testedPinIds.size >= 2 ? '✓ 2/2 Map Places Tested' : `Tap ${2 - state.testedPinIds.size} more coastal place${2 - state.testedPinIds.size === 1 ? '' : 's'} on the left map`}
                     </div>`
              }
            </div>

            <div id="dst-hint-slot">${renderHintPanelForStage('beat0')}</div>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // STAGE 2 (beat1): FAREHAM HIDDEN WEALTH & 10 ENSLAVED WORKERS (SERVI)
  // =========================================================================
  function renderBeat1SubtabsInnerHTML() {
    const foundCount = state.foundFarehamAssets.size;
    const all3Found = state.vaultUnlocked || foundCount >= 3;
    return `
      <button type="button" class="dst-step-pill ${state.beat1SubMode === 'hunt' ? 'is-active' : ''} ${state.vaultUnlocked ? 'is-done' : ''}" id="dst-b1-tab-hunt">
        <span class="dst-lbl-full">${state.vaultUnlocked ? '✓ ' : '🔎 '}Part A: Crack Reeve Odo’s Vault (${foundCount}/3 Slips)</span>
        <span class="dst-lbl-short">${state.vaultUnlocked ? '✓ ' : '🔎 '}Part A (${foundCount}/3)</span>
      </button>
      <button type="button" class="dst-step-pill ${state.beat1SubMode === 'servi' ? 'is-active' : ''} ${state.serviQuizAnswer === 'mills_servi' ? 'is-done' : ''}" id="dst-b1-tab-servi" ${all3Found ? '' : 'disabled'}>
        <span class="dst-lbl-full">${state.serviQuizAnswer === 'mills_servi' ? '✓ ' : '⚖️ '}${state.vaultUnlocked ? 'Part B: Meet Gyrth — 10 Enslaved Workers' : 'Part B: Meet Gyrth — Enslaved Worker'} ${all3Found ? '' : '🔒'}</span>
        <span class="dst-lbl-short">${state.serviQuizAnswer === 'mills_servi' ? '✓ ' : '⚖️ '}${state.vaultUnlocked ? 'Part B: 10 Servi' : 'Part B: Gyrth'} ${all3Found ? '' : '🔒'}</span>
      </button>
    `;
  }

  function renderBeat1HuntRightPanelHTML() {
    return `
      ${renderMissionBannerHTML(
        '1) Read Fareham Slips A–C on the left to dial the true 1086 counts below. 2) Complete Part B (Gyrth) to unlock Stage 3!',
        state.vaultUnlocked ? 'Vault Unlocked ✓' : 'Part A of 2',
        state.vaultUnlocked,
      )}
      ${renderTaxVaultDialHTML({
        dials: state.vaultDials,
        vaultUnlocked: state.vaultUnlocked,
        vaultFeedback: state.vaultFeedback,
        cooldownLocked: cooldown.isCoolingDown(),
        cooldownHTML: getCooldownHTML('Check Slips A–C'),
      })}
      ${
        state.vaultUnlocked
          ? `<button type="button" class="dst-next-btn" id="dst-btn-open-servi">
               Part B → Meet Gyrth (Fareham’s 10 Enslaved Servi) <i class="fa-solid fa-arrow-right"></i>
             </button>`
          : ''
      }
      <div id="dst-hint-slot">${renderHintPanelForStage('beat1')}</div>
    `;
  }

  function renderBeat1ServiRightPanelHTML() {
    const qAns = state.serviQuizAnswer;
    const isRight = qAns === 'mills_servi';
    const cooling = cooldown.isCoolingDown();

    return `
      ${renderMissionBannerHTML(
        'Listen to Gyrth in the dawn field, then answer the quick check below!',
        isRight ? '1 / 1 Solved' : '0 / 1 Solved',
        isRight,
      )}
      <div style="margin-bottom:8px;">
        ${renderSourceReadAloudButtonHTML({
          text: 'The Bishop’s scribe wrote all ten of us down on the parchment right beside the plough-oxen. In 1086 Fareham, enslaved workers own no land, and we cannot leave.',
          audioUrl: '/audio/labs/domesday/beat1_gyrth_servi.mp3',
          label: 'Listen to Gyrth’s Testimony',
        })}
      </div>
      <p style="margin:0 0 9px 0;font-size:0.84rem;color:#e2e8f0;line-height:1.44;">
        Alongside Fareham’s 54 villagers and 26 smallholders, the real 1086 Domesday Book lists <strong>10 ${renderGlossaryTermHTML('servi', 'Enslaved workers in 1086 England who owned no land, received no wages, and were counted beside livestock.')} (enslaved men and women)</strong> in Fareham—plus <strong>4 in Titchfield</strong>, <strong>5 in Wickham</strong>, and <strong>4 in Portchester</strong> (~10% of England’s 1086 workforce).
      </p>

      <div style="font-size:0.82rem;font-weight:800;color:#fde047;margin-bottom:6px;">
        ❓ Quick Detective Check: How did Domesday scribes treat Fareham’s 10 <em>servi</em>?
      </div>
      <button type="button" class="dst-choice-btn ${isRight ? 'is-correct' : ''}" data-servi-quiz="mills_servi" ${cooling ? 'disabled' : ''}>
        📜 Listed them without names right beside the Bishop’s plough-oxen, owning zero land of their own
      </button>
      <button type="button" class="dst-choice-btn ${qAns === 'free_choice' ? 'is-selected-wrong' : ''}" data-servi-quiz="free_choice" ${cooling ? 'disabled' : ''}>
        🪙 Paid them weekly silver wages and let them move freely to Winchester
      </button>
      <button type="button" class="dst-choice-btn ${qAns === 'no_slaves' ? 'is-selected-wrong' : ''}" data-servi-quiz="no_slaves" ${cooling ? 'disabled' : ''}>
        🛡️ Gave each of them 5 acres of private hay-meadow
      </button>

      <div data-dst-cooldown-slot="beat1">
        ${
          qAns && !isRight
            ? getCooldownHTML('Re-check Gyrth’s Testimony') ||
              `<div style="padding:8px 10px;border-radius:8px;background:rgba(220,38,38,0.22);border:1px solid #ef4444;font-size:0.79rem;color:#fecaca;margin-top:4px;">
                 ❌ Listen closely to Gyrth: enslaved <em>servi</em> owned no land, received no wages, and were written right beside the plough-oxen!
               </div>`
            : ''
        }
      </div>
      ${isRight ? renderDstDoorPushHTML('beat1') : ''}
      <div id="dst-hint-slot">${renderHintPanelForStage('beat1')}</div>
    `;
  }

  function renderBeat1HTML() {
    return `
      <div class="dst-body">
        <div class="dst-speech-box" id="dst-speech-slot" role="status" aria-live="polite">${renderSpeechInnerHTML()}</div>
        <div class="dst-subtab-bar" id="dst-b1-subtabs-slot">${renderBeat1SubtabsInnerHTML()}</div>

        <div class="dst-split">
          <div id="dst-fx-stage" data-fx-preset="${state.beat1SubMode === 'hunt' ? 'fareham_mills' : 'servi_plough'}">
            <div id="dst-svg-stage-slot">
              ${renderFarehamArchivalVaultLeftHTML({
                stageMode: state.stageMode,
                subMode: state.beat1SubMode,
                foundAssets: state.foundFarehamAssets,
                foundExtras: state.farehamExtrasFound,
                bennetFound: state.bennetSightings.has('creek'),
              })}
            </div>
          </div>

          <div class="dst-card-panel" id="${state.beat1SubMode === 'hunt' ? 'dst-b1-right-slot' : 'dst-b1-servi-right-slot'}" style="${state.beat1SubMode === 'servi' ? 'border-color:#64748b;' : ''}">
            ${state.beat1SubMode === 'hunt' ? renderBeat1HuntRightPanelHTML() : renderBeat1ServiRightPanelHTML()}
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // STAGE 3 (beat2): 1066 VS 1086 WIPEOUT MAP (ZERO BLOCKER + 3-OPTION THINKING!)
  // =========================================================================
  function renderBeat2ManorCardInnerHTML() {
    const selManor = data.manors.find((m) => m.id === state.selectedManorId) || data.manors[0];
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:5px;">
        <strong style="color:#fde047;font-size:0.91rem;">📍 ${selManor.name} (<em>${selManor.domesdayName}</em> — "${selManor.meaning}")</strong>
        <span style="font-size:0.73rem;color:#a8a29e;">${selManor.households} households • ${selManor.slaves} enslaved</span>
      </div>
      <div style="font-size:0.8rem;color:#e7e5e4;margin-bottom:7px;">
        <span style="color:#86efac;"><strong>1066:</strong> ${selManor.lord1066}</span>
        &nbsp;➔&nbsp;
        <span style="color:#fca5a5;"><strong>1086:</strong> ${selManor.lord1086}</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;font-size:0.74rem;text-align:center;">
        <div style="background:#14532d;padding:5px;border-radius:6px;">1066 (T.R.E.): <strong>£${selManor.val1066}</strong></div>
        <div style="background:#7f1d1d;padding:5px;border-radius:6px;">Post-Conquest Dip: <strong>£${selManor.val1067}</strong></div>
        <div style="background:#78350f;padding:5px;border-radius:6px;">1086: <strong>£${selManor.val1086}</strong></div>
      </div>
    `;
  }

  function renderBeat2MissionsInnerHTML() {
    const mCount = state.b2Solved.size;
    const isGcse = state.stageMode === 'gcse';
    const cooling = cooldown.isCoolingDown();
    return `
      ${renderMissionBannerHTML(
        'Solve all 3 1066 Land-Shift Map Clues (#1, #2, #3) to unlock the Courtroom!',
        `${mCount} / 3 Solved`,
        mCount >= 3,
      )}
      <p style="margin:0 0 8px;font-size:0.79rem;line-height:1.4;color:#cbd5e1;">
        ${
          isGcse
            ? `<strong>Military &amp; Feudal Significance:</strong> After the 1085 Danish threat, mapping every estate showed who owed knight quotas—culminating in the <strong>Oath of Salisbury (1 August 1086)</strong> under the ${renderGlossaryTermHTML('feudal system', 'Land hierarchy where William leased estates to barons in exchange for military service and direct loyalty.')}.`
            : `<strong>Feudal Land Dispossession:</strong> Anglo-Saxon thegns lost over 80% of England’s land to ~200 Norman lords like <strong>Hugh de Port</strong> under William’s ${renderGlossaryTermHTML('feudal system', 'William’s system of lending manors to loyal Norman barons in return for knights and obedience.')}.`
        }
      </p>

      <div style="display:flex;gap:6px;margin-bottom:10px;">
        ${[0, 1, 2]
          .map(
            (idx) => `
          <button type="button" class="dst-step-pill ${state.b2MissionIdx === idx ? 'is-active' : ''} ${state.b2Solved.has('m' + (idx + 1)) ? 'is-done' : ''}"
                  data-b2-step="${idx}" style="flex:1;min-height:32px;padding:4px 8px;font-size:0.74rem;">
            ${state.b2Solved.has('m' + (idx + 1)) ? '✓ ' : ''}Clue #${idx + 1}
          </button>
        `,
          )
          .join('')}
      </div>

      ${
        state.b2MissionIdx === 0
          ? `
        <h4 style="margin:0 0 7px 0;font-size:0.95rem;color:#fef3c7;">Clue #1: Drag the 1066 ↔ 1086 X-Ray Slider!</h4>
        <p style="margin:0 0 9px 0;font-size:0.84rem;color:#d6d3d1;line-height:1.4;">
          Slide the golden X-Ray bar across the map from 1066 to 1086. Out of the <strong>6 private Anglo-Saxon landowners (thegns)</strong> around Fareham and Stubbington, how many kept their manors?
        </p>
        <button type="button" class="dst-choice-btn ${state.b2Solved.has('m1') ? 'is-correct' : ''}" data-b2-m1="zero" ${cooling ? 'disabled' : ''}>
          ⚔️ <strong>0 out of 6</strong> — Every single local English landowner was replaced by Normans
        </button>
        <button type="button" class="dst-choice-btn ${state.b2WrongAttempt === 'm1_half' ? 'is-selected-wrong' : ''}" data-b2-m1="half" ${cooling ? 'disabled' : ''}>
          🛡️ <strong>3 out of 6</strong> — Half kept their farms after swearing loyalty at Winchester
        </button>
        <button type="button" class="dst-choice-btn ${state.b2WrongAttempt === 'm1_all' ? 'is-selected-wrong' : ''}" data-b2-m1="all" ${cooling ? 'disabled' : ''}>
          🪙 <strong>6 out of 6</strong> — All kept their land by paying double geld tax
        </button>
        ${
          state.b2Solved.has('m1') && !state.b2Solved.has('m2')
            ? `<button type="button" class="dst-next-btn" data-b2-step="1" style="background:linear-gradient(180deg,#d97706 0%,#92400e 100%);">
                 Next → Clue #2: Tap King William’s Royal Manor on the Map! <i class="fa-solid fa-arrow-right"></i>
               </button>`
            : ''
        }
      `
          : state.b2MissionIdx === 1
            ? `
        <h4 style="margin:0 0 7px 0;font-size:0.95rem;color:#fef3c7;">Clue #2: Tap Directly on the Solent Map!</h4>
        <p style="margin:0 0 9px 0;font-size:0.84rem;color:#d6d3d1;line-height:1.4;">
          Inspect the shields on the map and tap the <strong>ONLY local manor</strong> kept personally by <strong>King William</strong> instead of going to a Baron or Bishop!
        </p>
        ${
          state.b2WrongAttempt && !state.b2WrongAttempt.startsWith('m') && !state.b2Solved.has('m2')
            ? `<div style="padding:8px 10px;border-radius:9px;background:rgba(220,38,38,0.22);border:1px solid #ef4444;font-size:0.8rem;color:#fecaca;margin-bottom:8px;">
                 ✗ Not <strong>${state.b2WrongAttempt}</strong>! Hint: Look west along the <strong>River Meon</strong> for the royal shield.
               </div>`
            : ''
        }
        ${
          state.b2Solved.has('m2')
            ? `<div style="padding:9px 11px;border-radius:9px;background:rgba(22,163,74,0.22);border:1px solid #22c55e;font-size:0.82rem;color:#dcfce7;">
                 ✓ <strong>TITCHFIELD (Ticefelle) FOUND!</strong> Capital of Titchfield Hundred—kept personally by King William!
               </div>
               ${
                 !state.b2Solved.has('m3')
                   ? `<button type="button" class="dst-next-btn" data-b2-step="2" style="background:linear-gradient(180deg,#d97706 0%,#92400e 100%);">
                        Next → Clue #3: Solve the Post-Conquest Value Dip! <i class="fa-solid fa-arrow-right"></i>
                      </button>`
                   : ''
               }`
            : `<div style="padding:10px;border-radius:9px;background:#292524;border:1px dashed #fde047;font-size:0.81rem;color:#fde68a;text-align:center;">
                 👆 Tap the royal manor directly on the map (west along the River Meon)!
               </div>`
        }
      `
            : `
        <h4 style="margin:0 0 7px 0;font-size:0.95rem;color:#fef3c7;">Clue #3: Why Did Values Plunge in 1066–67? 🔥</h4>
        <p style="margin:0 0 9px 0;font-size:0.84rem;color:#d6d3d1;line-height:1.4;">
          Tap <strong>Fareham</strong> (£18 ➔ £10) or <strong>Wickham</strong> (£10 ➔ £4) on the map. Why did Domesday’s middle valuation drop so sharply right after Hastings?
        </p>
        <button type="button" class="dst-choice-btn ${state.b2Solved.has('m3') ? 'is-correct' : ''}" data-b2-m3="army" ${cooling ? 'disabled' : ''}>
          🔥 Marching Norman troops seized livestock, trampled crops &amp; burned stores en route to Winchester
        </button>
        <button type="button" class="dst-choice-btn ${state.b2WrongAttempt === 'm3_coins' ? 'is-selected-wrong' : ''}" data-b2-m3="coins" ${cooling ? 'disabled' : ''}>
          🪙 King William abolished silver penny coins for the first five years of his reign
        </button>
        <button type="button" class="dst-choice-btn ${state.b2WrongAttempt === 'm3_vikings' ? 'is-selected-wrong' : ''}" data-b2-m3="vikings" ${cooling ? 'disabled' : ''}>
          ⛵ A Danish fleet burned Winchester Cathedral to the ground in 1067
        </button>
      `
      }

      <div data-dst-cooldown-slot="beat2">${getCooldownHTML('Check the 1066↔1086 Map')}</div>

      ${mCount >= 3 ? renderDstDoorPushHTML('beat2') : ''}
      <div id="dst-hint-slot">${renderHintPanelForStage('beat2')}</div>
    `;
  }

  function renderBeat2HTML() {
    return `
      <div class="dst-body">
        <div class="dst-speech-box" id="dst-speech-slot" role="status" aria-live="polite">${renderSpeechInnerHTML()}</div>
        <div class="dst-split">
          <div>
            <div class="dst-map-frame" id="dst-xray-map-wrap">
              ${renderSolentGisSvgHTML({
                data,
                mode: 'xray',
                xraySplitPct: state.xraySplitPct,
                selectedManorId: state.selectedManorId,
                targetTapManorMode: state.b2MissionIdx === 1 && !state.b2Solved.has('m2'),
                showModernGhost: state.showModernGhost,
                svgUid: `${instanceSvgUid}-b2`,
              })}
            </div>

            <div class="dst-map-legend" style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px 12px;margin-top:6px;padding:5px 10px;border-radius:8px;background:rgba(28,25,23,0.92);border:1px solid #44403c;font-size:0.74rem;font-weight:700;color:#e7e5e4;line-height:1.3;">
              <span>◆ Saxon thegn • ⚔ Norman lord • ✝ Bishop • ♛ King</span>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:8px;">
              <div style="display:flex;align-items:center;gap:6px;flex:1 1 180px;min-width:0;">
                <span style="font-size:0.74rem;font-weight:900;color:#86efac;">1066</span>
                <input type="range" id="dst-xray-range" min="0" max="100" value="${state.xraySplitPct}"
                       style="flex:1;min-width:75px;height:28px;accent-color:#d9aa43;cursor:pointer;" aria-label="1066 to 1086 X-Ray Curtain" />
                <span style="font-size:0.74rem;font-weight:900;color:#fca5a5;">1086</span>
              </div>
              <button type="button" class="dst-icon-btn" id="dst-btn-ghost-toggle">
                🏛️ <span id="dst-ghost-btn-lbl">${state.showModernGhost ? 'Hide Modern Towns' : 'Modern Towns'}</span>
              </button>
            </div>

            <div class="dst-card-panel" id="dst-b2-manor-slot" style="margin-top:9px;padding:10px 13px;">
              ${renderBeat2ManorCardInnerHTML()}
            </div>
          </div>

          <div class="dst-card-panel" id="dst-b2-right-slot">
            ${renderBeat2MissionsInnerHTML()}
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // STAGE 4 (beat3): ROYAL ASSIZE COURTROOM (NEUTRAL GOLD BEFORE GAVEL SLAM!)
  // =========================================================================
  function renderBeat3RightPanelHTML() {
    const pickedCount = (state.rulingVikings ? 1 : 0) + (state.rulingBishop ? 1 : 0);
    const canSlamGavel = pickedCount >= 2;
    const revealed = state.assizeVerdictRevealed;
    const matchedRealHistory = state.rulingVikings === 'keep20' && state.rulingBishop === 'shame20';

    const btnCls = (curVal, targetVal, realVal) => {
      if (curVal !== targetVal) return '';
      if (!revealed) return 'is-selected-pending';
      return targetVal === realVal ? 'is-correct' : 'is-selected-wrong';
    };

    return `
      ${renderMissionBannerHTML(
        'Choose Ruling 1 & Ruling 2 below, then SLAM THE GAVEL to compare with 1086!',
        revealed ? 'Gavel Slammed!' : `${pickedCount} / 2 Picked`,
        revealed,
      )}

      <div style="margin-bottom:8px;">
        ${renderSourceReadAloudButtonHTML({
          text: 'My Lord Commissioner, King Edward cut Fareham’s tax from thirty hides to twenty because Viking raiders attacked us from the sea. Now Bishop Walkelin demands £20 when our whole town only makes £16.',
          audioUrl: '/audio/labs/domesday/beat3_villager_plea.mp3',
          label: 'Listen to Wulf’s Plea',
        })}
      </div>

      <div style="margin-bottom:9px;">
        <div style="font-size:0.82rem;font-weight:800;color:#fde68a;margin-bottom:5px;">
          ⚖️ Ruling 1 — King Edward’s Viking Tax Break (30 ${renderGlossaryTermHTML('hide', 'Medieval land-tax unit used to assess how much geld tax an estate owed the Crown.')}s taxed at 20 “because it is on the sea”):
        </div>
        <button type="button" class="dst-choice-btn ${btnCls(state.rulingVikings, 'keep20', 'keep20')}" data-pick-vikings="keep20">
          🛡️ Keep King Edward’s 20-hide coastal tax break
        </button>
        <button type="button" class="dst-choice-btn ${btnCls(state.rulingVikings, 'hike30', 'keep20')}" data-pick-vikings="hike30">
          🪙 Return Fareham to its full 30-hide tax assessment
        </button>
      </div>

      <div style="margin-bottom:10px;">
        <div style="font-size:0.82rem;font-weight:800;color:#fde68a;margin-bottom:5px;">
          ⚖️ Ruling 2 — Bishop Walkelin’s £20 Rent Squeeze (Fareham only produces £16):
        </div>
        <button type="button" class="dst-choice-btn ${btnCls(state.rulingBishop, 'shame20', 'shame20')}" data-pick-bishop="shame20">
          📜 Record £20 on the folio, and add a Latin note warning the King
        </button>
        <button type="button" class="dst-choice-btn ${btnCls(state.rulingBishop, 'force20', 'shame20')}" data-pick-bishop="force20">
          🔨 Record £20 on the folio with no warning note
        </button>
      </div>

      ${
        !revealed
          ? `
        <button type="button" class="dst-start-cta" id="dst-btn-slam-gavel" style="width:100%;opacity:${canSlamGavel ? '1' : '0.45'};" ${canSlamGavel ? '' : 'disabled'}>
          🔨 SLAM GAVEL &amp; REVEAL REAL 1086 VERDICT!
        </button>
      `
          : `
        <div style="padding:11px 13px;border-radius:11px;background:rgba(20,83,45,0.38);border:2px solid #22c55e;margin-top:6px;">
          <div style="font-weight:900;color:#fde047;font-size:0.86rem;margin-bottom:3px;">
            ${matchedRealHistory ? '🏆 2/2 EXACT MATCH WITH KING WILLIAM’S REAL 1086 COMMISSIONERS!' : '📜 HISTORICAL VERDICT — KING WILLIAM’S SCRIBES DEFENDED FAREHAM'}
          </div>
          <p style="margin:0;font-size:0.81rem;line-height:1.42;color:#f8fafc;">
            In the genuine 1086 Fareham entry, royal scribes <strong>KEPT the 20-hide Viking discount</strong> (<em>"because of the Vikings, since it is on the sea"</em>) AND shamed Bishop Walkelin in writing: <strong><em>"it pays £20, but it cannot bear it"</em></strong>!
          </p>
        </div>
        ${renderDstDoorPushHTML('beat3')}
      `
      }
      <div id="dst-hint-slot">${renderHintPanelForStage('beat3')}</div>
    `;
  }

  function renderBeat3HTML() {
    return `
      <div class="dst-body">
        <div class="dst-speech-box" id="dst-speech-slot" role="status" aria-live="polite">${renderSpeechInnerHTML()}</div>
        <div class="dst-split">
          <div>
            <div id="dst-fx-stage" data-fx-preset="assize">
              <div id="dst-svg-stage-slot">
                ${renderAssizeArchivalDeskHTML({ heardSet: state.assizeSpotsHeard, stageMode: state.stageMode })}
              </div>
            </div>

            <div style="margin-top:8px;padding:9px 12px;border-radius:10px;background:#1c1917;border:1px solid #44403c;font-size:0.79rem;">
              <div style="display:flex;justify-content:space-between;margin-bottom:4px;flex-wrap:wrap;gap:4px;">
                <span style="color:#86efac;font-weight:800;">🌾 Fareham’s True Output: £16</span>
                <span style="color:#fca5a5;font-weight:900;">⛪ Bishop Demands: £20 (-£4 Starvation Gap!)</span>
              </div>
              <div style="height:9px;border-radius:999px;background:#7f1d1d;overflow:hidden;display:flex;">
                <div style="width:80%;background:#16a34a;"></div>
              </div>
            </div>
          </div>

          <div class="dst-card-panel" id="dst-b3-right-slot">
            ${renderBeat3RightPanelHTML()}
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // STAGE 5 (beat4): PURE INSIDE EDITH'S HUT #3 (ZERO DUAL-TAB SPYGLASS CONFUSION!)
  // =========================================================================
  function renderBeat4RightPanelHTML() {
    const peopleCount = computeHutPeopleCount();
    const familyFound = state.hutPeopleGroups.size - 1; // exclude husband_head
    const foundPets = state.foundBlindSpots.has('untaxed_pets');
    const petsDone = foundPets ? 1 : 0;
    const allClicked = familyFound >= 3 && foundPets;
    const quizRight = state.hutQuizAnswer === 'about45';
    const stageDone = allClicked && quizRight;
    const cooling = cooldown.isCoolingDown();

    return `
      ${renderMissionBannerHTML(
        'Tap Edith, the 5 children, Grandma & farm pets in Hut #3, then answer below!',
        `${familyFound}/3 family + ${petsDone}/1 farm check`,
        stageDone,
      )}

      <div style="padding:9px 12px;border-radius:10px;background:#292524;border:1.5px solid #f59e0b;margin-bottom:9px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <div>
          <div style="font-size:0.68rem;font-weight:900;color:#fde68a;text-transform:uppercase;">DOMESDAY BOOK WRITES</div>
          <div style="font-size:0.92rem;font-weight:900;color:#fca5a5;">"1 Household" (Just Dad!)</div>
        </div>
        <div style="font-size:1.1rem;">➔</div>
        <div style="text-align:right;">
          <div style="font-size:0.68rem;font-weight:900;color:#86efac;text-transform:uppercase;">REAL PEOPLE IN HUT #3</div>
          <div style="font-size:0.95rem;font-weight:900;color:#ffffff;">👨‍👩‍👧‍👦 ${peopleCount} / 8 People!</div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;font-size:0.78rem;margin-bottom:10px;">
        <div style="padding:6px 8px;border-radius:7px;background:#292524;border:1px solid ${state.hutPeopleGroups.has('edith') ? '#22c55e' : '#44403c'};">
          ${state.hutPeopleGroups.has('edith') ? '✅ Edith (Wife, +1)' : '⬜ Tap Edith (+1)'}
        </div>
        <div style="padding:6px 8px;border-radius:7px;background:#292524;border:1px solid ${state.hutPeopleGroups.has('five_kids') ? '#22c55e' : '#44403c'};">
          ${state.hutPeopleGroups.has('five_kids') ? '✅ 5 Hungry Kids (+5)' : '⬜ Tap 5 Hungry Kids (+5)'}
        </div>
        <div style="padding:6px 8px;border-radius:7px;background:#292524;border:1px solid ${state.hutPeopleGroups.has('grandma') ? '#22c55e' : '#44403c'};">
          ${state.hutPeopleGroups.has('grandma') ? '✅ Grandma Eadgyth (+1)' : '⬜ Tap Grandma (+1)'}
        </div>
        <div style="padding:6px 8px;border-radius:7px;background:#292524;border:1px solid ${foundPets ? '#22c55e' : '#44403c'};">
          ${foundPets ? '✅ Untaxed Hens & Dog' : '⬜ Tap Hens & Dog'}
        </div>
      </div>

      <div style="font-size:0.81rem;font-weight:800;color:#fde047;margin-bottom:5px;">
        ❓ Historian Calculation: Stubbington lists "9 households" for ${renderGlossaryTermHTML('geld', 'The national silver land tax William collected based on village wealth and hides.')} tax. Roughly how many real people lived there?
      </div>
      <button type="button" class="dst-choice-btn ${state.hutQuizAnswer === 'only9' ? 'is-selected-wrong' : ''}" data-hut-quiz="only9" ${cooling ? 'disabled' : ''}>
        🧍 About 9–12 people
      </button>
      <button type="button" class="dst-choice-btn ${quizRight ? 'is-correct' : ''}" data-hut-quiz="about45" ${cooling ? 'disabled' : ''}>
        👨‍👩‍👧‍👦 Around 40–50 people${quizRight ? ' — scribes only counted tax-paying heads of household!' : ''}
      </button>
      <button type="button" class="dst-choice-btn ${state.hutQuizAnswer === 'over500' ? 'is-selected-wrong' : ''}" data-hut-quiz="over500" ${cooling ? 'disabled' : ''}>
        🏰 Over 150–200 people
      </button>

      <div data-dst-cooldown-slot="beat4">
        ${
          state.hutQuizAnswer && !quizRight
            ? getCooldownHTML('Count People per Household') ||
              `<div style="padding:7px 9px;border-radius:8px;background:rgba(220,38,38,0.22);border:1px solid #ef4444;font-size:0.78rem;color:#fecaca;margin-top:4px;">
                 ❌ Multiply ~5 people per cottage × 9 households! Domesday was a royal tax register, not a modern census!
               </div>`
            : ''
        }
      </div>
      ${
        quizRight && !allClicked
          ? `<div style="padding:7px 9px;border-radius:8px;background:rgba(245,158,11,0.2);border:1px solid #f59e0b;font-size:0.79rem;color:#fef3c7;margin-top:4px;">
               👆 Spot on! Finish interviewing the remaining Hut #3 records (${familyFound}/3 family + ${petsDone}/1 farm check) to unlock Stage 6!
             </div>`
          : ''
      }
      ${stageDone ? renderDstDoorPushHTML('beat4') : ''}
      <div id="dst-hint-slot">${renderHintPanelForStage('beat4')}</div>
    `;
  }

  function renderBeat4HTML() {
    const foundTotal =
      state.hutPeopleGroups.size -
      1 +
      (state.foundBlindSpots.has('untaxed_pets') ? 1 : 0) +
      (state.bennetSightings.has('stumps') ? 1 : 0);

    return `
      <div class="dst-body">
        <div class="dst-speech-box" id="dst-speech-slot" role="status" aria-live="polite">${renderSpeechInnerHTML()}</div>
        <div class="dst-split">
          <div>
            <div id="dst-fx-stage" data-fx-preset="stubbington_hut">
              <div id="dst-svg-stage-slot">
                ${renderStubbingtonArchivalDeskHTML({
                  hutPeopleGroups: state.hutPeopleGroups,
                  foundPets: state.foundBlindSpots.has('untaxed_pets'),
                  bennetFound: state.bennetSightings.has('stumps'),
                })}
              </div>
            </div>
          </div>

          <div class="dst-card-panel" id="dst-b4-right-slot">
            ${renderBeat4RightPanelHTML()}
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // STAGE 6 (beat5): PURE SINGLE-SCREEN LATIN CODE-BREAKER (ZERO SCROLL OVERLOAD!)
  // =========================================================================
  function renderBeat5ChunksInnerHTML() {
    const chunks = data.stubitoneParchment.chunks;
    const crackedTargets = new Set(
      LATIN_CLUE_MISSIONS.filter((m) => state.b5SolvedClues.has(m.id)).map((m) => m.targetIdx),
    );
    return chunks
      .map((ch, idx) => {
        const threshold = Math.round(((idx + 0.5) / chunks.length) * 100);
        const isCracked = crackedTargets.has(idx);
        const isTargetLine = [1, 3, 5].includes(idx);
        const showEnglish = isCracked || (state.translationPct >= threshold && !isTargetLine);
        const isWrong = state.b5WrongChunkIdx === idx && !isCracked;
        const formattedLatin = ch.latin.replace(
          'STVBITONE',
          '<span class="dst-rubric-strike">STVBITONE</span>',
        );
        return `
          <div class="dst-latin-row ${isCracked ? 'is-cracked' : state.activeChunkIdx === idx ? 'is-active' : ''} ${isWrong ? 'is-target-wrong' : ''}" data-chunk-idx="${idx}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <span style="font-family:${showEnglish ? 'Inter, sans-serif' : 'Georgia, serif'};font-size:0.86rem;font-weight:${showEnglish ? '800' : '700'};color:${showEnglish ? '#14532d' : '#292524'};line-height:1.34;">
                <span class="dst-lang-chip ${showEnglish ? '' : 'is-latin'}">${showEnglish ? 'ENG' : 'LAT'}</span>${showEnglish ? ch.english : formattedLatin}
              </span>
              <span style="font-size:0.68rem;font-weight:900;color:${isCracked ? '#15803d' : '#9a3412'};white-space:nowrap;">
                ${isCracked ? '✓ Cracked' : `Tap Line ${idx + 1}`}
              </span>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderBeat5DecoderInnerHTML() {
    const chunks = data.stubitoneParchment.chunks;
    const activeChunk = chunks[state.activeChunkIdx] || chunks[0];
    const curMission = LATIN_CLUE_MISSIONS[state.b5ClueStep] || LATIN_CLUE_MISSIONS[0];
    const curSolved = state.b5SolvedClues.has(curMission.id);
    const all3Cracked = state.b5SolvedClues.size >= 3;
    const activeClueHintHTML =
      curMission.id === 'lc1'
        ? 'Look for the past-tense verb meaning <strong>“held”</strong>.'
        : curMission.id === 'lc2'
          ? 'Look for <strong>villagers</strong> &amp; <strong>smallholders</strong> adding up to <strong>9 households</strong>.'
          : `Look for ${renderGlossaryTermHTML('T.R.E.', 'Tempore Regis Edwardi — Latin shorthand meaning “in the time of King Edward” (before the 1066 Conquest).')} (Time of King Edward) and <strong>£ / shillings</strong>.`;

    return `
      ${renderMissionBannerHTML(
        'Use the Medieval Scribe Key below to tap the 3 matching Latin lines on the left!',
        `${state.b5SolvedClues.size} / 3 Cracked`,
        all3Cracked,
      )}

      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:7px;">
        <span style="font-size:0.75rem;color:#cbd5e1;">
          ${activeClueHintHTML}
        </span>
        ${renderSourceReadAloudButtonHTML({
          text: 'Behold Stubbington’s genuine 1086 entry on Folio 46: Hugo de Port tenet de rege Stubitone. Use the Scribe Key to tap the three matching Latin lines.',
          audioUrl: '/audio/labs/domesday/beat5_stubitone_latin.mp3',
          label: 'Hear Folio 46v',
        })}
      </div>

      <div class="dst-scribe-key" aria-label="Medieval Latin Scribe Key">
        <span class="dst-scribe-chip"><strong>ten’</strong> = holds (now)</span>
        <span class="dst-scribe-chip"><strong>tenuit</strong> = held (past)</span>
        <span class="dst-scribe-chip"><strong>vill’i</strong> = villagers</span>
        <span class="dst-scribe-chip"><strong>bord’</strong> = smallholders</span>
        <span class="dst-scribe-chip"><strong>v + iiij</strong> = 5 + 4</span>
        <span class="dst-scribe-chip"><strong>lib’ / sol’</strong> = £ / shillings</span>
        <span class="dst-scribe-chip"><strong>T.R.E.</strong> = in 1066</span>
      </div>

      <div style="display:flex;gap:5px;margin-bottom:8px;">
        ${LATIN_CLUE_MISSIONS.map(
          (m, i) => `
          <button type="button" class="dst-step-pill ${state.b5ClueStep === i ? 'is-active' : ''} ${state.b5SolvedClues.has(m.id) ? 'is-done' : ''}"
                  data-b5-clue="${i}" style="flex:1;min-height:30px;padding:3px 8px;font-size:0.72rem;">
            ${state.b5SolvedClues.has(m.id) ? '✓ ' : ''}Clue #${i + 1}
          </button>
        `,
        ).join('')}
      </div>

      <div style="padding:10px 12px;border-radius:10px;background:#292524;border:1.5px solid ${curSolved ? '#22c55e' : '#f59e0b'};margin-bottom:9px;">
        <div style="font-size:0.7rem;font-weight:900;color:#fde68a;text-transform:uppercase;margin-bottom:3px;">
          ${curMission.badge}
        </div>
        <div style="font-size:0.85rem;font-weight:700;color:#f8fafc;line-height:1.38;">
          ${curMission.prompt}
        </div>
        ${
          state.b5WrongChunkIdx >= 0 && !curSolved
            ? `<div style="margin-top:7px;padding:7px 9px;border-radius:7px;background:rgba(220,38,38,0.22);border:1px solid #ef4444;font-size:0.78rem;color:#fecaca;">
                 ❌ Not Line ${state.b5WrongChunkIdx + 1}! ${curMission.hintWrong}
               </div>`
            : ''
        }
        ${
          curSolved
            ? `<div style="margin-top:7px;padding:7px 9px;border-radius:7px;background:rgba(22,163,74,0.22);border:1px solid #22c55e;font-size:0.79rem;color:#dcfce7;">
                 ✅ ${curMission.solvedNote}
               </div>`
            : ''
        }
      </div>

      <div style="padding:9px 11px;border-radius:10px;background:#141210;border:1px solid #44403c;">
        <div style="font-size:0.68rem;font-weight:900;color:#a8a29e;text-transform:uppercase;margin-bottom:2px;">
          📜 LINE ${state.activeChunkIdx + 1} TRANSLATION • ${activeChunk.decoderTitle}
        </div>
        <div style="font-size:0.81rem;color:#86efac;font-weight:700;margin-bottom:2px;">
          ${activeChunk.english}
        </div>
        <p style="margin:0;font-size:0.77rem;color:#d6d3d1;line-height:1.36;">
          ${activeChunk.decoderNote}
        </p>
      </div>

      <div data-dst-cooldown-slot="beat5">${getCooldownHTML('Check the Scribe Key')}</div>

      ${all3Cracked ? renderDstDoorPushHTML('beat5') : ''}
      <div id="dst-hint-slot">${renderHintPanelForStage('beat5')}</div>
    `;
  }

  function renderBeat5HTML() {
    return `
      <div class="dst-body">
        <div class="dst-speech-box" id="dst-speech-slot" role="status" aria-live="polite">${renderSpeechInnerHTML()}</div>
        <div class="dst-split">
          <div class="dst-parchment-box">
            <div class="dst-parchment-header">
              📜 ${data.stubitoneParchment.folioHeader}
            </div>

            <div class="dst-slider-bar">
              <span style="font-size:0.71rem;font-weight:900;color:#78350f;white-space:nowrap;">1086 LATIN</span>
              <input type="range" id="dst-latin-slider" min="0" max="100" value="${state.translationPct}"
                     style="flex:1;min-width:70px;height:26px;accent-color:#b91c1c;cursor:pointer;"
                     aria-label="Optional English Hint Lens" />
              <span id="dst-latin-pct-lbl" style="font-size:0.71rem;font-weight:900;color:#15803d;white-space:nowrap;">PEEK (${state.translationPct}%)</span>
            </div>

            <div class="dst-chunk-grid" id="dst-b5-chunks-slot">
              ${renderBeat5ChunksInnerHTML()}
            </div>
          </div>

          <div class="dst-card-panel" id="dst-b5-decoder-slot">
            ${renderBeat5DecoderInnerHTML()}
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // STAGE 7 (beat6): FINAL 3-STAMP BOSS + FIREWALL-SAFE ARCHIVE + GRAND VICTORY!
  // =========================================================================
  function renderBeat6StampsInnerHTML() {
    return STAMP_CHALLENGES.map((sc) => {
      const picked = state.stampAnswers[sc.id];
      const answered = picked !== undefined;
      const right = picked === sc.isReal;
      return `
        <div style="background:#292524;border:1.5px solid ${!answered ? '#44403c' : right ? '#22c55e' : '#f59e0b'};border-radius:11px;padding:11px 12px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">
          <div style="font-size:0.83rem;font-weight:700;color:#f8fafc;line-height:1.36;">&ldquo;${sc.claim}&rdquo;</div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="dst-icon-btn ${answered && picked === true ? 'is-active' : ''}" data-stamp-id="${sc.id}" data-stamp-val="true" style="flex:1;font-size:0.73rem;">
              📜 Verified 1086
            </button>
            <button type="button" class="dst-icon-btn ${answered && picked === false ? 'is-active' : ''}" data-stamp-id="${sc.id}" data-stamp-val="false" style="flex:1;font-size:0.73rem;">
              ⚠️ Historical Myth
            </button>
          </div>
          ${answered ? `<div style="font-size:0.76rem;color:${right ? '#86efac' : '#fde68a'};line-height:1.35;">${right ? '✅ ' : '💡 '}${sc.note}</div>` : ''}
        </div>
      `;
    }).join('');
  }

  function buildDebriefConfig() {
    const isGcse = state.stageMode === 'gcse';
    const evidenceLocker = [
      {
        stageLabel: 'Lock 1 • 1086 Charter Desk',
        aoTag: 'AO1 / AO3',
        substantive:
          'King Cnut IV (Knut IV) of Denmark’s 1085 Viking threat triggered William’s Gloucester council order to raise geld tax and billet mercenaries.',
        disciplinary:
          'Spotted anachronisms (printing presses & Tudor muskets) by cross-checking material methods and dates.',
      },
      {
        stageLabel: 'Lock 2 • Fareham Vault & Servi',
        aoTag: 'AO1 / AO2',
        substantive:
          'Folio 40v (Hampshire 2,15) listed 5 watermills, woodland for 13 pigs in pannage, and 10 enslaved servi counted without names beside oxen.',
        disciplinary:
          'Corroborated estate records against a local reeve’s spoken claim to expose hidden wealth.',
      },
      {
        stageLabel: 'Lock 3 • 1066 Land-Shift Map',
        aoTag: 'AO2',
        substantive:
          'All 6 private local Anglo-Saxon thegns were replaced by Norman lords like Hugh de Port (54 manors); post-Conquest values fell after invading armies passed.',
        disciplinary:
          'Tracked change and continuity between 1066 (T.R.E.) and 1086 across mapped Hampshire manors.',
      },
      {
        stageLabel: 'Lock 4 • Folio 46v & Assize',
        aoTag: 'AO3',
        substantive:
          'Mixed sworn hundred juries kept Fareham’s Viking tax break, noted it “cannot bear” £20, and recorded Stubbington rising from £2 10s to £3.',
        disciplinary:
          'Decoded primary Latin evidence while recognising the difference between a tax register and a full population census.',
      },
    ];

    const beyondTheRoom =
      'Domesday is Europe’s greatest medieval archive, yet it left out roughly 75–80% of real people—women, children, and landless villagers—and never surveyed London, Winchester, Durham, or Northumberland.';

    const coldTransfer = isGcse
      ? {
          type: 'typed',
          prompt:
            'Explain in 2 short sentences how King Knut IV’s 1085 invasion threat led to Domesday Book—and state one financial, legal, or military way it strengthened William’s control.',
          sentenceStarters: [
            'In 1085, fear of King Knut IV...',
            'Financially / legally / militarily, Domesday helped William...',
          ],
          modelAnswer:
            'In 1085, King Knut IV of Denmark threatened to invade, forcing William to billet French mercenaries and audit England’s wealth at Gloucester. Financially, it maximised geld taxes by ending wrongful exemptions; legally, mixed hundred juries settled land disputes with zero appeal; militarily, it mapped every manor’s resources and knight quotas before the Oath of Salisbury.',
          selfCheckPrompts: [
            'Did you link the 1085 survey trigger to King Knut IV of Denmark and hired soldiers?',
            'Did you explain at least one financial, legal, or military significance using accurate terminology?',
          ],
        }
      : {
          type: 'rank_justify',
          prompt:
            'Step outside 1086 Hampshire: which statement best explains why historians still find the Domesday Book so useful—even though it missed most ordinary women and children?',
          options: [
            {
              value: 'tax_power',
              label: 'It proves exactly who lost and gained land and tax wealth between 1066 and 1086.',
            },
            {
              value: 'full_census',
              label: 'It lists the name, age, and birthday of every person living in England.',
            },
            {
              value: 'useless_bias',
              label: 'It is completely useless because it was ordered by a Norman king.',
            },
          ],
          sentenceStarters: [
            'I chose this because Domesday proves...',
            'One Hampshire example from Folio 46v is...',
          ],
          modelAnswer:
            'Even though Domesday missed women, children, and poor cottagers because it was a tax register, it is priceless evidence of feudal land dispossession and royal taxation—showing how Norman lords like Hugh de Port replaced Anglo-Saxon thegns like Godwin of Stubbington between 1066 and 1086.',
          selfCheckPrompts: [
            'Did you explain what Domesday IS useful for despite being a tax register?',
            'Did you include one specific 1086 example (e.g. Fareham mills, Stubbington, or Hugh de Port)?',
          ],
        };

    const revisionCard = {
      facts: [
        'Trigger (Christmas 1085): King Cnut IV (Knut IV) of Denmark threatened invasion, forcing William to audit wealth at Gloucester for tax & mercenaries.',
        'Land Revolution (1086): Native Anglo-Saxon thegns lost over 80% of land to ~200 Norman tenants-in-chief (e.g. Hugh de Port held 54 Hampshire manors).',
        'Fareham (Folio 40v • Hampshire 2,15): 5 watermills, woodland for 13 pigs (pannage), 10 enslaved servi, and Viking raid tax discount (30 hides taxed at 20).',
        'Stubbington (Folio 46v): 9 households (~40–50 real people); Saxon Godwin replaced by Hugh de Port (£2 10s T.R.E. → £3 in 1086).',
        isGcse
          ? 'Significance (AO2): Strengthened royal finance (geld tax), law (sworn hundred juries & clamores), and military control (Oath of Salisbury, 1 Aug 1086).'
          : 'Limits of the Record: Domesday was a royal tax register, not a modern census—women, children, and landless villagers went unrecorded.',
      ],
      disciplinaryRule:
        'A historical source can be incomplete or biased toward tax collection and still be hugely valuable when you ask what it was made to record.',
    };

    const unitBridge = isGcse
      ? {
          unitId: 'anglo_saxon_norman',
          unitLabel: 'GCSE Anglo-Saxon & Norman England',
          quizLabel: 'Play Unit Quiz',
        }
      : {
          unitId: 'medieval_england',
          unitLabel: 'KS3 Medieval England',
          quizLabel: 'Play Unit Quiz',
        };

    return {
      title: 'Filing the 1086 Domesday Historian’s Report',
      stageMode: state.stageMode,
      telemetry: hintCtrl.getTelemetrySummary(),
      evidenceLocker,
      beyondTheRoom,
      coldTransfer,
      revisionCard,
      verificationPhrase:
        allFourLocksComplete() && allThreeStampsCorrect()
          ? 'WILLIAM’S 1086 SURVEY RECORDED EVERY HIDE AND PLOUGH'
          : '',
      verificationSlotLabel: 'OFFICIAL HISTORICAL VERDICT PHRASE • DOMESDAY (1086)',
      unitBridge,
    };
  }

  function renderBeat6VictoryBannerHTML() {
    const locksDone = allFourLocksComplete();
    const stampsCorrect = allThreeStampsCorrect();
    const all3Stamped = Object.keys(state.stampAnswers).length >= 3;
    if (!all3Stamped && !state.gracefulTimeout) return '';
    if (!locksDone || !stampsCorrect) {
      return `
        <div class="dst-debrief-score-strip" role="status">
          <h3 style="margin:0 0 6px;font-family:'Playfair Display',Georgia,serif;font-size:1.05rem;color:#fde68a;">
            🔒 Royal Warrant Not Yet Unlocked
          </h3>
          <p style="margin:0;font-size:0.84rem;color:#e7e5e4;line-height:1.45;">
            ${
              !locksDone
                ? 'Complete all 4 core investigation locks (Stages 1, 2, 3, and 6) before sealing your Royal Warrant and Homework Verification Phrase.'
                : 'Re-check your 3 Royal Stamp verdicts above — all 3 must be classified accurately to unlock your Royal Warrant and Homework Verification Phrase.'
            }
          </p>
        </div>
      `;
    }

    const rank = computeRankFromScore(state.score);
    const unlockedBennet = state.bennetSightings.size >= 3;
    const completedCount = STEPS.filter(
      (s) => s.id !== 'cover' && isStepTrulyComplete(s.id),
    ).length;
    const debriefCfg = buildDebriefConfig();

    return `
      <div class="dst-debrief-score-strip">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:8px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-size:1.55rem;" aria-hidden="true">${rank.icon}</span>
            <div>
              <div style="font-size:0.72rem;font-weight:900;color:#86efac;letter-spacing:0.6px;text-transform:uppercase;">
                ${state.gracefulTimeout && !all3Stamped ? '18-MINUTE DOSSIER SEALED' : 'AUDIT SEALED'} • ${completedCount}/7 STAGES
              </div>
              <h3 style="margin:1px 0;font-family:'Playfair Display',Georgia,serif;font-size:1.15rem;color:#fef3c7;">
                ${rank.title}
              </h3>
              <div style="font-size:0.79rem;color:#d6d3d1;">${rank.sub}</div>
            </div>
          </div>
          <div style="background:#0c0a09;border:1.5px solid #fde047;border-radius:10px;padding:6px 12px;text-align:center;">
            <div style="font-size:0.62rem;font-weight:900;color:#fde68a;text-transform:uppercase;">SILVER PENNIES</div>
            <div style="font-size:1.2rem;font-weight:900;color:#fde047;">🪙 ${state.score} pts</div>
          </div>
        </div>
        <div class="dst-ledger-grid" aria-label="Stage-by-Stage Score Breakdown">
          <div class="dst-ledger-cell"><span>1. Solent &amp; Charter</span><strong>+${state.ledger.beat0}</strong></div>
          <div class="dst-ledger-cell"><span>2. Fareham &amp; Servi</span><strong>+${state.ledger.beat1}</strong></div>
          <div class="dst-ledger-cell"><span>3. 1066 Land Shift</span><strong>+${state.ledger.beat2}</strong></div>
          <div class="dst-ledger-cell"><span>4. Royal Trial</span><strong>+${state.ledger.beat3}</strong></div>
          <div class="dst-ledger-cell"><span>5. Cottage #3</span><strong>+${state.ledger.beat4}</strong></div>
          <div class="dst-ledger-cell"><span>6. Folio 46v Latin</span><strong>+${state.ledger.beat5}</strong></div>
          <div class="dst-ledger-cell"><span>7. Final Seal</span><strong>+${state.ledger.beat6}</strong></div>
          <div class="dst-ledger-cell"><span>📜 Field Notes (${state.bennetSightings.size}/3)</span><strong>+${state.ledger.turnips}</strong></div>
        </div>
        <div style="padding:7px 10px;border-radius:8px;background:rgba(12,10,9,0.55);border:1px solid ${unlockedBennet ? '#22c55e' : '#78350f'};font-size:0.78rem;color:#fde68a;">
          ${
            unlockedBennet
              ? '📜 <strong>Archival Field Notes Complete (3/3):</strong> You logged every unrecorded coastal and peasant perspective across Stages 1, 2, and 5.'
              : `📜 <strong>Archival Field Notes (${state.bennetSightings.size}/3):</strong> Log unrecorded coastal and village notes in Stages 1, 2, and 5 for bonus Silver Pennies.`
          }
        </div>
      </div>

      <div style="margin-top:12px;">
        ${renderAutomatedSelfDebriefHTML({
          ...debriefCfg,
          savedResponse: state.debriefResponse,
          selectedChoice: state.debriefChoice,
          submitted: state.debriefSubmitted,
          selfChecks: state.debriefChecks,
        })}
      </div>

      <div class="dst-debrief-actions-bar">
        <button type="button" class="dst-start-cta" id="dst-btn-print-warrant" style="flex:1 1 210px;">
          🖨️ Print Official 1086 Warrant
        </button>
        <button type="button" class="dst-icon-btn" id="dst-btn-open-archive-modal" style="border-color:#38bdf8;color:#bae6fd;min-height:46px;padding:8px 14px;">
          🔍 Titchfield Hundred Table (${state.archiveBounty1 === 'small40' && state.archiveBounty2 === 'meon' ? '✓ +150 pts' : '+150 pts'})
        </button>
        <button type="button" class="dst-icon-btn" id="dst-btn-print-drama-script" style="border-color:#fbbf24;color:#fef08a;min-height:46px;padding:8px 14px;">
          🎭 Class Voice-Acting Script
        </button>
        <button type="button" class="dst-icon-btn" id="dst-btn-watch-ending" style="min-height:46px;padding:8px 14px;">
          🎬 Watch 3-Scene Ending
        </button>
        <button type="button" class="dst-icon-btn" id="dst-btn-hear-debrief" style="min-height:46px;padding:8px 14px;">
          🔊 Replay Summary
        </button>
      </div>
    `;
  }

  function renderBeat6HTML() {
    const debrief = data.debriefColumns;
    const compositeNotes = debrief.historicalComposites || debrief.comedyComposites || [];
    const stampedCount = Object.keys(state.stampAnswers).length;

    return `
      <div class="dst-body">
        <div class="dst-speech-box" id="dst-speech-slot" role="status" aria-live="polite">${renderSpeechInnerHTML()}</div>

        <div class="dst-card-panel">
          ${renderMissionBannerHTML(
            'Classify all 3 claims as Verified 1086 or Historical Myth to affix the Great Seal and open your Historian’s Report!',
            `${stampedCount} / 3 Stamped`,
            stampedCount >= 3,
          )}
          <div class="dst-stamp-grid" id="dst-b6-stamps-slot">
            ${renderBeat6StampsInnerHTML()}
          </div>
        </div>

        <div id="dst-b6-victory-slot">
          ${renderBeat6VictoryBannerHTML()}
        </div>

        <details class="dst-archive-drawer">
          <summary>
            <span>📚 Revision Summary: Verified 1086 Records vs. Historical Composites vs. Archive Blind Spots</span>
            <span style="font-size:0.74rem;color:#fbbf24;">▾</span>
          </summary>
          <div style="font-size:0.73rem;color:#a8a29e;margin-top:6px;">${data.sourceAttribution}</div>
          <div class="dst-debrief-grid">
            <div class="dst-debrief-col" style="border-top:4px solid #22c55e;">
              <div style="font-size:0.79rem;font-weight:900;color:#86efac;margin-bottom:7px;">📜 VERIFIED 1086 RECORDS</div>
              <ul style="margin:0;padding-left:17px;font-size:0.8rem;color:#e7e5e4;line-height:1.44;">
                ${debrief.recordedTrue.map((item) => `<li style="margin-bottom:5px;">${item}</li>`).join('')}
              </ul>
            </div>
            <div class="dst-debrief-col" style="border-top:4px solid #f59e0b;">
              <div style="font-size:0.79rem;font-weight:900;color:#fde047;margin-bottom:7px;">📜 HISTORICAL COMPOSITE VOICES</div>
              <ul style="margin:0;padding-left:17px;font-size:0.8rem;color:#e7e5e4;line-height:1.44;">
                ${compositeNotes.map((item) => `<li style="margin-bottom:5px;">${item}</li>`).join('')}
              </ul>
            </div>
            <div class="dst-debrief-col" style="border-top:4px solid #38bdf8;">
              <div style="font-size:0.79rem;font-weight:900;color:#7dd3fc;margin-bottom:7px;">🔍 REAL 1086 BLIND SPOTS</div>
              <ul style="margin:0;padding-left:17px;font-size:0.8rem;color:#e7e5e4;line-height:1.44;">
                ${debrief.blindSpots.map((item) => `<li style="margin-bottom:5px;">${item}</li>`).join('')}
              </ul>
            </div>
          </div>
        </details>
      </div>
    `;
  }

  // =========================================================================
  // IN-GAME MODALS: 1) FIREWALL-SAFE ARCHIVE TABLE • 2) YEAR 7 DRAMA BOOTH
  // =========================================================================
  function renderInnerModalHTML() {
    if (!state.activeModal) return '';

    if (state.activeModal === 'archive') {
      const b1Right = state.archiveBounty1 === 'small40';
      const b2Right = state.archiveBounty2 === 'meon';
      return `
        <div class="dst-inner-modal-backdrop" id="dst-inner-modal-bg">
          <div class="dst-inner-modal" role="dialog" aria-modal="true" aria-label="1086 Titchfield Hundred Archive Record">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
              <div>
                <div style="font-size:0.7rem;font-weight:900;color:#7dd3fc;text-transform:uppercase;">BUILT-IN NATIONAL ARCHIVES RECORD (ZERO EXTERNAL POP-UPS)</div>
                <h3 style="margin:2px 0 0;font-size:1.15rem;color:#fef3c7;">🔍 Titchfield Hundred &amp; Stubbington Folio 46v (1086)</h3>
              </div>
              <button type="button" class="dst-icon-btn" data-close-inner-modal="1"><i class="fa-solid fa-xmark"></i> Close</button>
            </div>

            <div style="overflow-x:auto;margin-bottom:12px;border:1px solid #44403c;border-radius:10px;">
              <table style="width:100%;border-collapse:collapse;font-size:0.79rem;text-align:left;">
                <thead>
                  <tr style="background:#292524;color:#fde047;">
                    <th style="padding:7px 10px;">1086 Settlement</th>
                    <th style="padding:7px 10px;">1086 Overlord</th>
                    <th style="padding:7px 10px;">Households</th>
                    <th style="padding:7px 10px;">Archive Note</th>
                  </tr>
                </thead>
                <tbody>
                  ${TITCHFIELD_HUNDRED_TABLE.map(
                    (r) => `
                    <tr style="border-top:1px solid #292524;background:${r.place.startsWith('Stubbington') ? 'rgba(245,158,11,0.14)' : 'transparent'};">
                      <td style="padding:6px 10px;font-weight:800;color:#f8fafc;">${r.place}</td>
                      <td style="padding:6px 10px;color:#d6d3d1;">${r.lord}</td>
                      <td style="padding:6px 10px;font-weight:900;color:#86efac;">${r.households}</td>
                      <td style="padding:6px 10px;color:#cbd5e1;">${r.rank}</td>
                    </tr>
                  `,
                  ).join('')}
                </tbody>
              </table>
            </div>

            <div class="dst-stamp-grid">
              <div style="background:#292524;border:1.5px solid ${b1Right ? '#22c55e' : '#44403c'};border-radius:10px;padding:10px 12px;">
                <div style="font-size:0.8rem;font-weight:800;margin-bottom:7px;">
                  1. Check Stubbington’s row above (9 households). Where did it rank across 1086 England?
                </div>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="dst-icon-btn ${b1Right ? 'is-active' : ''}" data-bounty1="small40" style="flex:1;">🌱 Smallest 40%</button>
                  <button type="button" class="dst-icon-btn ${state.archiveBounty1 === 'large20' ? 'is-armed-warn' : ''}" data-bounty1="large20" style="flex:1;">🏙️ Largest 20%</button>
                </div>
              </div>

              <div style="background:#292524;border:1.5px solid ${b2Right ? '#22c55e' : '#44403c'};border-radius:10px;padding:10px 12px;">
                <div style="font-size:0.8rem;font-weight:800;margin-bottom:7px;">
                  2. Which tiny Solent hamlet at the bottom of the table had ONLY 2 households?
                </div>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="dst-icon-btn ${state.archiveBounty2 === 'funtley' ? 'is-armed-warn' : ''}" data-bounty2="funtley" style="flex:1;">🏘️ Funtley (22)</button>
                  <button type="button" class="dst-icon-btn ${b2Right ? 'is-active' : ''}" data-bounty2="meon" style="flex:1;">🌊 Meon (2)</button>
                </div>
              </div>
            </div>

            ${
              b1Right && b2Right
                ? `<div style="margin-top:10px;padding:10px 12px;border-radius:9px;background:rgba(20,83,45,0.45);border:1.5px solid #22c55e;font-size:0.83rem;font-weight:800;color:#dcfce7;text-align:center;">
                     🏅 +150 BONUS POINTS ADDED TO YOUR ROYAL SCORE!
                   </div>`
                : ''
            }
          </div>
        </div>
      `;
    }

    if (state.activeModal === 'drama') {
      return `
        <div class="dst-inner-modal-backdrop" id="dst-inner-modal-bg">
          <div class="dst-inner-modal" role="dialog" aria-modal="true" aria-label="1086 Cast Script & Studio Voices">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <div>
                <div style="font-size:0.7rem;font-weight:900;color:#fde047;text-transform:uppercase;">YEAR 7 DRAMA &amp; ORACY EXTENSION</div>
                <h3 style="margin:2px 0 0;font-size:1.15rem;color:#fef3c7;">🎭 1086 Cast Script &amp; Studio Voices</h3>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="dst-icon-btn" id="dst-drama-print-btn" style="border-color:#fbbf24;color:#fef08a;">
                  🖨️ Print Script
                </button>
                <button type="button" class="dst-icon-btn" data-close-inner-modal="1"><i class="fa-solid fa-xmark"></i> Done</button>
              </div>
            </div>

            <div style="padding:9px 12px;border-radius:10px;background:#292524;border:1.5px solid #78350f;margin-bottom:10px;font-size:0.81rem;font-weight:700;color:#fef3c7;">
              🎬 <strong>Studio Cast (8 Voices)</strong> &mdash; preview each historical voice below or print the 1-page Class Script for live classroom read-aloud.
            </div>

            <div>
              ${DRAMA_CAST_SCRIPT.map((item) => {
                return `
                  <div class="dst-drama-row" style="border-color:#44403c;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                      <strong style="font-size:0.83rem;color:#fde047;">🎭 ${item.role}</strong>
                      <div style="display:flex;gap:5px;">
                        <button type="button" class="dst-icon-btn" data-preview-clip="${item.clipId}" style="min-height:30px;padding:3px 9px;font-size:0.72rem;">
                          ▶ Hear
                        </button>
                      </div>
                    </div>
                    <div style="font-size:0.73rem;color:#a8a29e;font-style:italic;margin-bottom:3px;">Tip: ${item.direction}</div>
                    <div style="font-size:0.82rem;color:#f8fafc;line-height:1.35;">&ldquo;${item.line}&rdquo;</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
    }
    return '';
  }

  // =========================================================================
  // LIVE IN-PLACE UPDATERS (ZERO DIORAMA/CANVAS TEARDOWN, ZERO SCROLL JUMP!)
  // =========================================================================
  function isHitZoneFound(key) {
    switch (key) {
      case 'cov:bennet':
        return state.coverSecretsFound.has('bennet');
      case 'cov:pigs':
        return state.coverSecretsFound.has('pigs');
      case 'cov:quill':
        return state.coverSecretsFound.has('quill');
      case 'cov:torso':
        return state.coverSecretsFound.has('torso');
      case 'cov:ship':
        return state.coverSecretsFound.has('ship');
      case 'cov:castle':
        return state.coverSecretsFound.has('castle');
      case 'cov:edith':
        return state.coverSecretsFound.has('edith');
      case 'swamp:bennet':
        return state.bennetSightings.has('swamp');
      case 'swamp:mill':
        return state.swampSecretsFound.has('mill');
      case 'swamp:torch':
        return state.swampSecretsFound.has('torch');
      case 'b1:odo':
        return state.farehamExtrasFound.has('odo');
      case 'b1:relic':
        return state.farehamExtrasFound.has('relic');
      case 'b1:mills':
        return state.foundFarehamAssets.has('mills');
      case 'b1:pigs':
        return state.foundFarehamAssets.has('pigs');
      case 'b1:church_meadow':
        return state.foundFarehamAssets.has('church_meadow');
      case 'b1:chickens':
        return state.farehamExtrasFound.has('chickens');
      case 'b1:bennet':
        return state.bennetSightings.has('creek');
      case 'servi:gyrth':
        return state.serviReflected;
      case 'servi:oxen':
        return state.farehamExtrasFound.has('oxen');
      case 'servi:overseer':
        return state.farehamExtrasFound.has('overseer');
      case 'assize:villager':
        return state.assizeSpotsHeard.has('villager');
      case 'assize:shield':
        return state.assizeSpotsHeard.has('shield');
      case 'assize:clerk':
        return state.assizeSpotsHeard.has('clerk');
      case 'assize:hugh':
        return state.assizeSpotsHeard.has('hugh');
      case 'assize:bishop_monk':
        return state.assizeSpotsHeard.has('bishop_monk');
      case 'b4:edith':
        return state.hutPeopleGroups.has('edith');
      case 'b4:five_kids':
        return state.hutPeopleGroups.has('five_kids');
      case 'b4:grandma':
        return state.hutPeopleGroups.has('grandma');
      case 'b4:pets':
      case 'b4:hens':
        return state.foundBlindSpots.has('untaxed_pets');
      case 'b4:stumps':
        return state.bennetSightings.has('stumps');
      default:
        return false;
    }
  }

  function syncModalSlot() {
    if (!shellEl) return;
    const mSlot = shellEl.querySelector('#dst-slot-modal');
    if (mSlot) mSlot.innerHTML = renderInnerModalHTML();
  }

  function syncHudOnly() {
    if (!shellEl) return;
    persistSessionState();
    preserveScrollPosition(() => {
      const brandSlot = shellEl.querySelector('#dst-slot-brandbar');
      if (brandSlot) brandSlot.innerHTML = renderDomesdayBrandBarHTML();
      const topSlot = shellEl.querySelector('#dst-slot-topbar');
      if (topSlot) topSlot.innerHTML = renderTopBarInnerHTML();

      const spSlot = shellEl.querySelector('#dst-speech-slot');
      if (spSlot) spSlot.innerHTML = renderSpeechInnerHTML();

      const covQuote = shellEl.querySelector('#dst-cover-quote-slot');
      if (covQuote) covQuote.innerHTML = renderCoverQuoteInnerHTML();

      const covCast = shellEl.querySelector('#dst-cover-cast-slot');
      if (covCast) covCast.innerHTML = renderCoverCastChipsHTML();

      shellEl.querySelectorAll('.dst-hit-zone[data-hz-key], .dst-svg-hit[data-hz-key]').forEach((btn) => {
        btn.classList.toggle('is-found', isHitZoneFound(btn.dataset.hzKey));
      });
    });
  }

  function syncXraySvgSplitInPlace(pct) {
    if (!shellEl) return;
    const splitX = Math.round((pct / 100) * 900);
    const clampedLabelX = Math.max(96, Math.min(796, splitX)) - splitX;

    const leftRect = shellEl.querySelector('[data-clip-role="left1066"]');
    if (leftRect) leftRect.setAttribute('width', String(splitX));

    const rightRect = shellEl.querySelector('[data-clip-role="right1086"]');
    if (rightRect) {
      rightRect.setAttribute('x', String(splitX));
      rightRect.setAttribute('width', String(900 - splitX));
    }

    const divider = shellEl.querySelector('#solent-xray-divider');
    if (divider) {
      divider.setAttribute('transform', `translate(${splitX}, 0)`);
      const badgeGroup = divider.querySelector('g');
      if (badgeGroup) badgeGroup.setAttribute('transform', `translate(${clampedLabelX}, 0)`);
    }

    const rangeEl = shellEl.querySelector('#dst-xray-range');
    if (rangeEl && Number(rangeEl.value) !== pct) {
      rangeEl.value = String(pct);
    }
  }

  function syncCurrentStagePanelsInPlace() {
    if (!shellEl || !data) return;
    preserveScrollPosition(() => {
      syncHudOnly();
      syncModalSlot();

      const tallyEl = shellEl.querySelector('#dst-scene-secret-tally');
      const svgSlot = shellEl.querySelector('#dst-svg-stage-slot');
      if (state.step === 'beat0') {
        const leftSlot = shellEl.querySelector('#dst-b0-left-slot');
        if (leftSlot) leftSlot.innerHTML = renderBeat0LeftMapAndPillsHTML();
        const verdSlot = shellEl.querySelector('#dst-b0-verdict-slot');
        if (verdSlot) verdSlot.innerHTML = renderBeat0RightHeaderHTML();
        const dosSlot = shellEl.querySelector('#dst-b0-dossier-slot');
        if (dosSlot) dosSlot.innerHTML = renderBeat0DossierCardHTML();
        if (svgSlot) {
          svgSlot.innerHTML = renderCharterAuthDeskHTML({
            stageMode: state.stageMode,
            wrongSlipIds: [...state.wrongCharterSlips],
            solved: state.charterSolved,
            fieldNote1Found: state.bennetSightings.has('swamp'),
            cooldownLocked: cooldown.isCoolingDown(),
            cooldownHTML: getCooldownHTML('Check the 1086 Dates'),
          });
        }
        const nextSlot = shellEl.querySelector('#dst-b0-next-slot');
        if (nextSlot) {
          nextSlot.innerHTML =
            state.charterSolved && state.testedPinIds.size >= 2
              ? renderDstDoorPushHTML('beat0')
              : `<div style="margin-top:8px;font-size:0.78rem;color:#fde68a;text-align:center;">
                   🔒 To unlock Room 2: ${!state.charterSolved ? 'Flag the 1 fake anachronism above' : 'Charter Authenticated ✓'} &bull; ${state.testedPinIds.size >= 2 ? '2/2 Towns ✓' : `Test ${2 - state.testedPinIds.size} more coastal place${2 - state.testedPinIds.size === 1 ? '' : 's'} on the map`}
                 </div>`;
        }
        syncHintSlotOnly();
      } else if (state.step === 'beat1') {
        const subSlot = shellEl.querySelector('#dst-b1-subtabs-slot');
        if (subSlot) subSlot.innerHTML = renderBeat1SubtabsInnerHTML();
        const rSlot = shellEl.querySelector('#dst-b1-right-slot');
        if (rSlot && state.beat1SubMode === 'hunt')
          rSlot.innerHTML = renderBeat1HuntRightPanelHTML();
        const srSlot = shellEl.querySelector('#dst-b1-servi-right-slot');
        if (srSlot && state.beat1SubMode === 'servi')
          srSlot.innerHTML = renderBeat1ServiRightPanelHTML();
        if (svgSlot) {
          svgSlot.innerHTML = renderFarehamArchivalVaultLeftHTML({
            stageMode: state.stageMode,
            subMode: state.beat1SubMode,
            foundAssets: state.foundFarehamAssets,
            foundExtras: state.farehamExtrasFound,
            bennetFound: state.bennetSightings.has('creek'),
          });
        }
        if (tallyEl) {
          if (state.beat1SubMode === 'hunt') {
            const tot =
              state.foundFarehamAssets.size +
              state.farehamExtrasFound.size +
              (state.bennetSightings.has('creek') ? 1 : 0);
            tallyEl.innerHTML = `✨ <strong>Hotspots:</strong> ${tot} / 7`;
          } else {
            const tot =
              1 +
              (state.farehamExtrasFound.has('oxen') ? 1 : 0) +
              (state.farehamExtrasFound.has('overseer') ? 1 : 0);
            tallyEl.innerHTML = `✨ <strong>Hotspots:</strong> ${tot} / 3`;
          }
        }
      } else if (state.step === 'beat2') {
        const mapWrap = shellEl.querySelector('#dst-xray-map-wrap');
        if (mapWrap) {
          mapWrap.innerHTML = renderSolentGisSvgHTML({
            data,
            mode: 'xray',
            xraySplitPct: state.xraySplitPct,
            selectedManorId: state.selectedManorId,
            targetTapManorMode: state.b2MissionIdx === 1 && !state.b2Solved.has('m2'),
            showModernGhost: state.showModernGhost,
            svgUid: `${instanceSvgUid}-b2`,
          });
        }
        const ghostLbl = shellEl.querySelector('#dst-ghost-btn-lbl');
        if (ghostLbl)
          ghostLbl.textContent = state.showModernGhost ? 'Hide Modern Towns' : 'Modern Towns';
        const manorSlot = shellEl.querySelector('#dst-b2-manor-slot');
        if (manorSlot) manorSlot.innerHTML = renderBeat2ManorCardInnerHTML();
        const rSlot = shellEl.querySelector('#dst-b2-right-slot');
        if (rSlot) rSlot.innerHTML = renderBeat2MissionsInnerHTML();
      } else if (state.step === 'beat3') {
        const rSlot = shellEl.querySelector('#dst-b3-right-slot');
        if (rSlot) rSlot.innerHTML = renderBeat3RightPanelHTML();
        if (svgSlot) {
          svgSlot.innerHTML = renderAssizeArchivalDeskHTML({
            heardSet: state.assizeSpotsHeard,
            stageMode: state.stageMode,
          });
        }
      } else if (state.step === 'beat4') {
        const rSlot = shellEl.querySelector('#dst-b4-right-slot');
        if (rSlot) rSlot.innerHTML = renderBeat4RightPanelHTML();
        if (svgSlot) {
          svgSlot.innerHTML = renderStubbingtonArchivalDeskHTML({
            hutPeopleGroups: state.hutPeopleGroups,
            foundPets: state.foundBlindSpots.has('untaxed_pets'),
            bennetFound: state.bennetSightings.has('stumps'),
          });
        }
        if (tallyEl) {
          const tot =
            state.hutPeopleGroups.size -
            1 +
            (state.foundBlindSpots.has('untaxed_pets') ? 1 : 0) +
            (state.bennetSightings.has('stumps') ? 1 : 0);
          tallyEl.innerHTML = `✨ <strong>Hotspots:</strong> ${tot} / 5`;
        }
      } else if (state.step === 'beat5') {
        const pctLbl = shellEl.querySelector('#dst-latin-pct-lbl');
        if (pctLbl) pctLbl.textContent = `PEEK (${state.translationPct}%)`;
        const chSlot = shellEl.querySelector('#dst-b5-chunks-slot');
        if (chSlot) chSlot.innerHTML = renderBeat5ChunksInnerHTML();
        const decSlot = shellEl.querySelector('#dst-b5-decoder-slot');
        if (decSlot) decSlot.innerHTML = renderBeat5DecoderInnerHTML();
      } else if (state.step === 'beat6') {
        const stSlot = shellEl.querySelector('#dst-b6-stamps-slot');
        if (stSlot) stSlot.innerHTML = renderBeat6StampsInnerHTML();
        const vicSlot = shellEl.querySelector('#dst-b6-victory-slot');
        if (vicSlot) vicSlot.innerHTML = renderBeat6VictoryBannerHTML();
      }
    });
  }

  function renderDomesdayBrandBarHTML() {
    let locks = 0;
    if (state.charterSolved) locks += 1;
    if (state.vaultUnlocked) locks += 1;
    if (state.b2Solved && state.b2Solved.size >= 3) locks += 1;
    if (state.b5SolvedClues && state.b5SolvedClues.size >= 3) locks += 1;
    const snap = pacingTimer.getSnapshot();
    const bdaOn = Boolean(shellEl?.classList.contains('hh-er-bda-mode'));
    const focusOn = Boolean(shellEl?.classList.contains('hh-er-line-focus'));
    return renderEscapeBrandBarHTML({
      seriesLabel: 'Official Escape Room',
      eraTag:
        state.stageMode === 'gcse'
          ? 'GCSE • NORMAN ENGLAND 1086 (AO1–AO3)'
          : 'KS3 • NORMAN HAMPSHIRE 1086',
      locksCracked: locks,
      totalLocks: 4,
      a11yControlsHTML: renderEscapeA11yToolbarHTML({
        bdaMode: bdaOn,
        lineFocus: focusOn,
        timerHidden: snap.hidden,
        showTimerToggle: true,
      }),
      timerHTML: `<span id="dst-clock-slot">${renderSoftPacingClockHTML(snap, { allowExtraTimeToggle: false })}</span>`,
    });
  }

  function ensureShellMounted() {
    if (shellEl && shellEl.isConnected) return;
    stageEl.innerHTML = `
      <div class="dst-shell ${state.isFullscreen ? 'dst-is-fullscreen' : ''} ${state.hintShimmer ? 'dst-hint-shimmer' : ''}">
        <div id="dst-slot-brandbar"></div>
        <div class="dst-topbar" id="dst-slot-topbar"></div>
        <div id="dst-slot-main"></div>
        <div id="dst-slot-modal"></div>
      </div>
    `;
    shellEl = stageEl.querySelector('.dst-shell');
    bindEscapeA11yDelegation(shellEl, {
      onToggleTimer: (hidden) => {
        pacingTimer.setHidden(hidden);
        syncHudOnly();
      },
    });
    bindAutomatedSelfDebrief(shellEl, {
      onSubmitColdTransfer: ({ responseText, selectedChoice }) => {
        state.debriefResponse = responseText || '';
        state.debriefChoice = selectedChoice || '';
        state.debriefSubmitted = true;
        persistSessionState();
        syncCurrentStagePanelsInPlace();
      },
      onToggleSelfCheck: (idx, checked) => {
        const next = [...state.debriefChecks];
        next[idx] = Boolean(checked);
        state.debriefChecks = next;
        persistSessionState();
      },
      buildRevisionCardText: () => {
        const cfg = buildDebriefConfig();
        const lines = [
          'HistoryStep — 1086 Domesday Case File Revision Card',
          `Mode: ${state.stageMode === 'gcse' ? 'GCSE Norman (AO1–AO3)' : 'KS3 Medieval England'}`,
          '',
          ...cfg.revisionCard.facts.map((f) => `• ${f}`),
          '',
          `Key Historical Rule: ${cfg.revisionCard.disciplinaryRule}`,
        ];
        const takeaway = [state.debriefChoice, state.debriefResponse].filter(Boolean).join(' — ');
        if (takeaway) lines.push(`My Takeaway: ${takeaway}`);
        lines.push(`Verification Phrase: ${cfg.verificationPhrase}`);
        return lines.join('\n');
      },
    });
    bindDelegatedShellEvents();
  }

  function render({ isStepNavigation = false } = {}) {
    if (unmounted || !stageEl.isConnected) return;
    ensureShellMounted();
    if (shellEl) cinemaVoice.bindHost(shellEl);

    shellEl.classList.toggle('dst-is-fullscreen', state.isFullscreen);
    shellEl.classList.toggle('dst-hint-shimmer', state.hintShimmer);

    if (!data) {
      shellEl.querySelector('#dst-slot-main').innerHTML =
        `<div style="padding:36px;text-align:center;color:#fde68a;font-weight:800;">Unrolling 1086 Hampshire Parchment...</div>`;
      return;
    }

    const nextSig = getSceneSignature();
    if (!isStepNavigation && nextSig === mountedSceneSignature) {
      syncCurrentStagePanelsInPlace();
      return;
    }

    const applySceneBuild = () => {
      cleanupFx();
      mountedSceneSignature = nextSig;

      const brandSlot = shellEl.querySelector('#dst-slot-brandbar');
      if (brandSlot) brandSlot.innerHTML = renderDomesdayBrandBarHTML();
      shellEl.querySelector('#dst-slot-topbar').innerHTML = renderTopBarInnerHTML();

      let stageBody = '';
      if (state.step === 'cover') stageBody = renderCoverHTML();
      else if (state.step === 'prologue') stageBody = renderPrologueHTML();
      else if (state.step === 'epilogue') stageBody = renderEpilogueHTML();
      else if (state.step === 'beat0') stageBody = renderBeat0HTML();
      else if (state.step === 'beat1') stageBody = renderBeat1HTML();
      else if (state.step === 'beat2') stageBody = renderBeat2HTML();
      else if (state.step === 'beat3') stageBody = renderBeat3HTML();
      else if (state.step === 'beat4') stageBody = renderBeat4HTML();
      else if (state.step === 'beat5') stageBody = renderBeat5HTML();
      else stageBody = renderBeat6HTML();

      shellEl.querySelector('#dst-slot-main').innerHTML = stageBody;
      syncModalSlot();

      const fxStage = shellEl.querySelector('#dst-fx-stage');
      if (fxStage) {
        activeFx = mountLivingDioramaFX(fxStage, fxStage.dataset.fxPreset || 'cover');
      }
      bindDirectStageControls();
    };

    if (isStepNavigation) {
      applySceneBuild();
      scrollStageToTopOnStepChange();
    } else {
      preserveScrollPosition(applySceneBuild);
    }
  }

  let draggingXray = false;
  const onWindowPointerUp = () => {
    draggingXray = false;
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('pointerup', onWindowPointerUp, { passive: true });
  }

  function bindDirectStageControls() {
    // Stage 3: Smooth X-Ray drag ONLY when dragging empty water or the bottom `⇄` handle — NEVER blocking manor shields!
    const xrayWrap = shellEl.querySelector('#dst-xray-map-wrap');
    if (xrayWrap) {
      draggingXray = false;
      const updateXrayFromEvent = (e) => {
        const rect = xrayWrap.getBoundingClientRect();
        if (!rect.width) return;
        const pct = Math.max(
          4,
          Math.min(96, Math.round(((e.clientX - rect.left) / rect.width) * 100)),
        );
        const crossed = state.xraySplitPct < 60 && pct >= 60;
        state.xraySplitPct = pct;
        syncXraySvgSplitInPlace(pct);
        if (crossed) {
          audio.normanHorn();
          setSpeech(
            'hugh',
            'Sheriff Hugh of Port • New Norman Overlord',
            'Godwin’s Stubbington farm? Mine! Wickham? Mine! Fifty-four Hampshire manors? ALL MINE! Best conquest ever!',
            'beat2_hugh_boast',
          );
          syncHudOnly();
        }
      };

      xrayWrap.addEventListener('pointerdown', (e) => {
        // Let clicks on manor shields pass cleanly to click delegation with ZERO pointer capture!
        if (e.target.closest('.solent-manor-node')) return;
        draggingXray = true;
        updateXrayFromEvent(e);
      });
      xrayWrap.addEventListener('pointermove', (e) => {
        if (!draggingXray) return;
        updateXrayFromEvent(e);
      });
    }

    shellEl.querySelector('#dst-xray-range')?.addEventListener('input', (e) => {
      const pct = Number(e.target.value);
      const crossed = state.xraySplitPct < 60 && pct >= 60;
      state.xraySplitPct = pct;
      syncXraySvgSplitInPlace(pct);
      if (crossed) {
        audio.normanHorn();
        setSpeech(
          'hugh',
          'Sheriff Hugh of Port • New Norman Overlord',
          'Godwin’s Stubbington farm? Mine! Wickham? Mine! Fifty-four Hampshire manors? ALL MINE! Best conquest ever!',
          'beat2_hugh_boast',
        );
        syncHudOnly();
      }
    });

    shellEl.querySelector('#dst-latin-slider')?.addEventListener('input', (e) => {
      state.translationPct = Number(e.target.value);
      preserveScrollPosition(() => {
        const pctLbl = shellEl.querySelector('#dst-latin-pct-lbl');
        if (pctLbl) pctLbl.textContent = `PEEK (${state.translationPct}%)`;
        const chSlot = shellEl.querySelector('#dst-b5-chunks-slot');
        if (chSlot) chSlot.innerHTML = renderBeat5ChunksInnerHTML();
      });
    });
  }

  function bindDelegatedShellEvents() {
    shellEl.addEventListener(
      'pointerdown',
      (e) => {
        if (e.target.closest('select, input[type="range"]')) {
          pointerDownSnap = null;
          return;
        }
        pointerDownSnap = captureScrollSnapshot();
        pointerDownPos = { x: e.clientX, y: e.clientY };
        pointerMovedDuringTap = false;
        pointerDownTime = Date.now();
      },
      { passive: true },
    );

    shellEl.addEventListener(
      'pointermove',
      (e) => {
        if (!pointerDownPos) return;
        if (
          Math.abs(e.clientX - pointerDownPos.x) > 10 ||
          Math.abs(e.clientY - pointerDownPos.y) > 10
        ) {
          pointerMovedDuringTap = true;
        }
      },
      { passive: true },
    );

    shellEl.addEventListener('mousedown', (e) => {
      if (e.target.closest('button')) e.preventDefault();
    });

    shellEl.addEventListener('change', (e) => {
      const sel = e.target.closest('#dst-mob-step-select');
      if (sel) {
        if (sel.value === '__reset__') {
          resetAuditProgress();
          return;
        }
        audio.ensureContext();
        goToStep(sel.value);
      }
    });

    shellEl.addEventListener('click', async (e) => {
      // Soft Pacing Clock "+ Extra Time" toggle
      if (e.target.closest('[data-hh-timer-extra]')) {
        pacingTimer.toggleExtraTime();
        syncHudOnly();
        return;
      }

      // Cover KS3 / GCSE Differentiation Toggle
      const modeBtn = e.target.closest('[data-set-stage-mode]');
      if (modeBtn) {
        const nextMode = modeBtn.dataset.setStageMode === 'gcse' ? 'gcse' : 'ks3';
        if (state.stageMode !== nextMode) {
          state.stageMode = nextMode;
          persistSessionState();
          mountedSceneSignature = '';
          render({ isStepNavigation: true });
        }
        return;
      }

      // 3-Tier Non-Punitive Royal Archivist Hint Reveal
      const hintRevealBtn = e.target.closest('[data-hh-hint-reveal]');
      if (hintRevealBtn) {
        const sid = hintRevealBtn.getAttribute('data-hh-hint-reveal');
        if (sid) {
          hintCtrl.revealNextTier(sid);
          persistSessionState();
          syncHintSlotOnly();
        }
        return;
      }

      // Tier 3 Guided Unlock Bypass (Zero Deadlock Guarantee!)
      const guidedBtn = e.target.closest('[data-hh-guided-unlock]');
      if (guidedBtn) {
        const sid = guidedBtn.getAttribute('data-hh-guided-unlock');
        cooldown.reset();
        if (sid === 'beat0') {
          state.charterSolved = true;
          state.testedPinIds.add('gosport');
          state.testedPinIds.add('stubbington');
          hintCtrl.markSolved('beat0');
          audio.chimeSuccess();
          setSpeech(
            'bennet',
            'Royal Archivist • Guided Unlock Complete',
            'You flagged Clause B (printing presses & Tudor muskets did not exist in 1086) and verified Gosport and Stubbington. Room 2 is open!',
            null,
          );
          syncCurrentStagePanelsInPlace();
          nudgeNextButtonIntoViewIfOffscreen();
        } else if (sid === 'beat1') {
          state.vaultDials = [5, 13, 10];
          state.vaultUnlocked = true;
          state.vaultFeedback = '';
          state.foundFarehamAssets.add('mills');
          state.foundFarehamAssets.add('pigs');
          state.foundFarehamAssets.add('church_meadow');
          state.serviReflected = true;
          state.serviQuizAnswer = 'mills_servi';
          hintCtrl.markSolved('beat1');
          audio.chimeSuccess();
          setSpeech(
            'gyrth',
            'Royal Archivist • Guided Unlock Complete',
            'Fareham’s Folio 40r figures and the status of the 10 enslaved servi are confirmed. Stage 3 is now open!',
            null,
          );
          syncCurrentStagePanelsInPlace();
          nudgeNextButtonIntoViewIfOffscreen();
        } else if (sid === 'beat2') {
          state.xraySplitPct = 90;
          state.b2Solved.add('m1');
          state.b2Solved.add('m2');
          state.b2Solved.add('m3');
          state.selectedManorId = 'titchfield';
          state.b2WrongAttempt = '';
          hintCtrl.markSolved('beat2');
          audio.chimeSuccess();
          setSpeech(
            'guy',
            'Royal Archivist • Guided Unlock Complete',
            'All 3 1066 land-shift findings confirmed: 0 of 6 local Saxon thegns kept land, Titchfield stayed royal, and invading armies crushed 1067 values.',
            null,
          );
          syncCurrentStagePanelsInPlace();
          nudgeNextButtonIntoViewIfOffscreen();
        } else if (sid === 'beat3') {
          state.rulingVikings = 'keep20';
          state.rulingBishop = 'shame20';
          state.assizeVerdictRevealed = true;
          hintCtrl.markSolved('beat3');
          audio.waxSealSlam();
          setSpeech(
            'guy',
            'Royal Archivist • Guided Unlock Complete',
            'Real 1086 verdict recorded: royal clerks kept the 20-hide Viking discount and warned in Latin that Fareham “cannot bear” £20.',
            null,
          );
          syncCurrentStagePanelsInPlace();
          nudgeNextButtonIntoViewIfOffscreen();
        } else if (sid === 'beat4') {
          state.hutPeopleGroups.add('edith');
          state.hutPeopleGroups.add('five_kids');
          state.hutPeopleGroups.add('grandma');
          state.foundBlindSpots.add('untaxed_pets');
          state.hutQuizAnswer = 'about45';
          hintCtrl.markSolved('beat4');
          audio.chimeSuccess();
          setSpeech(
            'edith',
            'Royal Archivist • Guided Unlock Complete',
            'All uncounted villagers interviewed: Stubbington’s 9 households represented around 40–50 real people. Stage 6 is open!',
            null,
          );
          syncCurrentStagePanelsInPlace();
          nudgeNextButtonIntoViewIfOffscreen();
        } else if (sid === 'beat5') {
          state.b5SolvedClues.add('lc1');
          state.b5SolvedClues.add('lc2');
          state.b5SolvedClues.add('lc3');
          state.b5WrongChunkIdx = -1;
          hintCtrl.markSolved('beat5');
          audio.waxSealSlam();
          setSpeech(
            'guy',
            'Master Guy of Winchester • Guided Unlock Complete',
            'All 3 Folio 46v Latin lines verified. Proceed to Stage 7 for your Final Source Check and Historian’s Report.',
            null,
          );
          syncCurrentStagePanelsInPlace();
          nudgeNextButtonIntoViewIfOffscreen();
        }
        return;
      }

      // Voiceover Replay / Stop pills
      const voActBtn = e.target.closest('[data-vo-act]');
      if (voActBtn) {
        const act = voActBtn.dataset.voAct;
        if (act === 'stop') audio.stopVoice();
        else if (act === 'replay' && state.lastVoClipId) audio.playVoice(state.lastVoClipId);
        syncHudOnly();
        return;
      }

      // Inner Modal Controls (Archive & Class Script)
      if (e.target.closest('[data-close-inner-modal]') || e.target.id === 'dst-inner-modal-bg') {
        state.activeModal = null;
        syncModalSlot();
        syncHudOnly();
        return;
      }

      if (e.target.closest('#dst-btn-open-archive-modal')) {
        state.activeModal = 'archive';
        syncModalSlot();
        return;
      }

      if (e.target.closest('#dst-btn-print-warrant')) {
        openPrintableCommissionerWarrant();
        return;
      }

      if (e.target.closest('#dst-btn-print-drama-script, #dst-drama-print-btn')) {
        openPrintableClassDramaScript();
        return;
      }

      const prevBtn = e.target.closest('[data-preview-clip]');
      if (prevBtn) {
        audio.playVoice(prevBtn.dataset.previewClip);
        return;
      }

      if (e.target.closest('[data-hh-cancel-push]')) {
        doorPush.cancel();
        syncCurrentStagePanelsInPlace();
        return;
      }

      // Stage Navigation
      const gotoBtn = e.target.closest('[data-goto-step]');
      if (gotoBtn && !gotoBtn.disabled) {
        audio.ensureContext();
        ambience.unlock();
        goToStep(gotoBtn.dataset.gotoStep);
        return;
      }

      const nextStageBtn = e.target.closest('[data-complete-next]');
      if (nextStageBtn) {
        const target = nextStageBtn.dataset.completeNext;
        awardOnce(`stage_next_${state.step}`, state.step, 50);
        audio.chimeSuccess();
        goToStep(target);
        return;
      }

      if (e.target.closest('[data-action="hint-shimmer"]')) {
        audio.chimeSuccess();
        triggerHintPulse();
        return;
      }

      // Top-Bar Utility Buttons (with 2-tap confirm guards on Reset & Close!)
      const topAct = e.target.closest('[data-dst-action]');
      if (topAct) {
        const act = topAct.dataset.dstAction;
        if (act === 'music') {
          if (audio.muted) {
            audio.toggleMute();
            cinemaVoice.setMuted(false);
            if (!audio.musicEnabled) audio.toggleMusicOnly();
          } else {
            audio.toggleMusicOnly();
          }
          syncHudOnly();
        } else if (act === 'mute') {
          const isMuted = audio.toggleMute();
          cinemaVoice.setMuted(isMuted);
          ambience.setMuted(isMuted);
          if (isMuted) ambience.setDucked(false);
          else ambience.setScene(SCENE_BY_STEP[state.step] ?? null);
          syncHudOnly();
        } else if (act === 'drama') {
          state.activeModal = 'drama';
          syncModalSlot();
        } else if (act === 'reset') {
          if (!state.resetArmed) {
            state.resetArmed = true;
            if (resetArmTimeout) clearTimeout(resetArmTimeout);
            resetArmTimeout = setTimeout(() => {
              state.resetArmed = false;
              syncHudOnly();
            }, 3200);
            syncHudOnly();
          } else {
            resetAuditProgress();
          }
        } else if (act === 'fs') {
          toggleFullscreenMode();
        } else if (act === 'close') {
          if (state.score > 0 && state.step !== 'cover' && !state.closeArmed) {
            state.closeArmed = true;
            if (closeArmTimeout) clearTimeout(closeArmTimeout);
            closeArmTimeout = setTimeout(() => {
              state.closeArmed = false;
              syncHudOnly();
            }, 3200);
            syncHudOnly();
          } else {
            teardown();
            ctx.onCloseModal?.();
          }
        }
        return;
      }

      // =====================================================================
      // COVER, CINEMATIC PROLOGUE & 3-SCENE CINEMATIC ENDING ACTIONS
      // =====================================================================
      if (e.target.closest('#dst-cinema-replay-vo')) {
        cinemaVoice.replay();
        return;
      }

      if (e.target.closest('#dst-btn-start-cinema')) {
        state.prologueIdx = 0;
        audio.ensureContext();
        ambience.unlock();
        goToStep('prologue');
        return;
      }

      if (e.target.closest('#dst-prologue-next')) {
        if (state.prologueIdx < DOMESDAY_PROLOGUE_SLIDES.length - 1) {
          state.prologueIdx += 1;
          audio.chimeSuccess();
          mountedSceneSignature = '';
          render();
          playDstCinemaClip('prologue', state.prologueIdx);
        }
        return;
      }

      const dstPrologueDot = e.target.closest('[data-dst-prologue-idx]');
      if (dstPrologueDot) {
        state.prologueIdx = Number(dstPrologueDot.dataset.dstPrologueIdx) || 0;
        mountedSceneSignature = '';
        render();
        playDstCinemaClip('prologue', state.prologueIdx);
        return;
      }

      if (e.target.closest('#dst-btn-watch-ending')) {
        state.epilogueIdx = 0;
        audio.ensureContext();
        goToStep('epilogue');
        return;
      }

      if (e.target.closest('#dst-epilogue-next')) {
        if (state.epilogueIdx < DOMESDAY_EPILOGUE_SLIDES.length - 1) {
          state.epilogueIdx += 1;
          audio.chimeSuccess();
          mountedSceneSignature = '';
          render();
          playDstCinemaClip('epilogue', state.epilogueIdx);
        }
        return;
      }

      const dstEpilogueDot = e.target.closest('[data-dst-epilogue-idx]');
      if (dstEpilogueDot) {
        state.epilogueIdx = Number(dstEpilogueDot.dataset.dstEpilogueIdx) || 0;
        mountedSceneSignature = '';
        render();
        playDstCinemaClip('epilogue', state.epilogueIdx);
        return;
      }

      if (e.target.closest('#dst-btn-start-adventure, [data-dst-skip-prologue]')) {
        cinemaVoice.stop();
        audio.startMusic('marsh_shanty');
        audio.normanHorn();
        goToStep('beat0');
        return;
      }

      // =====================================================================
      // STAGE 1 (beat0): 1086 ROYAL CHARTER AUTHENTICATION DESK + COASTAL REWIND
      // =====================================================================
      const charterSlipBtn = e.target.closest('[data-charter-slip]');
      if (charterSlipBtn && !state.charterSolved && !cooldown.isCoolingDown()) {
        const slipId = charterSlipBtn.dataset.charterSlip;
        const slip = CHARTER_AUTH_SLIPS.find((s) => s.id === slipId);
        if (!slip) return;
        if (slip.isFake) {
          cooldown.reset();
          state.charterSolved = true;
          awardOnce('b0_charter_puzzle', 'beat0', 80);
          audio.chimeSuccess();
          if (state.testedPinIds.size >= 2) {
            hintCtrl.markSolved('beat0');
            triggerDstDoorPush('beat0');
          }
          setSpeech(
            'bennet',
            'Bennet Luvet • Charter Authenticated!',
            'Sharp eyes! Printing presses and Tudor muskets didn’t exist in 1086—Domesday was hand-written in Latin on parchment! Now tap 2 coastal places on the Solent map to unlock Room 2.',
            null,
          );
          syncCurrentStagePanelsInPlace();
          if (state.testedPinIds.size >= 2) nudgeNextButtonIntoViewIfOffscreen();
        } else {
          state.wrongCharterSlips.add(slipId);
          hintCtrl.recordWrongAttempt(
            'beat0',
            'Check invention dates carefully before flagging a genuine 1086 governance clause.',
          );
          cooldown.trigger(slip.genuineNote);
          audio.mudSquelch();
          setSpeech(
            'guy',
            'Sir Guy de Rouen • Genuine 1086 Clause!',
            slip.genuineNote,
            null,
          );
          syncCurrentStagePanelsInPlace();
        }
        return;
      }

      // =====================================================================
      // STAGE 2 (beat1): 3-DIAL BRASS TAX-AUDIT COMBINATION LOCK
      // =====================================================================
      const dialBtn = e.target.closest('[data-vault-dial]');
      if (dialBtn && !state.vaultUnlocked && !cooldown.isCoolingDown()) {
        const idx = Number(dialBtn.dataset.vaultDial);
        const dir = Number(dialBtn.dataset.vaultDir);
        const maxes = [20, 25, 20];
        const nextVal = Math.max(0, Math.min(maxes[idx] || 20, (state.vaultDials[idx] || 0) + dir));
        state.vaultDials[idx] = nextVal;
        state.vaultFeedback = '';
        audio.waxSealSlam();
        syncCurrentStagePanelsInPlace();
        return;
      }

      if (e.target.closest('#dst-btn-test-vault') && !state.vaultUnlocked && !cooldown.isCoolingDown()) {
        const [millsVal, pigsVal, serviVal] = state.vaultDials;
        if (millsVal === 5 && pigsVal === 13 && serviVal === 10) {
          cooldown.reset();
          state.vaultUnlocked = true;
          state.vaultFeedback = '';
          state.foundFarehamAssets.add('mills');
          state.foundFarehamAssets.add('pigs');
          state.foundFarehamAssets.add('church_meadow');
          awardOnce('b1_vault_lock', 'beat1', 120);
          audio.chimeSuccess();
          setSpeech(
            'odo',
            'Reeve Odo of Fareham • Vault Cracked',
            'All three Fareham estate records verified—five watermills, woodland for thirteen pigs, and forty-one meadow acres. Proceed to Part B to examine the ten enslaved servi recorded beside the plough-oxen.',
            'beat1_mills_caught',
          );
          syncCurrentStagePanelsInPlace();
          nudgeNextButtonIntoViewIfOffscreen();
        } else {
          const hints = [];
          if (millsVal !== 5) hints.push('Watermills dial is off (check Slip A)');
          if (pigsVal !== 13) hints.push('Woodland Pigs dial is off (check Slip B)');
          if (serviVal !== 10) hints.push('Enslaved Servi dial is off (check Slip C)');
          const msg = `Lock jammed — ${hints.join(' • ')}.`;
          state.vaultFeedback = msg;
          hintCtrl.recordWrongAttempt(
            'beat1',
            'Compare each brass dial individually with Fareham Evidence Slips A, B, and C.',
          );
          cooldown.trigger(msg);
          audio.mudSquelch();
          syncCurrentStagePanelsInPlace();
        }
        return;
      }

      const pinEl = e.target.closest('.solent-home-pin, [data-pick-pin]');
      if (pinEl) {
        const pinId = pinEl.dataset.pinId || pinEl.dataset.pickPin;
        state.selectedPinId = pinId;
        state.peekSwampAnyway = false;
        const wasUnder2 = state.testedPinIds.size < 2;
        state.testedPinIds.add(pinId);
        awardOnce(`b0_pin_${pinId}`, 'beat0', 40);
        if (state.charterSolved && state.testedPinIds.size >= 2) {
          hintCtrl.markSolved('beat0');
          triggerDstDoorPush('beat0');
        }

        const pin = data.modernPins.find((p) => p.id === pinId);
        if (pin) {
          if (!pin.existed1086) {
            audio.mudSquelch();
            setSpeech(
              'guy',
              `1086 Coastal Survey • ${pin.modernName}`,
              `In 1086, ${pin.modernName} did not yet exist as a town—this stretch of the Solent shore consisted of tidal salt-marsh, heathland, and scattered rural holdings.`,
              null,
            );
          } else {
            audio.chimeSuccess();
            setSpeech(
              'guy',
              `1086 Rewind • ${pin.modernName}`,
              'Aha! That settlement DOES stand in 1086! Look sharp: its households, ploughlands, and new Norman overlord are already written in the King’s book!',
              'beat0_survived_village',
            );
          }
        }
        render();
        if (wasUnder2 && state.testedPinIds.size >= 2) nudgeNextButtonIntoViewIfOffscreen();
        return;
      }

      if (e.target.closest('#dst-btn-peek-swamp')) {
        state.peekSwampAnyway = true;
        audio.mudSquelch();
        setSpeech(
          'bennet',
          'Bennet Luvet • Gosport Marsh',
          'Lovely bit of swamp, this! Zero roads, zero shops, pouring sideways rain. Stick a ferry here in nine hundred years, maybe it’ll catch on!',
          'beat0_bennet_swamp',
        );
        render();
        return;
      }

      if (e.target.closest('#dst-swamp-bennet')) {
        state.bennetSightings.add('swamp');
        awardOnce('turnip_swamp', 'turnips', 45);
        audio.chimeSuccess();
        setSpeech(
          'bennet',
          'Archival Field Note #1 • Unrecorded Solent Coast',
          'In 1086, modern Gosport was tidal salt-marsh and gorse scrub. Poor landless coastal workers around Alverstoke and the mudflats went unnamed in Great Domesday because they held no taxable land.',
          null,
        );
        syncCurrentStagePanelsInPlace();
        return;
      }

      if (e.target.closest('#dst-swamp-portchester')) {
        state.swampSecretsFound.add('portchester');
        awardOnce('swamp_portchester', 'beat0', 15);
        audio.normanHorn();
        setSpeech(
          'guy',
          'Archival Field Note • Portchester Roman Shore-Fort',
          'Portchester stood inside 800-year-old Roman shore-fort walls with 20 households and “a fishery for the hall”—decades before Henry I raised its famous Norman stone keep in the 1120s.',
          null,
        );
        syncCurrentStagePanelsInPlace();
        return;
      }

      if (e.target.closest('#dst-swamp-mill')) {
        state.swampSecretsFound.add('mill');
        awardOnce('swamp_mill', 'beat0', 15);
        audio.waterwheelSplash();
        setSpeech(
          'guy',
          'Archival Field Note • Fareham Creek Mills',
          'Up-creek from the quiet Gosport mudflats, Fareham already operated five watermills on the Wallington stream—placing it among the wealthiest coastal manors in Hampshire.',
          null,
        );
        syncCurrentStagePanelsInPlace();
        activeFx?.burst(20, 38, 'wheel');
        return;
      }

      if (e.target.closest('#dst-swamp-torch')) {
        state.swampSecretsFound.add('torch');
        awardOnce('swamp_torch', 'beat0', 15);
        audio.waxSealSlam();
        setSpeech(
          'bennet',
          '1086 Iron Pitch-Torch',
          'Resin-soaked pine burning in a hand-forged iron ring—zero glass streetlamps out here in 1086, squire!',
          'beat0_swamp_torch',
        );
        syncCurrentStagePanelsInPlace();
        activeFx?.burst(78, 49, 'gold');
        return;
      }

      // =====================================================================
      // STAGE 2 (beat1): FAREHAM HUNT & GYRTH SERVI
      // =====================================================================
      if (e.target.closest('#dst-b1-tab-hunt')) {
        state.beat1SubMode = 'hunt';
        audio.setMode('millwheel_jig');
        render();
        return;
      }

      if (e.target.closest('#dst-b1-tab-servi, #dst-btn-open-servi')) {
        state.beat1SubMode = 'servi';
        state.serviReflected = true;
        audio.setMode('solemn');
        setSpeech(
          'gyrth',
          'Gyrth • Enslaved Ploughman in Fareham (1 of 10 Servi)',
          'The Bishop’s scribe wrote all ten of us down on the parchment right beside the plough-oxen. In 1086 Fareham, enslaved workers own no land, and we cannot leave.',
          'beat1_gyrth_servi',
        );
        render();
        return;
      }

      if (e.target.closest('#dst-btn-hear-gyrth')) {
        state.serviReflected = true;
        setSpeech(
          'gyrth',
          'Gyrth • Enslaved Ploughman in Fareham',
          'The Bishop’s scribe wrote all ten of us down on the parchment right beside the plough-oxen. In 1086 Fareham, enslaved workers own no land, and we cannot leave.',
          'beat1_gyrth_servi',
        );
        syncCurrentStagePanelsInPlace();
        return;
      }

      const serviSpot = e.target.closest('[data-servi-spot]');
      if (serviSpot) {
        const s = serviSpot.dataset.serviSpot;
        state.farehamExtrasFound.add(s);
        awardOnce(`servi_${s}`, 'beat1', 15);
        if (s === 'oxen') {
          setSpeech(
            'gyrth',
            'Eight-Ox Heavy Plough',
            'Heavy medieval ploughs needed eight strong oxen to slice wet Hampshire clay—worked from dawn till dusk on the Bishop’s home farm.',
            'beat1_servi_oxen',
          );
        } else {
          setSpeech(
            'guy',
            'Norman Bailiff on the Ridge',
            'Bishop Walkelin’s mounted Norman bailiff watched every bushel of grain harvested from Fareham’s fields to fund Winchester Cathedral.',
            'beat1_servi_bailiff',
          );
        }
        syncCurrentStagePanelsInPlace();
        return;
      }

      const serviQuizBtn = e.target.closest('[data-servi-quiz]');
      if (serviQuizBtn && !cooldown.isCoolingDown()) {
        const ans = serviQuizBtn.dataset.serviQuiz;
        state.serviQuizAnswer = ans;
        if (ans === 'mills_servi') {
          cooldown.reset();
          awardOnce('b1_servi_quiz', 'beat1', 65);
          if (state.vaultUnlocked) {
            hintCtrl.markSolved('beat1');
            triggerDstDoorPush('beat1');
          }
          audio.chimeSuccess();
          setSpeech(
            'gyrth',
            'Historical Evidence Locked',
            'Thank you for remembering us. Ten enslaved people were recorded in Fareham without names—yet history remembers we stood here.',
            null,
          );
          syncCurrentStagePanelsInPlace();
          nudgeNextButtonIntoViewIfOffscreen();
        } else {
          hintCtrl.recordWrongAttempt(
            'beat1',
            'Enslaved servi owned no land, received no wages, and were written beside plough-oxen.',
          );
          cooldown.trigger(
            'Listen to Gyrth again: enslaved servi received no wages, owned no land, and were counted beside the plough-oxen.',
          );
          audio.mudSquelch();
          syncCurrentStagePanelsInPlace();
        }
        return;
      }

      const b1Spot = e.target.closest('[data-b1-spot]');
      if (b1Spot) {
        const sp = b1Spot.dataset.b1Spot;
        if (sp === 'odo') {
          state.farehamExtrasFound.add('odo');
          setSpeech(
            'odo',
            'Reeve Odo of Fareham',
            'My Lord Commissioner, my accounts were kept in haste during the winter rains—please inspect the Bishop’s slips yourself.',
            null,
          );
        } else if (sp === 'relic') {
          state.farehamExtrasFound.add('relic');
          awardOnce('b1_relic', 'beat1', 15);
          audio.relicRattle();
          setSpeech(
            'monk',
            'St Swithin’s Bone Reliquary',
            'Every local jury—the priest, the reeve, and six villagers—had to swear on holy saint relics. Medieval Christians believed lying on sacred bones condemned your soul!',
            'beat1_relic_oath',
          );
        } else if (sp === 'mills') {
          state.foundFarehamAssets.add('mills');
          awardOnce('b1_mills', 'beat1', 55);
          audio.waterwheelSplash();
          setSpeech(
            'odo',
            'Caught! 5 Spinning Watermills!',
            'Aha, cursed splashing! Alright, five spinning watermills worth 41 shillings—and peasants were legally banned from grinding flour at home without paying the Bishop!',
            state.foundFarehamAssets.size >= 3 ? 'beat1_mills_caught' : 'beat1_mills_spot',
          );
          activeFx?.burst(64, 40, 'wheel');
        } else if (sp === 'pigs') {
          state.foundFarehamAssets.add('pigs');
          awardOnce('b1_pigs', 'beat1', 55);
          audio.pigOink();
          setSpeech(
            'odo',
            'Caught! Woodland for 13 Pigs!',
            'Mercy! Thirteen fat hogs rooting for acorns in the Bishop’s oak woods—even a peasant’s pig tax goes straight into King William’s book!',
            state.foundFarehamAssets.size >= 3 ? 'beat1_mills_caught' : 'beat1_pigs_spot',
          );
          activeFx?.burst(89, 50, 'gold');
        } else if (sp === 'church_meadow') {
          state.foundFarehamAssets.add('church_meadow');
          awardOnce('b1_church', 'beat1', 55);
          audio.chimeSuccess();
          setSpeech(
            'guy',
            'Caught! 1 Church, 90 Households & 41 Meadow Acres!',
            state.foundFarehamAssets.size >= 3
              ? 'Oh, ruined! All three Fareham money-makers uncovered—watermills, woodland pigs, and forty-one meadow acres! Now step into the dawn fields to see who pulled the Bishop’s ploughs.'
              : 'Got him! One stone parish church, ninety households, and forty-one acres of hay-meadow, making Fareham one of the largest towns on the coast!',
            state.foundFarehamAssets.size >= 3 ? 'beat1_mills_caught' : 'beat1_church_spot',
          );
          activeFx?.burst(20, 22, 'gold');
        } else if (sp === 'bennet') {
          state.bennetSightings.add('creek');
          awardOnce('turnip_creek', 'turnips', 45);
          audio.chimeSuccess();
          setSpeech(
            'bennet',
            'Archival Field Note #2 • Unrecorded Cottagers',
            'Landless labourers who owned neither plough-oxen nor hides of land were rarely named in Great Domesday—leaving an entire tier of Fareham’s poorest residents silent in the folio.',
            null,
          );
          activeFx?.burst(8.5, 85, 'gold');
        }
        syncCurrentStagePanelsInPlace();
        if (state.foundFarehamAssets.size >= 3) nudgeNextButtonIntoViewIfOffscreen();
        return;
      }

      // =====================================================================
      // STAGE 3 (beat2): 3-STEP WIPEOUT MAP HUNT
      // =====================================================================
      const b2StepBtn = e.target.closest('[data-b2-step]');
      if (b2StepBtn) {
        state.b2MissionIdx = Number(b2StepBtn.dataset.b2Step);
        state.b2WrongAttempt = '';
        syncCurrentStagePanelsInPlace();
        return;
      }

      const b2M1Btn = e.target.closest('[data-b2-m1]');
      if (b2M1Btn && !cooldown.isCoolingDown()) {
        const choice = b2M1Btn.dataset.b2M1;
        if (choice === 'zero') {
          cooldown.reset();
          awardOnce('b2_m1', 'beat2', 70);
          state.b2Solved.add('m1');
          state.b2WrongAttempt = '';
          state.xraySplitPct = Math.max(state.xraySplitPct, 88);
          if (state.b2Solved.size >= 3) hintCtrl.markSolved('beat2');
          audio.chimeSuccess();
          setSpeech(
            'hugh',
            'Sheriff Hugh of Port',
            'Godwin’s Stubbington farm? Mine! Wickham? Mine! Fifty-four Hampshire manors? ALL MINE! Best conquest ever!',
            'beat2_hugh_boast',
          );
          syncXraySvgSplitInPlace(state.xraySplitPct);
        } else {
          state.b2WrongAttempt = `m1_${choice}`;
          hintCtrl.recordWrongAttempt(
            'beat2',
            'Check how completely Norman lords dispossessed Anglo-Saxon thegns by 1086.',
          );
          cooldown.trigger(
            'Slide the X-Ray bar past 60% and compare every 1066 English owner with the 1086 Norman shields.',
          );
          audio.mudSquelch();
          setSpeech(
            'guy',
            'Check the 1086 Shields!',
            'Drag the golden X-Ray bar all the way to 1086—every red Baron and purple Bishop shield replaced an English lord!',
          );
        }
        syncCurrentStagePanelsInPlace();
        if (state.b2Solved.size >= 3) nudgeNextButtonIntoViewIfOffscreen();
        return;
      }

      const manorNode = e.target.closest('.solent-manor-node');
      if (manorNode) {
        e.stopPropagation();
        const mId = manorNode.dataset.manorId;
        state.selectedManorId = mId;
        const m = data.manors.find((x) => x.id === mId);

        if (state.step === 'beat2' && state.b2MissionIdx === 1 && !state.b2Solved.has('m2')) {
          if (mId === 'titchfield') {
            cooldown.reset();
            state.b2Solved.add('m2');
            state.b2WrongAttempt = '';
            awardOnce('b2_m2', 'beat2', 80);
            if (state.b2Solved.size >= 3) hintCtrl.markSolved('beat2');
            audio.chimeSuccess();
            setSpeech(
              'guy',
              'Royal Bullseye • Titchfield (Ticefelle)!',
              'Royal bullseye! Titchfield passed straight from King Edward to King William himself as the royal capital of Titchfield Hundred!',
              'beat2_titchfield_crown',
            );
          } else {
            state.b2WrongAttempt = m ? m.name : mId;
            hintCtrl.recordWrongAttempt(
              'beat2',
              'Look along the River Meon for the Crown shield held directly by King William.',
            );
            audio.mudSquelch();
            setSpeech(
              'guy',
              'Keep Hunting on the Map!',
              `${m?.name} went to ${m?.lord1086}—tap the golden Crown shield (👑) on the River Meon!`,
            );
          }
        } else if (m && state.step === 'beat2') {
          setSpeech('guy', `${m.name} (${m.domesdayName})`, m.specialNote);
        }
        syncCurrentStagePanelsInPlace();
        if (state.b2Solved.size >= 3) nudgeNextButtonIntoViewIfOffscreen();
        return;
      }

      const b2M3Btn = e.target.closest('[data-b2-m3]');
      if (b2M3Btn && !cooldown.isCoolingDown()) {
        const choice = b2M3Btn.dataset.b2M3;
        if (choice === 'army') {
          cooldown.reset();
          awardOnce('b2_m3', 'beat2', 70);
          state.b2Solved.add('m3');
          state.b2WrongAttempt = '';
          if (state.b2Solved.size >= 3) {
            hintCtrl.markSolved('beat2');
            triggerDstDoorPush('beat2');
          }
          audio.chimeSuccess();
          setSpeech(
            'monk',
            'Brother Aldwin • Crime-Scene Numbers',
            'Those plunging 1067 numbers are the crime-scene footprints of William’s invading army marching toward Winchester!',
            'beat2_crash_solved',
          );
        } else {
          state.b2WrongAttempt = `m3_${choice}`;
          hintCtrl.recordWrongAttempt(
            'beat2',
            'Values fell in 1066–67 because marching Norman troops destroyed stores and crops.',
          );
          cooldown.trigger(
            'William kept English silver coins—think what marched across Hampshire straight after Hastings in 1066.',
          );
          audio.mudSquelch();
          setSpeech(
            'guy',
            'Think About 1066–1067!',
            'William kept English silver coins—what marched across southern England right after the Battle of Hastings?',
          );
        }
        syncCurrentStagePanelsInPlace();
        if (state.b2Solved.size >= 3) nudgeNextButtonIntoViewIfOffscreen();
        return;
      }

      if (e.target.closest('#dst-btn-ghost-toggle')) {
        state.showModernGhost = !state.showModernGhost;
        syncCurrentStagePanelsInPlace();
        return;
      }

      // =====================================================================
      // STAGE 4 (beat3): ROYAL ASSIZE COURTROOM
      // =====================================================================
      const assizeSpot = e.target.closest('[data-assize-spot]');
      if (assizeSpot) {
        const sp = assizeSpot.dataset.assizeSpot;
        state.assizeSpotsHeard.add(sp);
        awardOnce(`assize_${sp}`, 'beat3', 15);
        if (sp === 'villager') {
          setSpeech(
            'villager',
            'Wulf of Fareham • Sworn Witness',
            'My Lord Commissioner, King Edward cut Fareham’s tax from thirty hides to twenty because Viking raiders attacked us from the sea! Now Norman Bishop Walkelin demands £20 when our whole town only makes £16!',
            'beat3_villager_plea',
          );
        } else if (sp === 'shield') {
          audio.normanHorn();
          setSpeech(
            'guy',
            'Master Guy of Winchester • Coastal Viking Tax Relief',
            'Because Fareham Creek lay exposed to seaborne Viking raids along the Solent, King Edward had lowered its geld assessment from 30 hides to 20.',
            null,
          );
        } else if (sp === 'clerk') {
          setSpeech(
            'guy',
            'Master Guy of Winchester • Exchequer Hawk',
            'Bah! Viking longships haven’t burned Fareham Creek in years! Cancel their soft Saxon discount, and force them to pay every penny of that £20!',
            'beat3_clerk_demand',
          );
        } else if (sp === 'hugh') {
          setSpeech(
            'hugh',
            'Sheriff Hugh of Port • Stacking Silver',
            'Fifty-four Hampshire manors means mountains of silver pennies—don’t go soft on these English villagers now, Commissioner!',
            'beat3_hugh_coins',
          );
        } else if (sp === 'bishop_monk') {
          setSpeech(
            'monk',
            'Bishop Walkelin’s Bailiff • Winchester',
            'Bishop Walkelin is rebuilding vast Winchester Cathedral in Norman stone—he demands £20 a year from Fareham whether the villagers like it or not!',
            'beat3_bishop_bailiff',
          );
        }
        syncCurrentStagePanelsInPlace();
        return;
      }

      const vikBtn = e.target.closest('[data-pick-vikings]');
      if (vikBtn && !state.assizeVerdictRevealed) {
        state.rulingVikings = vikBtn.dataset.pickVikings;
        syncCurrentStagePanelsInPlace();
        return;
      }

      const bishBtn = e.target.closest('[data-pick-bishop]');
      if (bishBtn && !state.assizeVerdictRevealed) {
        state.rulingBishop = bishBtn.dataset.pickBishop;
        syncCurrentStagePanelsInPlace();
        return;
      }

      const gavelBtn = e.target.closest('#dst-btn-slam-gavel');
      if (gavelBtn && !gavelBtn.disabled) {
        const matchedBoth = state.rulingVikings === 'keep20' && state.rulingBishop === 'shame20';
        if (!matchedBoth) {
          hintCtrl.recordWrongAttempt(
            'beat3',
            'Compare Fareham’s true output (£16) and coastal Viking tax break with the Bishop’s £20 demand.',
          );
          cooldown.trigger(
            'Check the witness evidence on the left — did royal clerks remove the Viking tax discount, or keep it and record that Fareham “cannot bear” £20?',
          );
          audio.mudSquelch();
          syncCurrentStagePanelsInPlace();
          return;
        }
        state.assizeVerdictRevealed = true;
        cooldown.reset();
        hintCtrl.markSolved('beat3');
        triggerDstDoorPush('beat3');
        awardOnce('b3_gavel', 'beat3', 120);
        audio.waxSealSlam();
        setSpeech(
          'guy',
          'Real 1086 Domesday Parchment Verdict',
          'Astonishingly, King William’s real Commissioners KEPT Fareham’s 20-hide Viking discount—and publicly shamed the Bishop in writing: "it pays £20, but it cannot bear it"!',
          'beat3_real_verdict',
        );
        syncCurrentStagePanelsInPlace();
        nudgeNextButtonIntoViewIfOffscreen();
        return;
      }

      // =====================================================================
      // STAGE 5 (beat4): INSIDE EDITH'S STUBBINGTON HUT #3
      // =====================================================================
      const b4Spot = e.target.closest('[data-b4-spot]');
      if (b4Spot) {
        const sp = b4Spot.dataset.b4Spot;
        if (sp === 'edith') {
          state.hutPeopleGroups.add('edith');
          awardOnce('b4_edith', 'beat4', 35);
          setSpeech(
            'edith',
            'Edith of Stubbington • +1 Uncounted Resident',
            'Nine households? Your Latin folio counted nine husbands in Stubbington and wrote as though wives, elders, and five children did not exist.',
            null,
          );
          activeFx?.burst(22, 54, 'gold');
        } else if (sp === 'five_kids') {
          state.hutPeopleGroups.add('five_kids');
          awardOnce('b4_kids', 'beat4', 45);
          audio.chimeSuccess();
          setSpeech(
            'edith',
            'Five Stubbington Children • +5 Invisible Kids Found!',
            'Count them yourself! One toddler by the pot, two sharing pottage, and two stacking logs! Zero children are listed anywhere in your Domesday Book!',
            'beat4_five_kids',
          );
          activeFx?.burst(52, 56, 'gold');
        } else if (sp === 'grandma') {
          state.hutPeopleGroups.add('grandma');
          awardOnce('b4_grandma', 'beat4', 35);
          audio.chimeSuccess();
          setSpeech(
            'grandma',
            'Grandma Eadgyth • +1 Invisible Elder Found!',
            'I remember Viking sails on the Solent under King Cnut, young clerk—yet because an old grandmother doesn’t pay geld tax, your great book pretends I’m not even here!',
            'beat4_grandma',
          );
          activeFx?.burst(68, 60, 'gold');
        } else if (sp === 'untaxed_pets' || sp === 'rafter_hens') {
          state.foundBlindSpots.add('untaxed_pets');
          awardOnce('b4_pets', 'beat4', 35);
          setSpeech(
            'guy',
            'Untaxed Farm Dog & Rafter Hens',
            'Brother Aldwin exaggerated in his chronicle: royal clerks ignored farm dogs, cottage hens, and garden plots because King William taxed arable plough-teams and livestock wealth, not small poultry.',
            null,
          );
        } else if (sp === 'stumps_bennet') {
          state.bennetSightings.add('stumps');
          awardOnce('turnip_stumps', 'turnips', 45);
          audio.chimeSuccess();
          setSpeech(
            'bennet',
            'Archival Field Note #3 • Place-Name "Stubitone"',
            'Old English “Stubb-tun” literally meant Tree-Stump Farm—a small cleared hamlet whose landless cottagers and family members went unrecorded on Folio 46v.',
            null,
          );
          activeFx?.burst(70, 28, 'gold');
        }
        syncCurrentStagePanelsInPlace();
        if (isStepTrulyComplete('beat4')) nudgeNextButtonIntoViewIfOffscreen();
        return;
      }

      const hutQuizBtn = e.target.closest('[data-hut-quiz]');
      if (hutQuizBtn && !cooldown.isCoolingDown()) {
        const ans = hutQuizBtn.dataset.hutQuiz;
        state.hutQuizAnswer = ans;
        if (ans === 'about45') {
          cooldown.reset();
          awardOnce('b4_hut_quiz', 'beat4', 70);
          if (isStepTrulyComplete('beat4')) {
            hintCtrl.markSolved('beat4');
            triggerDstDoorPush('beat4');
          }
          audio.chimeSuccess();
          setSpeech(
            'edith',
            'Edith of Stubbington • Bullseye!',
            'That’s more like it! Nine husbands on the parchment meant around forty-five real villagers living, cooking, and working in Stubbington!',
            null,
          );
          syncCurrentStagePanelsInPlace();
          if (isStepTrulyComplete('beat4')) nudgeNextButtonIntoViewIfOffscreen();
        } else {
          hintCtrl.recordWrongAttempt(
            'beat4',
            'Domesday counted tax-paying heads of household (~5 people per cottage), not every resident.',
          );
          cooldown.trigger(
            'Multiply ~5 real people per cottage × 9 Stubbington households—Domesday was a royal tax register, not a census.',
          );
          audio.mudSquelch();
          syncCurrentStagePanelsInPlace();
        }
        return;
      }

      // =====================================================================
      // STAGE 6 (beat5): STUBITONE FOLIO 46v LATIN CODE-BREAKER
      // =====================================================================
      const b5ClueBtn = e.target.closest('[data-b5-clue]');
      if (b5ClueBtn) {
        state.b5ClueStep = Number(b5ClueBtn.dataset.b5Clue);
        state.b5WrongChunkIdx = -1;
        syncCurrentStagePanelsInPlace();
        return;
      }

      const chunkRow = e.target.closest('[data-chunk-idx]');
      if (chunkRow && !cooldown.isCoolingDown()) {
        const idx = Number(chunkRow.dataset.chunkIdx);
        state.activeChunkIdx = idx;
        const curMission = LATIN_CLUE_MISSIONS[state.b5ClueStep];
        if (curMission && !state.b5SolvedClues.has(curMission.id)) {
          if (idx === curMission.targetIdx) {
            cooldown.reset();
            state.b5SolvedClues.add(curMission.id);
            state.b5WrongChunkIdx = -1;
            awardOnce(`b5_${curMission.id}`, 'beat5', 65);
            if (state.b5SolvedClues.size >= 3) {
              hintCtrl.markSolved('beat5');
              triggerDstDoorPush('beat5');
              audio.waxSealSlam();
              setSpeech(
                'guy',
                'Master Guy of Winchester • Folio 46v Decoded',
                'All three lines of genuine 1086 Domesday Latin have been verified. Proceed to Stage 7 for the Final Source Check and Historian’s Report.',
                null,
              );
              syncCurrentStagePanelsInPlace();
              nudgeNextButtonIntoViewIfOffscreen();
            } else {
              audio.chimeSuccess();
              setSpeech('guy', `Line ${idx + 1} Cracked!`, curMission.solvedNote);
              const nextUnsolved = LATIN_CLUE_MISSIONS.findIndex(
                (m) => !state.b5SolvedClues.has(m.id),
              );
              if (nextUnsolved >= 0) state.b5ClueStep = nextUnsolved;
              syncCurrentStagePanelsInPlace();
            }
          } else {
            state.b5WrongChunkIdx = idx;
            hintCtrl.recordWrongAttempt('beat5', curMission.hintWrong);
            cooldown.trigger(`Line ${idx + 1} does not match yet. ${curMission.hintWrong}`);
            audio.mudSquelch();
            setSpeech('guy', `Line ${idx + 1} Inspected — Keep Hunting!`, curMission.hintWrong);
            syncCurrentStagePanelsInPlace();
          }
        } else {
          audio.chimeSuccess();
          syncCurrentStagePanelsInPlace();
        }
        return;
      }

      // =====================================================================
      // STAGE 7 (beat6): FINAL STAMP BOSS, ARCHIVE MODAL & VICTORY WARRANT
      // =====================================================================
      const stampBtn = e.target.closest('[data-stamp-id]');
      if (stampBtn) {
        const sId = stampBtn.dataset.stampId;
        const val = stampBtn.dataset.stampVal === 'true';
        const item = STAMP_CHALLENGES.find((x) => x.id === sId);
        if (!item) return;

        const wasComplete = allThreeStampsCorrect() && allFourLocksComplete();
        if (val === item.isReal) {
          awardOnce(`stamp_${sId}`, 'beat6', 50);
          audio.waxSealSlam();
        } else {
          audio.mudSquelch();
        }
        state.stampAnswers[sId] = val;

        const nowComplete = allThreeStampsCorrect() && allFourLocksComplete();
        if (!wasComplete && nowComplete) {
          if (!state.xpAwarded) {
            state.xpAwarded = true;
            ctx.onRoundComplete?.();
          }
          saveArcadePersonalBest('medieval_england', 'domesday_stubitone', 'all', state.score);
          audio.waxSealSlam();
          setSpeech(
            'guy',
            'Royal Audit Complete — Filing the Historian’s Report',
            'Royal Audit complete! Every village statistic comes straight from the real 1086 Domesday Book, while our village characters give voice to the nameless locals left out.',
            'beat5_debrief_historian',
          );
          render();
          nudgeNextButtonIntoViewIfOffscreen();
        } else {
          syncCurrentStagePanelsInPlace();
        }
        return;
      }

      const bounty1Btn = e.target.closest('[data-bounty1]');
      if (bounty1Btn) {
        const val = bounty1Btn.dataset.bounty1;
        state.archiveBounty1 = val;
        if (val === 'small40') {
          awardOnce('b6_bounty1', 'beat6', 75);
          audio.chimeSuccess();
        } else {
          audio.mudSquelch();
        }
        syncCurrentStagePanelsInPlace();
        return;
      }

      const bounty2Btn = e.target.closest('[data-bounty2]');
      if (bounty2Btn) {
        const val = bounty2Btn.dataset.bounty2;
        state.archiveBounty2 = val;
        if (val === 'meon') {
          awardOnce('b6_bounty2', 'beat6', 75);
          audio.waxSealSlam();
        } else {
          audio.mudSquelch();
        }
        syncCurrentStagePanelsInPlace();
        return;
      }

      if (e.target.closest('#dst-btn-hear-debrief')) {
        setSpeech(
          'guy',
          'Chief Royal Historian • Final Summary',
          'Royal Audit complete! Every village statistic you investigated comes straight from the real 1086 Domesday Book, while characters like Bennet, Edith, and Odo give voice to the nameless locals whom King William’s clerks left out.',
          'beat5_debrief_historian',
        );
        syncHudOnly();
      }
    });
  }

  let disconnectObserver = null;
  function teardown() {
    if (unmounted) return;
    unmounted = true;
    doorPush.destroy();
    clearCinemaTimer();
    if (disconnectObserver) {
      disconnectObserver.disconnect();
      disconnectObserver = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointerup', onWindowPointerUp);
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('fullscreenchange', onBrowserFsChange);
      if (enteredBrowserFs && document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
    if (shimmerTimeout) clearTimeout(shimmerTimeout);
    if (resetArmTimeout) clearTimeout(resetArmTimeout);
    if (closeArmTimeout) clearTimeout(closeArmTimeout);
    pacingTimer.destroy();
    cooldown.destroy();
    ambience.destroy();
    stopEscapeReadAloud();
    cleanupFx();
    cinemaVoice.destroy();
    audio.destroy();
  }

  ambience.setScene(SCENE_BY_STEP[state.step] ?? null);
  render({ isStepNavigation: true });

  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined' && document.body) {
    disconnectObserver = new MutationObserver(() => {
      if (!stageEl?.isConnected || (shellEl && !shellEl.isConnected)) {
        teardown();
      }
    });
    disconnectObserver.observe(document.body, { childList: true, subtree: true });
  }

  loadDomesdayData()
    .then((json) => {
      data = json;
      preloadUpcomingStageAssets(state.step);
      render({ isStepNavigation: true });
    })
    .catch((err) => {
      if (stageEl.isConnected) {
        stageEl.innerHTML = `<div class="dst-shell" style="padding:28px;color:#fca5a5;">Failed to load 1086 Domesday archive: ${err.message}</div>`;
      }
    });

  return teardown;
}
