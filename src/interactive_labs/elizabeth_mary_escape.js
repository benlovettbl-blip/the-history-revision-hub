/**
 * THE CIPHER OF FOTHERINGHAY: ESCAPE OF MARY, QUEEN OF SCOTS (1568–1587)
 * Gold Standard v4.0 — Flagship KS3 & GCSE Cinematic History Escape Room
 *
 * v4 Architecture:
 *  1. Unmarked 2.4× Tudor-to-English Translator Loupe (strictly ZERO ① ② ③ pins on images,
 *     true-aspect zoom, clamped floating English translation popups, Logged Lens Translations
 *     strip, and penalty-free 3.5s Candlelight Hint Shimmer).
 *  2. Balanced 1920×1080 Full-Screen Ergonomics (zero bottom void) + 1366×880 & 390×844 parity.
 *  3. Four Genuine Visual-Deduction Puzzles (Lochleven 3-Bolt Gate, Pius V MDLXX -> 1569/1570/1571
 *     Year Vault with zero dial giveaways, Saxton 1579 Latin Map + Forged Slip, and 1586 Babington
 *     Nullos Beer-Barrel Cipher).
 *  4. Multi-Source Cross-Fade Cinema Montages on Opening (4 scenes) & Finale (3 scenes).
 *  5. Watertight Zero-Audio-Bleed Teardown (MutationObserver + tracked timers/oscillators).
 */

import './elizabeth_mary_escape.css';
import {
  renderEscapeBrandBarHTML,
  renderEscapeCoverSealHTML,
  renderTaskDirectiveBannerHTML,
  renderHistoricalCaseFileHTML,
  renderWorkbookCodeCardHTML,
} from './escape_room_brand.js';
import { ElizabethEscapeAudio } from './elizabeth_escape_audio.js';
import { saveArcadePersonalBest } from '../arcade/arcade_audio.js';

const STEPS = [
  { id: 'cover', label: '👑 Cover' },
  { id: 'prologue', label: '🎬 Intro' },
  { id: 'room1', label: '1. Lochleven' },
  { id: 'room2', label: '2. Ridolfi' },
  { id: 'room3', label: '3. Throckmorton' },
  { id: 'room4', label: '4. Babington' },
  { id: 'room5', label: '5. Finale' },
];

/* ==========================================================================
   OPENING 4-SCENE MULTI-SOURCE CROSS-FADE MONTAGE DEFINITIONS
   ========================================================================== */
const PROLOGUE_SLIDES = [
  {
    voClip: 'prologue_1',
    credit: 'THE HISTORY REVISION HUB PRESENTS • ENGLAND, 1558',
    heading: 'A Divided Realm',
    narration:
      'In 1558, Protestant Queen Elizabeth I inherits a fractured kingdom. To Catholic Europe—and to many English nobles—she is illegitimate, and her throne sits on a knife-edge.',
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
      'In Scotland rules her cousin: Mary Stuart—granddaughter of Henry VII, devoutly Catholic, and next in line to the English throne. Driven from Scotland by Protestant lords, she is locked on an island fortress.',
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
    credit: 'THE SPYMASTER IN THE SHADOWS',
    heading: 'Sir Francis Walsingham',
    narration:
      'Elizabeth’s spymaster never sleeps. His codebreakers, double agents, and informants watch every port, every tavern, and every wax-sealed letter crossing the sea.',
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
  {
    voClip: 'prologue_4',
    credit: 'MAY 1568 • LOCHLEVEN CASTLE, SCOTLAND (SCOTTISH ROYAL VOICE)',
    heading: 'Your Escape Begins Tonight',
    narration:
      '“Tonight, you are Mary, Queen of Scots. Help me escape this island tower, navigate four dangerous Catholic plots through secret letters, and outwit Walsingham—before his net closes forever.”',
    frames: [
      {
        atSec: 0,
        pillLabel: '1. Lochleven Island',
        img: '/images/eee/kt1/banner_l4_lochleven_castle_panorama.jpg',
        alt: 'Aerial photograph of Lochleven Castle island surrounded by open water',
        caption: '🏛️ Lochleven Island (2 May 1568) • Deep loch water surrounds your stone prison tower.',
      },
      {
        atSec: 5.5,
        pillLabel: '2. Midnight Boat Escape',
        img: '/images/eee/kt1/mary_escaping_lochleven_shirreff.jpg',
        alt: 'Painting of Mary escaping Lochleven Castle onto a waiting rowing boat',
        caption: '🏛️ Escape from Lochleven (2 May 1568) • Slipping down the wooden boat plank into the night.',
      },
    ],
  },
];

/* ==========================================================================
   FINALE 3-SCENE MULTI-SOURCE CROSS-FADE MONTAGE DEFINITIONS
   ========================================================================== */
const FINALE_MONTAGE_SCENES = [
  {
    voClip: 'finale_trap',
    topLeftLabel: '⚠️ FINALE SCENE 1 OF 3 • WALSINGHAM’S TRAP SPRUNG',
    topRightLabel: 'AUGUST–OCTOBER 1586 • 🎙️ STUDIO VOICEOVER',
    vignetteTone: 'crimson',
    credit: 'CRIMSON WAX SEAL • THE DOOR SLAMS SHUT',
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
        caption: '🏛️ 1 February 1587 • Under the 1584 Bond of Association, Elizabeth I reluctantly signed Mary’s death warrant.',
      },
    ],
  },
  {
    voClip: 'finale_fotheringhay',
    topLeftLabel: 'FINALE SCENE 2 OF 3 • FOTHERINGHAY CASTLE, NORTHAMPTONSHIRE',
    topRightLabel: '8 FEBRUARY 1587 • 8:00 AM • 🎙️ STUDIO VOICEOVER',
    vignetteTone: 'crimson',
    credit: 'THE GREAT HALL • ONE OF HISTORY’S MOST FAMOUS EXECUTIONS',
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
        caption: '🏛️ 1587 Dutch Engraving • Notice top-left outdoor courtyard fire burning Mary’s clothes so Catholics kept zero relics.',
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
        caption: '🏛️ National Portrait Gallery • When Elizabeth died childless in 1603, Mary’s son became King James I of England!',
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
    imgAlt: 'Aerial view of Lochleven Castle standing on a wooded island in Loch Leven',
    caption: 'Source A • Lochleven Island (Kinross-shire)',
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
    imgAlt: 'Painting of Mary, Queen of Scots guided onto a boat plank by young Willie Douglas',
    caption: 'Source B • Escape from Lochleven (2 May 1568)',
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
    label: 'Bolt 1 • When to Strike',
    options: ['12:00 Noon Patrol', '7:00 PM Supper', 'Midnight Watch'],
    correct: '7:00 PM Supper',
  },
  {
    idx: 1,
    label: 'Bolt 2 • Inside Helper',
    options: ['Keeper Sir William', 'Page Willie Douglas', 'Armoured Guard'],
    correct: 'Page Willie Douglas',
  },
  {
    idx: 2,
    label: 'Bolt 3 • Escape Shore',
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
        englishTranslation: '📜 Latin Decoded: "PIUS V ... MDLXX" → English Year: 1570 (Papal Bull excommunicating Elizabeth)',
        chipLabel: '📜 Latin Decoded: "PIUS V ... MDLXX" → English Year: 1570 (Papal Bull excommunicating Elizabeth)',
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
    imgAlt: 'Hans Eworth portrait of Thomas Howard, 4th Duke of Norfolk holding a folded cipher dispatch',
    caption: 'Source B • Duke of Norfolk (Hans Eworth)',
    showCompass: false,
    zones: [
      {
        id: 'r2_norfolk_crest',
        x: 88,
        y: 21,
        radiusPct: 15,
        sourceHeader: 'HERALDIC SHIELD → ENGLISH',
        englishTranslation: '🛡️ Three Gold Lions: Catholic Duke of Norfolk — plotted to marry Mary',
        chipLabel: '🛡️ Three Gold Lions: Catholic Duke of Norfolk — plotted to marry Mary',
      },
      {
        id: 'r2_norfolk_letter',
        x: 85,
        y: 90,
        radiusPct: 16,
        sourceHeader: 'SECRET DISPATCH → ENGLISH',
        englishTranslation: '✉️ Italian Cipher: Banker Ridolfi’s Spanish invasion plot — sent 1 year AFTER the Pope’s Bull',
        chipLabel: '✉️ Italian Cipher: Banker Ridolfi’s Spanish invasion plot — sent 1 year AFTER the Pope’s Bull',
      },
    ],
  },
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
        sourceHeader: 'TUDOR LATIN MAP → ENGLISH',
        englishTranslation: '📜 Latin: "SUSSEXIA" → Sussex South Coast (nearest harbour route to LONDON)',
        chipLabel: '📜 Latin: "SUSSEXIA" → Sussex South Coast (nearest harbour route to LONDON)',
      },
      {
        id: 'r3_yorkshire',
        x: 53,
        y: 38,
        radiusPct: 16,
        sourceHeader: 'TUDOR LATIN MAP → ENGLISH',
        englishTranslation: '📜 Latin: "EBORACUM" → Yorkshire (300 miles north of France)',
        chipLabel: '📜 Latin: "EBORACUM" → Yorkshire (300 miles north of France)',
      },
    ],
  },
];

const ROOM3_DISPATCH_SLIPS = [
  {
    id: 'guise',
    label: 'Slip A',
    text: 'Mary’s French cousin, the Duke of Guise, is preparing to sail his Catholic army to Sussex.',
    isForgery: false,
    nudge: 'Slip A is TRUE 1583 intelligence! Check which slip contradicts Room 2’s 1570 Papal Bull.',
  },
  {
    id: 'mendoza',
    label: 'Slip B',
    text: 'Spanish Ambassador Bernardino de Mendoza is secretly funding the southern invasion landing.',
    isForgery: false,
    nudge: 'Slip B is TRUE (Elizabeth expelled Mendoza in Jan 1584)! Look at Slip C’s claim about the Pope.',
  },
  {
    id: 'pope_forgery',
    label: 'Slip C',
    text: 'In 1583 the Pope cancelled the 1570 Bull and ordered Catholics to obey Elizabeth.',
    isForgery: true,
    nudge: 'FORGERY BURNED! The Pope NEVER cancelled the 1570 Bull—he blessed the 1583 plot!',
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
        sourceHeader: 'TUDOR CURSIVE → ENGLISH',
        englishTranslation: '🪶 Tudor Cursive Transcribed: "Nullos: † and ¤" → Symbols † and ¤ are FAKE blank traps! Cross them out!',
        chipLabel: '🪶 Tudor Cursive Transcribed: "Nullos: † and ¤" → Symbols † and ¤ are FAKE blank traps! Cross them out!',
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
        englishTranslation: '🪶 Signed Confession: "Anthonie Babington — 1 Sept 1586" (arrested AFTER Mary replied in writing)',
        chipLabel: '🪶 Signed Confession: "Anthonie Babington — 1 Sept 1586" (arrested AFTER Mary replied in writing)',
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

  const audio = new ElizabethEscapeAudio(
    () => !unmounted && Boolean(stageEl.isConnected) && (!shellEl || shellEl.isConnected),
  );

  const state = {
    step: 'cover',
    isFullscreen: Boolean(ctx.autoFullscreen),
    muted: false,
    score: 0,
    mistakes: 0,
    prologueIdx: 0,
    montageFrameIdx: 0,
    gateToast: '',

    // Unmarked 2.4× Translator Loupe State (persists across renders)
    foundZones: new Set(),
    shimmerRoom: '',

    // Room 1: Lochleven 3-Bolt Iron Gate Lock
    r1Bolts: ['12:00 Noon Patrol', 'Keeper Sir William', 'North Drawbridge'],
    r1Solved: false,
    r1Feedback: '',
    r1FeedbackType: '',

    // Room 2: Pius V + Norfolk Portraits -> 3-Dial Year Vault (starts [1567, 1573, 1574])
    r2Dials: [1567, 1573, 1574],
    r2Solved: false,
    r2Feedback: '',
    r2FeedbackType: '',

    // Room 3: Saxton 1579 Latin Map + Forged Slip -> 1584 Bond of Association
    r3CoastAnswer: null,
    r3PickedSlip: null,
    r3Solved: false,
    r3Feedback: '',
    r3FeedbackType: '',

    // Room 4: 1586 Babington Nullos Cipher + 1584 Bond Legal Check
    r4NullsRevealed: false,
    r4CrossedIndices: new Set(),
    r4Inputs: ['', '', '', '', '', ''],
    r4CipherUnlocked: false,
    r4WaitAnswer: null,
    r4Solved: false,
    r4Feedback: '',
    r4FeedbackType: '',

    // Room 5: 3-Beat Voiced Cross-Fade Finale + Mastery Screen
    r5Beat: 0,
    r5TrapSlammed: false,
  };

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
        // Fallback auto-progression when muted, paused, or after narration completes (~15.5s loop)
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

  function isStepUnlocked(stepId) {
    if (stepId === 'cover' || stepId === 'prologue' || stepId === 'room1') return true;
    if (stepId === 'room2') return state.r1Solved;
    if (stepId === 'room3') return state.r2Solved;
    if (stepId === 'room4') return state.r3Solved;
    if (stepId === 'room5') return state.r4Solved;
    return true;
  }

  function requiredRoomLabelFor(stepId) {
    if (stepId === 'room2') return 'Room 1 (1568 Lochleven Escape)';
    if (stepId === 'room3') return 'Room 2 (1569–71 Conspiracy Vault)';
    if (stepId === 'room4') return 'Room 3 (1583 Throckmorton Plot)';
    if (stepId === 'room5') return 'Room 4 (1586 Babington Cipher)';
    return 'the previous chamber';
  }

  function getWalsinghamThreatPct() {
    if (state.step === 'room5') return 100;
    const base = 15 + countLocksCracked() * 16 + state.mistakes * 10;
    return Math.min(96, base);
  }

  function recordMistake() {
    state.mistakes += 1;
    audio.wrongBuzzer();
  }

  function addScore(pts) {
    state.score += pts;
    saveArcadePersonalBest('monarchy_religion_power', 'elizabeth_mary_escape', 'all', state.score);
    if (shellEl) {
      const scoreEl = shellEl.querySelector('[data-elz-score-readout]');
      if (scoreEl) scoreEl.textContent = `⭐ ${state.score} pts`;
    }
  }

  function getHistoricalCaseFileItems() {
    return [
      {
        title: 'Exhibit I • 1568 Silver Casket Letters (York)',
        lockedLabel: '1568 Custody Record',
        lockedHint: 'Escape Lochleven in Room 1 to unlock why Elizabeth held Mary captive.',
        collected: state.r1Solved,
        summary:
          'Scottish lords produced letters accusing Mary of Darnley’s murder—giving Elizabeth an excuse to hold her without trial.',
      },
      {
        title: 'Exhibit II • 1571 Ridolfi Cipher & Norfolk’s Execution',
        lockedLabel: '1571 Conspiracy Record',
        lockedHint: 'Translate Pius V’s Latin year & crack Room 2’s 3-Dial Conspiracy Vault.',
        collected: state.r2Solved,
        summary:
          'Exposed Ridolfi and Norfolk’s Spanish invasion plot. Norfolk was executed (1572), yet Elizabeth spared her cousin Mary.',
      },
      {
        title: 'Exhibit III • 1584 Bond of Association Act',
        lockedLabel: '1584 Parliamentary Trap',
        lockedHint: 'Translate Saxton’s 1579 Latin Map & burn the forgery in Room 3.',
        collected: state.r3Solved,
        summary:
          'Passed after the 1583 Throckmorton Plot: declared Mary could be executed if ANY plot threatened Elizabeth’s life.',
      },
      {
        title: 'Exhibit IV • 17 July 1586 Beer-Barrel Reply',
        lockedLabel: '1586 Chartley Cipher Proof',
        lockedHint: 'Cross out the fake Nullos in Room 4 to decode Babington’s plot.',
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

    audio.playVoice(slide.voClip, () => {
      if (unmounted || state.step !== 'prologue' || state.prologueIdx !== idx) return;
      if (idx < PROLOGUE_SLIDES.length - 1) {
        const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const waitMoreMs = Math.max(0, minSceneMs - (now - sceneStartedAt));
        prologueAdvanceTimer = setTimeout(() => {
          prologueAdvanceTimer = null;
          if (unmounted || state.step !== 'prologue' || state.prologueIdx !== idx) return;
          state.prologueIdx = idx + 1;
          state.montageFrameIdx = 0;
          render();
          startMontageClock(0);
          playPrologueSceneVoice(state.prologueIdx);
        }, waitMoreMs);
      }
    });
  }

  function playFinaleBeatVoice(beatIdx) {
    const clip = FINALE_MONTAGE_SCENES[beatIdx]?.voClip;
    if (clip) audio.playVoice(clip);
  }

  function goToStep(nextStep) {
    if (!isStepUnlocked(nextStep)) {
      audio.lockClick();
      state.gateToast = `🔒 Chamber Sealed: Crack ${requiredRoomLabelFor(nextStep)} first before advancing!`;
      render();
      return;
    }

    state.gateToast = '';
    state.shimmerRoom = '';
    clearAuxiliaryTimers();
    stopMontageTimer();
    audio.stopVoice();
    state.step = nextStep;
    state.montageFrameIdx = 0;

    if (nextStep === 'prologue') {
      state.prologueIdx = 0;
      audio.startMusic('prologue');
      render();
      startMontageClock(0);
      playPrologueSceneVoice(0);
    } else if (nextStep === 'room5') {
      state.r5Beat = 0;
      if (!state.r5TrapSlammed) {
        state.r5TrapSlammed = true;
        audio.waxSealSlam();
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
    } else if (nextStep.startsWith('room')) {
      audio.startMusic('tension');
      render();
      audio.playVoice(`${nextStep}_entry`);
    } else {
      audio.stopMusic();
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
      if (shellEl && shellEl.requestFullscreen && !document.fullscreenElement) {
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
    const rank =
      state.mistakes <= 1
        ? 'Gold Seal — Master Tudor Cryptographer'
        : 'Silver Seal — Tudor Archive Investigator';
    const win = window.open('', '_blank', 'width=860,height=640');
    if (!win) return;
    win.document.write(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>The History Revision Hub — Escape Room Certificate (Mary, Queen of Scots)</title>
  <style>
    body { font-family: Georgia, serif; background: #0f172a; color: #1e293b; padding: 28px; margin: 0; }
    .cert { max-width: 740px; margin: 0 auto; background: #fffbeb; border: 8px double #b45309; padding: 34px 40px; }
    .kicker { font-family: sans-serif; font-size: 12px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; color: #991b1b; text-align: center; }
    h1 { text-align: center; font-size: 30px; color: #0f172a; margin: 10px 0 4px; }
    .sub { text-align: center; font-style: italic; color: #475569; margin-bottom: 18px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 18px 0; font-family: sans-serif; font-size: 13px; }
    .box { background: #fef3c7; border: 1px solid #d97706; border-radius: 8px; padding: 10px 12px; }
    .code { background: #0f172a; color: #fef08a; padding: 10px; text-align: center; font-weight: bold; border-radius: 6px; margin-top: 12px; font-family: sans-serif; }
    .footer { display: flex; justify-content: space-between; margin-top: 22px; padding-top: 12px; border-top: 1px solid #cbd5e1; font-family: sans-serif; font-size: 12px; color: #475569; }
    @media print { body { background: #fff; padding: 0; } }
  </style>
</head>
<body>
  <div class="cert">
    <div class="kicker">THE HISTORY REVISION HUB • OFFICIAL HISTORY ESCAPE ROOMS</div>
    <h1>The Cipher of Fotheringhay</h1>
    <div class="sub">${rank}</div>
    <p style="text-align:center;font-size:17px;font-weight:bold;margin:14px 0;">Pupil Name: ______________________________ &nbsp;&nbsp; Score: ${state.score} pts</p>
    <div class="grid">
      <div class="box"><strong>1568 • Lochleven &amp; Casket Letters:</strong> Escaped island fortress via West Pier skiff; held after York inquiry.</div>
      <div class="box"><strong>1569–71 • Northern Earls &amp; Ridolfi:</strong> Decoded Pius V’s MDLXX (1570) Bull to unlock 1569 • 1570 • 1571.</div>
      <div class="box"><strong>1583–84 • Throckmorton &amp; Bond:</strong> Translated Saxton’s Sussex coast &amp; unlocked the 1584 Bond of Association.</div>
      <div class="box"><strong>1586–87 • Babington &amp; Fotheringhay:</strong> Crossed out Nullos (†, ¤) to decode SIXMEN; executed 8 Feb 1587.</div>
    </div>
    <div class="code">HISTORICAL VERDICT PHRASE: “WALSINGHAM’S CIPHER TRAP SEALED FOTHERINGHAY”</div>
    <div class="footer">
      <span>The History Revision Hub (historyrevisionhub.co.uk)</span>
      <span>Locks Cracked: ${countLocksCracked()}/4 • Verified Tudor Archive Edition</span>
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
        <span style="color:${foundList.length === allZones.length ? '#6ee7b7' : '#fbbf24'};">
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
          : `<div class="elz-logged-empty">Move or drag your pointer over the historical source above to translate Tudor clues into English...</div>`
      }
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
            🔍 2.4× Tudor → English Translator Loupe (Hover / Drag Source)
          </span>
          ${
            unfoundCount > 0
              ? `<button type="button" class="elz-hint-shimmer-btn" data-elz-shimmer="${roomStep}" title="Pulse a soft candlelight glow over unfound areas (zero penalty!)">🕯️ Hint Shimmer</button>`
              : `<span style="font-size:0.68rem;font-weight:900;color:#6ee7b7;">✓ All Clues Translated</span>`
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
                    <span data-elz-popup-kicker="${src.loupeId}">TUDOR → ENGLISH</span>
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

  function renderRoom4CipherKeyInnerHTML() {
    return `
      <div class="elz-section-label">
        🔑 Tudor Cipher Key ${
          state.r4NullsRevealed
            ? '(✓ Fake Nullos † &amp; ¤ Unmasked — Tap letters or type below!)'
            : '(Hover middle of 1586 Cipher Sheet to unmask † &amp; ¤)'
        }:
      </div>
      <div class="elz-cipher-key-grid">
        ${SCRAMBLED_CIPHER_KEY.map((k) => {
          if (k.isNull && !state.r4NullsRevealed) {
            return `
              <div class="elz-cipher-key-tile elz-null-tile-masked" title="Hover the middle Nullos line on the 1586 Cipher Sheet to translate!">
                <span class="elz-cipher-sym">${k.sym}</span>
                <span class="elz-cipher-let" style="color:#fbbf24;">= ? Hover sheet</span>
              </div>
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
            <button type="button" class="elz-cipher-key-tile" data-r4-key-letter="${k.let}" title="Insert ${k.let}">
              <span class="elz-cipher-sym">${k.sym}</span>
              <span class="elz-cipher-let">= ${k.let}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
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

    // Strictly clamp the full circular brass lens + 6px rim glow inside `oRect` (`.elz-loupe-stage-outer`)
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
      // First-time discovery side effects (in-place DOM update so pointermove stays 60fps!)
      if (!state.foundZones.has(hitZone.id)) {
        state.foundZones.add(hitZone.id);
        audio.lockClick();
        addScore(10);

        const auraEl = canvasEl.querySelector(`[data-elz-aura="${hitZone.id}"]`);
        if (auraEl) auraEl.remove();

        if (hitZone.unlocksNulls && !state.r4NullsRevealed) {
          state.r4NullsRevealed = true;
          const keyWrap = shellEl.querySelector('#elz-r4-cipher-key-wrap');
          if (keyWrap) keyWrap.innerHTML = renderRoom4CipherKeyInnerHTML();
        }

        const roomSources = getSourcesForRoom(state.step);
        const stripEl = shellEl.querySelector(`[data-elz-logged-strip="${state.step}"]`);
        if (stripEl && roomSources.length) {
          stripEl.innerHTML = renderLoggedTranslationsInnerHTML(roomSources);
        }

        // If all zones in room are found, update shimmer button in header cleanly
        const deskHeadBtn = shellEl.querySelector(`[data-elz-shimmer="${state.step}"]`);
        if (deskHeadBtn && roomSources.flatMap((s) => s.zones).every((z) => state.foundZones.has(z.id))) {
          deskHeadBtn.outerHTML = `<span style="font-size:0.68rem;font-weight:900;color:#6ee7b7;">✓ All Clues Translated</span>`;
        }
      }

      if (popupEl) {
        const kickerEl = popupEl.querySelector(`[data-elz-popup-kicker="${loupeId}"]`);
        const bodyEl = popupEl.querySelector(`[data-elz-popup-body="${loupeId}"]`);
        if (kickerEl) kickerEl.textContent = hitZone.sourceHeader || 'TUDOR → ENGLISH';
        if (bodyEl) bodyEl.textContent = hitZone.englishTranslation;

        popupEl.classList.add('is-visible');

        // Measure and strictly clamp popup inside `.elz-loupe-stage-outer` (0px clipping!)
        const pW = popupEl.offsetWidth || 220;
        const pH = popupEl.offsetHeight || 74;
        const lensOuterX = cRect.left - oRect.left + lensX;
        const lensOuterY = cRect.top - oRect.top + lensY;
        const margin = 8;

        let targetLeft = margin;
        let targetTop = margin;

        if (oRect.width >= lensRadius * 2 + pW + 28) {
          // Wide stage: place beside the lens (right if lens is on left half, left if on right half)
          targetLeft =
            lensOuterX < oRect.width * 0.52
              ? lensOuterX + lensRadius + 12
              : lensOuterX - lensRadius - pW - 12;
          targetTop = lensOuterY - pH / 2;
        } else {
          // Compact dual-source / mobile stage: place above or below lens so neither lens nor text clips
          const putPopupAtTop = lensOuterY > oRect.height * 0.52;
          targetLeft = lensOuterX - pW / 2;
          targetTop = putPopupAtTop ? margin : oRect.height - pH - margin;

          // Keep lens & popup separated cleanly on narrow/mobile stages when vertical space permits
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
    bottomRightLabel = 'Scottish Royal & British Studio Narration • 100% Authentic Archival Plates',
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
    const threatPct = getWalsinghamThreatPct();
    const showReplayVo = state.step !== 'cover';
    const fsCls = state.isFullscreen;
    return `
      ${renderEscapeBrandBarHTML({
        eraTag: 'KS3 & GCSE • TUDOR ENGLAND 1568–1587',
        locksCracked: countLocksCracked(),
        totalLocks: 4,
        extraBadge: `
          <div class="elz-threat-pill" title="Sir Francis Walsingham's Spymaster Alert (+10% on wrong guesses!)">
            <span>🕵️ WALSINGHAM ALERT: ${threatPct}%</span>
            <span class="elz-threat-bar-track"><span class="elz-threat-bar-fill" style="width:${threatPct}%"></span></span>
          </div>
        `,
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
          <span data-elz-score-readout="1" style="font-size:0.73rem;font-weight:900;color:#fde047;margin-right:2px;">⭐ ${state.score} pts</span>
          ${
            showReplayVo
              ? `<button type="button" class="elz-ctrl-btn" id="elz-replay-vo-top" data-elz-replay-vo="1" title="Replay current chamber voiceover">🔊 Replay VO</button>`
              : ''
          }
          <button type="button" class="elz-ctrl-btn" id="elz-mute-btn">${state.muted ? '🔇 Muted' : '🔊 Audio'}</button>
          <button type="button" class="elz-ctrl-btn" id="elz-fs-btn">${fsCls ? '⤢ Exit' : '⛶ Full'}</button>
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
      { step: 'room1', year: '1568 • Lock #1', name: 'Lochleven Island', sub: '3-Bolt Iron Gate escape', done: state.r1Solved },
      { step: 'room2', year: '1569–71 • Lock #2', name: 'Pius V & Norfolk', sub: 'Latin year → 3-Dial Vault', done: state.r2Solved },
      { step: 'room3', year: '1583–84 • Lock #3', name: 'Throckmorton Plot', sub: 'Saxton Latin map & forgery', done: state.r3Solved },
      { step: 'room4', year: 'July 1586 • Lock #4', name: 'Babington Cipher', sub: 'Cross out Nullos → SIXMEN', done: state.r4Solved },
      { step: 'room5', year: '1587–1603 • Finale', name: 'Fotheringhay Hall', sub: 'Unlocks after Lock #4', done: state.r5TrapSlammed },
    ];
    return `
      <div class="elz-trail-strip" aria-label="Mary Queen of Scots Escape Trail">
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
    return `
      <div class="elz-cover-wrap">
        <div class="elz-cover-grid">
          <div class="elz-plate-frame">
            <img src="/images/upgraded/gcse-med-eee/eee_mary_queen_of_scots_hilliard.jpg"
                 alt="Portrait of Mary, Queen of Scots wearing black velvet and a golden crucifix"
                 class="elz-archival-img" />
            <div class="elz-plate-caption">
              🏛️ Authentic Tudor Archive • Mary, Queen of Scots (Sheffield Portrait Type, c. 1578) — wearing her Catholic crucifix in captivity.
            </div>
          </div>

          <div class="elz-cover-info">
            <div>
              ${renderEscapeCoverSealHTML('THE HISTORY REVISION HUB • OFFICIAL ESCAPE ROOM')}
              <div class="elz-kicker">🎬 VOICED CINEMATIC TUDOR ESCAPE ROOM • ELIZABETH I &amp; THE PLOTS</div>
              <h2 class="elz-title">THE CIPHER OF FOTHERINGHAY</h2>
              <p class="elz-sub">
                Play as <strong>Mary, Queen of Scots (1568–1587)</strong>—voiced in an authentic Scottish royal accent. Sweep your unmarked <strong>2.4× Tudor-to-English Translator Loupe</strong> across real castles, Latin portraits, Tudor maps, and the 1586 Babington cipher to crack four locks before Spymaster Walsingham springs his trap!
              </p>
              <div class="elz-pills-row">
                <span class="elz-pill">🎙️ Scottish &amp; BBC Voices</span>
                <span class="elz-pill">🔍 2.4× Tudor-to-English Loupe</span>
                <span class="elz-pill">📂 4-Exhibit Trial Case File</span>
                <span class="elz-pill">🍺 Real Nullos Cipher</span>
                <span class="elz-pill">🎬 Multi-Source Cinema Montages</span>
              </div>
            </div>

            <div class="elz-how-strip" aria-label="How to Play">
              <div class="elz-how-step">
                <strong>1. Sweep Unmarked Art</strong>
                <span>Move or drag your 2.4× Brass Loupe over paintings, Latin inscriptions, maps, and ciphers.</span>
              </div>
              <div class="elz-how-step">
                <strong>2. Read Live English Clues</strong>
                <span>Hidden Tudor details translate into plain English beside your lens and save below the source.</span>
              </div>
              <div class="elz-how-step">
                <strong>3. Crack All 4 Locks</strong>
                <span>Solve each chamber lock with low mistakes to keep Walsingham’s Spymaster Alert down!</span>
              </div>
            </div>

            <div class="elz-cta-stack">
              <button type="button" class="elz-primary-cta" id="elz-start-cinema-btn">
                🎬 WATCH VOICED CINEMATIC OPENING &amp; ENTER ROOM 1
              </button>
              <button type="button" class="elz-secondary-cta" id="elz-skip-to-r1-btn">
                ⚡ Skip Opening Credits → Jump Straight to Room 1 (Lochleven Island)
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
      topLeftLabel: 'THE HISTORY REVISION HUB • TUDOR ARCHIVE CINEMA',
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
            : `<button type="button" class="elz-primary-cta" style="width:auto;padding:11px 22px;" data-elz-step="room1">🗝️ ENTER ROOM 1: LOCHLEVEN ISLAND →</button>`
        }
        <button type="button" class="elz-secondary-cta" style="width:auto;padding:10px 14px;" data-elz-replay-vo="1">🔊 Replay Voiceover</button>
        <button type="button" class="elz-secondary-cta" style="width:auto;padding:10px 14px;" data-elz-step="room1">Skip Prologue →</button>
      `,
      dotAttr: 'data-prologue-idx',
      extraFooterHTML: renderEscapeTrailStripHTML(),
    });
  }

  function renderChamberFooterTipHTML() {
    return `
      <div class="elz-chamber-tip-footer">
        <span>💡 Need a nudge? Click <strong>🕯️ Hint Shimmer</strong> on the source frame (0% penalty).</span>
        <span>🎙️ Click <strong>🔊 Replay VO</strong> to hear this briefing again.</span>
      </div>
    `;
  }

  /* ==========================================================================
     ROOM 1: ESCAPE LOCHLEVEN ISLAND (2 MAY 1568)
     ========================================================================== */
  function renderRoom1HTML() {
    return `
      <div class="elz-room-wrap">
        <div class="elz-room-grid">
          ${renderVisualDeskHTML('room1', ROOM1_SOURCES)}

          <div class="elz-puzzle-card">
            <div class="elz-puzzle-stack">
              <div class="elz-room-header">
                <div>
                  <div class="elz-room-kicker">ROOM 1 OF 5 • LOCK #1 • 2 MAY 1568</div>
                  <h3 class="elz-room-title">Escape Lochleven Island</h3>
                </div>
                <span class="elz-pill">${state.r1Solved ? '🔓 UNLOCKED' : '🔒 SEALED'}</span>
              </div>

              ${renderTaskDirectiveBannerHTML({
                whatToDo:
                  'Sweep both sources on the left with your 2.4× Loupe, read the Smuggled Shore Note, and set all 3 Iron Gate Bolts!',
                solved: state.r1Solved,
              })}

              <div class="elz-clue-note">
                📜 <strong>Smuggled Shore Note:</strong> “Strike when the Keeper dines, trust the teenage page who serves his cup, and row from the sunset (West) pier.”
              </div>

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
                                ${selected ? '🔩 ' : ''}${opt}
                              </button>
                            `;
                          })
                          .join('')}
                      </div>
                    </div>
                  `,
                  ).join('')}
                  <button type="button" class="elz-primary-cta" style="margin-top:4px;padding:11px 14px;font-size:0.9rem;" id="elz-r1-test-btn">
                    🗝️ UNBOLT GATE &amp; ROW ACROSS
                  </button>
                </div>
              `
                  : `
                <div class="elz-solved-summary-chip">
                  ✅ Gate Unbolted: 7:00 PM Supper • Page Willie Douglas • West Pier Skiff!
                </div>
                <div class="elz-story-box" style="border-left-color:#34d399;">
                  <strong>📂 Exhibit I Unlocked — 1568 Silver Casket Letters Custody Trap:</strong> Fleeing across the border into England expecting Elizabeth’s help, Mary was placed under guard! At the <strong>York Inquiry (Oct 1568)</strong>, Scottish lords produced the <strong>Silver Casket Letters</strong> accusing Mary of plotting her husband Lord Darnley’s murder—giving Elizabeth an excuse to lock Mary in English castles without trial.
                </div>
                <button type="button" class="elz-next-btn" data-elz-step="room2">
                  Enter Room 2: Northern Earls, Papal Bull &amp; Ridolfi →
                </button>
              `
              }
            </div>

            ${
              state.r1Feedback
                ? `<div class="elz-feedback-banner ${state.r1FeedbackType === 'ok' ? 'is-success' : 'is-error'}">${state.r1Feedback}</div>`
                : renderChamberFooterTipHTML()
            }
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({ items: getHistoricalCaseFileItems() })}
      </div>
    `;
  }

  /* ==========================================================================
     ROOM 2: NORTHERN EARLS, PAPAL BULL & RIDOLFI (1569–1571)
     ========================================================================== */
  function renderRoom2HTML() {
    const dials = [
      { idx: 0, label: '1. Northern Earls' },
      { idx: 1, label: '2. Papal Bull' },
      { idx: 2, label: '3. Ridolfi Plot' },
    ];

    return `
      <div class="elz-room-wrap">
        <div class="elz-room-grid">
          ${renderVisualDeskHTML('room2', ROOM2_SOURCES)}

          <div class="elz-puzzle-card">
            <div class="elz-puzzle-stack">
              <div class="elz-room-header">
                <div>
                  <div class="elz-room-kicker">ROOM 2 OF 5 • LOCK #2 • CATHOLIC CONSPIRACIES</div>
                  <h3 class="elz-room-title">Northern Earls, Papal Bull &amp; Ridolfi</h3>
                </div>
                <span class="elz-pill">${state.r2Solved ? '🔓 UNLOCKED' : '🔒 SEALED'}</span>
              </div>

              ${renderTaskDirectiveBannerHTML({
                whatToDo:
                  'Hover Pope Pius V’s bottom Latin border and Norfolk’s portrait with your 2.4× Loupe, then calculate all 3 plot years!',
                solved: state.r2Solved,
              })}

              <div class="elz-clue-note">
                <div><strong>🕵️ Spymaster Timeline Key:</strong></div>
                <div>• The Northern Earls marched <strong>1 year BEFORE</strong> the Pope’s Bull arrived (which is why their rising failed).</div>
                <div>• Banker Roberto Ridolfi sent Norfolk’s Spanish invasion cipher <strong>1 year AFTER</strong> the Pope’s Bull.</div>
              </div>

              <div class="hh-er-dial-vault" style="margin-top:0;">
                <div class="hh-er-dial-vault-head">
                  <span class="hh-er-dial-title">🔐 3-DIAL CONSPIRACY YEAR VAULT</span>
                  <span style="font-size:0.71rem;font-weight:800;color:${state.r2Solved ? '#86efac' : '#fde68a'};">
                    ${state.r2Solved ? '🔓 VAULT UNLOCKED!' : 'Translate Latin year & calculate'}
                  </span>
                </div>
                <div class="hh-er-dial-grid">
                  ${dials
                    .map(
                      (d) => `
                    <div class="hh-er-dial-cell ${state.r2Solved ? 'is-locked-right' : ''}">
                      <span class="hh-er-dial-label">${d.label}</span>
                      <div class="hh-er-dial-controls">
                        <button type="button" class="hh-er-dial-btn" data-r2-dial="${d.idx}" data-r2-dir="-1" ${state.r2Solved ? 'disabled' : ''} aria-label="Decrease ${d.label} year">−</button>
                        <span class="hh-er-dial-readout">${state.r2Dials[d.idx]}</span>
                        <button type="button" class="hh-er-dial-btn" data-r2-dial="${d.idx}" data-r2-dir="1" ${state.r2Solved ? 'disabled' : ''} aria-label="Increase ${d.label} year">+</button>
                      </div>
                    </div>
                  `,
                    )
                    .join('')}
                </div>
                ${
                  !state.r2Solved
                    ? `<button type="button" class="elz-primary-cta" style="padding:10px 14px;font-size:0.9rem;" id="elz-r2-test-btn">🔑 TEST CONSPIRACY VAULT</button>`
                    : ''
                }
              </div>

              ${
                state.r2Solved
                  ? `
                <div class="elz-story-box" style="border-left-color:#34d399;">
                  <strong>📂 Exhibit II Unlocked:</strong> After seizing Ridolfi’s 1571 Spanish invasion cipher, Parliament demanded executions. Elizabeth signed the Duke of Norfolk’s death warrant (1572)—yet still refused to execute an anointed cousin queen!
                </div>
                <button type="button" class="elz-next-btn" data-elz-step="room3">
                  Enter Room 3: Throckmorton &amp; Saxton’s 1579 Map →
                </button>
              `
                  : ''
              }
            </div>

            ${
              state.r2Feedback
                ? `<div class="elz-feedback-banner ${state.r2FeedbackType === 'ok' ? 'is-success' : 'is-error'}">${state.r2Feedback}</div>`
                : renderChamberFooterTipHTML()
            }
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({ items: getHistoricalCaseFileItems() })}
      </div>
    `;
  }

  /* ==========================================================================
     ROOM 3: THROCKMORTON & SAXTON'S 1579 MAP (1583–1584)
     ========================================================================== */
  function renderRoom3HTML() {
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
                  <div class="elz-room-kicker">ROOM 3 OF 5 • LOCK #3 • 1583–1584</div>
                  <h3 class="elz-room-title">Throckmorton &amp; Saxton’s 1579 Map</h3>
                </div>
                <span class="elz-pill">${state.r3Solved ? '🔓 UNLOCKED' : '🔒 SEALED'}</span>
              </div>

              ${renderTaskDirectiveBannerHTML({
                whatToDo:
                  'Translate the Latin names on Saxton’s 1579 Map with your 2.4× Loupe to find the French landing coast, then burn the 1 planted forgery!',
                solved: state.r3Solved,
              })}

              ${
                !state.r3Solved
                  ? `
                <div>
                  <div class="elz-section-label">1. Channel Landing Coast (Nearest France &amp; London):</div>
                  <div class="elz-bolt-options">
                    ${coasts
                      .map((c) => {
                        const isPicked = state.r3CoastAnswer === c.id;
                        const styleOverride = isPicked
                          ? c.id === 'sussex'
                            ? 'border-color:#34d399;background:rgba(6,78,59,0.55);color:#d1fae5;'
                            : 'border-color:#f87171;background:rgba(127,29,29,0.5);color:#fecaca;'
                          : '';
                        return `
                          <button type="button"
                                  class="elz-bolt-btn"
                                  style="${styleOverride}"
                                  data-r3-coast="${c.id}">
                            ${isPicked && c.id === 'sussex' ? '✅ ' : '⚓ '}${c.label}
                          </button>
                        `;
                      })
                      .join('')}
                  </div>
                </div>

                <div>
                  <div class="elz-section-label">2. Burn the Planted Forgery in Throckmorton’s Trunk:</div>
                  <div style="display:flex;flex-direction:column;gap:6px;">
                    ${ROOM3_DISPATCH_SLIPS.map((s) => {
                      const isPicked = state.r3PickedSlip === s.id;
                      const cls = isPicked ? (s.isForgery ? 'is-correct' : 'is-wrong') : '';
                      return `
                        <button type="button" class="elz-option-btn ${cls}" data-r3-slip="${s.id}">
                          <span style="font-size:0.72rem;font-weight:900;color:#fbbf24;white-space:nowrap;">${isPicked && s.isForgery ? '🔥 FAKE' : s.label}</span>
                          <span>${s.text}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>
              `
                  : `
                <div class="elz-solved-summary-chip">
                  ✅ Solved: Sussex South Coast (facing Galliae Pars / France) &amp; Papal Forgery Burned!
                </div>
                <div class="elz-story-box" style="border-left-color:#34d399;">
                  <strong>📂 Exhibit III Unlocked — The 1584 Bond of Association:</strong> Alarmed by Francis Throckmorton’s Sussex harbour lists (and Spanish Ambassador Mendoza’s funding), Parliament passed a deadly legal trap: <strong>Mary can now be executed if ANY plot threatens Elizabeth’s life!</strong>
                </div>
                <button type="button" class="elz-next-btn" data-elz-step="room4">
                  Enter Room 4: The Babington Beer-Barrel Cipher (July 1586) →
                </button>
              `
              }
            </div>

            ${
              state.r3Feedback && !state.r3Solved
                ? `<div class="elz-feedback-banner ${state.r3FeedbackType === 'ok' ? 'is-success' : 'is-error'}">${state.r3Feedback}</div>`
                : renderChamberFooterTipHTML()
            }
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({ items: getHistoricalCaseFileItems() })}
      </div>
    `;
  }

  /* ==========================================================================
     ROOM 4: THE BABINGTON BEER-BARREL CIPHER (JULY 1586)
     ========================================================================== */
  function renderRoom4HTML() {
    const nullsCrossedCount = [1, 5].filter((idx) => state.r4CrossedIndices.has(idx)).length;

    return `
      <div class="elz-room-wrap">
        <div class="elz-room-grid">
          ${renderVisualDeskHTML('room4', ROOM4_SOURCES)}

          <div class="elz-puzzle-card">
            <div class="elz-puzzle-stack">
              <div class="elz-room-header">
                <div>
                  <div class="elz-room-kicker">ROOM 4 OF 5 • FINAL LOCK #4 • CHARTLEY HALL, JULY 1586</div>
                  <h3 class="elz-room-title">The Babington Beer-Barrel Cipher</h3>
                </div>
                <span class="elz-pill">${state.r4Solved ? '🔓 FREEDOM IN SIGHT!' : '🔒 CIPHER SEALED'}</span>
              </div>

              ${renderTaskDirectiveBannerHTML({
                whatToDo:
                  'Hover the middle "Nullos" line on the 1586 Cipher Sheet to unmask the 2 fake symbols, cross them out below, and decode the 6 real letters!',
                solved: state.r4Solved,
              })}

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
                    <span style="font-size:0.73rem;font-weight:800;color:#cbd5e1;">Decode the 6 Real Letters (#1 → #6):</span>
                    <button type="button" class="elz-ctrl-btn" id="elz-r4-clear-slots">⌫ Clear</button>
                  </div>
                  <div class="elz-cipher-slots">
                    ${[0, 1, 2, 3, 4, 5]
                      .map((idx) => {
                        const val = state.r4Inputs[idx] || '';
                        return `
                          <div class="elz-cipher-slot">
                            <span style="font-size:0.66rem;color:#fbbf24;font-weight:900;">#${idx + 1}</span>
                            <input type="text" maxlength="1" class="elz-cipher-slot-input" data-cipher-idx="${idx}" value="${val}" aria-label="Decoded letter ${idx + 1}" />
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                  <button type="button" class="elz-primary-cta" style="margin-top:8px;padding:10px 14px;font-size:0.89rem;" id="elz-r4-decode-btn">
                    🔓 DECODE BEER-BARREL CIPHER
                  </button>
                </div>
              `
                  : `
                <div class="elz-solved-summary-chip">
                  ✅ Cipher Cracked: Crossed out † &amp; ¤ (“Nullos”) → <strong>“S · I · X · M · E · N”</strong> (Six assassins pledged to kill Elizabeth!)
                </div>

                ${
                  !state.r4Solved
                    ? `
                  <div>
                    <div class="elz-section-label">
                      ⚖️ Final Legal Check: Why did Walsingham wait until AFTER Mary replied in writing before arresting Babington on 1 Sept 1586?
                    </div>
                    <div style="display:flex;flex-direction:column;gap:6px;">
                      <button type="button" class="elz-option-btn ${state.r4WaitAnswer === 'written_proof' ? 'is-correct' : ''}" data-r4-wait="written_proof">
                        <span>⚖️</span>
                        <span>Written proof that Mary approved Elizabeth’s murder triggered the <strong>1584 Bond of Association</strong>—forcing Elizabeth to sign her death warrant.</span>
                      </button>
                      <button type="button" class="elz-option-btn ${state.r4WaitAnswer === 'forgot' ? 'is-wrong' : ''}" data-r4-wait="forgot">
                        <span>⏳</span>
                        <span>Walsingham had no codebreakers in London and could not read Tudor ciphers until September.</span>
                      </button>
                    </div>
                  </div>
                `
                    : `
                  <div style="background:rgba(6,78,59,0.55);border:1.5px solid #34d399;border-radius:10px;padding:10px 12px;font-size:0.81rem;color:#d1fae5;font-weight:800;">
                    🐴 Horses wait outside Chartley Hall! Your coded reply (“set the six gentlemen to work”) is hidden inside the brewer’s barrel—freedom feels seconds away!
                  </div>
                  <button type="button" class="elz-next-btn is-trap-latch" data-elz-step="room5">
                    🔓 PULL THE FINAL ESCAPE LATCH
                  </button>
                `
                }
              `
              }
            </div>

            ${
              state.r4Feedback
                ? `<div class="elz-feedback-banner ${state.r4FeedbackType === 'ok' ? 'is-success' : 'is-error'}">${state.r4Feedback}</div>`
                : renderChamberFooterTipHTML()
            }
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({ items: getHistoricalCaseFileItems() })}
      </div>
    `;
  }

  /* ==========================================================================
     ROOM 5: 3-SCENE CROSS-FADE FINALE MONTAGE & MASTERY VERDICT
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
          <p style="margin:0 0 8px;">The “friendly” brewer courier <strong>Gilbert Gifford</strong> worked for Spymaster Walsingham from day one. Codebreaker <strong>Thomas Phelippes</strong> copied your 17 July reply and drew a gallows mark on the envelope.</p>
          <p style="margin:0;font-size:0.9rem;color:#fde68a;">Confronted with all four exhibits below under the <strong>1584 Bond of Association</strong>, Mary was convicted of treason—and on 1 February 1587, Elizabeth I signed her death warrant.</p>
        `,
        actionsHTML: `
          <button type="button" class="elz-primary-cta" style="width:auto;padding:11px 22px;" id="elz-r5-next-beat">
            🔔 Scene 2: Enter Fotheringhay Hall (8 Feb 1587) →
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
          <p style="margin:0 0 8px;">Three hundred witnesses fill the Great Hall. When Mary’s ladies unfasten her black satin outer gown, the crowd gasps: underneath, she wears <strong>bright crimson velvet</strong>—the colour of a Catholic martyr.</p>
          <p style="margin:0;font-size:0.93rem;color:#cbd5e1;">Outside in the courtyard (top-left of the 1587 engraving), guards burn her clothing and block cloth in a fire so Catholic supporters can keep zero relics.</p>
        `,
        actionsHTML: `
          <button type="button" class="elz-primary-cta" style="width:auto;padding:11px 22px;" id="elz-r5-next-beat">
            ⛵ Scene 3: The Armada &amp; History’s Greatest Twist (1588–1603) →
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
          <p style="margin:0;font-size:0.95rem;color:#fde68a;">Yet sixteen years later, in <strong>1603</strong>, Queen Elizabeth I died childless. Who inherited the English throne? <strong>Mary’s own Protestant son—King James VI of Scotland—becoming King James I of England!</strong></p>
        `,
        actionsHTML: `
          <button type="button" class="elz-primary-cta" style="width:auto;padding:11px 22px;" id="elz-r5-next-beat">
            🏆 Claim Historian Seal &amp; Historical Verdict Code →
          </button>
          <button type="button" class="elz-secondary-cta" style="width:auto;padding:10px 14px;" data-elz-replay-vo="1">🔊 Replay Voiceover</button>
        `,
        dotAttr: 'data-r5-dot',
      });
    }

    const goldSeal = state.mistakes <= 1;
    return `
      <div class="elz-room-wrap">
        <div class="elz-room-grid">
          <div class="elz-plate-frame">
            <img src="/images/ks3_mrp/mrp_l5_b2_king_james_i_decritz_npg.jpg"
                 alt="Portrait of King James VI of Scotland and I of England by John de Critz"
                 class="elz-archival-img" />
            <div class="elz-plate-caption">
              🏛️ Escape Room Mastered • ${goldSeal ? '🏅 GOLD SEAL: Master Tudor Cryptographer (Low Spymaster Alert!)' : '🥈 SILVER SEAL: Tudor Archive Investigator'}
            </div>
          </div>

          <div class="elz-puzzle-card">
            <div class="elz-puzzle-stack">
              <div class="elz-room-header">
                <div>
                  <div class="elz-room-kicker">${goldSeal ? '🏅 GOLD HISTORIAN SEAL AWARDED' : '🥈 SILVER HISTORIAN SEAL AWARDED'}</div>
                  <h3 class="elz-room-title">Escape Room Complete (${state.score} pts)</h3>
                </div>
                <span class="elz-pill" style="border-color:#34d399;color:#a7f3d0;">🔓 4/4 LOCKS</span>
              </div>

              ${renderWorkbookCodeCardHTML({
                slotLabel: 'OFFICIAL HISTORICAL VERDICT PHRASE',
                phrase: 'WALSINGHAM’S CIPHER TRAP SEALED FOTHERINGHAY',
                instruction:
                  'Record this unlocked Historical Verdict Phrase in your planner, exercise book, or digital class assignment (Teams / Google Classroom) to verify completion!',
              })}

              <div class="elz-how-strip" aria-label="Mastered Timeline Summary">
                <div class="elz-how-step">
                  <strong>1568 • Lochleven</strong>
                  <span>Fled via West Pier skiff; held in England after the Silver Casket Letters inquiry.</span>
                </div>
                <div class="elz-how-step">
                  <strong>1569–84 • Catholic Plots</strong>
                  <span>Northern Earls (1569), Pius V Bull (1570), Ridolfi (1571), Throckmorton &amp; 1584 Bond.</span>
                </div>
                <div class="elz-how-step">
                  <strong>1586–1603 • Final Twist</strong>
                  <span>Nullos cipher sealed Fotheringhay (1587); Armada defeated (1588); son crowned James I (1603).</span>
                </div>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px;">
              <button type="button" class="elz-primary-cta" id="elz-print-cert-btn">
                🖨️ Print Official Escape Room Certificate
              </button>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="elz-secondary-cta" style="flex:1;padding:9px 12px;" data-r5-dot="0">
                  🎬 Rewatch 3-Scene Ending
                </button>
                <button type="button" class="elz-secondary-cta" style="flex:1;padding:9px 12px;" id="elz-reset-replay-btn">
                  ↺ Replay Escape Room
                </button>
              </div>
            </div>
          </div>
        </div>
        ${renderHistoricalCaseFileHTML({
          heading: '📂 COMPLETE 1568–1587 ARCHIVAL TRIAL CASE FILE',
          items: getHistoricalCaseFileItems(),
        })}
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

  function checkRoom3Solved() {
    if (
      state.r3CoastAnswer === 'sussex' &&
      state.r3PickedSlip === 'pope_forgery' &&
      !state.r3Solved
    ) {
      state.r3Solved = true;
      addScore(35);
      audio.unlockChime();
      state.r3Feedback = '';
      state.r3FeedbackType = 'ok';
    }
  }

  function bindEvents() {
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
      if (e.target.closest('#elz-dismiss-toast')) {
        state.gateToast = '';
        render();
        return;
      }

      // Penalty-free 3.5s Candlelight Hint Shimmer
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

      // Clicking a Logged Lens Translation green chip previews that zone on the canvas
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

      // Montage clickable source sub-pills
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
        goToStep(stepBtn.getAttribute('data-elz-step'));
        return;
      }

      if (e.target.closest('#elz-reset-replay-btn')) {
        state.r1Bolts = ['12:00 Noon Patrol', 'Keeper Sir William', 'North Drawbridge'];
        state.r1Solved = false;
        state.r1Feedback = '';
        state.r2Dials = [1567, 1573, 1574];
        state.r2Solved = false;
        state.r2Feedback = '';
        state.r3CoastAnswer = null;
        state.r3PickedSlip = null;
        state.r3Solved = false;
        state.r3Feedback = '';
        state.r4NullsRevealed = false;
        state.r4CrossedIndices.clear();
        state.r4Inputs = ['', '', '', '', '', ''];
        state.r4CipherUnlocked = false;
        state.r4WaitAnswer = null;
        state.r4Solved = false;
        state.r4Feedback = '';
        state.r5Beat = 0;
        state.r5TrapSlammed = false;
        state.mistakes = 0;
        state.score = 0;
        state.foundZones.clear();
        goToStep('cover');
        return;
      }

      if (e.target.closest('#elz-start-cinema-btn')) {
        goToStep('prologue');
        return;
      }

      if (e.target.closest('#elz-skip-to-r1-btn')) {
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
        state.r5Beat = Number(r5Dot.getAttribute('data-r5-dot')) || 0;
        state.montageFrameIdx = 0;
        render();
        startMontageClock(0);
        playFinaleBeatVoice(state.r5Beat);
        return;
      }

      if (e.target.closest('#elz-mute-btn')) {
        state.muted = !state.muted;
        audio.setMuted(state.muted);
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

      // ROOM 1: 3-BOLT IRON GATE LOCK
      const boltBtn = e.target.closest('[data-r1-bolt]');
      if (boltBtn && !state.r1Solved) {
        const bIdx = Number(boltBtn.getAttribute('data-r1-bolt'));
        const bVal = boltBtn.getAttribute('data-r1-val');
        if (bVal) {
          state.r1Bolts[bIdx] = bVal;
          state.r1Feedback = '';
          audio.lockClick();
          render();
        }
        return;
      }

      if (e.target.closest('#elz-r1-test-btn') && !state.r1Solved) {
        const allRight = ROOM1_BOLTS.every((b) => state.r1Bolts[b.idx] === b.correct);
        if (allRight) {
          state.r1Solved = true;
          addScore(30);
          audio.unlockChime();
          state.r1Feedback = '';
          state.r1FeedbackType = 'ok';
        } else {
          recordMistake();
          state.r1Feedback =
            '⚠️ Spymaster Alert +10%! Hover both Lochleven sources: check when the Keeper dines in the Great Hall, which teenager guides Mary in Source B, and where the rowing skiff is moored!';
          state.r1FeedbackType = 'err';
        }
        render();
        return;
      }

      // ROOM 2: 3-DIAL CONSPIRACY YEAR VAULT
      const r2Dial = e.target.closest('[data-r2-dial]');
      if (r2Dial && !state.r2Solved) {
        const idx = Number(r2Dial.getAttribute('data-r2-dial'));
        const dir = Number(r2Dial.getAttribute('data-r2-dir'));
        state.r2Dials[idx] = Math.max(1566, Math.min(1576, state.r2Dials[idx] + dir));
        audio.lockClick();
        render();
        return;
      }

      if (e.target.closest('#elz-r2-test-btn') && !state.r2Solved) {
        if (state.r2Dials[0] === 1569 && state.r2Dials[1] === 1570 && state.r2Dials[2] === 1571) {
          state.r2Solved = true;
          addScore(35);
          audio.unlockChime();
          state.r2Feedback = '';
          state.r2FeedbackType = 'ok';
        } else {
          recordMistake();
          state.r2Feedback =
            '⚠️ Spymaster Alert +10%! Hover the gold Latin inscription along the bottom of Pope Pius V’s portrait (MDLXX) for Dial 2, then subtract 1 year for Dial 1 and add 1 year for Dial 3!';
          state.r2FeedbackType = 'err';
        }
        render();
        return;
      }

      // ROOM 3: CHANNEL COAST + FORGED SLIP
      const coastBtn = e.target.closest('[data-r3-coast]');
      if (coastBtn && !state.r3Solved) {
        const val = coastBtn.getAttribute('data-r3-coast');
        state.r3CoastAnswer = val;
        if (val === 'sussex') {
          audio.lockClick();
          state.r3Feedback =
            '✅ Sussex South Coast locked in! Now burn the 1 planted forgery in Throckmorton’s trunk.';
          state.r3FeedbackType = 'ok';
        } else {
          recordMistake();
          state.r3Feedback =
            '⚠️ Spymaster Alert +10%! Hover bottom-right ("GALLIAE PARS") and the south coast ("SUSSEXIA") on Saxton’s 1579 map—France faces Sussex!';
          state.r3FeedbackType = 'err';
        }
        checkRoom3Solved();
        render();
        return;
      }

      const r3SlipBtn = e.target.closest('[data-r3-slip]');
      if (r3SlipBtn && !state.r3Solved) {
        const sid = r3SlipBtn.getAttribute('data-r3-slip');
        const slip = ROOM3_DISPATCH_SLIPS.find((s) => s.id === sid);
        state.r3PickedSlip = sid;
        if (slip && slip.isForgery) {
          audio.lockClick();
          state.r3Feedback = `✅ ${slip.nudge} Make sure the Channel Landing Coast above is also set!`;
          state.r3FeedbackType = 'ok';
        } else if (slip) {
          recordMistake();
          state.r3Feedback = `⚠️ Spymaster Alert +10%! ${slip.nudge}`;
          state.r3FeedbackType = 'err';
        }
        checkRoom3Solved();
        render();
        return;
      }

      // ROOM 4: BABINGTON BEER-BARREL CIPHER
      const barrelBtn = e.target.closest('[data-r4-barrel-idx]');
      if (barrelBtn && !state.r4CipherUnlocked) {
        if (!state.r4NullsRevealed) {
          audio.lockClick();
          state.r4Feedback =
            '🔍 Hover your 2.4× Loupe over the middle "Nullos" line on the 1586 Cipher Sheet first to unmask which 2 symbols are fake traps!';
          state.r4FeedbackType = 'err';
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
            ? '✅ Both fake Nullos († and ¤) crossed out! Now decode the 6 numbered symbols (#1 → #6) using the Tudor Cipher Key!'
            : '✅ First fake trap crossed out! Tap the second fake symbol in the strip.';
          state.r4FeedbackType = 'ok';
        } else {
          recordMistake();
          state.r4Feedback =
            '⚠️ Spymaster Alert +10%! That symbol is a real letter! Only † and ¤ are fake Nullos.';
          state.r4FeedbackType = 'err';
        }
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
          render();
        }
        return;
      }

      if (e.target.closest('#elz-r4-clear-slots')) {
        state.r4Inputs = ['', '', '', '', '', ''];
        audio.lockClick();
        render();
        return;
      }

      if (e.target.closest('#elz-r4-decode-btn')) {
        if (!state.r4NullsRevealed) {
          audio.lockClick();
          state.r4Feedback =
            '🔍 Hover the middle "Nullos" row on the 1586 Cipher Sheet first to unmask † and ¤!';
          state.r4FeedbackType = 'err';
          render();
          return;
        }
        const entered = state.r4Inputs.map((c) => (c || '').trim().toUpperCase());
        const ok = CIPHER_TARGET.every((ch, i) => entered[i] === ch);
        if (ok) {
          state.r4CipherUnlocked = true;
          state.r4CrossedIndices.add(1);
          state.r4CrossedIndices.add(5);
          addScore(40);
          audio.unlockChime();
          state.r4Feedback = '';
          state.r4FeedbackType = 'ok';
        } else {
          recordMistake();
          state.r4Feedback =
            '⚠️ Spymaster Alert +10%! Cross out † and ¤, then translate the 6 remaining symbols: ⚔ · ✦ · ☩ · ♛ · ❖ · ☾.';
          state.r4FeedbackType = 'err';
        }
        render();
        return;
      }

      const r4WaitBtn = e.target.closest('[data-r4-wait]');
      if (r4WaitBtn && state.r4CipherUnlocked && !state.r4Solved) {
        const val = r4WaitBtn.getAttribute('data-r4-wait');
        state.r4WaitAnswer = val;
        if (val === 'written_proof') {
          state.r4Solved = true;
          addScore(30);
          audio.unlockChime();
          state.r4Feedback = '';
          state.r4FeedbackType = 'ok';
        } else {
          recordMistake();
          state.r4Feedback =
            '⚠️ Spymaster Alert +10%! Phelippes read every letter immediately—remember Room 3’s 1584 Bond of Association!';
          state.r4FeedbackType = 'err';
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
        render();
        if (state.r5Beat <= 2) {
          startMontageClock(0);
          playFinaleBeatVoice(state.r5Beat);
        } else {
          stopMontageTimer();
        }
        return;
      }

      if (e.target.closest('#elz-print-cert-btn')) {
        openPrintableCertificate();
      }
    });

    shellEl.addEventListener('input', (e) => {
      const inp = e.target.closest('[data-cipher-idx]');
      if (!inp) return;
      const idx = Number(inp.getAttribute('data-cipher-idx'));
      const ch = (inp.value || '').replace(/[^a-zA-Z]/g, '').slice(-1).toUpperCase();
      state.r4Inputs[idx] = ch;
      inp.value = ch;
      if (ch && idx < 5) {
        const next = shellEl.querySelector(`[data-cipher-idx="${idx + 1}"]`);
        if (next) next.focus();
      }
    });

    shellEl.addEventListener('keydown', (e) => {
      const inp = e.target.closest('[data-cipher-idx]');
      if (!inp) return;
      const idx = Number(inp.getAttribute('data-cipher-idx'));
      if (e.key === 'Backspace' && !inp.value && idx > 0) {
        const prev = shellEl.querySelector(`[data-cipher-idx="${idx - 1}"]`);
        if (prev) {
          state.r4Inputs[idx - 1] = '';
          prev.value = '';
          prev.focus();
          e.preventDefault();
        }
      } else if (e.key === 'Enter') {
        const btn = shellEl.querySelector('#elz-r4-decode-btn');
        if (btn) btn.click();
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
    clearAuxiliaryTimers();
    stopMontageTimer();
    if (disconnectObserver) {
      disconnectObserver.disconnect();
      disconnectObserver = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', onEscKey);
    }
    audio.destroy();
  }

  render();

  return teardown;
}
