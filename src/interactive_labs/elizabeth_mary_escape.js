/**
 * THE CIPHER OF FOTHERINGHAY: INVESTIGATING MARY, QUEEN OF SCOTS (1568–1587)
 * Gold Standard v4.0 — Evidence-Grounded KS3 & GCSE Archival Escape Investigation
 *
 * v4 Architecture:
 *  1. Distanced Disciplinary Agent Framing ("Privy Council Archival Investigator") — zero first-person captivity role-play.
 *  2. Stage Differentiation (`stageMode: 'ks3' | 'gcse'`) adapting reading density, AO framing, and Cold-Transfer debrief.
 *  3. Four High-Transfer Historical Mechanics:
 *     - Room 1: Spatial & Visual Evidence Deduction (Lochleven 3-Bolt Plan)
 *     - Room 2: Causal-Chain & Chronology Dependency Builder (1569 Northern Earls -> 1570 Papal Bull -> 1571 Ridolfi)
 *     - Room 3: Cartographic Deduction & Forgery Redactor (Saxton 1579 Map + 1583 Throckmorton Forgery)
 *     - Room 4: Babington Nullos Cipher (Token-Slot Decoder, zero brittle text inputs) + Compound Legal & AO3 Utility Audit
 *  4. Non-Punitive 3-Tier Archivist Hint Ladder, 6s Anti-Brute-Force Diagnostic Cooldown, Soft Pacing Timer + Extra Time,
 *     and BDA (2023) Easy Read + Line Focus + Per-Source Read Aloud + Inline Tier-3 Glossary Tooltips.
 *  5. 3-Scene Voiced Documentary Prologue & 3-Scene Finale leading into the Mandatory 4-Step Automated Self-Debrief.
 */

import './elizabeth_mary_escape.css';
import {
  renderEscapeBrandBarHTML,
  renderEscapeCoverSealHTML,
  renderTaskDirectiveBannerHTML,
  renderHistoricalCaseFileHTML,
  renderWorkbookCodeCardHTML,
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
import { ElizabethEscapeAudio } from './elizabeth_escape_audio.js';
import { saveArcadePersonalBest } from '../arcade/arcade_audio.js';

const STEPS = [
  { id: 'cover', label: '👑 Cover' },
  { id: 'prologue', label: '🎬 Intro' },
  { id: 'room1', label: '1. Lochleven' },
  { id: 'room2', label: '2. Catholic Plots' },
  { id: 'room3', label: '3. Throckmorton' },
  { id: 'room4', label: '4. Babington' },
  { id: 'room5', label: '5. Report' },
];

const VERDICT_PHRASE = 'WALSINGHAM’S CIPHER TRAP SEALED FOTHERINGHAY';

/* ==========================================================================
   OPENING 3-SCENE THIRD-PERSON DOCUMENTARY MONTAGE
   ========================================================================== */
const PROLOGUE_SLIDES = [
  {
    voClip: 'prologue_1',
    credit: 'HISTORYSTEP PRESENTS • ENGLAND, 1558',
    heading: 'A Divided Realm',
    narration:
      'In 1558, Protestant Queen Elizabeth I inherited a fractured kingdom. To Catholic Europe—and to many English nobles—she was illegitimate, and her throne sat on a knife-edge.',
    frames: [
      {
        atSec: 0,
        pillLabel: '1. Elizabeth I (1559)',
        img: '/images/eee/iconic/elizabeth_i_coronation_portrait_npg_hires.jpg',
        alt: 'Coronation portrait of Queen Elizabeth I in golden robes and crown',
        caption: '🏛️ National Portrait Gallery • Queen Elizabeth I in her golden coronation robes (1559).',
      },
      {
        atSec: 4.5,
        pillLabel: '2. Protestant Bible (1569)',
        img: '/images/eee/kt1/b0_l2_bishops_bible_elizabeth_frontispiece.jpg',
        alt: 'Frontispiece of the 1569 Bishops Bible depicting Queen Elizabeth I enthroned',
        caption: '🏛️ Bishops’ Bible Frontispiece (1569) • Elizabeth enthroned as Supreme Governor of England’s Protestant Church.',
      },
      {
        atSec: 8.8,
        pillLabel: '3. Pope Pius V',
        img: '/images/eee/kt2/pope_pius_v_passarotti_walters.jpg',
        alt: 'Portrait of Pope Pius V seated in crimson papal vestments',
        caption: '🏛️ Walters Art Museum • Pope Pius V, leader of Catholic Europe who viewed Protestant Elizabeth as a heretic.',
      },
    ],
  },
  {
    voClip: 'prologue_2',
    credit: 'TWO QUEENS • ONE CROWN',
    heading: 'Mary, Queen of Scots',
    narration:
      'In Scotland ruled her cousin: Mary Stuart—great-granddaughter of Henry VII, devoutly Catholic, and next in line to the English throne. Driven from Scotland by Protestant lords, she was locked on an island fortress.',
    frames: [
      {
        atSec: 0,
        pillLabel: '1. Young Mary Stuart',
        img: '/images/eee/kt1/cameo_l4_mary_stuart_clouet_miniature.jpg',
        alt: 'Miniature portrait of young Mary Stuart by Francois Clouet',
        caption: '🏛️ Royal Collection (François Clouet) • Young Catholic Mary Stuart, cousin to Elizabeth and heir to England.',
      },
      {
        atSec: 4.6,
        pillLabel: '2. Catholic Captive',
        img: '/images/upgraded/gcse-med-eee/eee_mary_queen_of_scots_hilliard.jpg',
        alt: 'Portrait of Mary, Queen of Scots in black velvet wearing a golden crucifix',
        caption: '🏛️ Sheffield Portrait Type • Mary, Queen of Scots wearing her Catholic crucifix in captivity.',
      },
      {
        atSec: 9.2,
        pillLabel: '3. Lochleven Prison',
        img: '/images/eee/kt1/banner_l4_lochleven_castle_panorama.jpg',
        alt: 'Aerial view of Lochleven Castle on its wooded island in Scotland',
        caption: '🏛️ Lochleven Castle Island, Kinross-shire • Island fortress where rebel Scottish lords locked Mary in 1567.',
      },
    ],
  },
  {
    voClip: 'prologue_3',
    credit: 'PRIVY COUNCIL ARCHIVE BRIEFING • SIR FRANCIS WALSINGHAM',
    heading: 'Inspecting the Plot Evidence (1568–1586)',
    narration:
      'Elizabeth’s spymaster Sir Francis Walsingham watched every port, tavern, and wax-sealed letter. As Privy Council Archival Investigator, your task is to audit four surviving evidence files and trace how Catholic plots sealed Fotheringhay.',
    frames: [
      {
        atSec: 0,
        pillLabel: '1. Spymaster Walsingham',
        img: '/images/eee/kt2/sir_francis_walsingham_npg.jpg',
        alt: 'Portrait of Sir Francis Walsingham in dark cloak holding an intercepted letter',
        caption: '🏛️ National Portrait Gallery • Sir Francis Walsingham, Principal Secretary and Master of Spies.',
      },
      {
        atSec: 4.4,
        pillLabel: '2. Seized Tudor Cipher',
        img: '/images/babington_cipher.jpg',
        alt: 'Original 1586 handwritten cipher and confession manuscript',
        caption: '🏛️ The National Archives (SP 12/193) • Coded Catholic dispatches intercepted by Walsingham’s network.',
      },
      {
        atSec: 8.6,
        pillLabel: '3. Royal Great Seal',
        img: '/images/eee/kt1/src_a_l2_elizabeth_great_seal_parchment.jpg',
        alt: 'Wax Great Seal of Queen Elizabeth I attached to a royal parchment charter',
        caption: '🏛️ Royal Charter & Great Seal of Elizabeth I • Every plot aimed to seize the English crown.',
      },
    ],
  },
];

/* ==========================================================================
   FINALE 3-SCENE DOCUMENTARY MONTAGE DEFINITIONS
   ========================================================================== */
const FINALE_MONTAGE_SCENES = [
  {
    voClip: 'finale_trap',
    topLeftLabel: '⚠️ FINALE SCENE 1 OF 3 • WALSINGHAM’S TRAP SPRUNG',
    topRightLabel: 'AUGUST–OCTOBER 1586 • 🎙️ STUDIO VOICEOVER',
    vignetteTone: 'crimson',
    credit: 'CRIMSON WAX SEAL • THE ARCHIVE RECORD CLOSES',
    heading: 'There Was Never an Escape.',
    frames: [
      {
        atSec: 0,
        pillLabel: '1. Walsingham’s Trap',
        img: '/images/eee/kt2/sir_francis_walsingham_npg.jpg',
        alt: 'Portrait of Sir Francis Walsingham holding an intercepted dispatch',
        caption: '🏛️ Sir Francis Walsingham • Brewer courier Gilbert Gifford worked as Walsingham’s double agent from day one.',
      },
      {
        atSec: 4.5,
        pillLabel: '2. Decoded Reply (SP 12/193)',
        img: '/images/babington_cipher_postscript.jpg',
        alt: 'Decoded 1586 Babington cipher sheet and signed confession in The National Archives',
        caption: '🏛️ The National Archives (SP 12/193) • Codebreaker Thomas Phelippes read Mary’s 17 July reply and marked a gallows on it.',
      },
      {
        atSec: 9.0,
        pillLabel: '3. Royal Death Warrant',
        img: '/images/eee/kt1/src_a_l2_elizabeth_great_seal_parchment.jpg',
        alt: 'Great Seal of Queen Elizabeth I on royal parchment',
        caption: '🏛️ 1 February 1587 • Under the 1585 Act for the Preservation of the Queen’s Safety (building on the 1584 Bond of Association), Elizabeth I reluctantly signed Mary’s death warrant.',
      },
    ],
  },
  {
    voClip: 'finale_fotheringhay',
    topLeftLabel: 'FINALE SCENE 2 OF 3 • FOTHERINGHAY CASTLE, NORTHAMPTONSHIRE',
    topRightLabel: '8 FEBRUARY 1587 • 8:00 AM • 🎙️ STUDIO VOICEOVER',
    vignetteTone: 'crimson',
    credit: 'THE GREAT HALL • EXECUTION AT FOTHERINGHAY',
    heading: 'Crimson Beneath the Black',
    frames: [
      {
        atSec: 0,
        pillLabel: '1. Catholic Martyr’s Cross',
        img: '/images/upgraded/gcse-med-eee/eee_mary_queen_of_scots_hilliard.jpg',
        alt: 'Portrait of Mary, Queen of Scots wearing black velvet and her golden crucifix',
        caption: '🏛️ Mary entered Fotheringhay’s Great Hall in black velvet—then unfastened it to reveal crimson martyrdom red.',
      },
      {
        atSec: 5.2,
        pillLabel: '2. Fotheringhay 1587 Engraving',
        img: '/images/mary_queen_of_scots_execution_fotheringhay_1587.jpg',
        alt: 'Contemporary 1587 Dutch engraving of the execution of Mary, Queen of Scots at Fotheringhay Castle',
        caption: '🏛️ 1587 Dutch Engraving • Notice the outdoor courtyard fire burning Mary’s clothes so Catholics kept zero relics.',
      },
    ],
  },
  {
    voClip: 'finale_aftermath',
    topLeftLabel: 'FINALE SCENE 3 OF 3 • HISTORICAL AFTERMATH (1588 & 1603)',
    topRightLabel: '🎙️ STUDIO VOICEOVER • EPILOGUE',
    vignetteTone: 'emerald',
    credit: 'THE FINAL TWIST • TWO CROWNS UNITED',
    heading: 'Her Son Takes the Throne',
    frames: [
      {
        atSec: 0,
        pillLabel: '1. Calais Fireships (1588)',
        img: '/images/monarchy_religion_power/armada_fireships_calais_1588.jpg',
        alt: 'Painting of English fireships attacking the anchored Spanish Armada off Calais in 1588',
        caption: '🏛️ National Maritime Museum • Outraged by Catholic Mary’s execution, Philip II launched the 1588 Spanish Armada.',
      },
      {
        atSec: 4.8,
        pillLabel: '2. Armada Defeated (1588)',
        img: '/images/eee/kt2/wieringen_spanish_armada_banner.jpg',
        alt: 'Cornelis Claesz van Wieringen painting of the 1588 Spanish Armada battle at sea',
        caption: '🏛️ Cornelis Claesz van Wieringen • English warships and Atlantic storms shattered Spain’s invasion fleet.',
      },
      {
        atSec: 9.2,
        pillLabel: '3. King James VI & I (1603)',
        img: '/images/ks3_mrp/mrp_l5_b2_king_james_i_decritz_npg.jpg',
        alt: 'Portrait of King James VI of Scotland and I of England by John de Critz',
        caption: '🏛️ National Portrait Gallery • When Elizabeth died childless in 1603, Mary’s son became King James I of England.',
      },
    ],
  },
];

/* ==========================================================================
   UNMARKED 2.4× TRANSLATION ZONES FOR ROOMS 1–4
   ========================================================================== */
const ROOM1_SOURCES = [
  {
    loupeId: 'r1-aerial',
    imgSrc: '/images/eee/kt1/banner_l4_lochleven_castle_panorama.jpg',
    imgAlt: 'Modern aerial photograph of Lochleven Castle standing on a wooded island in Scotland',
    caption: 'Source A • Modern Photograph • Lochleven Castle, Scotland (showing the island setting)',
    showCompass: true,
    zones: [
      {
        id: 'r1_west_pier',
        x: 8,
        y: 51,
        radiusPct: 15,
        customHit: (px, py) => px <= 16 && py >= 42 && py <= 60,
        sourceHeader: 'SOURCE A • FAR-LEFT JETTY',
        englishTranslation: '🧭 West Pier: Single wooden rowing skiff moored here (deep loch, zero bridge)',
        chipLabel: '🧭 West Pier: Single wooden rowing skiff moored here (deep loch, zero bridge)',
      },
      {
        id: 'r1_great_hall',
        x: 26,
        y: 41,
        radiusPct: 15,
        sourceHeader: 'SOURCE A • STONE KEEP',
        englishTranslation: '🕯️ Great Hall: Keeper Sir William dines at 7:00 PM — iron gate keys sit beside his wine cup',
        chipLabel: '🕯️ Great Hall: Keeper Sir William dines at 7:00 PM — iron gate keys sit beside his wine cup',
      },
    ],
  },
  {
    loupeId: 'r1-painting',
    imgSrc: '/images/eee/kt1/mary_escaping_lochleven_shirreff.jpg',
    imgAlt: '19th-century romantic painting of Mary, Queen of Scots guided onto a boat plank by a young page in tartan',
    caption: 'Source B • 19th-Century Romantic Painting (Later Interpretation — not a 1568 eyewitness drawing)',
    showCompass: false,
    zones: [
      {
        id: 'r1_tartan_page',
        x: 45,
        y: 48,
        radiusPct: 17,
        sourceHeader: 'SOURCE B • TARTAN FIGURE',
        englishTranslation: '🧑 Tartan Page: 16-year-old Willie Douglas guiding disguised Mary onto the boat plank',
        chipLabel: '🧑 Tartan Page: 16-year-old Willie Douglas guiding disguised Mary onto the boat plank',
      },
    ],
  },
];

const ROOM1_BOLTS = [
  {
    idx: 0,
    label: '1. Window When Keeper Was Distracted',
    options: ['12:00 Noon Patrol', '7:00 PM Supper', 'Midnight Watch'],
    correct: '7:00 PM Supper',
  },
  {
    idx: 1,
    label: '2. Inside Accomplice Recorded in Witnesses’ Accounts',
    options: ['Keeper Sir William', 'Page Willie Douglas', 'Armoured Guard'],
    correct: 'Page Willie Douglas',
  },
  {
    idx: 2,
    label: '3. Escape Launch Point on the Island',
    options: ['North Drawbridge', 'East Cliff Rocks', 'West Pier Skiff'],
    correct: 'West Pier Skiff',
  },
];

const ROOM2_SOURCES = [
  {
    loupeId: 'r2-pius',
    imgSrc: '/images/eee/kt2/pope_pius_v_passarotti_walters.jpg',
    imgAlt: 'Portrait of Pope Pius V with a gold Latin inscription along the bottom border',
    caption: 'Source A • Pope Pius V (Walters Art Museum)',
    showCompass: false,
    zones: [
      {
        id: 'r2_pius_latin',
        x: 50,
        y: 94,
        radiusPct: 20,
        customHit: (_px, py) => py >= 86,
        sourceHeader: 'TUDOR LATIN → ENGLISH',
        englishTranslation: '📜 Portrait Dates: "MDLXVI" (1566 election) to "MDLXXII" (1572 death) — Pope Pius V issued his 1570 Papal Bull during this reign!',
        chipLabel: '📜 Portrait Dates: "MDLXVI" (1566) to "MDLXXII" (1572) — the 1570 Papal Bull fell inside his reign',
      },
      {
        id: 'r2_papal_keys',
        x: 87,
        y: 18,
        radiusPct: 15,
        sourceHeader: 'PAPAL EMBLEM → ENGLISH',
        englishTranslation: '🗝️ Papal Keys: Ordered English Catholics to overthrow Protestant Elizabeth',
        chipLabel: '🗝️ Papal Keys: Ordered English Catholics to overthrow Protestant Elizabeth',
      },
    ],
  },
  {
    loupeId: 'r2-norfolk',
    imgSrc: '/images/upgraded/gcse-med-eee/eee_thomas_howard_norfolk_eworth.jpg',
    imgAlt: 'Hans Eworth 1563 portrait of Thomas Howard, 4th Duke of Norfolk holding folded leather gloves',
    caption: 'Source B • Duke of Norfolk (Hans Eworth, 1563 Portrait)',
    showCompass: false,
    zones: [
      {
        id: 'r2_norfolk_crest',
        x: 88,
        y: 21,
        radiusPct: 15,
        sourceHeader: 'HERALDIC SHIELD → CONTEXT',
        englishTranslation: '🛡️ Howard Arms: Protestant Duke of Norfolk — England’s senior peer, later tempted into a Catholic marriage plot (Ridolfi, 1571)',
        chipLabel: '🛡️ Howard Arms: Protestant Duke of Norfolk — later drew into Ridolfi’s 1571 marriage plot',
      },
      {
        id: 'r2_norfolk_letter',
        x: 85,
        y: 90,
        radiusPct: 16,
        sourceHeader: 'CLASSROOM ARCHIVE NOTE (1563 PORTRAIT)',
        englishTranslation: '✉️ Note: He holds folded leather gloves in this 1563 portrait. Eight years later (1571), Roberto Ridolfi’s Spanish invasion plot implicated him after the 1570 Papal Bull.',
        chipLabel: '✉️ 1563 Gloves (Portrait Note): Ridolfi’s Spanish plot followed in 1571, 1 year after the 1570 Bull',
      },
    ],
  },
];

const ROOM2_CAUSAL_EVENTS = [
  {
    id: 'ridolfi',
    title: 'Ridolfi & Norfolk’s Spanish Plot',
    sub: 'Italian banker Roberto Ridolfi carried ciphers linking Philip II of Spain, Norfolk, and Mary.',
    correctYear: '1571',
    correctRole: 'foreign_invasion',
  },
  {
    id: 'earls',
    title: 'Revolt of the Northern Earls',
    sub: 'Earls of Northumberland and Westmorland marched to restore Catholicism and free Mary — before Rome officially excommunicated Elizabeth.',
    correctYear: '1569',
    correctRole: 'early_rising',
  },
  {
    id: 'bull',
    title: 'Pope Pius V’s Papal Bull (Regnans in Excelsis)',
    sub: 'Excommunicated Elizabeth during Pius V’s 1566–1572 papacy (MDLXVI–MDLXXII on the portrait border) — deduce its exact year from the sequence.',
    correctYear: '1570',
    correctRole: 'catalyst',
  },
];

const ROOM2_YEARS = ['1569', '1570', '1571'];
const ROOM2_ROLES = [
  { id: 'catalyst', label: 'Turning-point catalyst — freed English Catholics from loyalty to Elizabeth' },
  { id: 'foreign_invasion', label: 'Foreign invasion plot — first direct Spanish conspiracy to replace Elizabeth' },
  { id: 'early_rising', label: 'Early rising — failed without Papal support' },
];

const ROOM3_SOURCES = [
  {
    loupeId: 'r3-saxton',
    imgSrc: '/images/elizabethan_england_saxton_1579_map_auth.jpg',
    imgAlt: 'Christopher Saxton 1579 Latin Atlas Map of England and Wales',
    caption: 'Christopher Saxton’s Tudor Atlas Map of England & Wales (1579)',
    showCompass: false,
    zones: [
      {
        id: 'r3_gallia',
        x: 88,
        y: 87,
        radiusPct: 16,
        sourceHeader: 'TUDOR LATIN MAP → ENGLISH',
        englishTranslation: '📜 Latin: "GALLIAE PARS" → France (Duke of Guise’s Catholic invasion army waits here)',
        chipLabel: '📜 Latin: "GALLIAE PARS" → France (Duke of Guise’s Catholic invasion army waits here)',
      },
      {
        id: 'r3_sussex',
        x: 67,
        y: 82,
        radiusPct: 16,
        sourceHeader: 'TUDOR ATLAS KEY → ENGLISH',
        englishTranslation: '📜 County Key: Sussex South Coast (closest harbour route across the Channel to LONDON)',
        chipLabel: '📜 County Key: Sussex South Coast (closest harbour route to LONDON)',
      },
      {
        id: 'r3_yorkshire',
        x: 53,
        y: 38,
        radiusPct: 16,
        sourceHeader: 'TUDOR ATLAS KEY → ENGLISH',
        englishTranslation: '📜 County Key: Yorkshire (approx. 300 miles north of France)',
        chipLabel: '📜 County Key: Yorkshire (approx. 300 miles north of France)',
      },
    ],
  },
];

const ROOM3_DISPATCH_SLIPS = [
  {
    id: 'guise',
    label: 'Slip A',
    text: 'Mary’s French cousin, the Duke of Guise, is preparing to sail his Catholic army across the Channel to England’s coast.',
    isForgery: false,
    nudge: 'Slip A is genuine 1583 intelligence corroborated by Throckmorton’s confession. Look for the slip that contradicts Room 2’s 1570 Papal Bull.',
  },
  {
    id: 'mendoza',
    label: 'Slip B',
    text: 'Spanish Ambassador Bernardino de Mendoza is secretly funding the planned invasion landing.',
    isForgery: false,
    nudge: 'Slip B is genuine (Elizabeth expelled Mendoza in January 1584). Check Slip C’s claim about the Pope.',
  },
  {
    id: 'pope_forgery',
    label: 'Slip C',
    text: 'In 1583 the Pope cancelled the 1570 Papal Bull and ordered English Catholics to obey Elizabeth.',
    isForgery: true,
    nudge: 'Slip C is the planted forgery—the Pope never cancelled the 1570 Bull and backed the 1583 plot.',
  },
];

const ROOM4_SOURCES = [
  {
    loupeId: 'r4-cipher',
    imgSrc: '/images/babington_cipher.jpg',
    imgAlt: 'Original 1586 Babington cipher manuscript and signed confession in The National Archives',
    caption: 'The National Archives (SP 12/193) • Original 1586 Babington Cipher & Signed Confession',
    showCompass: false,
    zones: [
      {
        id: 'r4_nullos',
        x: 24,
        y: 55,
        radiusPct: 18,
        customHit: (px, py) => px >= 6 && px <= 55 && py >= 48 && py <= 62,
        unlocksNulls: true,
        sourceHeader: 'TUDOR CURSIVE → CLASSROOM-ADAPTED NULLOS',
        englishTranslation: '🪶 Classroom-Adapted Symbols: "Nullos: † and ¤" (standing in for Babington’s original Elizabethan null marks) — FAKE blank traps! Cross them out!',
        chipLabel: '🪶 Classroom-Adapted Nullos: † and ¤ represent real Elizabethan dummy marks — cross them out!',
      },
      {
        id: 'r4_phelippes',
        x: 52,
        y: 16,
        radiusPct: 17,
        customHit: (px, py) => py >= 8 && py <= 24 && px >= 18 && px <= 85,
        unlocksNulls: false,
        sourceHeader: 'SPYMASTER INK → ENGLISH',
        englishTranslation: '🪶 Phelippes’s Ink Lines: Walsingham’s codebreaker struck out fake symbols to read Mary’s reply',
        chipLabel: '🪶 Phelippes’s Ink Lines: Walsingham’s codebreaker struck out fake symbols to read Mary’s reply',
      },
      {
        id: 'r4_confession',
        x: 45,
        y: 92,
        radiusPct: 16,
        customHit: (px, py) => py >= 84 && px >= 12 && px <= 78,
        unlocksNulls: false,
        sourceHeader: 'BOTTOM SIGNATURE → ENGLISH',
        englishTranslation: '🪶 Signed Confession: "Anthonie Babington — primo Sept: 1586" (1 September 1586, after Mary replied in writing)',
        chipLabel: '🪶 Signed Confession: "Anthonie Babington — primo Sept: 1586" (1 Sept 1586)',
      },
    ],
  },
];

const SCRAMBLED_CIPHER_KEY = [
  { sym: '❖', let: 'E', isNull: false },
  { sym: '†', let: 'NULL', isNull: true },
  { sym: '☩', let: 'X', isNull: false },
  { sym: '☾', let: 'N', isNull: false },
  { sym: '⚔', let: 'S', isNull: false },
  { sym: '¤', let: 'NULL', isNull: true },
  { sym: '♛', let: 'M', isNull: false },
  { sym: '✦', let: 'I', isNull: false },
  { sym: '☉', let: 'A', isNull: false },
  { sym: '⚚', let: 'R', isNull: false },
];

const INTERCEPTED_BARREL_STREAM = [
  { idx: 0, sym: '⚔', isNull: false, realSlot: 1 },
  { idx: 1, sym: '†', isNull: true, realSlot: null },
  { idx: 2, sym: '✦', isNull: false, realSlot: 2 },
  { idx: 3, sym: '☩', isNull: false, realSlot: 3 },
  { idx: 4, sym: '♛', isNull: false, realSlot: 4 },
  { idx: 5, sym: '¤', isNull: true, realSlot: null },
  { idx: 6, sym: '❖', isNull: false, realSlot: 5 },
  { idx: 7, sym: '☾', isNull: false, realSlot: 6 },
];

const CIPHER_TARGET = ['S', 'I', 'X', 'M', 'E', 'N'];

/* ==========================================================================
   3-TIER ARCHIVIST HINT LADDER (NON-PUNITIVE, WAIT-GATED)
   ========================================================================== */
const ROOM_HINTS = {
  room1: {
    tier1:
      'Inspect the attribution details on both Lochleven images first: look at the far-left jetty and the stone keep in Source A, plus the tartan page guiding Mary in Source B.',
    tier2:
      'In Source A, Keeper Sir William dines at 7:00 PM while the only boat waits at the West Pier. Match those two clues, then identify the 16-year-old helper in Source B.',
    tier3:
      'Complete 1568 chain: Keeper distracted at 7:00 PM Supper + inside accomplice Page Willie Douglas + escape boat at West Pier Skiff.',
  },
  room2: {
    tier1:
      'Check Pope Pius V’s papacy dates on his portrait border (MDLXVI = 1566 to MDLXXII = 1572) before reading the 1569 Northern Earls and 1571 Ridolfi notes.',
    tier2:
      'The 1570 Papal Bull fell inside Pius V’s reign (1566–1572). The Northern Earls rebelled 1 year earlier without Papal support; Ridolfi plotted 1 year later with Spain.',
    tier3:
      'Causal chain: 1569 Northern Earls (Early rising) → 1570 Papal Bull (Turning-point catalyst) → 1571 Ridolfi Plot (Foreign invasion plot).',
  },
  room3: {
    tier1:
      'On Saxton’s 1579 map, check the Latin label bottom-right ("GALLIAE PARS" = France) and compare it with Room 2’s 1570 Papal Bull.',
    tier2:
      'Sussex is the closest south coast harbour to France and London. Next, reject the slip that falsely claims the Pope cancelled his 1570 Bull.',
    tier3:
      'Verified pair: Sussex South Coast (facing France) + burn Slip C (the forged claim that the Pope withdrew the 1570 Papal Bull).',
  },
  room4: {
    tier1:
      'Step 1: Inspect the middle "Nullos" line on the SP 12/193 cipher sheet to unmask fake trap symbols. Step 2 (audit): Remember that a biased government archive still reveals crucial evidence.',
    tier2:
      'Example: cross out one dummy symbol (†), then match the first two real symbols in the Cipher Key: ⚔ (S) and ✦ (I). Repeat for the rest! For the audit, link written proof under the 1585 Act (following the 1584 Bond) with what the file reveals about surveillance.',
    tier3:
      'Cipher = S-I-X-M-E-N. Audit = Written proof triggered the 1585 Act for the Preservation of the Queen’s Safety (after the 1584 Bond) + SP 12/193 is highly useful for showing Walsingham’s surveillance methods and legal case.',
  },
};

/* ==========================================================================
   LIVE-HTML ARCHIVAL SOURCE EXTRACTS (KS3 & GCSE CALIBRATED + GLOSSARY)
   ========================================================================== */
function getRoomExtractHTML(roomStep, stageMode) {
  const isGcse = stageMode !== 'ks3';
  const g = renderGlossaryTermHTML;

  if (roomStep === 'room1') {
    return isGcse
      ? `<p><strong>1568 Witness Dossier (Kinross-shire &amp; York):</strong> Forced to ${g('abdicate', 'formally give up the Scottish crown')} in 1567 while a Protestant ${g('regent', 'a noble appointed to govern while a monarch is too young or absent')} ruled Scotland, Mary Stuart was held on Lochleven island. Inspect the two sources to trace her escape—which led straight to English captivity and the 1568 York Inquiry into the Silver Casket Letters (accusing Mary over ${g('Lord Darnley', 'Mary’s second husband, murdered in Edinburgh in 1567')}).</p>`
      : `<p><strong>1568 Witness Dossier:</strong> In 1567, rebel Scottish lords forced Mary to ${g('abdicate', 'give up her throne')} and named a ${g('regent', 'a ruler acting in place of a young king')} to govern Scotland. Locked on Lochleven island, Mary escaped into England—only to be held while Scottish lords accused her over ${g('Lord Darnley', 'Mary’s second husband, killed in 1567')} using the Silver Casket Letters.</p>`;
  }

  if (roomStep === 'room2') {
    return isGcse
      ? `<p><strong>${g('Privy Council', 'the monarch’s top inner group of trusted ministers and advisers')} Plot Dossier (1569–1571):</strong> Three Catholic threats alarmed Elizabeth’s council: Ridolfi’s coded scheme with Norfolk and Spain, the northern earls’ rising (which erupted <em>before</em> the Pope’s Bull arrived), and Pope Pius V’s ${g('Papal Bull', 'an official public decree issued by the Pope')} to ${g('excommunicate', 'expel someone from the Catholic Church')} her as a ${g('heretic', 'someone whose religious beliefs challenged the Church’s official teachings')}. Use the portrait dates and dispatch notes to match each year and role.</p>`
      : `<p><strong>Catholic Plot Summary (1569–1571):</strong> Three threats worried Elizabeth’s ${g('Privy Council', 'the queen’s close team of advisers')}: Ridolfi’s secret plan with Norfolk and Spain, the northern earls’ revolt (which began <em>before</em> the Pope sent his order), and Pope Pius V’s ${g('Papal Bull', 'an official order from the Pope')} to ${g('excommunicate', 'cut someone off from the Catholic Church')} her. Check the portrait dates and notes to match each year and role.</p>`;
  }

  if (roomStep === 'room3') {
    return isGcse
      ? `<p><strong>1583–1585 Privy Council Intercept:</strong> Following Francis Throckmorton’s arrest, investigators seized harbour lists for a French Guise landing funded by Spain. With the earlier Papal decree still shaping Catholic loyalty, councillors signed the voluntary October 1584 ${g('Bond of Association', 'an extra-legal Privy Council pledge stating anyone plotting—or benefiting from a plot—against Elizabeth could be executed')} and Parliament passed the March 1585 ${g('Act for the Preservation of the Queen’s Safety', 'the Act of Parliament requiring proof of personal consent before executing a claimant')} against ${g('treason', 'the crime of betraying one’s monarch or plotting their overthrow')}. Cross-check Saxton’s 1579 map to verify the target coast and spot the planted forgery.</p>`
      : `<p><strong>1583–1585 Council File:</strong> Walsingham’s spies arrested Francis Throckmorton and found harbour plans for a French Catholic army funded by Spain. Fearing ${g('treason', 'plotting to overthrow or harm the monarch')}, councillors signed the 1584 ${g('Bond of Association', 'a sworn pledge against Catholic plots')} and Parliament passed the 1585 safety Act. Use Saxton’s 1579 map to locate the landing coast and spot the fake slip.</p>`;
  }

  return isGcse
    ? `<p><strong>July 1586 Archival Record (SP 12/193):</strong> Anthony Babington proposed murdering Elizabeth to rescue Mary. Under Walsingham’s ${g('surveillance', 'secret watching and reading of private letters by spies')}, courier Gilbert Gifford passed every beer-barrel letter to Thomas Phelippes, who stripped out meaningless ${g('Nullos', 'dummy cipher symbols added to confuse codebreakers')} so Walsingham could await Mary’s written consent—securing legal proof of ${g('treason', 'the crime of plotting to overthrow or kill the monarch')} under the 1585 Act for the Preservation of the Queen’s Safety.</p>`
    : `<p><strong>July 1586 Codebreaking File (SP 12/193):</strong> Anthony Babington wrote to Mary in secret code inside beer barrels, unaware Walsingham’s spies were using secret ${g('surveillance', 'watching and opening letters')}. Codebreaker Thomas Phelippes removed fake ${g('Nullos', 'blank trap symbols hidden in a code to trick spies')} so Walsingham could prove ${g('treason', 'plotting against the monarch')} from Mary’s written reply.</p>`;
}

const STATE_STORAGE_KEY = 'hh_er_elizabeth_mary_v4_state';

function readPersistedRoomState() {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(STATE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function writePersistedRoomState(payload) {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(payload));
    }
  } catch (_) {}
}

function clearPersistedRoomState() {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(STATE_STORAGE_KEY);
    }
  } catch (_) {}
}

export function mountElizabethMaryEscape(stageEl, _pools = {}, ctx = {}) {
  if (!stageEl) return () => {};

  let shellEl = null;
  let unmounted = false;
  let disconnectObserver = null;
  let r5EntryVoiceTimer = null;
  let prologueAdvanceTimer = null;
  let shimmerTimer = null;
  let montageTimer = null;
  let montageStartPerf = 0;
  let montageManualUntil = 0;

  const initialStageMode =
    ctx.stageMode === 'ks3' || ctx.unitId === 'monarchy_religion_power' ? 'ks3' : 'gcse';

  const { previewAll, requestedRoom } = parseEscapePreviewParams({
    cover: 'cover',
    prologue: 'prologue',
    '1': 'room1', room1: 'room1',
    '2': 'room2', room2: 'room2',
    '3': 'room3', room3: 'room3',
    '4': 'room4', room4: 'room4',
    '5': 'room5', room5: 'room5',
    debrief: 'room5',
  });

  const SCENE_BY_STEP = {
    cover: 'tudor_lochleven',
    prologue: 'tudor_lochleven',
    room1: 'tudor_lochleven',
    room2: 'tudor_council',
    room3: 'tudor_channel',
    room4: 'tudor_cellar',
    room5: 'tudor_finale',
  };

  const DOORWAY_PULL = {
    room1: { next: 'room2', line: 'Stepping from Lochleven’s dark water into the Privy Council chamber (1569–1571)…' },
    room2: { next: 'room3', line: 'Norfolk’s cipher sealed — opening Saxton’s 1579 Channel map (1583–1584)…' },
    room3: { next: 'room4', line: 'The Bond of Association passes — descending to Chartley’s beer-barrel drop (1586)…' },
    room4: { next: 'room5', line: 'All four evidence files verified — stepping into Fotheringhay’s Great Hall…' },
  };

  const audio = new ElizabethEscapeAudio(
    () => !unmounted && Boolean(stageEl.isConnected) && (!shellEl || shellEl.isConnected),
  );
  const ambience = createEscapeRoomAmbience();

  const state = {
    step: 'cover',
    stageMode: initialStageMode,
    isFullscreen: Boolean(ctx.autoFullscreen),
    muted: false,
    autoPushPaused: false,
    score: 0,
    xpAwarded: false,
    prologueIdx: 0,
    montageFrameIdx: 0,
    gateToast: '',
    timeUpNotice: false,

    // Unmarked 2.4× Translator Loupe State
    foundZones: new Set(),
    shimmerRoom: '',

    // Room 1: Lochleven 3-Bolt Plan (start unselected!)
    r1Bolts: ['', '', ''],
    r1Solved: false,
    r1Feedback: '',
    r1FeedbackType: '',

    // Room 2: Causal-Chain & Chronology Dependency Builder
    r2Causal: {
      earls: { year: '', role: '' },
      bull: { year: '', role: '' },
      ridolfi: { year: '', role: '' },
    },
    r2Solved: false,
    r2Feedback: '',
    r2FeedbackType: '',

    // Room 3: Saxton 1579 Map + Forgery Redactor (Compound)
    r3CoastAnswer: null,
    r3PickedSlip: null,
    r3Solved: false,
    r3Feedback: '',
    r3FeedbackType: '',

    // Room 4: Babington Token-Slot Cipher + Legal/AO3 Provenance Audit
    r4NullsRevealed: false,
    r4CrossedIndices: new Set(),
    r4Inputs: ['', '', '', '', '', ''],
    r4CipherUnlocked: false,
    r4WaitAnswer: null,
    r4UtilityAnswer: null,
    r4Solved: false,
    r4Feedback: '',
    r4FeedbackType: '',

    // Room 5: 3-Beat Voiced Finale + 4-Step Automated Self-Debrief (r5Beat === 3)
    r5Beat: 0,
    r5TrapSlammed: false,
    debriefResponse: '',
    debriefChoice: '',
    debriefSubmitted: false,
    debriefSelfChecks: [false, false],
  };

  const hintCtrl = createThreeTierHintController({
    stages: {
      room1: { label: '1. Lochleven (1568)' },
      room2: { label: '2. Catholic Plots (1569–71)' },
      room3: { label: '3. Throckmorton (1583–84)' },
      room4: { label: '4. Babington Cipher (1586)' },
    },
    waitGateSeconds: 45,
  });

  const cooldown = createDiagnosticCooldown({
    cooldownSeconds: 6,
    onTick: () => updateDynamicSlots(),
    onReady: () => updateDynamicSlots(),
  });

  const softTimer = createSoftPacingTimer({
    targetMinutes: 20,
    mode: 'countup',
    onTick: () => updateDynamicSlots(),
    onTargetReached: () => handleGracefulTimeUp(),
  });

  function persistState() {
    const telemetry = hintCtrl.getTelemetrySummary();
    const hintStages = {};
    (telemetry.stages || []).forEach((s) => {
      hintStages[s.stageId] = {
        startedAt: s.startedAt,
        lastRevealAt: s.lastRevealAt,
        wrongAttempts: s.wrongAttempts,
        revealedTier: s.revealedTier,
        completed: s.completed,
        completionMode: s.completionMode,
        misconceptions: s.misconceptions,
      };
    });
    writePersistedRoomState({
      step: state.step,
      stageMode: state.stageMode,
      score: state.score,
      xpAwarded: state.xpAwarded,
      timeUpNotice: state.timeUpNotice,
      foundZones: [...state.foundZones],
      r1Bolts: state.r1Bolts,
      r1Solved: state.r1Solved,
      r2Causal: state.r2Causal,
      r2Solved: state.r2Solved,
      r3CoastAnswer: state.r3CoastAnswer,
      r3PickedSlip: state.r3PickedSlip,
      r3Solved: state.r3Solved,
      r4NullsRevealed: state.r4NullsRevealed,
      r4CrossedIndices: [...state.r4CrossedIndices],
      r4Inputs: state.r4Inputs,
      r4CipherUnlocked: state.r4CipherUnlocked,
      r4WaitAnswer: state.r4WaitAnswer,
      r4UtilityAnswer: state.r4UtilityAnswer,
      r4Solved: state.r4Solved,
      r5Beat: state.r5Beat,
      r5TrapSlammed: state.r5TrapSlammed,
      debriefResponse: state.debriefResponse,
      debriefChoice: state.debriefChoice,
      debriefSubmitted: state.debriefSubmitted,
      debriefSelfChecks: state.debriefSelfChecks,
      hintStages,
    });
  }

  const saved = readPersistedRoomState();
  if (saved && typeof saved === 'object') {
    if (saved.step && STEPS.some((s) => s.id === saved.step)) state.step = saved.step;
    if (saved.stageMode === 'ks3' || saved.stageMode === 'gcse') state.stageMode = saved.stageMode;
    if (Number.isFinite(saved.score)) state.score = saved.score;
    state.xpAwarded = Boolean(saved.xpAwarded);
    state.timeUpNotice = Boolean(saved.timeUpNotice);
    if (Array.isArray(saved.foundZones)) state.foundZones = new Set(saved.foundZones);
    if (Array.isArray(saved.r1Bolts) && saved.r1Bolts.length === 3) state.r1Bolts = saved.r1Bolts;
    state.r1Solved = Boolean(saved.r1Solved);
    if (saved.r2Causal && typeof saved.r2Causal === 'object') state.r2Causal = saved.r2Causal;
    state.r2Solved = Boolean(saved.r2Solved);
    state.r3CoastAnswer = saved.r3CoastAnswer || null;
    state.r3PickedSlip = saved.r3PickedSlip || null;
    state.r3Solved = Boolean(saved.r3Solved);
    state.r4NullsRevealed = Boolean(saved.r4NullsRevealed);
    if (Array.isArray(saved.r4CrossedIndices)) state.r4CrossedIndices = new Set(saved.r4CrossedIndices);
    if (Array.isArray(saved.r4Inputs) && saved.r4Inputs.length === 6) state.r4Inputs = saved.r4Inputs;
    state.r4CipherUnlocked = Boolean(saved.r4CipherUnlocked);
    state.r4WaitAnswer = saved.r4WaitAnswer || null;
    state.r4UtilityAnswer = saved.r4UtilityAnswer || null;
    state.r4Solved = Boolean(saved.r4Solved);
    if (Number.isFinite(saved.r5Beat)) state.r5Beat = saved.r5Beat;
    state.r5TrapSlammed = Boolean(saved.r5TrapSlammed);
    state.debriefResponse = saved.debriefResponse || '';
    state.debriefChoice = saved.debriefChoice || '';
    state.debriefSubmitted = Boolean(saved.debriefSubmitted);
    if (Array.isArray(saved.debriefSelfChecks)) state.debriefSelfChecks = saved.debriefSelfChecks;
    if (saved.hintStages && typeof saved.hintStages === 'object') {
      Object.entries(saved.hintStages).forEach(([id, hSnap]) => {
        hintCtrl.restoreStage(id, hSnap);
      });
    }
    if (state.step.startsWith('room') && state.step !== 'room5') {
      softTimer.start();
    }
  }

  function handleGracefulTimeUp() {
    if (unmounted || state.step === 'room5') return;
    state.timeUpNotice = true;
    softTimer.pause();
    cooldown.reset();
    clearAuxiliaryTimers();
    stopMontageTimer();
    audio.stopVoice();
    audio.stopMusic();
    stopEscapeReadAloud();
    state.step = 'room5';
    state.r5Beat = 3;
    persistState();
    render();
    if (shellEl) shellEl.scrollTop = 0;
  }

  function updateDynamicSlots() {
    if (!shellEl || !shellEl.isConnected || unmounted) return;

    const clockSlot = shellEl.querySelector('[data-hh-clock-slot]');
    if (clockSlot) {
      clockSlot.innerHTML = renderSoftPacingClockHTML(softTimer.getSnapshot(), {
        allowExtraTimeToggle: false,
      });
    }

    if (state.step.startsWith('room') && state.step !== 'room5') {
      const hintSlot = shellEl.querySelector('[data-hh-hint-slot]');
      const solved =
        (state.step === 'room1' && state.r1Solved) ||
        (state.step === 'room2' && state.r2Solved) ||
        (state.step === 'room3' && state.r3Solved) ||
        (state.step === 'room4' && state.r4Solved);
      if (hintSlot && !solved) {
        hintSlot.innerHTML = renderThreeTierHintPanelHTML({
          stageId: state.step,
          npcName: 'Senior Archivist',
          npcRole: state.stageMode === 'ks3' ? 'Tudor Archive Guide' : 'Privy Council Archivist',
          stageState: hintCtrl.getStageState(state.step),
          tiers: ROOM_HINTS[state.step] || {},
          guidedActionLabel: 'Apply Archivist Link & Unlock File',
        });
      }

      const cooldownSlot = shellEl.querySelector('[data-hh-cooldown-slot]');
      if (cooldownSlot) {
        cooldownSlot.innerHTML = renderDiagnosticCooldownHTML({
          remainingSec: cooldown.getRemainingSeconds(),
          feedbackMessage: cooldown.getFeedback(),
        });
      }

      const cooling = cooldown.isCoolingDown();
      shellEl.querySelectorAll('[data-elz-submit]').forEach((btn) => {
        btn.disabled = cooling;
      });
    }
  }

  function clearAuxiliaryTimers() {
    if (r5EntryVoiceTimer) {
      clearTimeout(r5EntryVoiceTimer);
      r5EntryVoiceTimer = null;
    }
    if (prologueAdvanceTimer) {
      clearTimeout(prologueAdvanceTimer);
      prologueAdvanceTimer = null;
    }
    if (shimmerTimer) {
      clearTimeout(shimmerTimer);
      shimmerTimer = null;
    }
  }

  function stopMontageTimer() {
    if (montageTimer) {
      clearInterval(montageTimer);
      montageTimer = null;
    }
  }

  function getActiveMontageFrames() {
    if (state.step === 'prologue') {
      return PROLOGUE_SLIDES[state.prologueIdx]?.frames || [];
    }
    if (state.step === 'room5' && state.r5Beat >= 0 && state.r5Beat <= 2) {
      return FINALE_MONTAGE_SCENES[state.r5Beat]?.frames || [];
    }
    return [];
  }

  function applyMontageFrameToDOM(frames, activeIdx) {
    if (!shellEl || !frames.length) return;
    const safeIdx = Math.max(0, Math.min(frames.length - 1, activeIdx));
    const frame = frames[safeIdx];
    const imgs = shellEl.querySelectorAll('[data-montage-frame-img]');
    imgs.forEach((imgEl) => {
      const i = Number(imgEl.getAttribute('data-montage-frame-img'));
      imgEl.classList.toggle('is-active-frame', i === safeIdx);
    });
    const pills = shellEl.querySelectorAll('[data-montage-frame-pill]');
    pills.forEach((pillEl) => {
      const i = Number(pillEl.getAttribute('data-montage-frame-pill'));
      pillEl.classList.toggle('is-active', i === safeIdx);
    });
    const capEl = shellEl.querySelector('[data-montage-caption]');
    if (capEl && frame?.caption) {
      capEl.textContent = frame.caption;
    }
    const blurEl = shellEl.querySelector('[data-montage-bg-blur]');
    if (blurEl && frame?.img) {
      blurEl.style.backgroundImage = `url('${frame.img}')`;
    }
  }

  function startMontageClock(resetIdx = 0) {
    stopMontageTimer();
    const frames = getActiveMontageFrames();
    if (!frames.length || unmounted) return;

    state.montageFrameIdx = resetIdx;
    montageStartPerf = typeof performance !== 'undefined' ? performance.now() : Date.now();
    montageManualUntil = 0;

    montageTimer = setInterval(() => {
      if (unmounted || !shellEl || !shellEl.isConnected) {
        stopMontageTimer();
        return;
      }
      const curFrames = getActiveMontageFrames();
      if (!curFrames.length) {
        stopMontageTimer();
        return;
      }
      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (nowMs < montageManualUntil) return;

      const wallSec = (nowMs - montageStartPerf) / 1000;
      let elapsedSec = wallSec;
      const vo = audio.voiceEl;
      if (vo && !vo.paused && !vo.ended && Number.isFinite(vo.currentTime) && vo.currentTime > 0.05) {
        elapsedSec = Math.max(vo.currentTime, wallSec);
      } else {
        const lastAt = curFrames[curFrames.length - 1]?.atSec || 0;
        const cycleSpan = Math.max(14.5, lastAt + 5.5);
        elapsedSec = wallSec % cycleSpan;
      }

      let nextIdx = 0;
      for (let i = 0; i < curFrames.length; i += 1) {
        if (elapsedSec >= curFrames[i].atSec) nextIdx = i;
      }
      if (nextIdx !== state.montageFrameIdx) {
        state.montageFrameIdx = nextIdx;
        applyMontageFrameToDOM(curFrames, nextIdx);
      }
    }, 180);
  }

  function countLocksCracked() {
    let n = 0;
    if (state.r1Solved) n += 1;
    if (state.r2Solved) n += 1;
    if (state.r3Solved) n += 1;
    if (state.r4Solved) n += 1;
    return n;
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
      if (!unmounted) goToStep(nextStep);
    },
  });

  function triggerElzDoorPush(roomId) {
    const info = DOORWAY_PULL[roomId];
    if (!info) return;
    ambience.playSfx('door_rumble');
    doorPush.trigger(info.next, info.line);
  }

  function renderElzDoorPushHTML(roomId) {
    const info = DOORWAY_PULL[roomId];
    if (!info) return '';
    const ps = doorPush.getState();
    const active = ps.active && ps.targetStep === info.next;
    return renderDoorwayPushBannerHTML({
      active,
      line: info.line,
      continueLabel: 'Enter Now →',
      continueClass: 'elz-next-btn',
      continueAttrs: `data-elz-step="${info.next}"`,
      stayAttrs: 'data-hh-cancel-push="1"',
    });
  }

  if (requestedRoom) {
    state.step = requestedRoom;
  } else if (previewAll && state.step === 'cover') {
    state.step = 'room1';
  }
  if (/^room[1-4]$/.test(state.step)) {
    softTimer.start();
    hintCtrl.enterStage(state.step);
  }

  function isStepUnlocked(stepId) {
    if (previewAll) return true;
    if (stepId === 'cover' || stepId === 'prologue' || stepId === 'room1') return true;
    if (stepId === 'room2') return state.r1Solved;
    if (stepId === 'room3') return state.r2Solved;
    if (stepId === 'room4') return state.r3Solved;
    if (stepId === 'room5') return state.r4Solved || state.timeUpNotice;
    return true;
  }

  function requiredRoomLabelFor(stepId) {
    if (stepId === 'room2') return 'File 1 (1568 Lochleven Escape)';
    if (stepId === 'room3') return 'File 2 (1569–71 Catholic Plots)';
    if (stepId === 'room4') return 'File 3 (1583–84 Throckmorton Plot)';
    if (stepId === 'room5') return 'File 4 (1586 Babington Cipher)';
    return 'the previous evidence file';
  }

  function recordDiagnosticMistake(roomId, misconception, feedbackMsg) {
    hintCtrl.recordWrongAttempt(roomId, misconception);
    audio.lockClick();
    cooldown.trigger(feedbackMsg);
    persistState();
  }

  function addScore(pts) {
    state.score += pts;
    const allDone = state.r1Solved && state.r2Solved && state.r3Solved && state.r4Solved;
    if (allDone && !state.xpAwarded) {
      state.xpAwarded = true;
      const targetUnit = ctx.unitId || (state.stageMode === 'ks3' ? 'monarchy_religion_power' : 'eee');
      saveArcadePersonalBest(targetUnit, 'elizabeth_mary_escape', 'all', state.score);
    }
  }

  function applyGuidedBypass(stageId) {
    cooldown.reset();
    if (stageId === 'room1' && !state.r1Solved) {
      state.r1Bolts = ['7:00 PM Supper', 'Page Willie Douglas', 'West Pier Skiff'];
      state.r1Solved = true;
      state.r1Feedback = 'Archivist Link applied: 7:00 PM Supper, Willie Douglas, and West Pier Skiff recorded.';
      state.r1FeedbackType = 'ok';
      hintCtrl.markSolved('room1');
      addScore(25);
    } else if (stageId === 'room2' && !state.r2Solved) {
      state.r2Causal = {
        earls: { year: '1569', role: 'early_rising' },
        bull: { year: '1570', role: 'catalyst' },
        ridolfi: { year: '1571', role: 'foreign_invasion' },
      };
      state.r2Solved = true;
      state.r2Feedback = 'Archivist Link applied: 1569 → 1570 → 1571 causal chain verified.';
      state.r2FeedbackType = 'ok';
      hintCtrl.markSolved('room2');
      addScore(25);
    } else if (stageId === 'room3' && !state.r3Solved) {
      state.r3CoastAnswer = 'sussex';
      state.r3PickedSlip = 'pope_forgery';
      state.r3Solved = true;
      state.r3Feedback = 'Archivist Link applied: Sussex South Coast verified and Slip C forgery redacted.';
      state.r3FeedbackType = 'ok';
      hintCtrl.markSolved('room3');
      addScore(25);
    } else if (stageId === 'room4' && !state.r4Solved) {
      state.r4NullsRevealed = true;
      state.r4CrossedIndices.add(1);
      state.r4CrossedIndices.add(5);
      state.r4Inputs = ['S', 'I', 'X', 'M', 'E', 'N'];
      state.r4CipherUnlocked = true;
      state.r4WaitAnswer = 'written_proof';
      state.r4UtilityAnswer = 'useful_provenance';
      state.r4Solved = true;
      state.r4Feedback = 'Archivist Link applied: SIXMEN decoded and AO3 provenance audit verified.';
      state.r4FeedbackType = 'ok';
      hintCtrl.markSolved('room4');
      addScore(25);
    }
    audio.unlockChime();
    persistState();
    render();
  }

  function getHistoricalCaseFileItems() {
    return [
      {
        title: 'Exhibit I • 1568 Silver Casket Letters (York)',
        lockedLabel: '1568 Custody Record',
        lockedHint: 'Verify File 1 to unlock how Lochleven led to Mary’s captivity in England.',
        collected: state.r1Solved,
        summary:
          'Scottish lords produced letters accusing Mary of Darnley’s murder—giving Elizabeth an excuse to hold her without trial.',
      },
      {
        title: 'Exhibit II • 1571 Ridolfi Cipher & Norfolk’s Execution',
        lockedLabel: '1571 Conspiracy Record',
        lockedHint: 'Verify File 2’s 1569–1571 causal chain to unlock Norfolk’s trial record.',
        collected: state.r2Solved,
        summary:
          'Exposed Ridolfi and Norfolk’s Spanish invasion plot. Norfolk was executed (1572), yet Elizabeth spared her cousin Mary.',
      },
      {
        title: 'Exhibit III • 1584 Bond & 1585 Safety Act',
        lockedLabel: '1584–85 Parliamentary Trap',
        lockedHint: 'Verify Saxton’s 1579 map & redact the forgery in File 3.',
        collected: state.r3Solved,
        summary:
          'After the 1583 Throckmorton Plot, the 1584 Bond of Association and 1585 Act for the Preservation of the Queen’s Safety declared Mary could be executed if any plot threatened Elizabeth.',
      },
      {
        title: 'Exhibit IV • 17 July 1586 Beer-Barrel Reply (SP 12/193)',
        lockedLabel: '1586 Chartley Cipher Proof',
        lockedHint: 'Cross out fake Nullos and audit the Babington dossier in File 4.',
        collected: state.r4Solved,
        summary:
          'Decoded by Thomas Phelippes: Mary’s written consent (“set the six gentlemen to work”) sealed her death warrant.',
      },
    ];
  }

  function getSourcesForRoom(roomStep) {
    if (roomStep === 'room1') return ROOM1_SOURCES;
    if (roomStep === 'room2') return ROOM2_SOURCES;
    if (roomStep === 'room3') return ROOM3_SOURCES;
    if (roomStep === 'room4') return ROOM4_SOURCES;
    return [];
  }

  function getSourceByLoupeId(loupeId) {
    const all = [...ROOM1_SOURCES, ...ROOM2_SOURCES, ...ROOM3_SOURCES, ...ROOM4_SOURCES];
    return all.find((s) => s.loupeId === loupeId) || null;
  }

  function playPrologueSceneVoice(idx) {
    const slide = PROLOGUE_SLIDES[idx];
    if (!slide?.voClip) return;
    if (prologueAdvanceTimer) {
      clearTimeout(prologueAdvanceTimer);
      prologueAdvanceTimer = null;
    }
    const sceneStartedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const lastFrameSec = slide.frames[slide.frames.length - 1]?.atSec || 0;
    const minSceneMs = (lastFrameSec + 2.4) * 1000;

    ambience.setDucked(true);
    audio.playVoice(slide.voClip, () => {
      ambience.setDucked(false);
      if (unmounted || state.step !== 'prologue' || state.prologueIdx !== idx) return;
      if (!canAutoPush()) return;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const waitMoreMs = idx < PROLOGUE_SLIDES.length - 1 ? Math.max(0, minSceneMs - (now - sceneStartedAt)) : 1400;
      prologueAdvanceTimer = setTimeout(() => {
        prologueAdvanceTimer = null;
        if (unmounted || state.step !== 'prologue' || state.prologueIdx !== idx || !canAutoPush()) return;
        if (idx < PROLOGUE_SLIDES.length - 1) {
          state.prologueIdx = idx + 1;
          state.montageFrameIdx = 0;
          render();
          startMontageClock(0);
          playPrologueSceneVoice(state.prologueIdx);
        } else {
          goToStep('room1');
        }
      }, waitMoreMs);
    });
  }

  function playFinaleBeatVoice(beatIdx) {
    const clip = FINALE_MONTAGE_SCENES[beatIdx]?.voClip;
    if (!clip) return;
    ambience.setDucked(true);
    audio.playVoice(clip, () => {
      ambience.setDucked(false);
      if (unmounted || state.step !== 'room5' || state.r5Beat !== beatIdx || !canAutoPush()) return;
      if (beatIdx >= 3) return;
      prologueAdvanceTimer = setTimeout(() => {
        prologueAdvanceTimer = null;
        if (unmounted || state.step !== 'room5' || state.r5Beat !== beatIdx || !canAutoPush()) return;
        state.r5Beat = Math.min(3, beatIdx + 1);
        state.montageFrameIdx = 0;
        render();
        if (state.r5Beat <= 2) {
          startMontageClock(0);
          playFinaleBeatVoice(state.r5Beat);
        } else {
          audio.stopMusic();
          ambience.setScene(null);
          stopMontageTimer();
        }
      }, 1400);
    });
  }

  function goToStep(nextStep) {
    if (!isStepUnlocked(nextStep)) {
      audio.lockClick();
      state.gateToast = `🔒 File Sealed: Complete ${requiredRoomLabelFor(nextStep)} first before advancing!`;
      render();
      return;
    }

    doorPush.clear();
    state.gateToast = '';
    state.shimmerRoom = '';
    cooldown.reset();
    clearAuxiliaryTimers();
    stopMontageTimer();
    audio.stopVoice();
    ambience.setDucked(false);
    stopEscapeReadAloud();
    state.step = nextStep;
    state.montageFrameIdx = 0;
    ambience.setScene(SCENE_BY_STEP[nextStep] ?? null);

    if (nextStep === 'prologue') {
      softTimer.pause();
      state.prologueIdx = 0;
      audio.startMusic('prologue');
      persistState();
      render();
      startMontageClock(0);
      playPrologueSceneVoice(0);
    } else if (nextStep === 'room5') {
      softTimer.pause();
      state.r5Beat = state.timeUpNotice && !state.r4Solved ? 3 : 0;
      persistState();
      if (state.r5Beat === 0) {
        if (!state.r5TrapSlammed) {
          state.r5TrapSlammed = true;
          audio.waxSealSlam();
          persistState();
        }
        audio.startMusic('finale');
        render();
        startMontageClock(0);
        r5EntryVoiceTimer = setTimeout(() => {
          r5EntryVoiceTimer = null;
          if (!unmounted && state.step === 'room5' && state.r5Beat === 0) {
            playFinaleBeatVoice(0);
          }
        }, 620);
      } else {
        audio.stopMusic();
        render();
      }
    } else if (nextStep.startsWith('room')) {
      hintCtrl.enterStage(nextStep);
      softTimer.start();
      audio.startMusic('tension');
      persistState();
      render();
    } else {
      softTimer.pause();
      audio.stopMusic();
      persistState();
      render();
    }
    if (shellEl) shellEl.scrollTop = 0;
  }

  function toggleFullscreen() {
    const nextFs = !state.isFullscreen;
    state.isFullscreen = nextFs;
    if (typeof ctx.onFullscreenChange === 'function') {
      ctx.onFullscreenChange(nextFs);
    }
    if (nextFs) {
      const isMobileViewport = typeof window !== 'undefined' && window.innerWidth <= 932;
      if (!isMobileViewport && shellEl && shellEl.requestFullscreen && !document.fullscreenElement) {
        shellEl.requestFullscreen().catch(() => {});
      }
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    render();
  }

  const onEscKey = (e) => {
    if (e.key === 'Escape' && state.isFullscreen && typeof ctx.onFullscreenChange !== 'function') {
      state.isFullscreen = false;
      render();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onEscKey);
  }

  function openPrintableCertificate() {
    const telemetry = hintCtrl.getTelemetrySummary();
    const rank = `${telemetry.independentCount}/${telemetry.totalStages || 4} Files Solved Independently • Privy Council Archival Investigator`;
    const win = window.open('', '_blank', 'width=860,height=640');
    if (!win) return;
    win.document.write(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>HistoryStep — Archival Investigation Certificate (1568–1587)</title>
  <style>
    body { font-family: Arial, sans-serif; background: #0f172a; color: #1e293b; padding: 28px; margin: 0; }
    .cert { max-width: 740px; margin: 0 auto; background: #fdfbf4; border: 8px double #b45309; padding: 34px 40px; }
    .kicker { font-size: 12px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; color: #991b1b; text-align: center; }
    h1 { text-align: center; font-family: Georgia, serif; font-size: 28px; color: #0f172a; margin: 10px 0 4px; }
    .sub { text-align: center; color: #475569; margin-bottom: 18px; font-size: 14px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 18px 0; font-size: 13px; line-height: 1.45; }
    .box { background: #fef3c7; border: 1px solid #d97706; border-radius: 8px; padding: 10px 12px; }
    .code { background: #0f172a; color: #fef08a; padding: 10px; text-align: center; font-weight: bold; border-radius: 6px; margin-top: 12px; }
    .footer { display: flex; justify-content: space-between; margin-top: 22px; padding-top: 12px; border-top: 1px solid #cbd5e1; font-size: 12px; color: #475569; }
    @media print { body { background: #fff; padding: 0; } }
  </style>
</head>
<body>
  <div class="cert">
    <div class="kicker">HISTORYSTEP • OFFICIAL ARCHIVAL INVESTIGATION</div>
    <h1>The Cipher of Fotheringhay (1568–1587)</h1>
    <div class="sub">${rank}</div>
    <p style="text-align:center;font-size:16px;font-weight:bold;margin:14px 0;">Investigator Name: ______________________________ &nbsp;&nbsp; Mode: ${state.stageMode.toUpperCase()}</p>
    <div class="grid">
      <div class="box"><strong>1568 • Lochleven &amp; York Inquiry:</strong> Verified 7:00 PM Supper, Willie Douglas, West Pier Skiff &amp; Silver Casket Letters custody.</div>
      <div class="box"><strong>1569–71 • Causal Chain:</strong> Linked 1569 Northern Earls → 1570 Papal Bull (MDLXX) → 1571 Ridolfi &amp; Norfolk Plot.</div>
      <div class="box"><strong>1583–84 • Throckmorton &amp; Bond:</strong> Located Sussex on Saxton’s 1579 map, redacted the Papal forgery &amp; traced the 1584 Bond.</div>
      <div class="box"><strong>1586–87 • Babington &amp; Provenance:</strong> Crossed out Nullos (†, ¤) to decode SIXMEN &amp; evaluated SP 12/193 source utility.</div>
    </div>
    <div class="code">HISTORICAL VERDICT PHRASE: “${VERDICT_PHRASE}”</div>
    <div class="footer">
      <span>HistoryStep (historystep.co.uk)</span>
      <span>Evidence Files Audited: ${countLocksCracked()}/4 • Verified Archive Edition</span>
    </div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`);
    win.document.close();
  }

  /* ==========================================================================
     UNMARKED 2.4× TUDOR-TO-ENGLISH TRANSLATOR LOUPE ENGINE
     ========================================================================== */
  function renderLoggedTranslationsInnerHTML(sources) {
    const allZones = sources.flatMap((s) => s.zones.map((z) => ({ ...z, loupeId: s.loupeId })));
    const foundList = allZones.filter((z) => state.foundZones.has(z.id));
    return `
      <div class="elz-logged-head">
        <span>📜 Logged Lens Translations</span>
        <span class="elz-logged-count ${foundList.length === allZones.length ? 'is-complete' : ''}" style="color:${foundList.length === allZones.length ? '#6ee7b7' : '#fbbf24'};">
          ${foundList.length} / ${allZones.length} Discovered
        </span>
      </div>
      ${
        foundList.length > 0
          ? `<div class="elz-logged-chips">
              ${foundList
                .map(
                  (z) => `
                <button type="button"
                        class="elz-logged-chip"
                        data-elz-preview-zone="${z.id}"
                        data-elz-preview-loupe="${z.loupeId}"
                        title="Click to spotlight this detail on the source">
                  ✓ ${z.chipLabel}
                </button>
              `,
                )
                .join('')}
            </div>`
          : `<div class="elz-logged-empty">Move or drag your pointer over the historical source above to translate Tudor details into plain English...</div>`
      }
      <details class="elz-a11y-clues-details">
        <summary>⌨️ Keyboard &amp; Screen-Reader Source Notes (Tap to inspect translated labels)</summary>
        <div class="elz-a11y-clues-list">
          ${allZones
            .map(
              (z) => `
            <button type="button"
                    class="elz-logged-chip"
                    data-elz-unlock-zone="${z.id}"
                    data-elz-preview-zone="${z.id}"
                    data-elz-preview-loupe="${z.loupeId}">
              ${z.chipLabel}
            </button>
          `,
            )
            .join('')}
        </div>
      </details>
    `;
  }

  function renderVisualDeskHTML(roomStep, sources) {
    const isDual = sources.length > 1;
    const isShimmering = state.shimmerRoom === roomStep;
    const unfoundCount = sources
      .flatMap((s) => s.zones)
      .filter((z) => !state.foundZones.has(z.id)).length;

    return `
      <div class="elz-visual-desk ${isShimmering ? 'is-shimmering' : ''}" data-elz-visual-desk="${roomStep}">
        <div class="elz-visual-desk-head">
          <span class="elz-visual-desk-kicker">
            🔍 2.4× Archival Magnifying Glass (Hover / Drag Source)
          </span>
          ${
            unfoundCount > 0
              ? `<button type="button" class="elz-hint-shimmer-btn" data-elz-shimmer="${roomStep}" title="Pulse a soft candlelight glow over uninspected areas (zero penalty)">🕯️ Spotlight Unfound Areas</button>`
              : `<span style="font-size:0.68rem;font-weight:900;color:#6ee7b7;">✓ All Visual Clues Logged</span>`
          }
        </div>

        <div class="${isDual ? 'elz-dual-source-grid' : 'elz-single-source-wrap'}">
          ${sources
            .map(
              (src) => `
            <div class="elz-source-pane">
              <div class="elz-loupe-stage-outer" data-elz-stage-outer="${src.loupeId}">
                <div class="elz-loupe-canvas" data-elz-loupe-canvas="${src.loupeId}">
                  <img src="${src.imgSrc}" alt="${src.imgAlt}" class="elz-loupe-img" data-elz-loupe-img="${src.loupeId}" />
                  ${src.showCompass ? `<div class="elz-compass-badge" aria-label="North is up">N ↑</div>` : ''}
                  ${src.zones
                    .filter((z) => !state.foundZones.has(z.id))
                    .map(
                      (z) =>
                        `<span class="elz-shimmer-aura" data-elz-aura="${z.id}" style="left:${z.x}%;top:${z.y}%;" aria-hidden="true"></span>`,
                    )
                    .join('')}
                  <div class="elz-loupe-lens"
                       data-elz-loupe-lens="${src.loupeId}"
                       style="background-image:url('${src.imgSrc}');"></div>
                </div>

                <div class="elz-translator-popup" data-elz-popup="${src.loupeId}" role="status" aria-live="polite">
                  <div class="elz-translator-kicker">
                    <span data-elz-popup-kicker="${src.loupeId}">ARCHIVE DETAIL</span>
                    <span style="color:#6ee7b7;">✓ Logged</span>
                  </div>
                  <div class="elz-translator-body" data-elz-popup-body="${src.loupeId}"></div>
                </div>
              </div>
              <div class="elz-source-caption-mini">🏛️ ${src.caption}</div>
            </div>
          `,
            )
            .join('')}
        </div>

        <div class="elz-logged-strip" data-elz-logged-strip="${roomStep}">
          ${renderLoggedTranslationsInnerHTML(sources)}
        </div>
      </div>
    `;
  }

  function renderChamberExtractCardHTML(roomStep) {
    const audioUrl = `/audio/labs/elizabeth_mary_escape/read_${roomStep}.mp3`;
    return `
      <div class="elz-source-extract-card">
        <div class="elz-source-extract-head">
          <span class="elz-source-extract-kicker">📄 LIVE ARCHIVAL BRIEFING (${state.stageMode.toUpperCase()} MODE)</span>
          ${renderSourceReadAloudButtonHTML({
            targetSelector: `#elz-extract-body-${roomStep}`,
            audioUrl,
            label: 'Read Aloud',
          })}
        </div>
        <div class="elz-source-extract-body" id="elz-extract-body-${roomStep}">
          ${getRoomExtractHTML(roomStep, state.stageMode)}
        </div>
      </div>
    `;
  }

  function renderChamberScaffoldingHTML(roomStep, isSolved) {
    if (isSolved) return '';
    return `
      <div data-hh-cooldown-slot="1">
        ${renderDiagnosticCooldownHTML({
          remainingSec: cooldown.getRemainingSeconds(),
          feedbackMessage: cooldown.getFeedback(),
        })}
      </div>
      <div data-hh-hint-slot="1">
        ${renderThreeTierHintPanelHTML({
          stageId: roomStep,
          npcName: 'Senior Archivist',
          npcRole: state.stageMode === 'ks3' ? 'Tudor Archive Guide' : 'Privy Council Archivist',
          stageState: hintCtrl.getStageState(roomStep),
          tiers: ROOM_HINTS[roomStep] || {},
          guidedActionLabel: 'Apply Archivist Link & Unlock File',
        })}
      </div>
    `;
  }

  function renderRoom4CipherKeyInnerHTML() {
    return `
      <div class="elz-section-label">
        🔑 Tudor Cipher Key ${
          state.r4NullsRevealed
            ? '(✓ Fake Nullos † &amp; ¤ Unmasked — Tap cipher tokens below in order #1 → #6!)'
            : '(Inspect the middle Nullos line on the 1586 Cipher Sheet to unlock the key)'
        }:
      </div>
      <div class="elz-cipher-key-grid">
        ${SCRAMBLED_CIPHER_KEY.map((k) => {
          if (!state.r4NullsRevealed) {
            return `
              <button type="button" class="elz-cipher-key-tile" data-r4-key-locked="1" title="Inspect the middle Nullos line on the 1586 Cipher Sheet first">
                <span class="elz-cipher-sym">${k.sym}</span>
                <span class="elz-cipher-let">= ?</span>
              </button>
            `;
          }
          if (k.isNull) {
            return `
              <div class="elz-cipher-key-tile elz-null-tile-revealed">
                <span class="elz-cipher-sym">${k.sym}</span>
                <span class="elz-cipher-let" style="color:#fca5a5;">= FAKE ✗</span>
              </div>
            `;
          }
          return `
            <button type="button" class="elz-cipher-key-tile" data-r4-key-letter="${k.let}" title="Add ${k.let} to next open slot">
              <span class="elz-cipher-sym">${k.sym}</span>
              <span class="elz-cipher-let">= ${k.let}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  function markZoneFound(zone, roomStep) {
    if (!zone) return;
    if (!state.foundZones.has(zone.id)) {
      state.foundZones.add(zone.id);
      audio.lockClick();

      const auraEl = shellEl?.querySelector(`[data-elz-aura="${zone.id}"]`);
      if (auraEl) auraEl.remove();

      if (zone.unlocksNulls && !state.r4NullsRevealed) {
        state.r4NullsRevealed = true;
        const keyWrap = shellEl?.querySelector('#elz-r4-cipher-key-wrap');
        if (keyWrap) keyWrap.innerHTML = renderRoom4CipherKeyInnerHTML();
      }

      const roomSources = getSourcesForRoom(roomStep);
      const stripEl = shellEl?.querySelector(`[data-elz-logged-strip="${roomStep}"]`);
      if (stripEl && roomSources.length) {
        stripEl.innerHTML = renderLoggedTranslationsInnerHTML(roomSources);
      }

      const deskHeadBtn = shellEl?.querySelector(`[data-elz-shimmer="${roomStep}"]`);
      if (deskHeadBtn && roomSources.flatMap((s) => s.zones).every((z) => state.foundZones.has(z.id))) {
        deskHeadBtn.outerHTML = `<span style="font-size:0.68rem;font-weight:900;color:#6ee7b7;">✓ All Visual Clues Logged</span>`;
      }
      persistState();
    }
  }

  function findMatchingZone(srcObj, pctX, pctY) {
    if (!srcObj?.zones) return null;
    for (const z of srcObj.zones) {
      const dist = Math.hypot(pctX - z.x, pctY - z.y);
      if (dist <= (z.radiusPct || 16) || (typeof z.customHit === 'function' && z.customHit(pctX, pctY))) {
        return z;
      }
    }
    return null;
  }

  function updateLoupeAtPct(canvasEl, pctX, pctY) {
    if (!canvasEl || !shellEl) return;
    const loupeId = canvasEl.getAttribute('data-elz-loupe-canvas');
    const srcObj = getSourceByLoupeId(loupeId);
    const lens = canvasEl.querySelector('[data-elz-loupe-lens]');
    const outerEl = canvasEl.closest('[data-elz-stage-outer]');
    const popupEl = outerEl?.querySelector(`[data-elz-popup="${loupeId}"]`);
    if (!lens || !outerEl || !srcObj) return;

    const cRect = canvasEl.getBoundingClientRect();
    const oRect = outerEl.getBoundingClientRect();
    if (!cRect.width || !cRect.height || !oRect.width || !oRect.height) return;

    const zoom = 2.4;
    const lensRadius = (lens.offsetWidth || 138) / 2;
    const lensPad = lensRadius + 6;
    const x = (pctX / 100) * cRect.width;
    const y = (pctY / 100) * cRect.height;

    const minLX = oRect.left + lensPad - cRect.left;
    const maxLX = oRect.right - lensPad - cRect.left;
    const minLY = oRect.top + lensPad - cRect.top;
    const maxLY = oRect.bottom - lensPad - cRect.top;

    let lensX =
      minLX <= maxLX
        ? Math.max(minLX, Math.min(maxLX, x))
        : oRect.left + oRect.width / 2 - cRect.left;
    let lensY =
      minLY <= maxLY
        ? Math.max(minLY, Math.min(maxLY, y))
        : oRect.top + oRect.height / 2 - cRect.top;

    lens.style.left = `${Math.round(lensX)}px`;
    lens.style.top = `${Math.round(lensY)}px`;
    lens.style.backgroundSize = `${cRect.width * zoom}px ${cRect.height * zoom}px`;
    lens.style.backgroundPosition = `${-x * zoom + lensRadius}px ${-y * zoom + lensRadius}px`;
    canvasEl.classList.add('is-zooming');

    const hitZone = findMatchingZone(srcObj, pctX, pctY);
    lens.classList.toggle('is-zone-hit', Boolean(hitZone));

    if (hitZone) {
      markZoneFound(hitZone, state.step);

      if (popupEl) {
        const kickerEl = popupEl.querySelector(`[data-elz-popup-kicker="${loupeId}"]`);
        const bodyEl = popupEl.querySelector(`[data-elz-popup-body="${loupeId}"]`);
        if (kickerEl) kickerEl.textContent = hitZone.sourceHeader || 'ARCHIVE DETAIL';
        if (bodyEl) bodyEl.textContent = hitZone.englishTranslation;

        popupEl.classList.add('is-visible');

        const pW = popupEl.offsetWidth || 220;
        const pH = popupEl.offsetHeight || 74;
        const lensOuterX = cRect.left - oRect.left + lensX;
        const lensOuterY = cRect.top - oRect.top + lensY;
        const margin = 8;

        let targetLeft = margin;
        let targetTop = margin;

        if (oRect.width >= lensRadius * 2 + pW + 28) {
          targetLeft =
            lensOuterX < oRect.width * 0.52
              ? lensOuterX + lensRadius + 12
              : lensOuterX - lensRadius - pW - 12;
          targetTop = lensOuterY - pH / 2;
        } else {
          const putPopupAtTop = lensOuterY > oRect.height * 0.52;
          targetLeft = lensOuterX - pW / 2;
          targetTop = putPopupAtTop ? margin : oRect.height - pH - margin;

          if (minLY <= maxLY) {
            if (putPopupAtTop) {
              const clearY = oRect.top + margin + pH + 8 + lensRadius - cRect.top;
              if (clearY <= maxLY && lensY < clearY) {
                lensY = clearY;
                lens.style.top = `${Math.round(lensY)}px`;
              }
            } else {
              const clearY = oRect.bottom - margin - pH - 8 - lensRadius - cRect.top;
              if (clearY >= minLY && lensY > clearY) {
                lensY = clearY;
                lens.style.top = `${Math.round(lensY)}px`;
              }
            }
          }
        }

        const clampedLeft = Math.max(margin, Math.min(Math.max(margin, oRect.width - pW - margin), targetLeft));
        const clampedTop = Math.max(margin, Math.min(Math.max(margin, oRect.height - pH - margin), targetTop));
        popupEl.style.left = `${Math.round(clampedLeft)}px`;
        popupEl.style.top = `${Math.round(clampedTop)}px`;
      }
    } else if (popupEl) {
      popupEl.classList.remove('is-visible');
    }
  }

  function hideLoupeOnCanvas(canvasEl) {
    if (!canvasEl) return;
    canvasEl.classList.remove('is-zooming');
    const lens = canvasEl.querySelector('[data-elz-loupe-lens]');
    if (lens) lens.classList.remove('is-zone-hit');
    const loupeId = canvasEl.getAttribute('data-elz-loupe-canvas');
    const outerEl = canvasEl.closest('[data-elz-stage-outer]');
    const popupEl = outerEl?.querySelector(`[data-elz-popup="${loupeId}"]`);
    if (popupEl) popupEl.classList.remove('is-visible');
  }

  /* ==========================================================================
     MULTI-SOURCE MONTAGE CINEMA HTML RENDERER
     ========================================================================== */
  function renderMontageCinemaStageHTML({
    topLeftLabel,
    topRightLabel,
    slideIndex,
    totalSlides,
    vignetteTone = 'gold',
    frames = [],
    credit = '',
    heading = '',
    narrationHTML = '',
    actionsHTML = '',
    dotAttr = 'data-cinema-dot',
    bottomRightLabel = 'British Documentary Narration • 100% Authentic Archival Plates',
    extraFooterHTML = '',
  }) {
    const vigCls =
      vignetteTone === 'crimson' ? 'is-crimson' : vignetteTone === 'emerald' ? 'is-emerald' : '';
    const safeFrameIdx = Math.max(0, Math.min(frames.length - 1, state.montageFrameIdx));
    const activeFrame = frames[safeFrameIdx] || frames[0] || {};

    return `
      <div class="hh-er-prologue-stage">
        <div class="hh-er-letterbox-bar">
          <span>${topLeftLabel}</span>
          <span>${topRightLabel}</span>
        </div>

        <div class="hh-er-cinema-canvas">
          <div class="hh-er-cinema-bg-blur" data-montage-bg-blur="1" style="background-image:url('${activeFrame.img || ''}')" aria-hidden="true"></div>
          <div class="hh-er-cinema-vignette ${vigCls}" aria-hidden="true"></div>
          <div class="hh-er-cinema-embers" aria-hidden="true"></div>

          <div class="hh-er-cinema-plate-box elz-montage-box">
            <div class="elz-montage-viewport">
              ${frames
                .map(
                  (f, idx) => `
                <img src="${f.img}"
                     alt="${f.alt}"
                     data-montage-frame-img="${idx}"
                     class="elz-montage-frame-img cam-${idx % 3} ${idx === safeFrameIdx ? 'is-active-frame' : ''}" />
              `,
                )
                .join('')}
            </div>

            <div class="elz-montage-subpills" role="tablist" aria-label="Historical sources in this scene">
              ${frames
                .map(
                  (f, idx) => `
                <button type="button"
                        class="elz-montage-pill ${idx === safeFrameIdx ? 'is-active' : ''}"
                        data-montage-frame-pill="${idx}">
                  ${f.pillLabel}
                </button>
              `,
                )
                .join('')}
            </div>

            <div class="hh-er-cinema-caption" data-montage-caption="1">${activeFrame.caption || ''}</div>
          </div>

          <div class="hh-er-cinema-copy">
            ${credit ? `<div class="hh-er-cinema-credit">${credit}</div>` : ''}
            <h2 class="hh-er-cinema-heading">${heading}</h2>
            <div class="hh-er-cinema-narration">${narrationHTML}</div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px;">
              ${actionsHTML}
            </div>
          </div>
        </div>

        <div class="hh-er-letterbox-bar is-bottom">
          <div class="hh-er-cinema-dots">
            ${Array.from(
              { length: totalSlides },
              (_, i) =>
                `<button type="button" class="hh-er-cinema-dot ${i === slideIndex ? 'is-active' : ''}" ${dotAttr}="${i}" aria-label="Cinema Scene ${i + 1}"></button>`,
            ).join('')}
          </div>
          <span style="color:#94a3b8;font-size:0.68rem;">${bottomRightLabel}</span>
        </div>
        ${extraFooterHTML}
      </div>
    `;
  }

  /* ==========================================================================
     TOP BAR, TRAIL STRIP, COVER, PROLOGUE & ROOMS 1–5 RENDERERS
     ========================================================================== */
  function renderTopBarHTML() {
    const showReplayVo = state.step === 'prologue' || (state.step === 'room5' && state.r5Beat <= 2);
    const fsCls = state.isFullscreen;
    const snap = softTimer.getSnapshot();
    const bdaActive = Boolean(shellEl?.classList.contains('hh-er-bda-mode'));
    const focusActive = Boolean(shellEl?.classList.contains('hh-er-line-focus'));

    const eraTag =
      state.stageMode === 'ks3' ? 'KS3 • TUDORS 1568–1587' : 'GCSE • ELIZABETH 1568–1587';

    return `
      ${renderEscapeBrandBarHTML({
        eraTag,
        seriesLabel: 'Official Escape Room',
        locksCracked: countLocksCracked(),
        totalLocks: 4,
        a11yControlsHTML: renderEscapeA11yToolbarHTML({
          bdaMode: bdaActive,
          lineFocus: focusActive,
          timerHidden: snap.hidden,
          showTimerToggle: true,
        }),
        timerHTML: `<span data-hh-clock-slot="1">${renderSoftPacingClockHTML(snap, {
          allowExtraTimeToggle: false,
        })}</span>`,
      })}
      <div class="elz-topbar">
        <div class="elz-nav-pills">
          ${STEPS.map((s) => {
            const active = state.step === s.id;
            const unlocked = isStepUnlocked(s.id);
            const done =
              (s.id === 'room1' && state.r1Solved) ||
              (s.id === 'room2' && state.r2Solved) ||
              (s.id === 'room3' && state.r3Solved) ||
              (s.id === 'room4' && state.r4Solved);
            const prefix = done ? '✓ ' : !unlocked ? '🔒 ' : '';
            return `<button type="button" class="elz-step-pill ${active ? 'is-active' : ''} ${done ? 'is-done' : ''} ${!unlocked ? 'is-locked-step' : ''}" data-elz-step="${s.id}">${prefix}${s.label}</button>`;
          }).join('')}
        </div>
        <div class="elz-controls">
          ${
            showReplayVo
              ? `<button type="button" class="elz-ctrl-btn" id="elz-replay-vo-top" data-elz-replay-vo="1" title="Replay current documentary scene audio">🔊 Replay VO</button>`
              : ''
          }
          <button type="button" class="elz-ctrl-btn" id="elz-mute-btn">${state.muted ? '🔇 Muted' : '🔊 Audio'}</button>
          <button type="button" class="elz-ctrl-btn" id="elz-topbar-restart-btn" title="Restart investigation">↺ Restart</button>
          ${ctx.onCloseModal ? `<button type="button" class="elz-ctrl-btn" id="elz-fs-btn">${fsCls ? '⤢ Exit' : '⛶ Full'}</button>` : ''}
          ${ctx.onCloseModal ? `<button type="button" class="elz-ctrl-btn" id="elz-close-btn">✕ Close</button>` : ''}
        </div>
      </div>
      ${
        state.gateToast
          ? `
        <div class="elz-gate-toast" role="alert">
          <span>${state.gateToast}</span>
          <button type="button" class="elz-ctrl-btn" id="elz-dismiss-toast">Got it</button>
        </div>
      `
          : ''
      }
    `;
  }

  function renderEscapeTrailStripHTML() {
    const nodes = [
      { step: 'room1', year: '1568 • File #1', name: 'Lochleven Island', sub: '3-Bolt evidence & York Inquiry', done: state.r1Solved },
      { step: 'room2', year: '1569–71 • File #2', name: 'Catholic Plots', sub: 'Causal-chain & chronology check', done: state.r2Solved },
      { step: 'room3', year: '1583–84 • File #3', name: 'Throckmorton Plot', sub: 'Saxton Latin map & forgery', done: state.r3Solved },
      { step: 'room4', year: 'July 1586 • File #4', name: 'Babington Cipher', sub: 'Nullos decoder & AO3 audit', done: state.r4Solved },
      { step: 'room5', year: '1587–1603 • Report', name: 'Fotheringhay & Debrief', sub: 'Unlocks after File #4', done: state.r5TrapSlammed },
    ];
    return `
      <div class="elz-trail-strip" aria-label="Mary Queen of Scots Investigation Trail">
        ${nodes
          .map((n) => {
            const unlocked = isStepUnlocked(n.step);
            return `
              <button type="button" class="elz-trail-node ${n.done ? 'is-unlocked' : ''} ${!unlocked ? 'is-locked-node' : ''}" data-elz-step="${n.step}">
                <span class="elz-trail-year">${n.done ? '🔓 ' : '🔒 '}${n.year}</span>
                <span class="elz-trail-name">${n.name}</span>
                <span class="elz-trail-sub">${n.sub}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    `;
  }

  function renderCoverHTML() {
    const isKs3 = state.stageMode === 'ks3';
    return `
      <div class="elz-cover-wrap">
        <div class="elz-cover-grid">
          <div class="elz-plate-frame">
            <img src="/images/upgraded/gcse-med-eee/eee_mary_queen_of_scots_hilliard.jpg"
                 alt="Portrait of Mary, Queen of Scots wearing black velvet and a golden crucifix"
                 class="elz-archival-img" />
            <div class="elz-plate-caption">
              🏛️ Authentic Tudor Archive • Mary, Queen of Scots (Sheffield Portrait Type, c. 1578) — held in English custody for nineteen years.
            </div>
          </div>

          <div class="elz-cover-info">
            <div>
              ${renderEscapeCoverSealHTML('HISTORYSTEP • OFFICIAL ESCAPE ROOM')}
              <div class="elz-kicker">🎬 ARCHIVAL INVESTIGATION • ELIZABETH I &amp; MARY, QUEEN OF SCOTS</div>
              <h2 class="elz-title">THE CIPHER OF FOTHERINGHAY</h2>
              <p class="elz-sub">
                Step in as a <strong>Privy Council Archival Investigator (1568–1587)</strong>. Use your magnifying glass across real Tudor portraits, Latin maps, and the 1586 Babington cipher to audit four surviving plot files and see how Walsingham’s evidence sealed Fotheringhay.
              </p>

              <div class="elz-mode-switch" role="group" aria-label="Choose Key Stage Difficulty">
                <button type="button"
                        class="elz-mode-btn ${isKs3 ? 'is-active' : ''}"
                        data-elz-stage-mode="ks3"
                        aria-pressed="${isKs3}">
                  KS3 Tudors (Ages 11–14)
                </button>
                <button type="button"
                        class="elz-mode-btn ${!isKs3 ? 'is-active' : ''}"
                        data-elz-stage-mode="gcse"
                        aria-pressed="${!isKs3}">
                  GCSE Elizabeth (AO1–AO4)
                </button>
              </div>
            </div>

            <div class="elz-how-strip" aria-label="Investigation Overview">
              <div class="elz-how-step">
                <strong>1. Inspect Real Sources</strong>
                <span>Move your magnifying glass over portraits, maps, and ciphers—or open plain-text notes and Read Aloud.</span>
              </div>
              <div class="elz-how-step">
                <strong>2. Test Historical Links</strong>
                <span>Solve chronology, map, forgery, and source-utility tasks with zero-penalty Archivist hints if stuck.</span>
              </div>
              <div class="elz-how-step">
                <strong>3. File Final Report</strong>
                <span>Watch the 3-scene historical finale and complete your 4-step Historian’s Self-Debrief.</span>
              </div>
            </div>

            <div class="elz-cta-stack">
              <button type="button" class="elz-primary-cta" id="elz-start-cinema-btn">
                🎬 WATCH VOICED DOCUMENTARY OPENING &amp; START FILE 1
              </button>
              <button type="button" class="elz-secondary-cta" id="elz-skip-to-r1-btn">
                ⚡ Skip Opening Briefing → Start Evidence File 1 (Lochleven, 1568)
              </button>
            </div>
          </div>
        </div>
        ${renderEscapeTrailStripHTML()}
      </div>
    `;
  }

  function renderPrologueHTML() {
    const slide = PROLOGUE_SLIDES[state.prologueIdx] || PROLOGUE_SLIDES[0];
    const isLast = state.prologueIdx >= PROLOGUE_SLIDES.length - 1;
    return renderMontageCinemaStageHTML({
      topLeftLabel: 'HISTORYSTEP • TUDOR ARCHIVE CINEMA',
      topRightLabel: `SCENE ${state.prologueIdx + 1} OF ${PROLOGUE_SLIDES.length} • 🎙️ STUDIO VOICEOVER`,
      slideIndex: state.prologueIdx,
      totalSlides: PROLOGUE_SLIDES.length,
      vignetteTone: 'gold',
      frames: slide.frames,
      credit: slide.credit,
      heading: slide.heading,
      narrationHTML: `<p style="margin:0;">${slide.narration}</p>`,
      actionsHTML: `
        ${
          !isLast
            ? `<button type="button" class="elz-primary-cta" style="width:auto;padding:10px 20px;" id="elz-prologue-next">Next Scene →</button>`
            : `<button type="button" class="elz-primary-cta" style="width:auto;padding:11px 22px;" data-elz-step="room1">🗝️ OPEN FILE 1: LOCHLEVEN ISLAND →</button>`
        }
        <button type="button" class="elz-secondary-cta" style="width:auto;padding:10px 14px;" data-elz-replay-vo="1">🔊 Replay Voiceover</button>
        ${
          !isLast
            ? `<button type="button" class="elz-secondary-cta" style="width:auto;padding:10px 14px;" data-elz-step="room1">Skip Opening →</button>`
            : ''
        }
      `,
      dotAttr: 'data-prologue-idx',
      extraFooterHTML: renderEscapeTrailStripHTML(),
    });
  }

  /* ==========================================================================
     ROOM 1: LOCHLEVEN ISLAND EVIDENCE (2 MAY 1568)
     ========================================================================== */
  function renderRoom1HTML() {
    const cooling = cooldown.isCoolingDown();
    return `
      <div class="elz-room-wrap">
        <div class="elz-room-grid">
          ${renderVisualDeskHTML('room1', ROOM1_SOURCES)}

          <div class="elz-puzzle-card">
            <div class="elz-puzzle-stack">
              <div class="elz-room-header">
                <div>
                  <div class="elz-room-kicker">FILE 1 OF 4 • 2 MAY 1568 • SPATIAL &amp; SOURCE DEDUCTION</div>
                  <h3 class="elz-room-title">Lochleven Castle &amp; The York Inquiry</h3>
                </div>
                <span class="elz-pill">${state.r1Solved ? '🔓 VERIFIED' : '🔒 SEALED'}</span>
              </div>

              ${renderTaskDirectiveBannerHTML({
                whatToDo:
                  'Inspect both Lochleven sources on the left and the archival extract below, then reconstruct the three verified facts of Mary’s May 1568 escape.',
                solved: state.r1Solved,
              })}

              ${renderChamberExtractCardHTML('room1')}

              ${
                !state.r1Solved
                  ? `
                <div class="elz-bolt-vault">
                  ${ROOM1_BOLTS.map(
                    (bolt) => `
                    <div class="elz-bolt-row">
                      <span class="elz-bolt-label">${bolt.label}</span>
                      <div class="elz-bolt-options">
                        ${bolt.options
                          .map((opt) => {
                            const selected = state.r1Bolts[bolt.idx] === opt;
                            return `
                              <button type="button"
                                      class="elz-bolt-btn ${selected ? 'is-selected' : ''}"
                                      data-r1-bolt="${bolt.idx}"
                                      data-r1-val="${opt}">
                                ${selected ? '✓ ' : ''}${opt}
                              </button>
                            `;
                          })
                          .join('')}
                      </div>
                    </div>
                  `,
                  ).join('')}
                  <button type="button"
                          class="elz-primary-cta"
                          style="margin-top:4px;padding:11px 14px;font-size:0.9rem;"
                          id="elz-r1-test-btn"
                          data-elz-submit="1"
                          ${cooling ? 'disabled' : ''}>
                    🗝️ VERIFY LOCHLEVEN EVIDENCE &amp; UNLOCK FILE 2
                  </button>
                </div>
              `
                  : `
                <div class="elz-solved-summary-chip">
                  ✅ File 1 Verified: 7:00 PM Supper • Page Willie Douglas • West Pier Skiff
                </div>
                <div class="elz-story-box" style="border-left-color:#34d399;">
                  <strong>📂 Exhibit I Unlocked — 1568 Silver Casket Letters Custody Trap:</strong> Expecting Elizabeth’s help in England, Mary was instead placed under guard. At the <strong>York Inquiry (Oct 1568)</strong>, Scottish lords produced the <strong>Silver Casket Letters</strong> accusing Mary of plotting Darnley’s murder—giving Elizabeth a justification to keep her prisoner without trial.
                </div>
                ${renderElzDoorPushHTML('room1')}
              `
              }

              ${renderChamberScaffoldingHTML('room1', state.r1Solved)}
            </div>

            ${
              state.r1Feedback && (state.r1Solved || !cooldown.isCoolingDown())
                ? `<div class="elz-feedback-banner ${state.r1FeedbackType === 'ok' ? 'is-success' : 'is-error'}">${state.r1Feedback}</div>`
                : ''
            }
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({ items: getHistoricalCaseFileItems() })}
      </div>
    `;
  }

  /* ==========================================================================
     ROOM 2: CAUSAL-CHAIN & CHRONOLOGY DEPENDENCY BUILDER (1569–1571)
     ========================================================================== */
  function renderRoom2HTML() {
    const cooling = cooldown.isCoolingDown();

    return `
      <div class="elz-room-wrap">
        <div class="elz-room-grid">
          ${renderVisualDeskHTML('room2', ROOM2_SOURCES)}

          <div class="elz-puzzle-card">
            <div class="elz-puzzle-stack">
              <div class="elz-room-header">
                <div>
                  <div class="elz-room-kicker">FILE 2 OF 4 • 1569–1571 • CAUSAL-CHAIN BUILDER</div>
                  <h3 class="elz-room-title">Northern Earls, Papal Bull &amp; Ridolfi</h3>
                </div>
                <span class="elz-pill">${state.r2Solved ? '🔓 VERIFIED' : '🔒 SEALED'}</span>
              </div>

              ${renderTaskDirectiveBannerHTML({
                whatToDo:
                  'Check Pope Pius V’s papacy dates (MDLXVI–MDLXXII: 1566–1572) and read the Northern Earls & Ridolfi notes, then match EACH event to BOTH its exact year and its causal role.',
                solved: state.r2Solved,
              })}

              ${renderChamberExtractCardHTML('room2')}

              <div class="elz-causal-list">
                ${ROOM2_CAUSAL_EVENTS.map((ev) => {
                  const sel = state.r2Causal[ev.id] || { year: '', role: '' };
                  return `
                    <div class="elz-causal-row ${state.r2Solved ? 'is-verified' : ''}">
                      <div class="elz-causal-head">
                        <strong>${ev.title}</strong>
                        <span>${ev.sub}</span>
                      </div>
                      <div class="elz-causal-sub-label">1. Select Verified Year:</div>
                      <div class="elz-causal-pills">
                        ${ROOM2_YEARS.map(
                          (yr) => `
                          <button type="button"
                                  class="elz-causal-btn ${sel.year === yr ? 'is-selected' : ''}"
                                  data-r2-event="${ev.id}"
                                  data-r2-year="${yr}"
                                  ${state.r2Solved ? 'disabled' : ''}>
                            ${sel.year === yr ? '✓ ' : ''}${yr}
                          </button>
                        `,
                        ).join('')}
                      </div>
                      <div class="elz-causal-sub-label">2. Select Causal Role:</div>
                      <div class="elz-causal-role-col">
                        ${ROOM2_ROLES.map(
                          (rl) => `
                          <button type="button"
                                  class="elz-causal-role-btn ${sel.role === rl.id ? 'is-selected' : ''}"
                                  data-r2-event="${ev.id}"
                                  data-r2-role="${rl.id}"
                                  ${state.r2Solved ? 'disabled' : ''}>
                            ${sel.role === rl.id ? '✓ ' : ''}${rl.label}
                          </button>
                        `,
                        ).join('')}
                      </div>
                    </div>
                  `;
                }).join('')}

                ${
                  !state.r2Solved
                    ? `<button type="button"
                               class="elz-primary-cta"
                               style="padding:10px 14px;font-size:0.9rem;"
                               id="elz-r2-test-btn"
                               data-elz-submit="1"
                               ${cooling ? 'disabled' : ''}>
                        🔑 VERIFY CAUSAL CHAIN &amp; CHRONOLOGY
                      </button>`
                    : ''
                }
              </div>

              ${
                state.r2Solved
                  ? `
                <div class="elz-story-box" style="border-left-color:#34d399;">
                  <strong>📂 Exhibit II Unlocked:</strong> After seizing Ridolfi’s 1571 Spanish invasion cipher, Parliament demanded executions. Elizabeth signed the Duke of Norfolk’s death warrant (1572)—yet still refused to execute an anointed cousin queen.
                </div>
                ${renderElzDoorPushHTML('room2')}
              `
                  : ''
              }

              ${renderChamberScaffoldingHTML('room2', state.r2Solved)}
            </div>

            ${
              state.r2Feedback && state.r2Solved
                ? `<div class="elz-feedback-banner is-success">${state.r2Feedback}</div>`
                : ''
            }
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({ items: getHistoricalCaseFileItems() })}
      </div>
    `;
  }

  /* ==========================================================================
     ROOM 3: THROCKMORTON CARTOGRAPHIC DEDUCTION & FORGERY REDACTOR (1583–1584)
     ========================================================================== */
  function renderRoom3HTML() {
    const cooling = cooldown.isCoolingDown();
    const coasts = [
      { id: 'sussex', label: 'Sussex South Coast' },
      { id: 'welsh', label: 'Welsh West Coast' },
      { id: 'yorkshire', label: 'Yorkshire North' },
    ];

    return `
      <div class="elz-room-wrap">
        <div class="elz-room-grid">
          ${renderVisualDeskHTML('room3', ROOM3_SOURCES)}

          <div class="elz-puzzle-card">
            <div class="elz-puzzle-stack">
              <div class="elz-room-header">
                <div>
                  <div class="elz-room-kicker">FILE 3 OF 4 • 1583–1584 • CARTOGRAPHY &amp; FORGERY AUDIT</div>
                  <h3 class="elz-room-title">Throckmorton &amp; Saxton’s 1579 Map</h3>
                </div>
                <span class="elz-pill">${state.r3Solved ? '🔓 VERIFIED' : '🔒 SEALED'}</span>
              </div>

              ${renderTaskDirectiveBannerHTML({
                whatToDo:
                  'Translate the Latin names on Saxton’s 1579 Map to pick the planned French landing coast, select the 1 planted forgery slip, and verify both together.',
                solved: state.r3Solved,
              })}

              ${renderChamberExtractCardHTML('room3')}

              ${
                !state.r3Solved
                  ? `
                <div>
                  <div class="elz-section-label">1. According to Saxton’s 1579 map, which English coast lies closest to France’s invasion army?</div>
                  <div class="elz-bolt-options">
                    ${coasts
                      .map((c) => {
                        const isPicked = state.r3CoastAnswer === c.id;
                        return `
                          <button type="button"
                                  class="elz-bolt-btn ${isPicked ? 'is-selected' : ''}"
                                  data-r3-coast="${c.id}">
                            ${isPicked ? '✓ ' : '⚓ '}${c.label}
                          </button>
                        `;
                      })
                      .join('')}
                  </div>
                </div>

                <div>
                  <div class="elz-section-label">2. Select the 1 Planted Forgery in Throckmorton’s Trunk:</div>
                  <div style="display:flex;flex-direction:column;gap:6px;">
                    ${ROOM3_DISPATCH_SLIPS.map((s) => {
                      const isPicked = state.r3PickedSlip === s.id;
                      return `
                        <button type="button"
                                class="elz-option-btn ${isPicked ? 'is-selected-choice' : ''}"
                                data-r3-slip="${s.id}">
                          <span style="font-size:0.72rem;font-weight:900;color:#fbbf24;white-space:nowrap;">${isPicked ? '✓ ' : ''}${s.label}</span>
                          <span>${s.text}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>

                <button type="button"
                        class="elz-primary-cta"
                        style="padding:10px 14px;font-size:0.9rem;"
                        id="elz-r3-test-btn"
                        data-elz-submit="1"
                        ${cooling ? 'disabled' : ''}>
                  🗺️ VERIFY MAP COAST &amp; REDACT FORGERY
                </button>
              `
                  : `
                <div class="elz-solved-summary-chip">
                  ✅ File 3 Verified: Sussex South Coast (facing Galliae Pars / France) &amp; Slip C Forgery Redacted
                </div>
                <div class="elz-story-box" style="border-left-color:#34d399;">
                  <strong>📂 Exhibit III Unlocked — The 1584 Bond of Association:</strong> Alarmed by Throckmorton’s Sussex harbour lists and Spanish Ambassador Mendoza’s funding, Parliament passed a decisive legal trap: <strong>Mary could now be executed if ANY plot threatened Elizabeth’s life.</strong>
                </div>
                ${renderElzDoorPushHTML('room3')}
              `
              }

              ${renderChamberScaffoldingHTML('room3', state.r3Solved)}
            </div>

            ${
              state.r3Feedback && state.r3Solved
                ? `<div class="elz-feedback-banner is-success">${state.r3Feedback}</div>`
                : ''
            }
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({ items: getHistoricalCaseFileItems() })}
      </div>
    `;
  }

  /* ==========================================================================
     ROOM 4: BABINGTON TOKEN-SLOT CIPHER & COMPOUND AO3 PROVENANCE AUDIT
     ========================================================================== */
  function renderRoom4HTML() {
    const cooling = cooldown.isCoolingDown();
    const nullsCrossedCount = [1, 5].filter((idx) => state.r4CrossedIndices.has(idx)).length;

    return `
      <div class="elz-room-wrap">
        <div class="elz-room-grid">
          ${renderVisualDeskHTML('room4', ROOM4_SOURCES)}

          <div class="elz-puzzle-card">
            <div class="elz-puzzle-stack">
              <div class="elz-room-header">
                <div>
                  <div class="elz-room-kicker">FILE 4 OF 4 • JULY 1586 • CIPHER &amp; PROVENANCE AUDIT</div>
                  <h3 class="elz-room-title">The Babington Beer-Barrel Cipher</h3>
                </div>
                <span class="elz-pill">${state.r4Solved ? '🔓 VERIFIED' : '🔒 SEALED'}</span>
              </div>

              ${renderTaskDirectiveBannerHTML({
                whatToDo:
                  'Inspect the middle "Nullos" line on SP 12/193, cross out the 2 fake trap symbols, tap the Cipher Key tokens to fill slots #1–#6, and complete the legal & source-utility audit.',
                solved: state.r4Solved,
              })}

              ${renderChamberExtractCardHTML('room4')}

              ${
                !state.r4CipherUnlocked
                  ? `
                <div>
                  <div class="elz-section-label">
                    🍺 8-Symbol Beer-Barrel Strip — Tap the 2 Fake Trap Symbols to Cross Them Out (${nullsCrossedCount}/2):
                  </div>
                  <div class="elz-intercept-strip">
                    ${INTERCEPTED_BARREL_STREAM.map((item) => {
                      const crossed = state.r4CrossedIndices.has(item.idx);
                      const subTag = crossed ? '✗ FAKE' : nullsCrossedCount === 2 && item.realSlot ? `#${item.realSlot}` : 'tap';
                      return `
                        <button type="button"
                                class="elz-barrel-sym-btn ${crossed ? 'is-crossed-null' : ''}"
                                data-r4-barrel-idx="${item.idx}"
                                title="${crossed ? 'Crossed out as fake Nullo' : 'Tap if this symbol is a fake trap'}">
                          <span class="elz-barrel-sym-glyph">${item.sym}</span>
                          <span class="elz-barrel-sym-tag">${subTag}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>

                <div id="elz-r4-cipher-key-wrap">
                  ${renderRoom4CipherKeyInnerHTML()}
                </div>

                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;gap:6px;flex-wrap:wrap;">
                    <span style="font-size:0.75rem;font-weight:800;color:#cbd5e1;">Decoded Token Slots (#1 → #6 — tap a filled slot to clear it):</span>
                    <button type="button" class="elz-ctrl-btn" id="elz-r4-clear-slots">⌫ Clear All</button>
                  </div>
                  <div class="elz-cipher-slots">
                    ${[0, 1, 2, 3, 4, 5]
                      .map((idx) => {
                        const val = state.r4Inputs[idx] || '';
                        return `
                          <div class="elz-cipher-slot">
                            <span style="font-size:0.66rem;color:#fbbf24;font-weight:900;">#${idx + 1}</span>
                            <button type="button"
                                    class="elz-cipher-slot-btn ${val ? 'is-filled' : ''}"
                                    data-r4-clear-slot="${idx}"
                                    aria-label="Decoded letter slot ${idx + 1}: ${val || 'empty'}">
                              ${val || '—'}
                            </button>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                  <button type="button"
                          class="elz-primary-cta"
                          style="margin-top:8px;padding:10px 14px;font-size:0.89rem;"
                          id="elz-r4-decode-btn"
                          data-elz-submit="1"
                          ${cooling ? 'disabled' : ''}>
                    🔓 DECODE BEER-BARREL CIPHER
                  </button>
                </div>
              `
                  : `
                <div class="elz-solved-summary-chip">
                  ✅ Cipher Cracked: Crossed out † &amp; ¤ (“Nullos”) → <strong>“S · I · X · M · E · N”</strong> (Six assassins pledged to kill Elizabeth)
                </div>

                ${
                  !state.r4Solved
                    ? `
                  <div class="elz-audit-compound">
                    <div class="elz-section-label">
                      1. Legal Mechanism: Why did Walsingham wait until AFTER Mary replied in writing before arresting Babington in August 1586?
                    </div>
                    <div style="display:flex;flex-direction:column;gap:6px;">
                      <button type="button" class="elz-option-btn ${state.r4WaitAnswer === 'foreign_fleet' ? 'is-selected-choice' : ''}" data-r4-wait="foreign_fleet">
                        <span>${state.r4WaitAnswer === 'foreign_fleet' ? '✓' : '⛵'}</span>
                        <span>He waited for a Spanish invasion fleet to land. Then Parliament could accuse Mary of leading a foreign attack.</span>
                      </button>
                      <button type="button" class="elz-option-btn ${state.r4WaitAnswer === 'written_proof' ? 'is-selected-choice' : ''}" data-r4-wait="written_proof">
                        <span>${state.r4WaitAnswer === 'written_proof' ? '✓' : '⚖️'}</span>
                        <span>He needed written proof that Mary backed the murder plot. That satisfied the 1585 Act for the Preservation of the Queen’s Safety (backed by the 1584 Bond of Association).</span>
                      </button>
                      <button type="button" class="elz-option-btn ${state.r4WaitAnswer === 'secret_key' ? 'is-selected-choice' : ''}" data-r4-wait="secret_key">
                        <span>${state.r4WaitAnswer === 'secret_key' ? '✓' : '🗝️'}</span>
                        <span>He paused the arrests because Mary’s cipher could not be read yet. He hoped Babington would hand over the missing key in prison.</span>
                      </button>
                    </div>

                    <div class="elz-section-label" style="margin-top:6px;">
                      2. ${state.stageMode === 'gcse' ? 'Source Utility Audit (GCSE AO3)' : 'How Useful Is This Evidence?'}: Walsingham’s team compiled SP 12/193 to prosecute Mary. Is this archive still useful to a historian?
                    </div>
                    <div style="display:flex;flex-direction:column;gap:6px;">
                      <button type="button" class="elz-option-btn ${state.r4UtilityAnswer === 'biased_useless' ? 'is-selected-choice' : ''}" data-r4-utility="biased_useless">
                        <span>${state.r4UtilityAnswer === 'biased_useless' ? '✓' : '🚫'}</span>
                        <span>Limited value. Walsingham ran the spy ring against Mary, so this file shows bias and reveals little about 1586.</span>
                      </button>
                      <button type="button" class="elz-option-btn ${state.r4UtilityAnswer === 'objective_proof' ? 'is-selected-choice' : ''}" data-r4-utility="objective_proof">
                        <span>${state.r4UtilityAnswer === 'objective_proof' ? '✓' : '📜'}</span>
                        <span>Completely fair. SP 12/193 is a real state manuscript with Babington’s signature, so every note in it is neutral fact.</span>
                      </button>
                      <button type="button" class="elz-option-btn ${state.r4UtilityAnswer === 'useful_provenance' ? 'is-selected-choice' : ''}" data-r4-utility="useful_provenance">
                        <span>${state.r4UtilityAnswer === 'useful_provenance' ? '✓' : '🔎'}</span>
                        <span>${state.stageMode === 'gcse' ? 'Very useful. It was built to prosecute Mary, so its provenance reveals how spies watched letters and what proof the council needed.' : 'Very useful. It was made to prosecute Mary, so it shows how Walsingham’s spies watched letters and what proof the council needed.'}</span>
                      </button>
                    </div>

                    <button type="button"
                            class="elz-primary-cta"
                            style="margin-top:6px;padding:10px 14px;font-size:0.9rem;"
                            id="elz-r4-audit-btn"
                            data-elz-submit="1"
                            ${cooling ? 'disabled' : ''}>
                      ⚖️ SUBMIT LEGAL &amp; SOURCE UTILITY AUDIT
                    </button>
                  </div>
                `
                    : `
                  <div style="background:rgba(6,78,59,0.55);border:1.5px solid #34d399;border-radius:10px;padding:10px 12px;font-size:0.84rem;color:#d1fae5;font-weight:700;line-height:1.45;">
                    📂 All four evidence files are verified. Mary’s coded 17 July reply inside the Chartley beer barrel gave Walsingham the legal proof needed under the 1584 Bond of Association.
                  </div>
                  ${renderElzDoorPushHTML('room4')}
                `
                }
              `
              }

              ${renderChamberScaffoldingHTML('room4', state.r4Solved)}
            </div>

            ${
              state.r4Feedback && !cooldown.isCoolingDown() && state.r4Solved
                ? `<div class="elz-feedback-banner is-success">${state.r4Feedback}</div>`
                : state.r4Feedback && state.r4FeedbackType === 'ok' && !state.r4Solved
                  ? `<div class="elz-feedback-banner is-success">${state.r4Feedback}</div>`
                  : ''
            }
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({ items: getHistoricalCaseFileItems() })}
      </div>
    `;
  }

  /* ==========================================================================
     ROOM 5: 3-SCENE DOCUMENTARY FINALE + MANDATORY 4-STEP SELF-DEBRIEF
     ========================================================================== */
  function renderRoom5FinaleHTML() {
    if (state.r5Beat === 0) {
      const sc = FINALE_MONTAGE_SCENES[0];
      return renderMontageCinemaStageHTML({
        topLeftLabel: sc.topLeftLabel,
        topRightLabel: sc.topRightLabel,
        slideIndex: 0,
        totalSlides: 3,
        vignetteTone: sc.vignetteTone,
        frames: sc.frames,
        credit: sc.credit,
        heading: sc.heading,
        narrationHTML: `
          <div class="elz-trap-banner" style="margin-bottom:8px;">
            <div style="font-size:0.75rem;font-weight:900;letter-spacing:0.12em;color:#fca5a5;">DOUBLE AGENT REVEALED • GILBERT GIFFORD</div>
          </div>
          <p style="margin:0 0 8px;">The “friendly” brewer courier <strong>Gilbert Gifford</strong> worked for Spymaster Walsingham from day one. Codebreaker <strong>Thomas Phelippes</strong> copied Mary’s 17 July reply and drew a gallows mark on the envelope.</p>
          <p style="margin:0;font-size:0.9rem;color:#fde68a;">Confronted with all four exhibits below under the <strong>1584 Bond of Association</strong>, Mary was convicted of treason—and on 1 February 1587, Elizabeth I signed her death warrant.</p>
        `,
        actionsHTML: `
          <button type="button" class="elz-primary-cta" style="width:auto;padding:11px 22px;" id="elz-r5-next-beat">
            🔔 Scene 2: Fotheringhay Hall (8 Feb 1587) →
          </button>
          <button type="button" class="elz-secondary-cta" style="width:auto;padding:10px 14px;" data-elz-replay-vo="1">🔊 Replay Voiceover</button>
        `,
        dotAttr: 'data-r5-dot',
        extraFooterHTML: renderHistoricalCaseFileHTML({
          heading: '⚖️ PROSECUTION EXHIBITS LAID ON THE FOTHERINGHAY TRIAL TABLE (OCT 1586)',
          items: getHistoricalCaseFileItems().map((it) => ({ ...it, collected: true })),
        }),
      });
    }

    if (state.r5Beat === 1) {
      const sc = FINALE_MONTAGE_SCENES[1];
      return renderMontageCinemaStageHTML({
        topLeftLabel: sc.topLeftLabel,
        topRightLabel: sc.topRightLabel,
        slideIndex: 1,
        totalSlides: 3,
        vignetteTone: sc.vignetteTone,
        frames: sc.frames,
        credit: sc.credit,
        heading: sc.heading,
        narrationHTML: `
          <p style="margin:0 0 8px;">Three hundred witnesses filled the Great Hall. When Mary’s ladies unfastened her black satin outer gown, she revealed <strong>bright crimson velvet</strong>—the colour of a Catholic martyr.</p>
          <p style="margin:0;font-size:0.93rem;color:#cbd5e1;">Outside in the courtyard (shown in the 1587 engraving), guards burned her clothing and block cloth in a fire so Catholic supporters could keep zero relics.</p>
        `,
        actionsHTML: `
          <button type="button" class="elz-primary-cta" style="width:auto;padding:11px 22px;" id="elz-r5-next-beat">
            ⛵ Scene 3: The Armada &amp; 1603 Union →
          </button>
          <button type="button" class="elz-secondary-cta" style="width:auto;padding:10px 14px;" data-elz-replay-vo="1">🔊 Replay Voiceover</button>
        `,
        dotAttr: 'data-r5-dot',
      });
    }

    if (state.r5Beat === 2) {
      const sc = FINALE_MONTAGE_SCENES[2];
      return renderMontageCinemaStageHTML({
        topLeftLabel: sc.topLeftLabel,
        topRightLabel: sc.topRightLabel,
        slideIndex: 2,
        totalSlides: 3,
        vignetteTone: sc.vignetteTone,
        frames: sc.frames,
        credit: sc.credit,
        heading: sc.heading,
        narrationHTML: `
          <p style="margin:0 0 8px;">Mary’s execution outraged Catholic Europe and gave Philip II of Spain the final spark to launch the <strong>1588 Spanish Armada</strong> against England.</p>
          <p style="margin:0;font-size:0.95rem;color:#fde68a;">Yet sixteen years later, in <strong>1603</strong>, Queen Elizabeth I died childless. Mary’s own Protestant son—<strong>King James VI of Scotland</strong>—inherited the English crown as <strong>King James I of England</strong>.</p>
        `,
        actionsHTML: `
          <button type="button" class="elz-primary-cta" style="width:auto;padding:11px 22px;" id="elz-r5-next-beat">
            📋 File Historian’s Report &amp; Self-Debrief →
          </button>
          <button type="button" class="elz-secondary-cta" style="width:auto;padding:10px 14px;" data-elz-replay-vo="1">🔊 Replay Voiceover</button>
        `,
        dotAttr: 'data-r5-dot',
      });
    }

    const telemetry = hintCtrl.getTelemetrySummary();
    const isGcse = state.stageMode !== 'ks3';

    const evidenceLocker = [
      {
        stageLabel: 'File 1 • Lochleven (1568)',
        aoTag: 'AO1 Key Features',
        substantive:
          'Mary fled Lochleven on 2 May 1568 with Willie Douglas’s help, then was held in England after the Silver Casket Letters inquiry at York.',
        disciplinary:
          'Corroborating spatial details (West Pier skiff) with witness accounts to trace why captivity lasted 19 years.',
      },
      {
        stageLabel: 'File 2 • Catholic Plots (1569–71)',
        aoTag: 'AO2 Causation',
        substantive:
          'The 1569 Northern Earls failed without Papal backing; Pope Pius V’s 1570 Papal Bull (issued during his 1566–1572 papacy) acted as a catalyst for the 1571 Ridolfi Spanish plot.',
        disciplinary:
          'Separating an early domestic rising from a turning-point catalyst and a foreign invasion conspiracy.',
      },
      {
        stageLabel: 'File 3 • Throckmorton (1583–84)',
        aoTag: 'AO1 & AO2 Consequences',
        substantive:
          'Throckmorton’s 1583 Sussex landing plans led Parliament to pass the 1584 Bond of Association and 1585 Act for the Preservation of the Queen’s Safety.',
        disciplinary:
          'Cross-referencing Saxton’s 1579 map with period chronology to detect and reject a forged claim.',
      },
      {
        stageLabel: 'File 4 • Babington Cipher (1586)',
        aoTag: 'AO3 Source Utility',
        substantive:
          'Phelippes removed fake Nullos (†, ¤) to decode SIXMEN, providing the written consent needed under the 1584 Bond and 1585 Act for the Preservation of the Queen’s Safety.',
        disciplinary:
          'Evaluating what a prosecution spy archive reveals through its provenance rather than dismissing it as biased.',
      },
    ];

    const coldTransfer = isGcse
      ? {
          type: 'typed',
          prompt:
            'Step out of the archive: In two clear sentences, explain why Walsingham’s 1586 Babington cipher dossier (SP 12/193) remains useful to a historian even though it was compiled by Mary’s political enemies.',
          sentenceStarters: [
            'Although SP 12/193 was compiled to prosecute Mary,',
            'Its provenance makes it highly useful because',
            'Anchored in the 1584 Bond of Association,',
          ],
          modelAnswer:
            'Although Walsingham’s agents compiled SP 12/193 to secure a conviction, the dossier is highly useful because its provenance reveals the exact surveillance methods and legal threshold Elizabeth’s government needed after the 1584 Bond of Association and 1585 Act for the Preservation of the Queen’s Safety. Anchored in 1586 political context, Phelippes’s cipher notes and marked gallows show how the state constructed indisputable written proof before signing Mary’s death warrant.',
          selfCheckPrompts: [
            'Did you explain what SP 12/193 is useful for because of its provenance/purpose (not merely dismiss it as biased)?',
            'Did you anchor your answer in period context (such as the 1584 Bond of Association or Elizabeth’s need for written proof)?',
          ],
        }
      : {
          type: 'rank_justify',
          prompt:
            'Step out of the archive: Which single turning point made Mary, Queen of Scots’ execution most unavoidable, and why? Choose one option and explain your choice in one clear sentence.',
          options: [
            { value: '1568 Silver Casket Letters', label: '1568 Silver Casket Letters (placed Mary in English captivity)' },
            { value: '1570 Papal Bull', label: '1570 Papal Bull (excommunicated Elizabeth and encouraged Catholic plots)' },
            { value: '1584 Bond of Association', label: '1584 Bond of Association (made Mary legally liable for any plot)' },
            { value: '1586 Babington Reply', label: '1586 Babington Reply (gave written proof of consent to murder)' },
          ],
          sentenceStarters: [
            'I chose this turning point because',
            'Without this step,',
          ],
          modelAnswer:
            'The 1584 Bond of Association (or the 1586 Babington Reply) was decisive because earlier plots like Ridolfi’s left Elizabeth unwilling to execute an anointed queen; once the 1584 law existed and Mary’s 1586 written reply was decoded, Elizabeth had both legal authority and written proof.',
          selfCheckPrompts: [
            'Did you name a clear historical cause rather than just retelling a story?',
            'Did you link your chosen turning point to what changed next (legal proof or Elizabeth’s decision)?',
          ],
        };

    const allSolved = countLocksCracked() === 4;

    return `
      <div class="elz-room-wrap">
        ${
          state.timeUpNotice && !allSolved
            ? `<div class="elz-feedback-banner is-success" role="status">
                 ⏱️ <strong>Investigation Window Complete:</strong> Your collected evidence (${countLocksCracked()}/4 files) has been sealed cleanly so you can complete your Historian’s Self-Debrief.
               </div>`
            : ''
        }

        ${renderAutomatedSelfDebriefHTML({
          title: 'Historian’s Case Report: Mary, Queen of Scots (1568–1587)',
          stageMode: state.stageMode,
          telemetry,
          evidenceLocker,
          beyondTheRoom:
            'Historians still debate whether Walsingham simply uncovered treason or actively entrapped Mary: Thomas Phelippes even added a forged postscript to Mary’s letter asking Babington to name the six conspirators—raising sharper questions about Tudor state surveillance than any simple escape story.',
          coldTransfer,
          revisionCard: {
            facts: [
              '1568: Mary escaped Lochleven Castle (2 May) and was held in England after the York Silver Casket Letters inquiry.',
              '1569–1571: Northern Earls (1569) → Pope Pius V’s Papal Bull (1570, inside his 1566–72 reign) → Ridolfi & Norfolk Plot (1571).',
              '1583–1585: Throckmorton Plot targeted Sussex from France; Parliament backed the 1584 Bond of Association with the 1585 Act for the Preservation of the Queen’s Safety.',
              '1586–1587: Babington cipher (SIXMEN) decoded by Thomas Phelippes; Mary tried in Oct 1586 and executed at Fotheringhay (8 Feb 1587).',
            ],
            disciplinaryRule:
              'Never dismiss a primary source as "useless" just because it comes from a rival or government prosecutor—interrogate its provenance to see what legal fears, methods, and priorities it reveals.',
          },
          verificationPhrase: allSolved ? VERDICT_PHRASE : '',
          verificationSlotLabel: 'OFFICIAL HISTORICAL VERDICT PHRASE',
          unitBridge: {
            unitId: state.stageMode === 'ks3' ? 'monarchy_religion_power' : 'eee',
            unitLabel:
              state.stageMode === 'ks3'
                ? 'KS3 Crown, Church & Parliament'
                : 'GCSE Early Elizabethan England',
            quizLabel: 'Play Unit Quiz',
          },
          savedResponse: state.debriefResponse,
          selectedChoice: state.debriefChoice,
          submitted: state.debriefSubmitted,
          selfChecks: state.debriefSelfChecks,
        })}

        <div class="elz-debrief-footer-actions">
          <button type="button" class="elz-secondary-cta" data-r5-dot="0">
            🎬 Watch 3-Scene Fotheringhay Documentary
          </button>
          <button type="button" class="elz-secondary-cta" id="elz-print-cert-btn">
            🖨️ Print Official Archival Investigator Certificate
          </button>
          <button type="button" class="elz-secondary-cta" id="elz-reset-replay-btn">
            ↺ Reset &amp; Replay Investigation
          </button>
        </div>
      </div>
    `;
  }

  function render() {
    if (unmounted || !stageEl.isConnected) {
      teardown();
      return;
    }
    if (!shellEl || !shellEl.isConnected) {
      stageEl.innerHTML = `<div class="elz-shell ${state.isFullscreen ? 'elz-is-fullscreen is-fullscreen' : ''}"></div>`;
      shellEl = stageEl.querySelector('.elz-shell');
      bindEvents();
      setupDisconnectObserver();
    }
    shellEl.classList.toggle('elz-is-fullscreen', state.isFullscreen);
    shellEl.classList.toggle('is-fullscreen', state.isFullscreen);

    let body = '';
    if (state.step === 'cover') body = renderCoverHTML();
    else if (state.step === 'prologue') body = renderPrologueHTML();
    else if (state.step === 'room1') body = renderRoom1HTML();
    else if (state.step === 'room2') body = renderRoom2HTML();
    else if (state.step === 'room3') body = renderRoom3HTML();
    else if (state.step === 'room4') body = renderRoom4HTML();
    else body = renderRoom5FinaleHTML();

    shellEl.innerHTML = `${renderTopBarHTML()}${body}`;
  }

  function bindEvents() {
    bindEscapeA11yDelegation(shellEl, {
      onToggleTimer: (hidden) => {
        softTimer.setHidden(hidden);
        updateDynamicSlots();
      },
    });

    bindAutomatedSelfDebrief(shellEl, {
      onSubmitColdTransfer: ({ responseText, selectedChoice }) => {
        state.debriefResponse = responseText;
        state.debriefChoice = selectedChoice;
        state.debriefSubmitted = true;
        persistState();
        render();
      },
      onToggleSelfCheck: (idx, checked) => {
        state.debriefSelfChecks[idx] = checked;
        persistState();
      },
    });

    shellEl.addEventListener(
      'toggle',
      (e) => {
        const det = e.target;
        if (det?.classList?.contains('elz-a11y-clues-details') && det.open && state.step === 'room4' && !state.r4NullsRevealed) {
          state.r4NullsRevealed = true;
          const keyWrap = shellEl.querySelector('#elz-r4-cipher-key-wrap');
          if (keyWrap) keyWrap.innerHTML = renderRoom4CipherKeyInnerHTML();
          persistState();
        }
      },
      true,
    );

    const handlePointerOnCanvas = (e) => {
      const canvasEl = e.target.closest?.('[data-elz-loupe-canvas]');
      if (!canvasEl) return;
      const rect = canvasEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const pctX = Math.max(1, Math.min(99, ((e.clientX - rect.left) / rect.width) * 100));
      const pctY = Math.max(1, Math.min(99, ((e.clientY - rect.top) / rect.height) * 100));
      updateLoupeAtPct(canvasEl, pctX, pctY);
    };

    shellEl.addEventListener('pointermove', handlePointerOnCanvas);
    shellEl.addEventListener('pointerdown', handlePointerOnCanvas);

    shellEl.addEventListener(
      'pointerleave',
      (e) => {
        const canvasEl = e.target.closest?.('[data-elz-loupe-canvas]');
        if (canvasEl && (!e.relatedTarget || !canvasEl.contains(e.relatedTarget))) {
          hideLoupeOnCanvas(canvasEl);
        }
      },
      true,
    );

    shellEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-hh-timer-extra]')) {
        softTimer.toggleExtraTime();
        updateDynamicSlots();
        return;
      }

      const hintRevealBtn = e.target.closest('[data-hh-hint-reveal]');
      if (hintRevealBtn) {
        const sId = hintRevealBtn.getAttribute('data-hh-hint-reveal');
        hintCtrl.revealNextTier(sId);
        audio.lockClick();
        persistState();
        updateDynamicSlots();
        return;
      }

      const guidedBtn = e.target.closest('[data-hh-guided-unlock]');
      if (guidedBtn) {
        const sId = guidedBtn.getAttribute('data-hh-guided-unlock');
        applyGuidedBypass(sId);
        return;
      }

      const stageModeBtn = e.target.closest('[data-elz-stage-mode]');
      if (stageModeBtn) {
        const mode = stageModeBtn.getAttribute('data-elz-stage-mode');
        if (mode === 'ks3' || mode === 'gcse') {
          state.stageMode = mode;
          audio.lockClick();
          persistState();
          render();
        }
        return;
      }

      if (e.target.closest('#elz-dismiss-toast')) {
        state.gateToast = '';
        render();
        return;
      }

      // Penalty-free 3.5s Candlelight Spotlight Shimmer
      const shimmerBtn = e.target.closest('[data-elz-shimmer]');
      if (shimmerBtn) {
        const roomKey = shimmerBtn.getAttribute('data-elz-shimmer');
        state.shimmerRoom = roomKey;
        const deskEl = shellEl.querySelector(`[data-elz-visual-desk="${roomKey}"]`);
        if (deskEl) {
          deskEl.classList.remove('is-shimmering');
          void deskEl.offsetWidth;
          deskEl.classList.add('is-shimmering');
        }
        if (shimmerTimer) clearTimeout(shimmerTimer);
        shimmerTimer = setTimeout(() => {
          shimmerTimer = null;
          state.shimmerRoom = '';
          const d = shellEl?.querySelector(`[data-elz-visual-desk="${roomKey}"]`);
          if (d) d.classList.remove('is-shimmering');
        }, 3500);
        return;
      }

      // Clicking a keyboard/a11y clue button unlocks + previews that zone cleanly
      const unlockZoneBtn = e.target.closest('[data-elz-unlock-zone]');
      if (unlockZoneBtn) {
        const zId = unlockZoneBtn.getAttribute('data-elz-unlock-zone');
        const lId = unlockZoneBtn.getAttribute('data-elz-preview-loupe');
        const srcObj = getSourceByLoupeId(lId);
        const zone = srcObj?.zones.find((z) => z.id === zId);
        if (zone) markZoneFound(zone, state.step);
      }

      const previewChip = e.target.closest('[data-elz-preview-zone]');
      if (previewChip) {
        const zId = previewChip.getAttribute('data-elz-preview-zone');
        const lId = previewChip.getAttribute('data-elz-preview-loupe');
        const srcObj = getSourceByLoupeId(lId);
        const zone = srcObj?.zones.find((z) => z.id === zId);
        const canvasEl = shellEl.querySelector(`[data-elz-loupe-canvas="${lId}"]`);
        if (zone && canvasEl) {
          updateLoupeAtPct(canvasEl, zone.x, zone.y);
        }
        return;
      }

      const mPill = e.target.closest('[data-montage-frame-pill]');
      if (mPill) {
        const idx = Number(mPill.getAttribute('data-montage-frame-pill')) || 0;
        const frames = getActiveMontageFrames();
        if (frames.length) {
          state.montageFrameIdx = idx;
          const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
          montageManualUntil = nowMs + 6000;
          applyMontageFrameToDOM(frames, idx);
        }
        return;
      }

      const stepBtn = e.target.closest('[data-elz-step]');
      if (stepBtn) {
        ambience.unlock();
        goToStep(stepBtn.getAttribute('data-elz-step'));
        return;
      }

      if (e.target.closest('#elz-reset-replay-btn') || e.target.closest('#elz-topbar-restart-btn')) {
        doorPush.clear();
        state.timeUpNotice = false;
        state.gateToast = '';
        state.prologueIdx = 0;
        state.autoPushPaused = false;
        state.xpAwarded = false;
        state.r1Bolts = ['', '', ''];
        state.r1Solved = false;
        state.r1Feedback = '';
        state.r1FeedbackType = '';
        state.r2Causal = {
          earls: { year: '', role: '' },
          bull: { year: '', role: '' },
          ridolfi: { year: '', role: '' },
        };
        state.r2Solved = false;
        state.r2Feedback = '';
        state.r2FeedbackType = '';
        state.r3CoastAnswer = null;
        state.r3PickedSlip = null;
        state.r3Solved = false;
        state.r3Feedback = '';
        state.r3FeedbackType = '';
        state.r4NullsRevealed = false;
        state.r4CrossedIndices.clear();
        state.r4Inputs = ['', '', '', '', '', ''];
        state.r4CipherUnlocked = false;
        state.r4WaitAnswer = null;
        state.r4UtilityAnswer = null;
        state.r4Solved = false;
        state.r4Feedback = '';
        state.r4FeedbackType = '';
        state.r5Beat = 0;
        state.r5TrapSlammed = false;
        state.debriefResponse = '';
        state.debriefChoice = '';
        state.debriefSubmitted = false;
        state.debriefSelfChecks = [false, false];
        state.score = 0;
        state.foundZones.clear();
        hintCtrl.reset();
        cooldown.reset();
        softTimer.pause();
        softTimer.reset();
        goToStep('cover');
        clearPersistedRoomState();
        return;
      }

      if (e.target.closest('#elz-start-cinema-btn')) {
        ambience.unlock();
        goToStep('prologue');
        return;
      }

      if (e.target.closest('#elz-skip-to-r1-btn')) {
        ambience.unlock();
        goToStep('room1');
        return;
      }

      if (e.target.closest('[data-elz-replay-vo]')) {
        if (state.step === 'prologue' || (state.step === 'room5' && state.r5Beat <= 2)) {
          startMontageClock(0);
          applyMontageFrameToDOM(getActiveMontageFrames(), 0);
        }
        audio.replayVoice();
        return;
      }

      if (e.target.closest('#elz-prologue-next')) {
        if (state.prologueIdx < PROLOGUE_SLIDES.length - 1) {
          state.prologueIdx += 1;
          state.montageFrameIdx = 0;
          audio.lockClick();
          render();
          startMontageClock(0);
          playPrologueSceneVoice(state.prologueIdx);
        }
        return;
      }

      const pDot = e.target.closest('[data-prologue-idx]');
      if (pDot) {
        state.prologueIdx = Number(pDot.getAttribute('data-prologue-idx')) || 0;
        state.montageFrameIdx = 0;
        render();
        startMontageClock(0);
        playPrologueSceneVoice(state.prologueIdx);
        return;
      }

      const r5Dot = e.target.closest('[data-r5-dot]');
      if (r5Dot) {
        state.step = 'room5';
        state.r5Beat = Number(r5Dot.getAttribute('data-r5-dot')) || 0;
        state.montageFrameIdx = 0;
        ambience.setScene(state.r5Beat <= 2 ? SCENE_BY_STEP.room5 : null);
        render();
        if (state.r5Beat <= 2) {
          startMontageClock(0);
          playFinaleBeatVoice(state.r5Beat);
        } else {
          softTimer.pause();
          audio.stopMusic();
          stopMontageTimer();
        }
        return;
      }

      if (e.target.closest('#elz-mute-btn')) {
        state.muted = !state.muted;
        audio.setMuted(state.muted);
        ambience.setMuted(state.muted);
        if (state.muted) {
          stopEscapeReadAloud();
          ambience.setDucked(false);
        } else {
          ambience.setScene(SCENE_BY_STEP[state.step] ?? null);
        }
        render();
        return;
      }

      if (e.target.closest('[data-hh-cancel-push]')) {
        doorPush.cancel();
        render();
        return;
      }

      if (e.target.closest('#elz-fs-btn')) {
        toggleFullscreen();
        return;
      }

      if (e.target.closest('#elz-close-btn')) {
        if (typeof ctx.onCloseModal === 'function') ctx.onCloseModal();
        return;
      }

      // ROOM 1: 3-BOLT EVIDENCE LOCK
      const boltBtn = e.target.closest('[data-r1-bolt]');
      if (boltBtn && !state.r1Solved) {
        const bIdx = Number(boltBtn.getAttribute('data-r1-bolt'));
        const bVal = boltBtn.getAttribute('data-r1-val');
        if (bVal) {
          state.r1Bolts[bIdx] = bVal;
          state.r1Feedback = '';
          audio.lockClick();
          persistState();
          render();
        }
        return;
      }

      if (e.target.closest('#elz-r1-test-btn') && !state.r1Solved) {
        if (cooldown.isCoolingDown()) return;
        if (state.r1Bolts.some((v) => !v)) {
          audio.lockClick();
          state.r1Feedback = 'Select one option in all three rows before verifying File 1.';
          state.r1FeedbackType = 'err';
          render();
          return;
        }
        const allRight = ROOM1_BOLTS.every((b) => state.r1Bolts[b.idx] === b.correct);
        if (allRight) {
          state.r1Solved = true;
          cooldown.reset();
          hintCtrl.markSolved('room1');
          addScore(25);
          audio.unlockChime();
          triggerElzDoorPush('room1');
          state.r1Feedback = '';
          state.r1FeedbackType = 'ok';
          persistState();
        } else {
          recordDiagnosticMistake(
            'room1',
            'Lochleven 1568 escape details (supper timing, helper, or West Pier boat)',
            'Check both Lochleven sources on the left: verify when Keeper Sir William dines, which page assists Mary in Source B, and where the rowing skiff waits.',
          );
        }
        render();
        return;
      }

      // ROOM 2: CAUSAL-CHAIN & CHRONOLOGY DEPENDENCY BUILDER
      const r2PickBtn = e.target.closest('[data-r2-event]');
      if (r2PickBtn && !state.r2Solved) {
        const evId = r2PickBtn.getAttribute('data-r2-event');
        const yr = r2PickBtn.getAttribute('data-r2-year');
        const rl = r2PickBtn.getAttribute('data-r2-role');
        if (evId && state.r2Causal[evId]) {
          if (yr) state.r2Causal[evId].year = yr;
          if (rl) state.r2Causal[evId].role = rl;
          audio.lockClick();
          persistState();
          render();
        }
        return;
      }

      if (e.target.closest('#elz-r2-test-btn') && !state.r2Solved) {
        if (cooldown.isCoolingDown()) return;
        const allPicked = ROOM2_CAUSAL_EVENTS.every(
          (ev) => state.r2Causal[ev.id]?.year && state.r2Causal[ev.id]?.role,
        );
        if (!allPicked) {
          audio.lockClick();
          state.r2Feedback = 'Select both a verified year and a causal role for all three events before checking the chain.';
          state.r2FeedbackType = 'err';
          render();
          return;
        }
        const allRight = ROOM2_CAUSAL_EVENTS.every(
          (ev) =>
            state.r2Causal[ev.id]?.year === ev.correctYear &&
            state.r2Causal[ev.id]?.role === ev.correctRole,
        );
        if (allRight) {
          state.r2Solved = true;
          cooldown.reset();
          hintCtrl.markSolved('room2');
          addScore(25);
          audio.unlockChime();
          triggerElzDoorPush('room2');
          state.r2Feedback = '';
          state.r2FeedbackType = 'ok';
          persistState();
        } else {
          recordDiagnosticMistake(
            'room2',
            'Confusing the sequence or causal role of the 1569 Earls, 1570 Papal Bull, and 1571 Ridolfi Plot',
            'Inspect Pope Pius V’s papacy dates (MDLXVI–MDLXXII = 1566–1572). Ask which rising began 1 year BEFORE the 1570 Bull, and which plot 1 year AFTER brought in Spain.',
          );
        }
        render();
        return;
      }

      // ROOM 3: CHANNEL COAST + FORGED SLIP (COMPOUND VERIFICATION)
      const coastBtn = e.target.closest('[data-r3-coast]');
      if (coastBtn && !state.r3Solved) {
        state.r3CoastAnswer = coastBtn.getAttribute('data-r3-coast');
        audio.lockClick();
        persistState();
        render();
        return;
      }

      const r3SlipBtn = e.target.closest('[data-r3-slip]');
      if (r3SlipBtn && !state.r3Solved) {
        state.r3PickedSlip = r3SlipBtn.getAttribute('data-r3-slip');
        audio.lockClick();
        persistState();
        render();
        return;
      }

      if (e.target.closest('#elz-r3-test-btn') && !state.r3Solved) {
        if (cooldown.isCoolingDown()) return;
        if (!state.r3CoastAnswer || !state.r3PickedSlip) {
          audio.lockClick();
          state.r3Feedback = 'Select both a Channel landing coast and the 1 planted forgery slip before verifying File 3.';
          state.r3FeedbackType = 'err';
          render();
          return;
        }
        if (state.r3CoastAnswer === 'sussex' && state.r3PickedSlip === 'pope_forgery') {
          state.r3Solved = true;
          cooldown.reset();
          hintCtrl.markSolved('room3');
          addScore(25);
          audio.unlockChime();
          triggerElzDoorPush('room3');
          state.r3Feedback = '';
          state.r3FeedbackType = 'ok';
          persistState();
        } else {
          const slip = ROOM3_DISPATCH_SLIPS.find((s) => s.id === state.r3PickedSlip);
          const coastHint =
            state.r3CoastAnswer !== 'sussex'
              ? 'On Saxton’s 1579 map, compare "GALLIAE PARS" (France) with "SUSSEXIA" on the south coast.'
              : '';
          const slipHint = state.r3PickedSlip !== 'pope_forgery' && slip ? slip.nudge : '';
          recordDiagnosticMistake(
            'room3',
            'Saxton 1579 Channel geography or Throckmorton forgery detection',
            [coastHint, slipHint].filter(Boolean).join(' '),
          );
        }
        render();
        return;
      }

      // ROOM 4: BABINGTON TOKEN-SLOT CIPHER + LEGAL/AO3 AUDIT
      const barrelBtn = e.target.closest('[data-r4-barrel-idx]');
      if (barrelBtn && !state.r4CipherUnlocked) {
        if (!state.r4NullsRevealed) {
          audio.lockClick();
          cooldown.trigger(
            'Inspect the middle "Nullos" line on the 1586 Cipher Sheet (or open the Keyboard Source Notes) first to unmask the 2 fake trap symbols.',
          );
          render();
          return;
        }
        const bIdx = Number(barrelBtn.getAttribute('data-r4-barrel-idx'));
        const item = INTERCEPTED_BARREL_STREAM[bIdx];
        if (!item) return;
        if (item.isNull) {
          if (state.r4CrossedIndices.has(bIdx)) {
            state.r4CrossedIndices.delete(bIdx);
          } else {
            state.r4CrossedIndices.add(bIdx);
          }
          audio.lockClick();
          const doneNulls = [1, 5].every((i) => state.r4CrossedIndices.has(i));
          state.r4Feedback = doneNulls
            ? '✅ Both fake Nullos († and ¤) crossed out! Now tap the 6 matching letters in the Cipher Key (#1 → #6).'
            : '✅ First fake symbol crossed out! Tap the second fake symbol in the strip.';
          state.r4FeedbackType = 'ok';
        } else {
          if (cooldown.isCoolingDown()) return;
          state.r4Feedback = '✗ That glyph represents a real letter! Check the Nullos line on SP 12/193 — only † and ¤ are fake traps.';
          state.r4FeedbackType = 'err';
          recordDiagnosticMistake(
            'room4',
            'Distinguishing real cipher glyphs from Nullos trap symbols',
            'That glyph represents a real letter! Check the Nullos line on SP 12/193—only † and ¤ are fake traps.',
          );
        }
        render();
        return;
      }

      const lockedKeyBtn = e.target.closest('[data-r4-key-locked]');
      if (lockedKeyBtn && !state.r4CipherUnlocked) {
        audio.lockClick();
        state.r4Feedback = 'Inspect the middle "Nullos" line on the 1586 Cipher Sheet (or open Keyboard Source Notes) first to unlock the cipher key.';
        state.r4FeedbackType = 'err';
        render();
        return;
      }

      const keyTileBtn = e.target.closest('[data-r4-key-letter]');
      if (keyTileBtn && !state.r4CipherUnlocked) {
        const ch = keyTileBtn.getAttribute('data-r4-key-letter');
        const emptyIdx = state.r4Inputs.findIndex((v) => !v);
        if (emptyIdx !== -1 && ch) {
          state.r4Inputs[emptyIdx] = ch;
          audio.lockClick();
          persistState();
          render();
        }
        return;
      }

      const clearSlotBtn = e.target.closest('[data-r4-clear-slot]');
      if (clearSlotBtn && !state.r4CipherUnlocked) {
        const slotIdx = Number(clearSlotBtn.getAttribute('data-r4-clear-slot'));
        if (slotIdx >= 0 && slotIdx < 6 && state.r4Inputs[slotIdx]) {
          state.r4Inputs[slotIdx] = '';
          audio.lockClick();
          persistState();
          render();
        }
        return;
      }

      if (e.target.closest('#elz-r4-clear-slots')) {
        state.r4Inputs = ['', '', '', '', '', ''];
        audio.lockClick();
        persistState();
        render();
        return;
      }

      if (e.target.closest('#elz-r4-decode-btn')) {
        if (cooldown.isCoolingDown()) return;
        if (!state.r4NullsRevealed) {
          audio.lockClick();
          state.r4Feedback = 'Inspect the middle "Nullos" line on the 1586 Cipher Sheet first to unmask the 2 fake trap symbols.';
          state.r4FeedbackType = 'err';
          render();
          return;
        }
        const bothNullsCrossed = [1, 5].every((i) => state.r4CrossedIndices.has(i));
        if (!bothNullsCrossed) {
          audio.lockClick();
          state.r4Feedback = 'Cross out BOTH fake trap symbols († and ¤) on the beer-barrel strip before decoding!';
          state.r4FeedbackType = 'err';
          render();
          return;
        }
        const entered = state.r4Inputs.map((c) => (c || '').trim().toUpperCase());
        const ok = CIPHER_TARGET.every((ch, i) => entered[i] === ch);
        if (ok) {
          state.r4CipherUnlocked = true;
          cooldown.reset();
          audio.unlockChime();
          state.r4Feedback = '';
          state.r4FeedbackType = 'ok';
          persistState();
        } else {
          recordDiagnosticMistake(
            'room4',
            'Decoding the 6 real symbols after removing Nullos',
            'Match the 6 remaining symbols in order (#1 → #6): ⚔ · ✦ · ☩ · ♛ · ❖ · ☾.',
          );
        }
        render();
        return;
      }

      const r4WaitBtn = e.target.closest('[data-r4-wait]');
      if (r4WaitBtn && state.r4CipherUnlocked && !state.r4Solved) {
        state.r4WaitAnswer = r4WaitBtn.getAttribute('data-r4-wait');
        audio.lockClick();
        persistState();
        render();
        return;
      }

      const r4UtilBtn = e.target.closest('[data-r4-utility]');
      if (r4UtilBtn && state.r4CipherUnlocked && !state.r4Solved) {
        state.r4UtilityAnswer = r4UtilBtn.getAttribute('data-r4-utility');
        audio.lockClick();
        persistState();
        render();
        return;
      }

      if (e.target.closest('#elz-r4-audit-btn') && state.r4CipherUnlocked && !state.r4Solved) {
        if (cooldown.isCoolingDown()) return;
        if (!state.r4WaitAnswer || !state.r4UtilityAnswer) {
          audio.lockClick();
          state.r4Feedback = 'Select an answer for both Question 1 (Legal Mechanism) and Question 2 (Source Utility Audit) before submitting.';
          state.r4FeedbackType = 'err';
          render();
          return;
        }
        if (state.r4WaitAnswer === 'written_proof' && state.r4UtilityAnswer === 'useful_provenance') {
          state.r4Solved = true;
          cooldown.reset();
          hintCtrl.markSolved('room4');
          addScore(25);
          audio.unlockChime();
          triggerElzDoorPush('room4');
          state.r4Feedback = '';
          state.r4FeedbackType = 'ok';
          persistState();
        } else {
          const msg =
            state.r4UtilityAnswer === 'biased_useless'
              ? 'Avoid dismissing a biased source: even a prosecution dossier reveals the government’s surveillance methods and legal threshold under the 1584 Bond of Association.'
              : state.r4UtilityAnswer === 'objective_proof'
                ? 'Avoid treating an original state archive as neutral fact: Walsingham’s team compiled SP 12/193 to prosecute Mary, so historians weigh its provenance rather than reading it uncritically.'
                : 'Remember File 3’s 1584 Bond of Association—Walsingham needed written consent from Mary before arresting Babington.';
          recordDiagnosticMistake('room4', '1584 Bond legal threshold or AO3 source utility misconception', msg);
        }
        render();
        return;
      }

      // ROOM 5 FINALE EVENTS
      if (e.target.closest('#elz-r5-next-beat')) {
        state.r5Beat = Math.min(3, state.r5Beat + 1);
        state.montageFrameIdx = 0;
        audio.stopVoice();
        if (state.r5Beat === 1) audio.playBellTone(110, 2.6, 0.11);
        if (state.r5Beat === 2 || state.r5Beat === 3) audio.unlockChime();
        persistState();
        render();
        if (state.r5Beat <= 2) {
          startMontageClock(0);
          playFinaleBeatVoice(state.r5Beat);
        } else {
          softTimer.pause();
          audio.stopMusic();
          ambience.setScene(null);
          stopMontageTimer();
        }
        return;
      }

      if (e.target.closest('#elz-print-cert-btn')) {
        openPrintableCertificate();
      }
    });
  }

  function setupDisconnectObserver() {
    if (disconnectObserver || typeof MutationObserver === 'undefined' || typeof document === 'undefined') return;
    disconnectObserver = new MutationObserver(() => {
      if (shellEl && !shellEl.isConnected) {
        teardown();
      }
    });
    if (document.body) {
      disconnectObserver.observe(document.body, { childList: true, subtree: true });
    }
  }

  function teardown() {
    if (unmounted) return;
    unmounted = true;
    doorPush.destroy();
    clearAuxiliaryTimers();
    stopMontageTimer();
    softTimer.destroy();
    cooldown.destroy();
    ambience.destroy();
    stopEscapeReadAloud();
    if (disconnectObserver) {
      disconnectObserver.disconnect();
      disconnectObserver = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', onEscKey);
    }
    audio.destroy();
  }

  ambience.setScene(SCENE_BY_STEP[state.step] ?? null);
  render();

  return teardown;
}
