/**
 * scripts/lib/kdp_book_eee.mjs
 *
 * Unit-specific data, exact 96-page map, 4-map Natural Earth monochrome atlas
 * rasteriser (2 large crisp landscape maps per page across pp. 34–35),
 * Master Reference Matrices (pp. 36–37), Synoptic Turning Points & 16-Mark
 * Essay Planning Lab (pp. 38–39), 120-question retrieval selector (pp. 40–51),
 * 2024+/2026+ Paper 2 British Depth Study (Option B4) Exam Technique, Top 8
 * Mark Caps & Command-Word Glossary (pp. 52–53), 6-page Grade 9 Worked Model
 * Answers & Examiner Upgrade Labs (pp. 54–59), TWO Full Unseen 32-Mark Practice
 * Paper 2B Mocks (pp. 60–73 & pp. 74–87) with 8 Ruled Writing Pages, Complete
 * Grade 9 Answers (covering Q1, Q2, AND BOTH Q3 & Q4), Self-Marking Guides +
 * Live 1-Click Mock Review Studio QRs, Exam-Week Countdown & Night-Before
 * Killer Evidence Sheet (pp. 88–89), and KDP Listing Sheet for:
 *
 *   Edexcel GCSE (9–1) History Paper 2 British Depth Study (Option B4):
 *   Early Elizabethan England, 1558–88 (`eee`).
 *
 * Strictly calibrated to `audits/deep_research/eee.md` and
 * `data/calibration/examiner_memory_bank.json`:
 *   - Strict 1558–1588 syllabus window (ZERO AQA post-1588 bleed)
 *   - Post-June 2024 Edexcel mark scheme (Level 2 stimulus cap abolished;
 *     3+ aspects mandatory for 12–16/16; ZERO SPaG marks on Paper 2B)
 *   - Zero parentheses inside >=8m essay models, zero AI sheen, authentic
 *     Year 11 timed-exam English throughout.
 */

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderExamLines(count, cls = '') {
  return Array.from({ length: count }, () => `<div class="exw-line ${cls}"></div>`).join('');
}

// =========================================================================
// BOOK METADATA (EXACT 96-PAGE EVEN LAYOUT · SPINE 5.49 mm · £2.15 UK TIER)
// =========================================================================

export const EEE_META = {
  unitId: 'eee',
  slug: 'early-elizabethan-england',
  firstSpreadLabel: 'KT 1.1',
  promoMockBadgeBig: '2 Unseen Mocks',
  promoMockBadgeSub: '+ 4-Map Atlas',
  mockReviewUrl:
    'https://historystep.co.uk/?view=mock-review&unit=eee&papers=p2b&p2b=B4&mp_p2b=kdp_book_unseen_1',
  mockReviewUrl2:
    'https://historystep.co.uk/?view=mock-review&unit=eee&papers=p2b&p2b=B4&mp_p2b=kdp_book_unseen_2',
  fileBase: 'HistoryStep-GCSE-Early-Elizabethan-England-KDP',
  shortTitle: 'Early Elizabethan England',
  displayTitle: 'Early Elizabethan England',
  subtitle: '1558–1588',
  coverSubline: '1558–1588',
  coverTitleFontPt: 30.5,
  coverSubFontPt: 15.2,
  coverSubFontWeight: 700,
  coverSubLetterSpacing: '0.12em',
  coverImgContain: true,
  coverPaperPill: 'FOR EDEXCEL · PAPER 2',
  coverTag: 'FOR EDEXCEL GCSE (9–1) HISTORY · 2026 ONWARDS',
  bookStrap: 'THE 1-MIN KNOWLEDGE & BLURT REVISION BOOK',
  specCode: 'Option B4 (1HI0/B4)',
  spineCode: 'P2 · B4',
  archiveStampRef: 'CATALOGUE REF: HS-B4-1558',
  archiveStampNote: 'INSPECTED BY WALSINGHAM’S SPY NETWORK · STRICTLY 1558–1588.',
  ownerLostLine:
    'If found, return immediately before Sir Francis Walsingham reads your margin notes.',
  retestCuratorNote:
    'Curator’s note: Even historians double-check Ridolfi (1571) vs Throckmorton (1583) vs Babington (1586). Keep your tricky ones here.',
  examinerWarning:
    'May include accidentally remembering exact 1559 Acts & Armada dates in June (zero 1601 Poor Law guaranteed).',
  examPaper: 'Paper 2: British Depth Study',
  paperShort: 'Paper 2',
  optionShort: 'Option B4',
  examDuration: '55 mins (of 1h 50m)',
  examDurationLong: '55 Minutes (Paper 2 British Depth Study)',
  ktCountLabel: '3',
  ktSpanLabel: 'KT 1–KT 3',
  eraLabel: '1558–1588',
  titleStat3Big: '2 Mocks',
  titleStat3Lbl: '+ 4 Maps & Key',
  roadmapTitle: '30-Year Big Picture & Paper 2B Map',
  roadmapSub:
    'Keep this one-page roadmap open as you revise — Paper 2 British Depth rewards linking religious tensions, foreign plots, social change, and clear 3-aspect judgements strictly across 1558–1588.',
  bigPictureTitle: 'Connecting the 3 Key Topics',
  bigPictureSub:
    'Use this page after finishing all 12 spreads to link Elizabeth’s fragile 1558 accession, Catholic plots and the Armada, and Tudor society and exploration into one crisp 1558–88 story.',
  bigPictureThreadLabel: 'Big Thread Across 1558–1588',
  bigPictureThreadPrompt:
    'How did Elizabeth survive a fragile throne in 1558 to defeat the Spanish Armada in 1588 — and how far did life change for ordinary people?',
  whosWhoSub1: 'Crown, Religion & Mary Stuart',
  whosWhoSub2: 'Plots, Spain, Society & Exploration',
  whosWhoTitle1: 'Who’s Who: Crown, Religion & Mary Stuart (1558–1570)',
  whosWhoTitle2: 'Key Figures: Plots, Spain, Society & Virginia (1569–1588)',
  whosWhoLead1:
    'High-band Paper 2B answers pair named monarchs, ministers, church leaders, and rivals with exact dates. Cover the details beneath each name to test yourself.',
  whosWhoLead2:
    'Essential Tudor, Spanish, English, and Algonquian figures across KT 2–KT 3 — plus the 15 anchor dates you should recall instantly in the exam room.',
  anchorDatesHeading: '15 MUST-KNOW ANCHOR DATES · 1558–1588',
  modelsCountLabel: '6',
  modelsTocLabel: 'Grade 9 Models & Upgrade Labs',
  modelsCoverLabel: 'Grade 9 Models + Labs',
  practiceTitle: '2 Unseen Paper 2B Mocks (32m)',
  practiceShortTitle: '2 Unseen Papers + 4-Map Atlas',
  practiceFullBlurb:
    '2-Page 4-Map Atlas, Plots & Laws Reference Matrices, 2024+ 3-Aspect Upgrade Labs, TWO full 32-mark Unseen Paper 2B Mocks + Writing Pages & Feedback QRs.',
  backCoverLead:
    'Everything you need for <b>Edexcel Paper 2 (Option B4)</b> in one calm 96-page workbook &mdash; fully updated for 2024+/2026+ mark schemes, with 12 blurt spreads, 4 maps, 120 quiz questions, TWO unseen mocks, and free audio.',
  backCoverDisclaimer:
    'Independent study guide aligned to Pearson Edexcel GCSE (9&ndash;1) History Paper 2 (Option B4, 2026 onwards); not endorsed by or affiliated with Pearson Education Ltd or Edexcel. 100% genuine museum archives &mdash; cover: Queen Elizabeth I, the Armada Portrait (c. 1588), Woburn Abbey version, English School, Public Domain (PD-Old-100).',
  backCoverKts: [
    { id: 'KT 1', sub: 'Queen &amp; Religion<br>1558–1569' },
    { id: 'KT 2', sub: 'Plots &amp; Armada<br>1569–1588' },
    { id: 'KT 3', sub: 'Society &amp; Voyages<br>1558–1588' },
  ],
  coverUspBullet3: '2 Unseen Paper 2B Mocks, 4 Maps & Grade 9 Answers',
  howToUseTip3Prefix: 'Check Who’s Who, 4-Map Atlas, Matrices, Quizzes & 2 Unseen Papers at the back:',
  howToUseMixTitle: 'Mix Across Topics',
  howToUseExamText:
    'a <b>2-page 4-Map Atlas</b>, Plots &amp; Religion Reference Matrices, Paper 2B exam technique (updated for the 2024+ 3-Aspect rule), Grade 9 worked models &amp; upgrade labs, and <b>TWO full Unseen Practice Papers (32 marks each)</b> with ruled writing pages.',
  howToUseLadderPreExam:
    'Jump between KT 1–KT 3 randomly to practise 4m features, 12m causation, and 16m 3-aspect essays.',
  backCoverQuizBlurb:
    'Tiered recall questions across KT 1–KT 3 plus three Mixed-KT Challenges with a complete Answer Key at the back — ideal for solo checking or family quizzes.',
  copyrightProvenanceHtml:
    '<p><b>Specification Accuracy Notice:</b> Written strictly within Pearson Edexcel&rsquo;s 1558&ndash;1588 examined window (excluding post-1588 late-Elizabethan content such as the 1601 Poor Law, 1601 Essex Rebellion, or 1599 Globe Theatre) and aligned to the June 2024+ mark scheme (3-aspect threshold for 12&ndash;16/16; zero SPaG marks on Paper 2B).</p><p><b>Archival &amp; Cartographic Provenance:</b> All four historical maps on pages 34&ndash;35 (1558 Foreign Threats, 1569 Northern Earls Revolt, 1588 Spanish Armada Campaign, and 1584&ndash;90 Raleigh &amp; Roanoke) are original HistoryStep cartographic plates rendered from Natural Earth public-domain coastlines (100% commercial Hub IP; zero AI artwork).</p>',
  backInsideMockBullet:
    '<b>Full Printable Mock Papers &amp; Mark Schemes</b> &mdash; practise Paper 2 British Depth under authentic 55-minute timing.',
  contentsBackmatterHtml: `
    <div><b>p. 30</b> &mdash; Connecting the 3 Key Topics</div>
    <div><b>p. 31</b> &mdash; My Re-Test List (25 Rows)</div>
    <div><b>pp. 32&ndash;33</b> &mdash; Who&rsquo;s Who &amp; 15 Anchor Dates</div>
    <div><b>pp. 34&ndash;35</b> &mdash; 4-Map Elizabethan Atlas</div>
    <div><b>pp. 36&ndash;37</b> &mdash; Plots, Religion &amp; Society Matrices</div>
    <div><b>pp. 38&ndash;39</b> &mdash; Turning Points &amp; 16m Essay Lab</div>
    <div><b>pp. 40&ndash;51</b> &mdash; 120 Quick-Fire Quiz Questions</div>
    <div><b>pp. 52&ndash;53</b> &mdash; Technique, Caps &amp; Glossary</div>
    <div><b>pp. 54&ndash;59</b> &mdash; Grade 9 Models &amp; Upgrade Labs</div>
    <div><b>pp. 60&ndash;73</b> &mdash; Unseen Mock 1 + Answers &amp; QR</div>
    <div><b>pp. 74&ndash;87</b> &mdash; Unseen Mock 2 + Answers &amp; QR</div>
    <div><b>pp. 88&ndash;96</b> &mdash; Exam Countdown, Quiz Key &amp; Hub</div>`,
  accentNavy: '#0f243e',
  accentGold: '#d9a441',
  accentCream: '#faf7f0',
  coverImage: '/images/eee/iconic/elizabeth_i_armada_portrait_woburn_hires.jpg',
  coverCaption:
    'Queen Elizabeth I, the Armada Portrait (c. 1588), Woburn Abbey version, English School (Public Domain)',
  coverCreditFull:
    'Front cover plate: Queen Elizabeth I, the Armada Portrait (c. 1588), oil on panel, Woburn Abbey version, anonymous 16th-century English School (formerly attributed to George Gower). Faithful 2D reproduction via Wikimedia Commons (File:Elizabeth I (Armada Portrait).jpg, PD-Art / PD-old-100-expired). Public Domain worldwide.',
  sourceAImage: null,
  practiceSourceAImage: null,
  ktSummaries: [
    {
      id: 'KT 1',
      name: 'Queen, Government & Religion, 1558–69',
      turningPoint:
        'Elizabeth’s 1558 accession (£300,000 debt, legitimacy doubts, Calais lost, Auld Alliance), 1559 Acts of Supremacy & Uniformity, 57 Royal Injunctions, 1566 Vestments row, Alba in Flanders (1567), £85,000 Genoese loan (1568) & Mary, Queen of Scots fleeing to England (May 1568).',
      continuity:
        'Unpaid JPs & Lords Lieutenant, reliance on Parliament for war taxes, stubborn northern Catholic loyalty, Church papists & Elizabeth’s refusal to marry or name an heir persisted throughout the 1560s.',
    },
    {
      id: 'KT 2',
      name: 'Challenges at Home & Abroad, 1569–88',
      turningPoint:
        'Revolt of the Northern Earls (1569), Papal Bull (1570), Ridolfi (1571), Throckmorton (1583), Walsingham’s spies, Babington cipher trap (1586), Mary’s execution (8 Feb 1587), Drake’s raids, Treaty of Nonsuch (1585), Cadiz raid (1587) & defeat of the Spanish Armada (1588).',
      continuity:
        'Catholic subversion persisted across two decades while Anglo-Spanish political, religious, and commercial rivalry steadily hardened from shadow loans into open war by 1585–88.',
    },
    {
      id: 'KT 3',
      name: 'Elizabethan Society & Age of Exploration, 1558–88',
      turningPoint:
        '70+ new grammar schools, James Burbage’s The Theatre (1576), 1572 Vagabonds Act (poor rate + whipping), 1576 Poor Relief Act, Mercator maps & Hawkins’s race-built galleons, Drake’s circumnavigation (1577–80) & Raleigh’s Roanoke colonies (1585–87).',
      continuity:
        'Rigid class & gender barriers (30% male / 10% female literacy), field labour from age six, fear of vagabonds & heavy reliance on woollen cloth exports stayed entrenched across 1558–88.',
    },
  ],
  seriesOthers: [
    { title: 'Medicine Through Time, c1250–present', meta: 'Paper 1 · Option 11' },
    { title: 'Weimar & Nazi Germany, 1918–39', meta: 'Paper 3 · Option 31' },
    { title: 'Conflict in the Middle East, 1945–95', meta: 'Paper 2 · Option P5' },
    { title: 'Superpower Relations & the Cold War, 1941–91', meta: 'Paper 2 · Option P4' },
    { title: 'Crime & Punishment in Britain, c1000–present', meta: 'Paper 1 · Option 10' },
    { title: 'The American West, c1835–c1895', meta: 'Paper 2 · Option P3' },
    { title: 'Anglo-Saxon & Norman England, c1060–88', meta: 'Paper 2 · Option B1' },
    { title: 'Migrants in Britain, c800–present', meta: 'Paper 1 · Option 13' },
  ],
  kdpSubtitle:
    'For Edexcel Paper 2 (1HI0/B4): 1558–88 — 12 Blurt Spreads, 4 Maps, 120 Quiz Qs & 2 Unseen Practice Papers',
  kdpKeywords: [
    'edexcel gcse history early elizabethan england blurt',
    'early elizabethan england 1558 88 revision book',
    'edexcel 1hi0 paper 2 option b4 workbook',
    'gcse history active recall blurt workbook',
    'elizabethan england grade 9 model answers 2026',
    'year 10 year 11 edexcel paper 2 british depth',
    'gcse history spanish armada mary queen of scots',
  ],
};

// =========================================================================
// EXACT 96-PAGE EVEN MAP (STRICT L/R PARITY THROUGHOUT)
// =========================================================================

export function buildEeePageMap(lessonCount) {
  // Expected lessonCount = 12 -> totalPages = 96
  const spreadStart = 6;
  const spreadEnd = 5 + lessonCount * 2; // 29 (R)
  const bigPicture = spreadEnd + 1; // 30 (L)
  const retest = spreadEnd + 2; // 31 (R)
  const whosWho1 = spreadEnd + 3; // 32 (L)
  const whosWho2 = spreadEnd + 4; // 33 (R)
  const atlasPage1 = spreadEnd + 5; // 34 (L)
  const atlasPage2 = spreadEnd + 6; // 35 (R)
  const matrixPage1 = spreadEnd + 7; // 36 (L)
  const matrixPage2 = spreadEnd + 8; // 37 (R)
  const turningPointsPage = spreadEnd + 9; // 38 (L)
  const essayLabPage = spreadEnd + 10; // 39 (R)
  const quizStart = spreadEnd + 11; // 40 (L)
  const quizEnd = quizStart + 11; // 51 (R)
  const examTech = quizEnd + 1; // 52 (L)
  const capsGloss = quizEnd + 2; // 53 (R)
  const modelsStart = quizEnd + 3; // 54 (L)
  const modelsEnd = modelsStart + 5; // 59 (R) — 6 pages of Models & Upgrade Labs
  // Unseen Practice Paper 2B — Mock 1 (14p: 60–73)
  const practiceASec = modelsEnd + 1; // 60 (L)
  const practiceAWriteStart = practiceASec + 1; // 61 (R)
  const practiceAWriteEnd = practiceAWriteStart + 7; // 68 (L)
  const practiceAModelsStart = practiceAWriteEnd + 1; // 69 (R)
  const practiceAModelsEnd = practiceAModelsStart + 3; // 72 (L)
  const practiceASelfMark = practiceAModelsEnd + 1; // 73 (R)
  // Unseen Practice Paper 2B — Mock 2 (14p: 74–87)
  const practiceBSec = practiceASelfMark + 1; // 74 (L)
  const practiceBWriteStart = practiceBSec + 1; // 75 (R)
  const practiceBWriteEnd = practiceBWriteStart + 7; // 82 (L)
  const practiceBModelsStart = practiceBWriteEnd + 1; // 83 (R)
  const practiceBModelsEnd = practiceBModelsStart + 3; // 86 (L)
  const practiceBSelfMark = practiceBModelsEnd + 1; // 87 (R)
  // Exam-Week Countdown & Night-Before Evidence Sheet (2p: 88–89)
  const countdownPage = practiceBSelfMark + 1; // 88 (L)
  const evidenceSheetPage = countdownPage + 1; // 89 (R)
  // Answer Key (6p: 90–95) + Back Inside (96)
  const quizAnsStart = evidenceSheetPage + 1; // 90 (L)
  const quizAnsEnd = quizAnsStart + 5; // 95 (R)
  const backInside = quizAnsEnd + 1; // 96 (L)

  return {
    lessonCount,
    spreadStart,
    spreadEnd,
    bigPicture,
    retest,
    whosWho1,
    whosWho2,
    atlasPage1,
    atlasPage2,
    matrixPage1,
    matrixPage2,
    turningPointsPage,
    essayLabPage,
    quizStart,
    quizEnd,
    examTech,
    capsGloss,
    modelsStart,
    modelsEnd,
    practiceSecA: practiceASec,
    practiceSecB: practiceBSec,
    practiceASec,
    practiceAWriteStart,
    practiceAWriteEnd,
    practiceAModelsStart,
    practiceAModelsEnd,
    practiceASelfMark,
    practiceBSec,
    practiceBWriteStart,
    practiceBWriteEnd,
    practiceBModelsStart,
    practiceBModelsEnd,
    practiceBSelfMark,
    examWriteStart: practiceAWriteStart,
    examWriteEnd: practiceAWriteEnd,
    practiceModelsStart: practiceAModelsStart,
    practiceModelsEnd: practiceAModelsEnd,
    selfMark: practiceASelfMark,
    countdownPage,
    evidenceSheetPage,
    quizAnsStart,
    quizAnsEnd,
    backInside,
    totalPages: backInside,
  };
}

// =========================================================================
// IN-MEMORY MONOCHROME HATCH RASTERISER FOR THE 4 NATURAL EARTH EEE SVGs
// =========================================================================

export async function prepareEeeAtlasImages(rootDir) {
  const sharedPatterns = `
    <pattern id="eeeHatchDiag" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="10" height="10" fill="#ffffff"/>
      <line x1="0" y1="0" x2="0" y2="10" stroke="#6b7280" stroke-width="1.05"/>
    </pattern>
    <pattern id="eeeHatchRev" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
      <rect width="10" height="10" fill="#f5f5f5"/>
      <line x1="0" y1="0" x2="0" y2="10" stroke="#4b5563" stroke-width="1.15"/>
    </pattern>
    <pattern id="eeeDots" width="9" height="9" patternUnits="userSpaceOnUse">
      <rect width="9" height="9" fill="#ffffff"/>
      <circle cx="2.5" cy="2.5" r="1.05" fill="#6b7280"/>
      <circle cx="7" cy="7" r="1.05" fill="#6b7280"/>
    </pattern>`;

  const printClarityCss = `
      /* Print-only legibility & white label halo boost (zero mutation of web SVGs) */
      .ev-red, .ev-amber, .ev-orange, .ev-navy, .ev-purple, .ev-green, .pin-title {
        font-size: 10.6px !important; font-weight: 800 !important;
        paint-order: stroke fill !important; stroke: #ffffff !important;
        stroke-width: 5.2px !important; stroke-linejoin: round !important;
      }
      .ev-sub, .pin-sub {
        font-size: 8.9px !important; font-weight: 600 !important;
        paint-order: stroke fill !important; stroke: #ffffff !important;
        stroke-width: 4.5px !important; stroke-linejoin: round !important;
      }
      .lbl-eng, .lbl-sct, .lbl-sct-ind, .lbl-fra, .lbl-esp, .lbl-spn, .lbl-spn-sm, .lbl-ned, .lbl-irl, .lbl-rebel-zone {
        font-size: 11px !important; font-weight: 800 !important;
        paint-order: stroke fill !important; stroke: #ffffff !important;
        stroke-width: 5.4px !important; stroke-linejoin: round !important;
      }
      .lbl-sub {
        font-size: 8.4px !important;
        paint-order: stroke fill !important; stroke: #ffffff !important;
        stroke-width: 4.2px !important; stroke-linejoin: round !important;
      }
      .city-lbl, .city-lbl-maj {
        font-size: 9.2px !important;
        paint-order: stroke fill !important; stroke: #ffffff !important;
        stroke-width: 4.5px !important; stroke-linejoin: round !important;
      }
      .frontier-lbl {
        font-size: 9.2px !important;
        paint-order: stroke fill !important; stroke: #ffffff !important;
        stroke-width: 4.6px !important; stroke-linejoin: round !important;
      }
      .sea-lbl, .sea-lbl-sm, .sea-lbl-xs {
        paint-order: stroke fill !important; stroke: #f3f4f6 !important;
        stroke-width: 3.6px !important; stroke-linejoin: round !important;
      }
      .riv-lbl { opacity: 0.48 !important; paint-order: stroke fill !important; stroke: #ffffff !important; stroke-width: 3px !important; }
      .leg-title { font-size: 10.6px !important; }
      .leg-sub { font-size: 8.9px !important; }
  `;

  const commonSwaps = [
    ['#cbe7f9', '#f3f4f6', 'both'],
    ['#ece7dc', '#ffffff', 'fill'],
    ['#dbeafe', '#dfe3e8', 'fill'],
    ['#93c5fd', '#d1d5db', 'fill'],
    ['#fde68a', 'url(#eeeHatchDiag)', 'fill'],
    ['#fecdd3', 'url(#eeeHatchRev)', 'fill'],
    ['#fed7aa', 'url(#eeeDots)', 'fill'],
    ['#bbf7d0', 'url(#eeeHatchDiag)', 'fill'],
    ['#d1fae5', 'url(#eeeHatchDiag)', 'fill'],
    ['#fef3c7', 'url(#eeeHatchDiag)', 'fill'],
    ['#be123c', '#000000', 'both'],
    ['#9f1239', '#000000', 'both'],
    ['#991b1b', '#000000', 'both'],
    ['#881337', '#000000', 'both'],
    ['#ef4444', '#111827', 'both'],
    ['#7f1d1d', '#000000', 'both'],
    ['#1d4ed8', '#111827', 'both'],
    ['#1e40af', '#000000', 'both'],
    ['#1e3a8a', '#000000', 'both'],
    ['#0369a1', '#374151', 'both'],
    ['#0284c7', '#4b5563', 'both'],
    ['#0c4a6e', '#111827', 'both'],
    ['#b45309', '#111827', 'both'],
    ['#d97706', '#1f2937', 'both'],
    ['#92400e', '#000000', 'both'],
    ['#9a3412', '#000000', 'both'],
    ['#c2410c', '#111827', 'both'],
    ['#6b21a8', '#111827', 'both'],
    ['#7c3aed', '#111827', 'both'],
    ['#3730a3', '#111827', 'both'],
    ['#047857', '#1f2937', 'both'],
    ['#065f46', '#000000', 'both'],
    ['#0f766e', '#111827', 'both'],
    ['#166534', '#111827', 'both'],
  ];

  const specs = [
    { key: 'map1558', file: 'public/images/eee/kt1/eee_map_l1_england_foreign_threats_1558.svg' },
    { key: 'map1569', file: 'public/images/eee/kt2/eee_map_l5_northern_earls_revolt_1569.svg' },
    { key: 'map1588', file: 'public/images/eee/kt2/eee_map_l8_spanish_armada_campaign_1588.svg' },
    { key: 'mapVirginia', file: 'public/images/eee/kt3/eee_map_l12_raleigh_roanoke_virginia_1584_90.svg' },
  ];

  const out = {};
  for (const sp of specs) {
    let svg = fs.readFileSync(path.join(rootDir, sp.file), 'utf8');
    // Trim top dark navy banner (y=0..58) so the map fills the print frame cleanly without an ink slab
    svg = svg.replace(/viewBox="0 0 1080 740"/, 'viewBox="0 58 1080 682"');
    svg = svg.replace(/height="740"/, 'height="682"');
    // Unify minor date/number wording with the Left Knowledge Sheets
    svg = svg.replace(/\(9 Aug\)/g, '(Aug 1588)');
    svg = svg.replace(/Lane’s 107-Man Garrison &amp; White’s 118 Settlers/g, 'Lane’s 108 Men (1585) &amp; White’s 115 Settlers (1587)');
    svg = svg.replace(/Lane's 107-Man Garrison &amp; White's 118 Settlers/g, 'Lane’s 108 Men (1585) &amp; White’s 115 Settlers (1587)');
    svg = svg.replace(/THE HISTORY REVISION HUB/gi, 'HISTORYSTEP');
    // Inject monochrome hatch patterns
    if (/<defs>/i.test(svg)) {
      svg = svg.replace(/<defs>/i, `<defs>${sharedPatterns}`);
    } else {
      svg = svg.replace(/<svg([^>]*)>/i, `<svg$1><defs>${sharedPatterns}</defs>`);
    }
    // Soften graticule lines so grid never competes with arrows/labels
    svg = svg.replace(/stroke-opacity="0\.16"/g, 'stroke-opacity="0.08"');
    // Lighten Map 2's built-in rebel-hatch pattern for crisp B&W readability
    svg = svg.replace(
      /<pattern id="rebel-hatch"[\s\S]*?<\/pattern>/,
      `<pattern id="rebel-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="10" height="10" fill="#f3f4f6"/><line x1="0" y1="0" x2="0" y2="10" stroke="#4b5563" stroke-width="1.15" stroke-opacity="0.55"/></pattern>`,
    );
    // Surgical per-map coordinate decluttering (in-memory ONLY; zero mutation of web SVGs)
    if (sp.key === 'map1558') {
      svg = svg.replace(
        /<text data-check-box="1" x="490\.7" y="136\.4" text-anchor="middle" class="lbl-sct"><tspan x="490\.7" dy="0">KINGDOM OF SCOTLAND<\/tspan><tspan x="490\.7" dy="10\.2" class="lbl-sub">\(Mary of Guise • Auld Alliance\)<\/tspan><\/text>/,
        '<text data-check-box="1" x="432" y="114" text-anchor="middle" class="lbl-sct"><tspan x="432" dy="0">KINGDOM OF SCOTLAND</tspan><tspan x="432" dy="10.8" class="lbl-sub">(Mary of Guise)</tspan></text>',
      );
      svg = svg.replace(
        /<text data-check-box="1" x="672\.2" y="331\.1" text-anchor="start" class="ev-red"><tspan x="672\.2" dy="0">LOSS OF CALAIS \(JAN 1558\)<\/tspan><tspan x="672\.2" dy="10\.2" class="ev-sub">&amp; Treaty of Cateau-Cambrésis \(Apr 1559\)<\/tspan><\/text>/,
        '<text data-check-box="1" x="688" y="344" text-anchor="start" class="ev-red"><tspan x="688" dy="0">LOSS OF CALAIS (JAN 1558)</tspan><tspan x="688" dy="11.2" class="ev-sub">&amp; Cateau-Cambrésis (Apr 1559)</tspan></text>',
      );
    } else if (sp.key === 'map1569') {
      // Move Heartland label clear of Durham->York march arrows
      svg = svg.replace(
        /<text data-check-box="1" x="534\.1" y="341\.1" text-anchor="middle" class="lbl-rebel-zone"><tspan x="534\.1" dy="0">NORTHERN EARLS’<\/tspan><tspan x="534\.1" dy="10\.2" class="lbl-sub">HEARTLAND \(Percy &amp; Neville\)<\/tspan><\/text>/,
        '<text data-check-box="1" x="458" y="370" text-anchor="middle" class="lbl-rebel-zone"><tspan x="458" dy="0">EARLS’ HEARTLAND</tspan><tspan x="458" dy="10.8" class="lbl-sub">(Percy &amp; Neville)</tspan></text>',
      );
      // Relocate 6. Earls Flee into open left margin with crisp leader line
      svg = svg.replace(
        /<line x1="476\.8" y1="202\.6" x2="465\.4" y2="194\.7" stroke="#ffffff"([^/]*)\/>/g,
        '<line x1="476.8" y1="202.6" x2="404" y2="206" stroke="#ffffff"$1/>',
      );
      svg = svg.replace(
        /<line x1="476\.8" y1="202\.6" x2="465\.4" y2="194\.7" stroke="#b45309"([^/]*)\/>/g,
        '<line x1="476.8" y1="202.6" x2="404" y2="206" stroke="#b45309"$1/>',
      );
      svg = svg.replace(
        /<text data-check-box="1" x="460\.4" y="192\.7" text-anchor="end" class="ev-amber"><tspan x="460\.4" dy="0">6\. Earls Flee into Scotland \(Dec 1569\)<\/tspan><tspan x="460\.4" dy="10\.6" class="ev-sub">~450 Rebels Executed; Council of North Reshaped<\/tspan><\/text>/,
        '<text data-check-box="1" x="398" y="204" text-anchor="end" class="ev-amber"><tspan x="398" dy="0">6. Earls Flee to Scotland (Dec 1569)</tspan><tspan x="398" dy="11.4" class="ev-sub">~450 Executed; Council Reshaped</tspan></text>',
      );
      // Evenly space right-side numbered callouts 1, 2, 3, 5 in open North Sea
      svg = svg.replace(
        /x2="661\.4" y2="237"/g,
        'x2="662" y2="220"',
      ).replace(
        /x="666\.4" y="235"/g,
        'x="668" y="218"',
      ).replace(
        /x="666\.4"/g,
        'x="668"',
      ).replace(
        /x2="670\.8" y2="285\.8"/g,
        'x2="672" y2="278"',
      ).replace(
        /x="675\.8" y="283\.8"/g,
        'x="678" y="276"',
      ).replace(
        /x="675\.8"/g,
        'x="678"',
      ).replace(
        /x2="693\.5" y2="388\.8"/g,
        'x2="692" y2="398"',
      ).replace(
        /x="698\.5" y="386\.8"/g,
        'x="698" y="396"',
      ).replace(
        /x="698\.5"/g,
        'x="698"',
      );
      // Soften river label clutter next to rebel arrows
      svg = svg.replace(/>R\. Tyne</g, ' style="opacity:0.4">R. Tyne<').replace(/>R\. Tees</g, ' style="opacity:0.4">R. Tees<');
    } else if (sp.key === 'map1588') {
      // Dover Strait declutter: separate England, London, Tilbury, Dutch Rebels, Parma, Gravelines & Calais
      svg = svg.replace(
        /<text data-check-box="1" x="650" y="253" text-anchor="middle" class="sea-lbl">North Sea<\/text>/,
        '<text data-check-box="1" x="608" y="246" text-anchor="middle" class="sea-lbl">North Sea</text>',
      );
      svg = svg.replace(
        /<text data-check-box="1" x="553\.7" y="332\.1" text-anchor="middle" class="lbl-eng"><tspan x="553\.7" dy="0">ENGLAND &amp; WALES<\/tspan><tspan x="553\.7" dy="9\.8" class="lbl-sub">Queen Elizabeth I<\/tspan><\/text>/,
        '<text data-check-box="1" x="558" y="294" text-anchor="middle" class="lbl-eng"><tspan x="558" dy="0">ENGLAND &amp; WALES</tspan><tspan x="558" dy="10.8" class="lbl-sub">Queen Elizabeth I</tspan></text>',
      );
      svg = svg.replace(
        /<text data-check-box="1" x="448\.1" y="324\.3" text-anchor="middle" class="lbl-irl">IRELAND<\/text>/,
        '<text data-check-box="1" x="434" y="332" text-anchor="middle" class="lbl-irl">IRELAND</text>',
      );
      svg = svg.replace(
        /<text data-check-box="1" x="488\.1" y="314\.5" text-anchor="start" class="city-lbl">Dublin<\/text>/,
        '<text data-check-box="1" x="476" y="311" text-anchor="end" class="city-lbl">Dublin</text>',
      );
      svg = svg.replace(
        /<text data-check-box="1" x="585\.7" y="374\.3" text-anchor="end" class="city-lbl-maj">London<\/text>/,
        '<text data-check-box="1" x="578" y="378" text-anchor="end" class="city-lbl-maj">London</text>',
      );
      svg = svg.replace(
        /<text data-check-box="1" x="597\.3" y="352\.4" text-anchor="middle" class="city-lbl"><tspan x="597\.3" dy="0">Tilbury Camp<\/tspan><tspan x="597\.3" dy="8\.8">\(Aug 1588\)<\/tspan><\/text>/,
        '<text data-check-box="1" x="592" y="338" text-anchor="middle" class="city-lbl"><tspan x="592" dy="0">Tilbury Camp</tspan><tspan x="592" dy="9.8">(Aug 1588)</tspan></text>',
      );
      // Remove tiny colliding Flushing dot & label
      svg = svg.replace(/<circle cx="659\.7" cy="362\.7"[^>]*\/>\s*/g, '');
      svg = svg.replace(/<text data-check-box="1" x="665\.7" y="359\.7"[^>]*>Flushing<\/text>\s*/g, '');
      // Push Dutch Rebels & Spanish Netherlands clear into open right space
      svg = svg.replace(
        /<text data-check-box="1" x="703\.4" y="325\.1" text-anchor="middle" class="lbl-ned"><tspan x="703\.4" dy="0">DUTCH REBELS<\/tspan><tspan x="703\.4" dy="9\.8" class="lbl-sub">Sea Beggars Blockade<\/tspan><\/text>/,
        '<text data-check-box="1" x="748" y="316" text-anchor="middle" class="lbl-ned"><tspan x="748" dy="0">DUTCH REBELS</tspan><tspan x="748" dy="10.8" class="lbl-sub">Sea Beggars Blockade</tspan></text>',
      );
      svg = svg.replace(
        /<text data-check-box="1" x="699\.4" y="395\.6" text-anchor="middle" class="lbl-spn-sm"><tspan x="699\.4" dy="0">SPANISH NETHERLANDS<\/tspan><tspan x="699\.4" dy="9\.8" class="lbl-sub">Duke of Parma \(27,000\)<\/tspan><\/text>/,
        '<text data-check-box="1" x="768" y="398" text-anchor="middle" class="lbl-spn-sm"><tspan x="768" dy="0">SPANISH NETHERLANDS</tspan><tspan x="768" dy="10.8" class="lbl-sub">Duke of Parma (27,000)</tspan></text>',
      );
      // Separate 4. Calais Fireships & 5. Gravelines cleanly away from crossing arrows
      svg = svg.replace(/x2="647\.4" y2="439\.1"/g, 'x2="664" y2="450"')
               .replace(/x="652\.4" y="437\.1"/g, 'x="670" y="448"')
               .replace(/x="652\.4"/g, 'x="670"')
               .replace(/x2="641\.1" y2="282\.3"/g, 'x2="656" y2="256"')
               .replace(/x="646\.1" y="280\.3"/g, 'x="662" y="254"')
               .replace(/x="646\.1"/g, 'x="662"');
    } else if (sp.key === 'mapVirginia') {
      svg = svg.replace(/#e2e8f0/g, '#e5e7eb');
    }
    // Convert CSS style block colours to crisp print grayscale, then inject print halo/size overrides
    svg = svg.replace(/fill:\s*#[0-9a-fA-F]{3,6}/gi, (m) => {
      const hex = m.split(':')[1].trim().toLowerCase();
      if (['#ffffff', '#f8fafc', '#e0f2fe'].includes(hex)) return m;
      if (['#64748b', '#475569', '#0369a1', '#0284c7'].includes(hex)) return 'fill: #374151';
      if (hex === '#334155') return 'fill: #1f2937';
      return 'fill: #000000';
    });
    svg = svg.replace(/\]\]><\/style>/, `${printClarityCss}\n  ]]></style>`);
    svg = svg.replace(/rgba\(203,\s*231,\s*249,\s*0\.\d+\)/g, 'rgba(241,245,249,0.92)');
    // Swap inline fill/stroke attributes
    for (const [from, to, mode = 'both'] of commonSwaps) {
      const attr = mode === 'fill' ? 'fill' : mode === 'stroke' ? 'stroke' : '(?:fill|stroke)';
      const re = new RegExp(`(${attr})="${from}"`, 'gi');
      svg = svg.replace(re, `$1="${to}"`);
    }
    // Keep crisp border around cropped viewport
    svg = svg.replace(
      /<rect x="0\.75" y="0\.75" width="1078\.5" height="738\.5"[^>]*\/>/,
      '<rect x="0.75" y="58.75" width="1078.5" height="680.5" fill="none" stroke="#000000" stroke-width="1.5" />',
    );
    // Keep inset header bar clean dark grey/black with white label
    const buf = await sharp(Buffer.from(svg))
      .resize({ width: 1500, fit: 'inside' })
      .grayscale()
      .png({ compressionLevel: 9 })
      .toBuffer();
    out[sp.key] = `data:image/png;base64,${buf.toString('base64')}`;
  }
  return out;
}

// =========================================================================
// 120 UNIQUE, NON-MCQ, ZERO-LEAKAGE RETRIEVAL QUIZ QUESTIONS (KT 1–3 + 3 MIXED)
// =========================================================================

export function buildEeeQuizSections(rootDir, selectLessonRetrievalQuestions, getQuizPip) {
  const unitPath = path.join(rootDir, 'data', 'eee.json');
  const unitData = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
  const badRe =
    /which of the following|which statement|which option|all of the above|none of the above|select the|tick the|source [a-e]\b|this (?:source|poster|photo|photograph|image|cartoon|extract|graph|chart|speech|document|map|portrait|painting|woodcut)|shown above|above extract|in the box|in the passage|as shown|refer to|1601|1599|globe theatre|essex rebellion|how widespread was illiteracy|quietly give way over the silver crucifix|refused to conform to Parker'?s dress code in 1566|fatal flaw undermined Philip II.?s plan to link Medina Sidonia/i;
  const used = new Set();

  const polishQuestion = (qt) =>
    qt
      .replace(/as the head of the Church of England/i, 'as Supreme Governor of the Church of England')
      .replace(/by the end of Queen Elizabeth'?s reign/i, 'by the 1580s');

  const polishAnswer = (at) =>
    at
      .replace(/^19-Man Council$/i, 'Around 19 members')
      .replace(/^Twenty-six of Mary I'?s conservative bishops$/i, 'Conservative Catholic bishops appointed by Queen Mary I')
      .replace(/^All Catholic bishops except one \(26 of 27 bishops\)$/i, 'All Marian Catholic bishops except one')
      .replace(/^Prince James VI$/i, 'Prince James (later King James VI of Scotland)');

  const pickFromLesson = (lessonId, k, ktTag) => {
    const lesson = unitData.lessons.find((l) => l.id === lessonId);
    if (!lesson) throw new Error(`Missing lesson "${lessonId}" in data/eee.json`);
    const clean = (lesson.quiz || []).filter((x) => {
      const qt = String(x.question || x.q || '').trim();
      const at = String(x.answer || x.a || '').trim();
      return qt && at && !badRe.test(qt) && !badRe.test(at) && !used.has(qt.toLowerCase());
    });
    const picked = selectLessonRetrievalQuestions(clean, k);
    if (picked.length < k) {
      throw new Error(`Lesson "${lessonId}" supplied only ${picked.length}/${k} clean quiz questions`);
    }
    return picked.map((item) => {
      const rawQ = String(item.question || item.q || '').trim();
      const q = polishQuestion(rawQ);
      const a = polishAnswer(String(item.answer || item.a || '').trim());
      used.add(rawQ.toLowerCase());
      const { pips, level } = getQuizPip(item, a);
      return { lessonId, ktTag, q, a, pips, level };
    });
  };

  const specs = [
    {
      key: 'kt1',
      badge: 'KT 1',
      title: 'Queen, Government & Religion, 1558–69',
      subtitle: '1558 accession, debt, 1559 Religious Settlement, Puritans, Catholics & Mary, Queen of Scots',
      entries: [
        ['lesson_1_1', 5],
        ['lesson_1_2', 5],
        ['lesson_1_3', 5],
        ['lesson_1_4', 5],
      ],
    },
    {
      key: 'kt2',
      badge: 'KT 2',
      title: 'Challenges at Home & Abroad, 1569–88',
      subtitle: 'Northern Earls, Ridolfi, Throckmorton, Babington, Walsingham, Spain, Nonsuch, Cadiz & Armada',
      entries: [
        ['lesson_2_1', 5],
        ['lesson_2_2', 5],
        ['lesson_2_3', 5],
        ['lesson_2_4', 5],
      ],
    },
    {
      key: 'kt3',
      badge: 'KT 3',
      title: 'Elizabethan Society & Exploration, 1558–88',
      subtitle: 'Schools, theatre, poverty, 1572/1576 Poor Laws, navigation, Drake & Raleigh’s Virginia',
      entries: [
        ['lesson_3_1', 5],
        ['lesson_3_2', 5],
        ['lesson_3_3', 5],
        ['lesson_3_4', 5],
      ],
    },
    {
      key: 'synoptic',
      badge: 'MIXED A',
      title: 'Synoptic Mixed-KT Challenge I (1558–1588)',
      subtitle: 'Interleaved recall across Crown power, religious threats, Spanish war & Tudor life',
      entries: [
        ['lesson_1_1', 2, 'KT1'], ['lesson_1_2', 2, 'KT1'], ['lesson_1_3', 1, 'KT1'], ['lesson_1_4', 2, 'KT1'],
        ['lesson_2_1', 2, 'KT2'], ['lesson_2_2', 2, 'KT2'], ['lesson_2_3', 1, 'KT2'], ['lesson_2_4', 2, 'KT2'],
        ['lesson_3_1', 1, 'KT3'], ['lesson_3_2', 2, 'KT3'], ['lesson_3_3', 1, 'KT3'], ['lesson_3_4', 2, 'KT3'],
      ],
    },
    {
      key: 'synoptic',
      badge: 'MIXED B',
      title: 'Synoptic Mixed-KT Challenge II (1558–1588)',
      subtitle: 'Second mixed drill — test laws, dates, espionage, privateering & Roanoke specifics',
      entries: [
        ['lesson_1_1', 2, 'KT1'], ['lesson_1_2', 1, 'KT1'], ['lesson_1_3', 2, 'KT1'], ['lesson_1_4', 2, 'KT1'],
        ['lesson_2_1', 1, 'KT2'], ['lesson_2_2', 2, 'KT2'], ['lesson_2_3', 2, 'KT2'], ['lesson_2_4', 1, 'KT2'],
        ['lesson_3_1', 2, 'KT3'], ['lesson_3_2', 1, 'KT3'], ['lesson_3_3', 2, 'KT3'], ['lesson_3_4', 2, 'KT3'],
      ],
    },
    {
      key: 'synoptic',
      badge: 'MIXED C',
      title: 'Synoptic Mixed-KT Challenge III (1558–1588)',
      subtitle: 'Final exam-week sprint — key individuals, statutes, battles & voyages (1558–88)',
      entries: [
        ['lesson_1_1', 1, 'KT1'], ['lesson_1_2', 2, 'KT1'], ['lesson_1_3', 2, 'KT1'], ['lesson_1_4', 1, 'KT1'],
        ['lesson_2_1', 2, 'KT2'], ['lesson_2_2', 1, 'KT2'], ['lesson_2_3', 2, 'KT2'], ['lesson_2_4', 2, 'KT2'],
        ['lesson_3_1', 2, 'KT3'], ['lesson_3_2', 2, 'KT3'], ['lesson_3_3', 2, 'KT3'], ['lesson_3_4', 1, 'KT3'],
      ],
    },
  ];

  let nextNum = 1;
  return specs.map((sec, sIdx) => {
    const questions = sec.entries.flatMap(([id, count, tagOverride]) =>
      pickFromLesson(id, count, tagOverride || sec.badge.replace(/\s+/g, '')),
    );
    const numbered = questions.map((item) => ({ ...item, num: nextNum++ }));
    return {
      ...sec,
      sectionIndex: sIdx,
      questions: numbered,
      startNum: numbered[0].num,
      endNum: numbered[numbered.length - 1].num,
    };
  });
}

// =========================================================================
// WHO'S WHO (20 ESSENTIAL FIGURES & INSTITUTIONS) + 15 ANCHOR DATES
// =========================================================================

export const EEE_WHOS_WHO_P1 = [
  {
    name: 'Queen Elizabeth I',
    dates: 'Reigned 1558–1603',
    era: 'KT 1–3',
    role: 'Tudor Queen & Supreme Governor',
    detail: 'Inherited £300,000 debt, religious divide, and Calais loss in Nov 1558; forged the 1559 Middle Way, stayed unmarried, and led England to 1588 Armada victory.',
    examLink: 'Core anchor across every Key Topic — weigh her caution vs survival.',
  },
  {
    name: 'Sir William Cecil (Lord Burghley)',
    dates: 'Sec. 1558–72; Treas. 1572+',
    era: 'KT 1–2',
    role: 'Principal Secretary & Lord Treasurer',
    detail: 'Elizabeth’s closest Protestant adviser; drafted the 57 Royal Injunctions (1559), oversaw the 1568–69 Mary inquiry, and backed the 1584 Bond of Association.',
    examLink: 'Proves how a streamlined 19-man Privy Council steadied Tudor rule.',
  },
  {
    name: 'Robert Dudley (Earl of Leicester)',
    dates: '1532–1588',
    era: 'KT 1–2',
    role: 'Court favourite & Netherlands commander',
    detail: 'Puritan-leaning councillor who revealed Norfolk’s 1569 plot; led 7,400 soldiers after Nonsuch (1585), took Governor-General (1586), and held Ostend.',
    examLink: 'Essential for court patronage, clashing war aims, and Tilbury (1588).',
  },
  {
    name: 'Archbishop Matthew Parker',
    dates: 'Archbishop 1559–75',
    era: 'KT 1',
    role: 'Archbishop of Canterbury',
    detail: 'Moderate Protestant appointed to steady Elizabeth’s Church; published the 1566 Book of Advertisements and suspended 37 London clergy over vestments.',
    examLink: 'Shows how Elizabeth stood firm against Puritan pressure after 1566.',
  },
  {
    name: 'John Knox & Returning Puritans',
    dates: '1558–1566',
    era: 'KT 1',
    role: 'Scottish reformer & Geneva exiles',
    detail: 'Knox attacked female monarchy in print (1558); returning English exiles pushed to strip crucifixes and white surplices from parish worship.',
    examLink: 'Contrast Puritan aesthetic protests with Catholic dynastic danger.',
  },
  {
    name: 'Mary, Queen of Scots',
    dates: '1542–1587',
    era: 'KT 1–2',
    role: 'Catholic rival claimant & Scottish Queen',
    detail: 'Granddaughter of Margaret Tudor with son James VI (1566); fled scandal in Scotland (May 1568), became a magnet for 1569–86 plots, and was executed 8 Feb 1587.',
    examLink: 'Single biggest domestic security threat linking KT 1.4 and KT 2.1.',
  },
  {
    name: 'Pope Pius V & Catholic Recusants',
    dates: '1559–1570',
    era: 'KT 1–2',
    role: 'Papacy & English Catholic nobility',
    detail: 'Many stayed quiet Church papists in the 1560s until Pius V’s Feb 1570 Papal Bull (Regnans in Excelsis) excommunicated Elizabeth and urged disobedience.',
    examLink: 'Explains why Catholic faith hardened into suspected treason after 1570.',
  },
  {
    name: 'Duke of Norfolk & Northern Earls',
    dates: '1569–1572',
    era: 'KT 1–2',
    role: 'Senior English Catholic nobles',
    detail: 'Northumberland and Westmorland led 4,600 rebels into Durham Cathedral (Nov 1569); Norfolk plotted to wed Mary in 1569 and Ridolfi (1571) before execution (1572).',
    examLink: 'Proves political marginalisation and religion drove northern revolt.',
  },
  {
    name: 'Justices of the Peace & Parliament',
    dates: '1558–1588',
    era: 'KT 1 & 3',
    role: 'Local gentry & national legislature',
    detail: 'Unpaid gentry JPs policed shires, recusancy fines, and 1572/1576 poor rates; Parliament met rarely yet controlled laws and extraordinary war taxes.',
    examLink: 'Shows why Elizabeth lacked a standing army and had to persuade elites.',
  },
  {
    name: 'Sir Francis Walsingham',
    dates: 'Principal Sec. 1573–90',
    era: 'KT 2',
    role: 'Elizabeth’s spymaster & Secretary',
    detail: 'Built European spy rings, uncovered Throckmorton (1583), and used double agent Gilbert Gifford and codebreaker Thomas Phelippes to trap Mary in 1586.',
    examLink: 'Vital for explaining how England survived repeated Catholic plots.',
  },
];

export const EEE_WHOS_WHO_P2 = [
  {
    name: 'King Philip II of Spain',
    dates: 'Reigned 1556–98',
    era: 'KT 1–2',
    role: 'Catholic ruler of Spain & Netherlands',
    detail: 'Initially hoped to keep England Catholic; provoked by Genoese loan (1568), Drake’s raids, Nonsuch (1585), and Mary’s execution (1587) into launching the 1588 Armada.',
    examLink: 'Central foreign rival explaining gradual drift from uneasy peace to war.',
  },
  {
    name: 'Dukes of Alba & Parma',
    dates: '1567–1588',
    era: 'KT 1–2',
    role: 'Spanish commanders in the Netherlands',
    detail: 'Alba brought 10,000 troops in 1567; Parma recaptured Antwerp (1585) and assembled 27,000 invasion troops in 1588 but lacked a deep-water Flemish port.',
    examLink: 'Explains why Flanders was England’s biggest security flashpoint.',
  },
  {
    name: 'Duke of Medina Sidonia',
    dates: 'Armada 1588',
    era: 'KT 2',
    role: 'Commander of the Spanish Armada',
    detail: 'Seasick land aristocrat bound by Philip’s rigid orders; held the crescent up the Channel to Calais before fireships and Gravelines forced retreat north.',
    examLink: 'Crucial evidence when weighing Spanish planning flaws vs English tactics.',
  },
  {
    name: 'Lord Howard & Sir John Hawkins',
    dates: '1560s–1588',
    era: 'KT 2–3',
    role: 'Lord Admiral & Navy Treasurer',
    detail: 'Hawkins started England’s 1560s transatlantic slave voyages AND designed sleek race-built galleons; Howard led the Channel defence and Calais fireships (1588).',
    examLink: 'Links KT 3 ship technology directly to KT 2 Armada victory.',
  },
  {
    name: 'Sir Francis Drake',
    dates: 'c.1540–1596',
    era: 'KT 2–3',
    role: 'Privateer, explorer & vice-admiral',
    detail: 'First Englishman to circumnavigate the globe (1577–80, £400k silver, knighted 1581), raided Cadiz (1587, delaying Armada 1 year), and fought at Gravelines (1588).',
    examLink: 'Precision check: Magellan’s voyage was first globally; Drake was first Englishman.',
  },
  {
    name: 'Roger Ascham & James Burbage',
    dates: '1560s–1587',
    era: 'KT 3',
    role: 'Humanist royal tutor & theatre builder',
    detail: 'Ascham tutored Elizabeth and praised gentle humanism; Burbage opened London’s first permanent playhouse, The Theatre (1576), followed by the Curtain and Rose.',
    examLink: 'Anchors KT 3.1 change in education and commercial drama (pre-1588!).',
  },
  {
    name: 'Bess of Hardwick & Tudor Women',
    dates: '1558–1588',
    era: 'KT 3',
    role: 'Noblewoman vs ordinary women’s lives',
    detail: 'Wealthy women like Bess managed great estates via home tutoring, yet universities and grammar schools barred girls and barely 10% of women could read by the 1580s.',
    examLink: 'Proves sharp gender and class continuity across KT 3.1 answers.',
  },
  {
    name: 'Thomas Harman & the Elizabethan Poor',
    dates: '1563–1576',
    era: 'KT 3',
    role: 'Pamphleteer & displaced labourers',
    detail: 'Harman’s 1567 rogue pamphlets fed elite fear of “idle” beggars; enclosure and population growth pushed honest families into poverty before the 1572 & 1576 Poor Laws.',
    examLink: 'Explains why policies mixed harsh ear-burning with compulsory poor relief.',
  },
  {
    name: 'Sir Walter Raleigh & John White',
    dates: '1584–1590',
    era: 'KT 3',
    role: 'Virginia patent holder & 1587 governor',
    detail: 'Raleigh won the 1584 Virginia patent (never sailed himself) and funded Roanoke (1585 & 1587); artist John White led 115 settlers (men, women & children) before the 1588 Armada blocked relief until 1590.',
    examLink: 'Never write that Raleigh sailed to Virginia — he planned and financed it!',
  },
  {
    name: 'Chief Wingina, Manteo & Wanchese',
    dates: '1584–1586',
    era: 'KT 3',
    role: 'Algonquian Secotan leaders & envoys',
    detail: 'Manteo and Wanchese visited London (1584) aiding Thomas Harriot; Chief Wingina (Pemisapan) halted maize sales after English violence and was killed by Ralph Lane (June 1586).',
    examLink: 'Essential Indigenous perspective proving why Roanoke starved and collapsed.',
  },
];

export const EEE_ANCHOR_DATES = [
  ['Nov 1558', 'Elizabeth accedes'],
  ['May 1559', 'Religious Settlement'],
  ['1566', 'Vestments crisis'],
  ['May 1568', 'Mary flees south'],
  ['Nov 1569', 'Northern Earls'],
  ['Feb 1570', 'Papal Bull'],
  ['1571', 'Ridolfi Plot'],
  ['1572', 'Vagabonds Act'],
  ['1576', 'Poor Act / Theatre'],
  ['1577–80', 'Drake voyage'],
  ['1583', 'Throckmorton Plot'],
  ['Aug 1585', 'Nonsuch / Roanoke'],
  ['1586', 'Babington Plot'],
  ['Feb 1587', 'Mary executed'],
  ['Aug 1588', 'Armada defeated'],
];

// =========================================================================
// ROADMAP (p. 5) & BIG PICTURE (p. 30)
// =========================================================================

export function renderEeeRoadmapPage({ meta, totalPages }) {
  const rows = meta.ktSummaries
    .map(
      (k) => `
      <div class="rm-row">
        <div class="rm-id">${esc(k.id)}</div>
        <div class="rm-content">
          <h3>${esc(k.name)}</h3>
          <div class="rm-cols">
            <div><span class="rm-lbl">KEY TURNING POINTS</span><p>${esc(k.turningPoint)}</p></div>
            <div><span class="rm-lbl">CONTINUITY &amp; LIMITS</span><p>${esc(k.continuity)}</p></div>
          </div>
        </div>
      </div>`,
    )
    .join('');

  return `
  <section class="page recto info-page cme-3kt eee-roadmap" data-page="5" data-kind="roadmap">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Whole-Course Roadmap</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="htu-head">
      <h1>${esc(meta.roadmapTitle)}</h1>
      <p>${esc(meta.roadmapSub)}</p>
    </div>

    <div class="rm-list">${rows}</div>

    <div class="rm-bottom-grid">
      <div class="rm-box">
        <div class="rm-box-title">4 Core Threads Across 1558&ndash;1588</div>
        <div class="rm-chip-list">
          <div class="rm-item"><b>1. Crown Power &amp; Patronage</b><span>No standing army; ruling via Privy Council, unpaid JPs &amp; Parliament.</span></div>
          <div class="rm-item"><b>2. Religion &amp; Domestic Security</b><span>1559 Middle Way, Puritans, Catholic plots (1569&ndash;86) &amp; Mary Stuart.</span></div>
          <div class="rm-item"><b>3. Spain, Trade &amp; Sea Power</b><span>Antwerp cloth rows, Drake&rsquo;s privateering, Nonsuch (1585) &amp; 1588 Armada.</span></div>
          <div class="rm-item"><b>4. Society &amp; Global Reach</b><span>Grammar schools, theatres, 1572/76 Poor Laws, Mercator &amp; Virginia.</span></div>
        </div>
      </div>
      <div class="rm-box">
        <div class="rm-box-title">Paper 2 British Depth Format (32 Marks &middot; ~55 Mins)</div>
        <div class="rm-chip-list">
          <div class="rm-item"><b>Q1(a) &amp; Q1(b) &middot; Split Features (4m = 2&times;2m)</b><span>2025+ split format: two crisp paragraphs (valid feature + exact detail each).</span></div>
          <div class="rm-item"><b>Q2 &middot; Explain Why (12m &middot; 18 mins)</b><span>3 developed PEEL paragraphs (3+ aspects required) with PEEL Bookend Links.</span></div>
          <div class="rm-item"><b>Q3 or Q4 &middot; &ldquo;How Far?&rdquo; Essay (16m &middot; 25 mins)</b><span>Choose 1 of 2. 2024+ rule: 3+ aspects mandatory for 12&ndash;16/16 + verdict.</span></div>
          <div class="rm-item"><b>NO Sources &middot; NO SPaG Bonus &middot; Hard 1588 Stop</b><span>55 mins of 1h 50m Paper 2 (2025+). Zero post-1588 AQA topics (1601 Poor Law/Essex).</span></div>
        </div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; historystep.co.uk</span>
      <span>Page 5 of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeeBigPicturePage({ meta, pageNo, totalPages }) {
  const boxes = meta.ktSummaries
    .map(
      (k) => `
    <div class="bp-box">
      <div class="bp-head">
        <span class="kt-pill" style="margin-left:0;">${esc(k.id)}</span>
        <span class="bp-name">${esc(k.name)}</span>
      </div>
      <div class="bp-prompt">Biggest turning point &amp; 4 must-remember facts (dates, laws, or named people):</div>
      <div class="line"></div>
      <div class="line"></div>
      <div class="line"></div>
      <div class="line"></div>
    </div>`,
    )
    .join('');

  return `
  <section class="page verso pad-page cme-bp" data-page="${pageNo}" data-kind="big-picture">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Whole-Unit Big Picture</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>
    <div class="pad-intro">
      <h1>${esc(meta.bigPictureTitle)}</h1>
      <p>${esc(meta.bigPictureSub)}</p>
    </div>
    <div class="bp-grid cme-bp-grid">
      ${boxes}
      <div class="bp-box bp-thread">
        <div class="bp-head">
          <span class="bp-name">${esc(meta.bigPictureThreadLabel)}</span>
        </div>
        <div class="bp-prompt">${esc(meta.bigPictureThreadPrompt)}</div>
        <div class="line"></div>
        <div class="line"></div>
        <div class="line"></div>
        <div class="line"></div>
      </div>
    </div>
    <footer class="footer">
      <span>HistoryStep &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// 2-PAGE 4-MAP ELIZABETHAN HISTORICAL ATLAS (pp. 34–35 · 2 LARGE MAPS/PAGE)
// =========================================================================

export function renderEeeAtlasPage1({ meta, atlasUris, pageNo, totalPages }) {
  return `
  <section class="page verso info-page eee-atlas-page" data-page="${pageNo}" data-kind="eee-atlas-1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; 4-Map Elizabethan Atlas (1 of 2)</div>
      <div class="mini-right">KT 1 &amp; KT 2 &middot; Natural Earth Base</div>
    </header>

    <div class="htu-head" style="margin-bottom:2mm;">
      <h1>Geography of Threat: 1558 Encirclement &amp; 1569 Northern Revolt</h1>
      <p>Anchor KT 1 and KT 2 answers in real Tudor geography &mdash; spot why the <b>Auld Alliance</b> scared Elizabeth more than Spain in 1558, and why the <b>1569 Northern Earls</b> failed without Spanish ships at Hartlepool.</p>
    </div>

    <div class="eee-map-stack">
      <figure class="eee-map-card">
        <div class="eee-map-img"><img src="${atlasUris.map1558}" alt="Foreign Threats in 1558-60"></div>
        <figcaption><b>Map 1 &middot; Foreign Threats on Accession (1558&ndash;60):</b> France held Calais (Jan 1558) and troops in Scotland under Mary of Guise, forming an Auld Alliance pincer, while Philip II controlled England&rsquo;s vital Antwerp cloth market.</figcaption>
      </figure>

      <figure class="eee-map-card">
        <div class="eee-map-img"><img src="${atlasUris.map1569}" alt="Revolt of the Northern Earls 1569"></div>
        <figcaption><b>Map 2 &middot; Revolt of the Northern Earls (Nov&ndash;Dec 1569):</b> 4,600 rebels restored Latin Mass at Durham and took Hartlepool, yet Alba sent no Spanish troops, Mary was hurried south to Coventry, and Sussex&rsquo;s royal army crushed the rising.</figcaption>
      </figure>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Original Hub Cartography (Natural Earth Public Domain Base) &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeeAtlasPage2({ meta, atlasUris, pageNo, totalPages }) {
  return `
  <section class="page recto info-page eee-atlas-page" data-page="${pageNo}" data-kind="eee-atlas-2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; 4-Map Elizabethan Atlas (2 of 2)</div>
      <div class="mini-right">KT 2 &amp; KT 3 &middot; Natural Earth Base</div>
    </header>

    <div class="htu-head" style="margin-bottom:2mm;">
      <h1>Armada Defeat (1588) &amp; Raleigh&rsquo;s Virginia Colonies (1584&ndash;90)</h1>
      <p>Use these two plates to explain <b>why Spain&rsquo;s link-up off Flanders failed before storms struck</b>, and <b>how geography and the 1588 Armada sealed Roanoke&rsquo;s fate</b>.</p>
    </div>

    <div class="eee-map-stack">
      <figure class="eee-map-card">
        <div class="eee-map-img"><img src="${atlasUris.map1588}" alt="Defeat of the Spanish Armada 1588"></div>
        <figcaption><b>Map 3 &middot; Spanish Armada Campaign (May&ndash;Oct 1588):</b> Spanish galleons held their crescent to Calais, but Parma lacked a deep-water port, 8 fireships broke formation, Gravelines guns drove Spain north, and Atlantic gales wrecked 25+ ships off Ireland.</figcaption>
      </figure>

      <figure class="eee-map-card">
        <div class="eee-map-img"><img src="${atlasUris.mapVirginia}" alt="Raleigh Colonisation of Virginia 1584-90"></div>
        <figcaption><b>Map 4 &middot; Raleigh&rsquo;s Virginia Colonies (1584&ndash;90):</b> <i>The Tiger</i> grounded at Ocracoke Inlet ruining seed corn (1585), violence at Aquascogoc &amp; Dasamonquepeuc ended Secotan maize trade (1586), and the 1588 Armada delayed John White&rsquo;s return until 1590.</figcaption>
      </figure>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Original Hub Cartography (Natural Earth Public Domain Base) &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// 2-PAGE ELIZABETHAN MASTER REFERENCE MATRICES (pp. 36–37)
// =========================================================================

export function renderEeeMatrixPage1({ meta, pageNo, totalPages }) {
  const govRows = [
    ['Royal Court', 'Monarch’s household & palaces (Whitehall). Centre of patronage, fashion, and noble rivalry.', 'No standing army; loyalty depended on royal rewards and personal authority.'],
    ['Privy Council', '19 trusted advisers (e.g. Cecil, Dudley, Walsingham) advising daily policy and enforcement.', 'Could not force Elizabeth’s hand (e.g. marriage or Mary’s execution).'],
    ['Parliament', 'House of Lords + House of Commons. Passed statute laws and granted extraordinary war taxes.', 'Met only 13 times in 45 years; Elizabeth guarded royal prerogative tightly.'],
    ['Lords Lieutenant & JPs', 'Noble county defence chiefs & unpaid gentry Justices of the Peace policing every shire.', 'Unpaid locals sometimes enforced religious or poor laws loosely far from London.'],
  ];

  const relRows = [
    ['Act of Supremacy (May 1559)', 'Cut Rome’s legal power; named Elizabeth “Supreme Governor” (not Head); required Oath of Supremacy.', 'All Marian bishops except one refused and were replaced calmly by Protestants.'],
    ['Act of Uniformity (May 1559)', 'One English Book of Common Prayer (blended communion wording); 1s weekly fine for missing church.', 'Kept moderates and Church papists inside one church without harsh martyrdoms.'],
    ['57 Royal Injunctions (1559)', 'English Bible in every parish; banned pilgrimages & statues; kept hymns, surplices & 125 visitations.', '~8,000 parish priests conformed; only ~400 resigned, keeping villages calm.'],
    ['Puritan vs Catholic Threats', 'Puritans challenged aesthetics (1559 Crucifix; 1566 Vestments — 37 suspended). Catholics had rival heir Mary + 1570 Papal Bull.', 'Puritans stayed loyal to Elizabeth; foreign-backed Catholicism became existential treason.'],
  ];

  const plotRows = [
    ['Northern Earls', '1569–70', 'Earls of Northumberland & Westmorland; Duke of Norfolk', 'Hoped for Alba’s Spanish troops (never came)', 'Free Mary, restore Latin Mass & northern noble power; 4,600 in Durham Cathedral.', 'Crushed by Sussex; ~450 rebels hanged; Council of North under Puritan control.'],
    ['Ridolfi Plot', '1571', 'Roberto Ridolfi (Italian banker) & Duke of Norfolk', 'Pope Pius V & Philip II of Spain (Alba)', 'Assassinate Elizabeth, wed Norfolk to Mary, launch Spanish invasion.', 'Cecil & Walsingham uncovered coded letters; Norfolk executed (1572); 1571 Treasons Act.'],
    ['Throckmorton Plot', '1583', 'Francis Throckmorton (Catholic courier)', 'French Duke of Guise, funded by Philip II & Pope', 'French Catholic invasion to free Mary and restore Rome.', 'Walsingham watched Throckmorton; Spanish envoy Mendoza expelled; 1584 Bond of Association.'],
    ['Babington Plot', '1586', 'Anthony Babington & six young conspirators', 'Philip II of Spain (60,000 troops promised)', 'Murder Elizabeth and crown Mary; coded mail hidden in beer barrels.', 'Gilbert Gifford & Thomas Phelippes trapped Mary’s written approval -> executed 8 Feb 1587.'],
  ];

  return `
  <section class="page verso info-page cme-terms-page eee-matrix-page" data-page="${pageNo}" data-kind="eee-matrix-1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Master Reference Matrix (1 of 2)</div>
      <div class="mini-right">KT 1 &amp; KT 2 &middot; Crown, Faith &amp; Plots</div>
    </header>

    <div class="cg-sec">
      <div class="sec-h">1. Elizabethan Government Structure (1558) <span>Never treat &ldquo;the government&rdquo; as one single body</span></div>
      <table class="cme-ref-tbl">
        <thead><tr><th style="width:19%;">Body</th><th style="width:43%;">Core Role &amp; Power</th><th>Key Limit / Exam Point</th></tr></thead>
        <tbody>
          ${govRows.map(([a, b, c]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="cg-sec" style="margin-top:2.8mm;">
      <div class="sec-h">2. The 1559 Religious Settlement &amp; Its Challengers <span>Separate Acts, Injunctions, Puritans &amp; Catholics</span></div>
      <table class="cme-ref-tbl">
        <thead><tr><th style="width:22%;">Measure / Challenge</th><th style="width:42%;">Key Features &amp; Terms</th><th>Impact &amp; Exam Value</th></tr></thead>
        <tbody>
          ${relRows.map(([a, b, c]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="cg-sec" style="margin-top:2.8mm;">
      <div class="sec-h">3. All Four Catholic Plots &amp; Revolts Compared (1569&ndash;1586) <span>Examiners penalise blurring plots together!</span></div>
      <table class="cme-ref-tbl cme-term-tbl">
        <thead><tr><th style="width:13%;">Plot</th><th style="width:8%;">Date</th><th style="width:19%;">Home Leaders</th><th style="width:18%;">Foreign Backers</th><th style="width:21%;">Aim &amp; Method</th><th>Outcome &amp; Significance</th></tr></thead>
        <tbody>
          ${plotRows.map(([p, d, h, f, a, o]) => `<tr><td><b>${esc(p)}</b></td><td><b>${esc(d)}</b></td><td>${esc(h)}</td><td>${esc(f)}</td><td>${esc(a)}</td><td>${esc(o)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="ex-check-strip" style="margin-top:auto;">
      <b>EXAMINER DISTINCTION:</b> Puritans challenged <i>how the Church looked</i> (crucifixes &amp; vestments) while staying loyal to Elizabeth. Catholics after 1570 had a rival Tudor queen (<b>Mary</b>), a <b>Papal Bull</b>, and <b>foreign invasion armies</b>.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Aligned to Pearson Edexcel 1HI0/B4 &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeeMatrixPage2({ meta, pageNo, totalPages }) {
  const spainRows = [
    ['1568', 'Genoese Loan & San Juan de Ulúa', 'Elizabeth seized £85,000 bound for Alba; Spain ambushed Hawkins & Drake.', 'Shut Antwerp cloth market and drove English captains into privateering.'],
    ['1572', 'Sea Beggars Expelled', 'Elizabeth ejected Dutch raiders to calm Philip; they seized Brill and widened revolt.', 'Kept Protestant rebellion alive opposite Kent, deepening Spanish suspicion.'],
    ['1577–81', 'Golden Hind & Knighthood', 'Drake seized £400,000 silver (Cacafuego); knighted at Deptford in 1581.', 'Turned commercial rivalry into a direct personal insult to King Philip II.'],
    ['1584–85', 'Orange Killed, Antwerp & Nonsuch', 'William of Orange murdered (1584); Antwerp fell (1585); Nonsuch sent 7,400 men.', 'Crossed Philip’s red line into open war; Dudley held Ostend despite rows.'],
    ['1587–88', 'Execution, Cadiz & Armada', 'Mary executed (Feb 1587); Drake sank 30 ships at Cadiz (Apr 1587); Armada failed (Aug 1588).', 'Cadiz delayed Spain 1 year & ruined barrel wood; fireships & guns broke the fleet.'],
  ];

  const poorRows = [
    ['Causes of Poverty (1558–88)', 'Population rose 3m → 4m; bread inflation + 1563 wage caps; enclosure for sheep (80% wool exports); 1570s bad harvests & Antwerp slumps.', 'Structural pressures pushed honest labourers onto roads — not just “laziness”.'],
    ['1563 Statute of Artificers', 'Capped maximum wages; forced trained workers to stay in trades; fined JPs who failed to collect alms.', 'Tried to control inflation and job movement, yet rising bread prices still squeezed families.'],
    ['1572 Vagabonds Act', 'Fit unlicensed beggars over 14 whipped & ear-burned (repeat = death); compulsory weekly poor rate & JP registers.', 'Mixed harsh deterrence for “idle” poor with permanent legal taxation for “impotent” poor.'],
    ['1576 Poor Relief Act', 'Parishes stocked raw wool, hemp, flax & iron so willing poor worked; refusers sent to Houses of Correction (Bridewells).', 'First national recognition that honest workers could face genuine unemployment.'],
  ];

  const virginiaRows = [
    ['Wrong Recruits & Feuds', '108 men sent in April 1585 were mostly soldiers & gentlemen chasing gold — few farmers; Grenville & Lane clashed.', 'Left the first Roanoke garrison unable to grow food or keep discipline.'],
    ['Spoiled Stores (The Tiger)', 'Late April sailing missed spring sowing; flagship The Tiger hit an Ocracoke sandbar, flooding seed corn & salt.', 'Forced starving settlers into total dependence on Algonquian maize trade.'],
    ['Violence & Chief Wingina', 'Grenville burned Aquascogoc over a silver cup (July 1585); disease & drought hit; Lane killed Chief Wingina (June 1586).', 'Ended local food trade cleanly — survivors abandoned Roanoke with Drake.'],
    ['1588 Armada Cut Relief', '115 settlers (men, women & children) under John White landed in 1587 (Virginia Dare born 18 Aug); Armada kept every English ship at home.', 'Three-year delay stranded settlers; only “CROATOAN” remained in August 1590.'],
  ];

  return `
  <section class="page recto info-page cme-terms-page eee-matrix-page eee-matrix-2" data-page="${pageNo}" data-kind="eee-matrix-2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Master Reference Matrix (2 of 2)</div>
      <div class="mini-right">KT 2 &amp; KT 3 &middot; Spain, Poverty &amp; Virginia</div>
    </header>

    <div class="cg-sec">
      <div class="sec-h">4. Escalation to War with Spain (1568&ndash;1588) <span>Link trade, religion &amp; Netherlands together</span></div>
      <table class="cme-ref-tbl cme-term-tbl">
        <thead><tr><th style="width:11%;">Date</th><th style="width:24%;">Flashpoint</th><th style="width:34%;">What Happened</th><th>Why It Escalated Tension</th></tr></thead>
        <tbody>
          ${spainRows.map(([d, f, w, y]) => `<tr><td><b>${esc(d)}</b></td><td><b>${esc(f)}</b></td><td>${esc(w)}</td><td>${esc(y)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="cg-sec" style="margin-top:2.8mm;">
      <div class="sec-h">5. Elizabethan Poor Laws (1563&ndash;1576) <span>STOP AT 1588 &mdash; Never cite AQA&rsquo;s 1601 Poor Law!</span></div>
      <table class="cme-ref-tbl">
        <thead><tr><th style="width:23%;">Statute</th><th style="width:41%;">Key Rules &amp; Measures</th><th>Continuity vs Change Verdict</th></tr></thead>
        <tbody>
          ${poorRows.map(([s, k, v]) => `<tr><td><b>${esc(s)}</b></td><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="cg-sec" style="margin-top:2.8mm;">
      <div class="sec-h">6. Examiner Taxonomy: Why Raleigh&rsquo;s Virginia Colonies Failed (1585&ndash;87) <span>Never write vague &ldquo;bad luck&rdquo;!</span></div>
      <table class="cme-ref-tbl cme-term-tbl">
        <thead><tr><th style="width:22%;">Failure Factor</th><th style="width:45%;">Exact Specific Detail (AO1)</th><th>Causal Impact on Collapse (AO2)</th></tr></thead>
        <tbody>
          ${virginiaRows.map(([f, d, c]) => `<tr><td><b>${esc(f)}</b></td><td>${esc(d)}</td><td>${esc(c)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="ex-check-strip" style="margin-top:auto;">
      <b>EDUCATION &amp; LEISURE SNAPSHOT (KT 3.1):</b> <b>Change:</b> 70+ grammar schools, Emmanuel College (1584), 1572 actor licences, The Theatre (1576), Curtain (1577) &amp; Rose (1587). <b>Continuity:</b> 30% male / 10% female literacy, field work from age 6, private noble tutors &amp; class-divided sports.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Aligned to Pearson Edexcel 1HI0/B4 &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// SYNOPTIC TURNING POINTS (p. 38) & 16-MARK ESSAY PLANNING LAB (p. 39)
// =========================================================================

export function renderEeeTurningPointsPage({ meta, pageNo, totalPages }) {
  const milestones = [
    ['1. May 1559 · The Religious Settlement', 'KT 1.2', 'Act of Supremacy (Supreme Governor) + Act of Uniformity (Prayer Book + 1s fine) + 57 Injunctions gave Elizabeth 10 relatively peaceful years while ~8,000 clergy conformed.'],
    ['2. May 1568 · Mary, Queen of Scots Arrives', 'KT 1.4', 'Landing in Cumbria after Scottish scandal handed Catholic dissidents a living Tudor heir on English soil. With no safe choice, house arrest bred 18 years of plots.'],
    ['3. 1569–70 · Northern Revolt & Papal Bull', 'KT 2.1', '4,600 rebels in Durham + Pope Pius V’s Feb 1570 excommunication ended early leniency, triggering 450 executions, 1571 Treasons Act, and £20 recusant fines by 1581.'],
    ['4. 1576–80 · Theatre, Poor Relief & Drake', 'KT 3.1–3', 'The Theatre (1576), the 1576 Poor Relief Act (recognising unemployment), and Drake’s £400k global voyage (1577–80) reshaped urban culture, welfare, and ocean ambition.'],
    ['5. Aug 1585 · Treaty of Nonsuch & Roanoke', 'KT 2.3 & 3.4', 'Sending 7,400 troops to the Netherlands turned cold rivalry with Spain into open war — later trapping Raleigh’s 1587 Roanoke settlers without relief ships until 1590.'],
    ['6. 1587–88 · Execution, Cadiz & Armada', 'KT 2.1–4', 'Babington cipher proof forced Mary’s execution (Feb 1587); Cadiz delayed Spain 1 year; fireships, fast culverins, Parma’s missing port & gales saved Protestant England.'],
  ];

  return `
  <section class="page verso info-page eee-tp-page" data-page="${pageNo}" data-kind="eee-turning-points">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Synoptic Turning Points (1558&ndash;1588)</div>
      <div class="mini-right">Linking KT 1, KT 2 &amp; KT 3</div>
    </header>

    <div class="htu-head" style="margin-bottom:2.6mm;">
      <h1>6 Synoptic Turning Points Across Elizabeth&rsquo;s First 30 Years</h1>
      <p>Top-band Paper 2B essays never treat Key Topics as separate boxes. Trace how religion, foreign war, and social pressures fed straight into each other from <b>November 1558 to August 1588</b>:</p>
    </div>

    <div class="eee-tp-list">
      ${milestones
        .map(
          ([t, kt, b]) => `
        <div class="eee-tp-row">
          <div class="eee-tp-tag">${esc(kt)}</div>
          <div class="eee-tp-body">
            <h3>${esc(t)}</h3>
            <p>${esc(b)}</p>
          </div>
        </div>`,
        )
        .join('')}
    </div>

    <div class="eee-cutoff-box">
      <div class="eee-cutoff-h">STRICT EDEXCEL 1HI0/B4 1588 CUT-OFF &mdash; DO NOT MIX UP WITH AQA!</div>
      <p>Pearson Edexcel Option B4 ends cleanly after the <b>1588 Spanish Armada</b> (with only the 1590 discovery of &ldquo;CROATOAN&rdquo; completing Raleigh&rsquo;s 1587 colony). Many online websites and AI summaries accidentally mix in AQA&rsquo;s 1568&ndash;1603 syllabus. <b>NEVER waste exam time revising or writing about:</b></p>
      <div class="eee-ban-grid">
        <div><b>&times; 1601 Poor Law</b><span>Use 1563, 1572 &amp; 1576 laws only!</span></div>
        <div><b>&times; 1599 Globe Theatre</b><span>Use The Theatre (1576), Curtain &amp; Rose!</span></div>
        <div><b>&times; 1601 Essex Rebellion</b><span>Outside 1558&ndash;88 &mdash; zero marks!</span></div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Strict Edexcel 1HI0/B4 Chronology &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeeEssayLabPage({ meta, pageNo, totalPages }) {
  const debates = [
    ['1. KT 1 · 1558 Threats', '‘The French threat was the biggest problem Elizabeth faced in 1558.’ How far do you agree?'],
    ['2. KT 1 · 1560s Faith', '‘The Catholic challenge was a greater threat than the Puritan challenge in 1559–69.’ How far do you agree?'],
    ['3. KT 2 · Domestic Plots', '‘The Revolt of the Northern Earls (1569) was the biggest threat to Elizabeth at home in 1569–86.’ How far?'],
    ['4. KT 2 · Armada Victory', '‘Bad weather was the main reason the Spanish Armada failed in 1588.’ How far do you agree?'],
    ['5. KT 3 · Poor Laws', '‘Elizabethan policies towards the poor changed completely between 1558 and 1588.’ How far do you agree?'],
    ['6. KT 3 · Exploration', '‘New ship and sailing technology was the main reason English voyages expanded in 1558–88.’ How far?'],
  ];

  return `
  <section class="page recto info-page eee-lab-page" data-page="${pageNo}" data-kind="eee-essay-lab">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; 16-Mark 3-Aspect Essay Planning Lab</div>
      <div class="mini-right">2024+/2026+ Paper 2B Drill</div>
    </header>

    <div class="htu-head" style="margin-bottom:2.2mm;">
      <h1>Plan 6 High-Probability 16-Mark Essays (3-Aspect Rule)</h1>
      <p>Since June 2024, scoring <b>12&ndash;16/16</b> requires covering <b>3+ distinct aspects of content</b> plus a sustained verdict. Before sitting Mocks 1 &amp; 2, plan 3 crisp aspects + your judgement for each debate below:</p>
    </div>

    <div class="eee-lab-grid">
      ${debates
        .map(
          ([tag, q]) => `
        <div class="eee-lab-card">
          <div class="eee-lab-head"><span>${esc(tag)}</span><b>16 marks &middot; 0 SPaG</b></div>
          <div class="eee-lab-q">${esc(q)}</div>
          <div class="eee-lab-lines">
            <div class="eee-lab-ln"><b>Aspect 1 (Agree):</b></div>
            <div class="eee-lab-ln"><b>Aspect 2 (Counter):</b></div>
            <div class="eee-lab-ln"><b>Aspect 3 (Own):</b></div>
            <div class="eee-lab-ln"><b>Criteria Verdict:</b></div>
          </div>
        </div>`,
        )
        .join('')}
    </div>

    <div class="ex-check-strip" style="margin-top:auto;">
      <b>SUSTAINED CRITERIA TIP:</b> Never end with &ldquo;both sides mattered&rdquo;. Judge using clear criteria &mdash; e.g. <i>root cause vs trigger</i>, <i>short-term vs long-term</i>, or <i>impact on towns vs rural poor</i>.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; 2024+ 3-Aspect Essay Planner &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// PAPER 2B (OPTION B4) EXAM TECHNIQUE (p. 52) & CAPS/GLOSSARY (p. 53)
// =========================================================================

export function renderEeeExamTechniquePage({ meta, pageNo, totalPages }) {
  const cards = [
    {
      qNum: 'Q1a / Q1b',
      sec: 'Split Features (2025+ Format · 2 × 2 marks)',
      marks: '4 marks · 6 mins',
      stem: 'Q1(a) Describe one feature of… [2] · Q1(b) Describe one feature of… [2]',
      steps: [
        '2025+ UPDATE: Edexcel split the old 4m question into Q1(a) [2m] and Q1(b) [2m] on two separate topics. Write one crisp short paragraph each!',
        'Hit ~25–36 words per feature: 1 mark for naming a valid feature + 1 mark for exact supporting detail. Zero long storytelling!',
        'Stay strictly inside the named topic and 1558–1588 date window (e.g. name the exact Act, date, or person).',
      ],
    },
    {
      qNum: 'Q2',
      sec: 'Explain Why — Causation Analysis',
      marks: '12 marks · 18 mins',
      stem: 'Explain why… (2 stimulus bullet points + own knowledge)',
      steps: [
        'Write strictly 3 developed PEEL paragraphs covering 3 DISTINCT aspects of content (~250–310 words). No 4th conclusion needed!',
        '2024+ RULE: The old Level 2 stimulus cap is GONE — but covering fewer than 3 aspects STILL caps you at 8/12!',
        'Use the PEEL Bookend Technique: mirror the exact question words in your Point AND your wrap-up Link (“Therefore, this caused… because…”).',
      ],
    },
    {
      qNum: 'Q3 / Q4',
      sec: '“How Far Do You Agree?” Essay (Choose 1 of 2)',
      marks: '16 marks · 25 mins · 0 SPaG',
      stem: '‘[Statement].’ How far do you agree? Explain your answer. (Choose Q3 OR Q4)',
      steps: [
        'Pick ONE essay only (Q3 OR Q4), jot a 2-minute plan, and write ~330–410 words: Thesis Intro + 3 cleanly separated PEEL paragraphs + Verdict.',
        '2024+ THREE-ASPECT RULE: You MUST analyse 3+ distinct aspects of content to break past 11/16 into top Level 3 / Level 4 (12–16/16)!',
        'Sustain ONE clear line of judgement from Intro to Conclusion using criteria (e.g. root cause vs trigger, elite vs ordinary, short- vs long-term).',
      ],
    },
  ];

  return `
  <section class="page verso info-page exam-page cme-exam-tech eee-exam-tech" data-page="${pageNo}" data-kind="exam-technique">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2B Exam Technique Cheat Sheet</div>
      <div class="mini-right">1HI0/B4 &middot; 2024+/2026+ Format</div>
    </header>

    <div class="ex-banner">
      <div>
        <h1>Paper 2 British Depth Study: Early Elizabethan England, 1558&ndash;88</h1>
        <p>Aligned to Pearson Edexcel GCSE (9&ndash;1) History, Option B4 (2025/2026+) &middot; <b>32 Marks &middot; 55 Minutes</b> (inside the expanded 1 hr 50 mins Paper 2 total with Period Study) &middot; <b>20% of GCSE &middot; ZERO SPaG</b></p>
      </div>
    </div>

    <div class="ex-timing-strip">
      <div class="ex-tbox"><b>Q1 &middot; Two Features</b><span>2 crisp short paragraphs<br><b>4 marks &middot; 6 mins</b></span></div>
      <div class="ex-tbox"><b>Q2 &middot; Explain Why</b><span>3 PEEL paragraphs (3 aspects)<br><b>12 marks &middot; 18 mins</b></span></div>
      <div class="ex-tbox"><b>Q3 or Q4 &middot; Choose ONE</b><span>Intro + 3 PEELs + Verdict<br><b>16 marks &middot; 25 mins (+6m plan)</b></span></div>
    </div>

    <div class="ex-cards cme-ex-cards">
      ${cards
        .map(
          (c) => `
        <div class="ex-card cme-ex-card">
          <div class="ex-chead">
            <div class="ex-chead-left">
              <span class="ex-qnum">${esc(c.qNum)}</span>
              <span class="ex-sec">${esc(c.sec)}</span>
            </div>
            <span class="ex-marks">${esc(c.marks)}</span>
          </div>
          <div class="ex-stem">&ldquo;${esc(c.stem)}&rdquo;</div>
          <ul class="ex-steps">
            ${c.steps.map((st) => `<li>${esc(st)}</li>`).join('')}
          </ul>
        </div>`,
        )
        .join('')}
    </div>

    <div class="ex-check-strip" style="margin-top:3.5mm;">
      <b>JUNE 2024+ EDEXCEL UPDATE:</b> Outdated guides warn &ldquo;use only stimulus bullets and you are capped at Level 2 (8/16)&rdquo; or &ldquo;+4 SPaG marks&rdquo;. <b>BOTH ARE WRONG!</b> The Level 2 cap was abolished in 2024 &mdash; the real gate is covering <b>3+ distinct aspects of content</b> to beat the <b>11/16 cap</b>, and Paper 2B carries <b>ZERO SPaG marks</b>.
    </div>

    <div class="cme-ao-mini">
      <div class="sec-h">Paper 2B Question Formula At A Glance <span>Copy this plan onto your exam paper margin</span></div>
      <div class="cme-ao-grid">
        <div><b>Q1 Formula (2m &times; 2):</b><br>Valid feature + 1 exact supporting fact/date. Stop cleanly!</div>
        <div><b>Q2 Formula (12m):</b><br>3 PEELs (3 aspects). Bookend EVERY paragraph with exact question words.</div>
        <div><b>Q3/Q4 Formula (16m):</b><br>Thesis Intro &rarr; 3 separate PEELs (agree + counter + own) &rarr; Criteria Verdict.</div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeeCapsGlossaryPage({ meta, pageNo, totalPages }) {
  const traps = [
    ['1. The 2024+ Two-Aspect Cap (11/16 & 8/12)', 'Writing brilliantly on ONLY the two printed stimulus bullets caps Q3/Q4 at 11/16 and Q2 at 8/12. Always separate 3+ distinct aspects into 3 clear PEEL paragraphs!'],
    ['2. The Narrative Dump (Storytelling)', 'Retelling the Armada or Babington Plot chronologically without explaining WHY it mattered stalls in Level 1–2. End every paragraph with “Therefore, this caused [question words]…”'],
    ['3. AQA Post-1588 Chronology Bleed', 'Writing about the 1601 Poor Law, 1601 Essex Rebellion, or 1599 Globe Theatre earns ZERO marks on Edexcel B4. Stop strictly at 1588 (1590 CROATOAN only).'],
    ['4. Blurring Puritans and Catholics Together', 'Examiners flag students who treat religious opposition as one block. Puritans fought over vestments/crucifixes while staying loyal; Catholics backed Mary and foreign invasion.'],
    ['5. Vague Virginia Failure Answers', 'Writing “bad weather” or “Native Americans attacked” stalls in Level 2. Cite exact causes: 108 soldiers/no farmers, The Tiger grounding, Aquascogoc, and Chief Wingina’s killing.'],
    ['6. Saying Drake Was First Around the World', 'Ferdinand Magellan’s expedition (1519–22) was first. Always write that Drake was the first ENGLISHMAN (and first captain to survive the entire voyage).'],
    ['7. Saying Raleigh Sailed to Virginia', 'Sir Walter Raleigh planned and funded Roanoke under his 1584 patent, but Elizabeth kept him at court — Richard Grenville, Ralph Lane, and John White led the ships.'],
    ['8. Answering Both Q3 AND Q4 / Running Out of Time', 'Pick ONE 16-mark essay only and keep strictly to 55 minutes so you do not rob time from your Paper 2 Period Study booklet inside the 1h 50m (2025+) exam.'],
  ];

  const glossary = [
    ['Describe One Feature', 'Pure AO1 recall (2m each on 2025+ Q1a/1b). Name a valid feature + add 1 exact supporting detail. Zero analysis needed.'],
    ['Explain Why', 'Causation (12m). Write 3 PEEL paragraphs explaining HOW and WHY 3 distinct factors caused the outcome.'],
    ['How Far Do You Agree?', 'Evaluative essay (16m, 0 SPaG). Weigh the named statement against 2+ rival aspects and sustain a criteria verdict.'],
    ['3 Aspects of Content', 'Mandatory June 2024+ breadth threshold for 9–12/12 on Q2 and 12–16/16 on Q3/Q4. Keep each aspect in its own paragraph.'],
    ['PEEL Bookend Link', 'Mirror exact question words in your opening Point AND your final “Therefore…” wrap-up sentence (~6 echoes in Q2).'],
    ['Sustained Criteria', 'A clear yardstick (e.g. root cause vs trigger, elite vs poor, short- vs long-term) kept consistent from Intro to Conclusion.'],
    ['Stimulus Bullets', 'Two optional memory prompts on Q2 & Q3/Q4. You never have to use them, and top marks always need a 3rd aspect.'],
    ['Recusant / Church Papist', 'Recusants refused Anglican church and paid fines; Church papists attended Sunday services outwardly while hearing Mass privately.'],
    ['Privateering', 'Crown-sanctioned raiding of enemy Spanish treasure ships (like Drake’s voyages) rather than illegal lone piracy.'],
    ['Impotent vs Idle Poor', 'Elizabethan split between deserving helpless locals (sick, elderly, widows) and feared fit roving beggars (vagabonds).'],
  ];

  return `
  <section class="page recto info-page caps-page" data-page="${pageNo}" data-kind="caps-glossary">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mark Caps &amp; Command-Word Glossary</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="cg-sec">
      <div class="sec-h">Top 8 Paper 2B Examiner Traps That Cap Marks <span>Avoid these to protect Grades 7–9</span></div>
      <div class="cg-traps">
        ${traps.map(([h, b]) => `<div class="cg-trap"><div class="cg-trap-h">${esc(h)}</div><p>${esc(b)}</p></div>`).join('')}
      </div>
    </div>

    <div class="cg-sec" style="margin-top:4mm;">
      <div class="sec-h">10-Term Exam Command-Word &amp; Key-Concept Glossary <span>Plain-English meanings for exam day</span></div>
      <table class="cg-glos">
        <tbody>
          ${glossary.map(([term, def]) => `<tr><td class="cg-term">${esc(term)}</td><td class="cg-def">${def}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// 6-PAGE GRADE 9 WORKED MODEL ANSWERS & EXAMINER UPGRADE LABS (pp. 54–59)
// Strictly calibrated to examiner_memory_bank.json (zero parens in 12m/16m!)
// =========================================================================

export function renderEeeModelsPage1({ meta, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill eee-q1-page" data-page="${pageNo}" data-kind="models-q1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Models (1 of 6)</div>
      <div class="mini-right">Q1 &middot; Describe Two Features (4m)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.4mm;">
      <h1>Worked Model Q1: Describe Two Features (4 marks = 2 &times; 2m)</h1>
      <p>Notice how short genuine 2/2 answers are: roughly <b>25&ndash;36 words per feature</b>. Give one clear feature + one exact supporting detail, then stop immediately and save your minutes for Q2 and Q3/Q4!</p>
    </div>

    <div class="md-stem md-stem-lg" style="margin-bottom:3mm;"><b>Question 1:</b> (a) Describe one feature of <b>Elizabeth&rsquo;s religious settlement of 1559</b>. [2] &nbsp;(b) Describe one feature of <b>Elizabethan theatres</b>. [2] <span>[4 marks &middot; 6 mins]</span></div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (a)</span><span class="md-btitle">1559 Religious Settlement &mdash; Act of Supremacy</span></div>
        <span class="ex-marks">2 / 2 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One feature of the 1559 religious settlement was the Act of Supremacy, cutting legal ties with Rome. Elizabeth chose the title Supreme Governor rather than Supreme Head to reassure moderate Catholics and critics of female authority.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 2/2 (36 words)</div>
        <ul>
          <li><b>1m valid feature:</b> Names the Act of Supremacy cutting ties with Rome. <b>+1m supporting detail:</b> Exact title Supreme Governor to reassure moderates.</li>
        </ul>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (b)</span><span class="md-btitle">Elizabethan Theatres &mdash; Purpose-Built Playhouses</span></div>
        <span class="ex-marks">2 / 2 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One feature of Elizabethan theatres was purpose-built open-air playhouses like James Burbage&rsquo;s The Theatre in 1576. Up to 2,000 spectators watched together, with groundlings paying one penny to stand while richer gentry bought covered gallery seats.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 2/2 (37 words)</div>
        <ul>
          <li><b>1m valid feature:</b> Purpose-built open-air playhouses (The Theatre, 1576 — strictly pre-1588!). <b>+1m supporting detail:</b> 1p pit groundlings vs covered gentry seats.</li>
        </ul>
      </div>
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">3 EXTRA RAPID-FIRE Q1(a)/(b) 2-MARK FEATURE DRILLS</div>
      <table class="md-diag-tbl">
        <thead><tr><th style="width:32%;">Topic Prompt</th><th style="width:68%;">Winning 2/2 Fact + Supporting Detail</th></tr></thead>
        <tbody>
          <tr><td><b>1559 Act of Uniformity</b></td><td>Created one English Book of Common Prayer with blended communion wording; fined absentees <b>one shilling</b> every Sunday.</td></tr>
          <tr><td><b>1566 Vestments Row</b></td><td>Puritans called white linen surplices &ldquo;popish rags&rdquo;; Archbishop Parker issued his <b>Book of Advertisements</b> and suspended 37 London ministers.</td></tr>
          <tr><td><b>1572 Vagabonds Act</b></td><td>Fit unlicensed beggars over 14 whipped &amp; ear-burned, while JPs kept poor registers and collected a <b>compulsory weekly poor rate</b>.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">QUICK DIAGNOSTIC: WHY A MID-TIER ANSWER DROPS TO 1/2</div>
      <table class="md-diag-tbl">
        <thead><tr><th style="width:45%;">Mid-Tier (1/2)</th><th style="width:55%;">Top-Tier (2/2)</th></tr></thead>
        <tbody>
          <tr><td>&ldquo;One feature was the Act of Supremacy which made Elizabeth head of the Church.&rdquo;</td><td>Replaces wrong &ldquo;head&rdquo; with <b>Supreme Governor</b>, adds <b>cutting Rome&rsquo;s legal ties</b>, and keeps the second sentence tight and specific.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Naming the <b>1599 Globe Theatre</b> on Q1(b) steps outside Edexcel&rsquo;s 1558&ndash;1588 window! Always use <b>The Theatre (1576)</b>, <b>The Curtain (1577)</b>, or <b>The Rose (1587)</b>.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeeModelsPage2({ meta, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill eee-q2-page" data-page="${pageNo}" data-kind="models-q2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Models (2 of 6)</div>
      <div class="mini-right">Q2 &middot; Explain Why (12m)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2mm;">
      <h1>Worked Model Q2: Explain Why (12 marks &middot; 18 mins)</h1>
      <p>Full 12/12 Level 4 script (~285 words): strictly <b>3 PEEL paragraphs</b> covering <b>3 distinct aspects</b>, zero parentheses, zero conclusion needed, and unmistakable <b>PEEL Bookend Links</b> echoing the exact question words.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q2</span><span class="md-btitle">3-PEEL Causation Analysis (PEEL Bookend Technique)</span></div>
      <span class="ex-marks">12 / 12 marks &middot; 18 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:1.8mm;">Explain why the English defeated the <b>Spanish Armada in 1588</b>. <span>[12 marks]</span></div>
    <div class="md-stim md-stim-lg" style="margin-bottom:2.4mm;">You may use the following in your answer: &bull; English fireships &bull; The &lsquo;Protestant Wind&rsquo; &mdash; <i>You must also use information of your own.</i></div>

    <div class="md-answer md-answer-p67 eee-q2-prose">
      <p><span class="md-tag-inline">PEEL 1 &middot; TACTICS</span> One key reason why the English defeated the Spanish Armada in 1588 was superior naval tactics and gunnery off Calais and Gravelines. Although Spain held its tight crescent formation up the Channel, Lord Howard and Francis Drake sent eight blazing fireships into Calais roads on 7 August 1588. Panicking captains cut their anchor cables and scattered east. Next morning at Gravelines, John Hawkins&rsquo;s sleek race-built warships outmanoeuvred tall Spanish galleons and reloaded four-wheeled bronze culverins far faster than clumsy Spanish guns, wrecking five ships. Therefore, English tactics directly caused the defeat of the Spanish Armada by breaking Spain&rsquo;s formation and driving the fleet past Flanders.</p>
      <p><span class="md-tag-inline">PEEL 2 &middot; FLAWED PLAN</span> A second reason why the English defeated the Spanish Armada was Philip II&rsquo;s flawed invasion plan and weak logistics. Philip ordered the inexperienced Duke of Medina Sidonia to escort the Duke of Parma&rsquo;s 27,000 troops across the Channel, yet Parma held no deep-water port in Flanders where galleons could anchor while Dutch Sea Beggars blockaded his shallow barges. Furthermore, Drake&rsquo;s 1587 raid on Cadiz burned seasoned oak barrel wood, leaving Spanish ships with leaking casks and rotting food. Consequently, Spain&rsquo;s flawed plan helped cause English victory because linking fleet and army failed once England blocked Calais.</p>
      <p><span class="md-tag-inline">PEEL 3 &middot; WEATHER</span> A final reason why the English defeated the Spanish Armada was fierce Atlantic weather called the Protestant Wind. After Gravelines, strong south-west gales stopped battered Spanish ships tacking back to meet Parma. Forced north around Scotland and Ireland with poor charts and no spare anchors, over twenty-five galleons smashed onto rocky Irish coasts and only 67 of 130 ships returned home. Therefore, severe storms sealed the defeat of the Spanish Armada by turning a blocked invasion into a disaster.</p>
    </div>

    <div class="eee-q2-upgrade">
      <div class="eee-up-box"><b>6/12 DESCRIPTIVE TRAP</b> &ldquo;England sent fireships at Calais, fought at Gravelines, and storms blew Spain around Ireland.&rdquo; <i>(Good story, zero causal explanation!)</i></div>
      <div class="eee-up-box eee-up-win"><b>12/12 PEEL BOOKEND</b> &ldquo;Calais fireships scattered the crescent, leaving lone galleons exposed to fast culverin broadsides &mdash; <b>therefore, tactics defeated the Armada</b>.&rdquo;</div>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 12/12 (LEVEL 4)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. 3 Cleanly Separated Aspects:</b> Tactics/fireships/gunnery + own-knowledge flawed plan/Parma/Cadiz barrels + weather/retreat.</div>
        <div><b>2. PEEL Bookends Hit 6 Times:</b> Every paragraph opens AND closes using &ldquo;defeated the Spanish Armada&rdquo;.</div>
        <div><b>3. Razor-Sharp AO1 Detail:</b> 7 &amp; 8 Aug, four-wheeled culverins, 27,000 Parma troops, no deep port, 67 of 130 ships.</div>
        <div><b>4. Zero Conclusion Wasted:</b> Stops cleanly after PEEL 3 &mdash; never waste 3 minutes prioritising on Q2!</div>
      </div>
    </div>

    <div class="eee-q2-greenpen">
      <div class="eee-gp-h">GREEN-PEN Q2 PRACTICE &mdash; REWRITE ONE &ldquo;THEREFORE&hellip;&rdquo; BOOKEND LINK (ARMADA 1588)</div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeeModelsPage3({ meta, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="models-lab-q2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Examiner Upgrade Lab A (3 of 6)</div>
      <div class="mini-right">Fixing the &ldquo;Narrative Dump&rdquo; (7/12 &rarr; 12/12)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Examiner Upgrade Lab A: Escaping the &ldquo;Narrative Dump&rdquo;</h1>
      <p>The #1 error in Edexcel&rsquo;s 2024 Option B4 Examiner Report was telling the story of the Armada like a novel instead of analysing <b>WHY</b> each factor caused victory. Compare these two paragraphs carefully:</p>
    </div>

    <div class="eee-lab-compare">
      <div class="eee-cmp-card">
        <div class="md-bhead">
          <div><span class="ex-qnum">MID-TIER</span><span class="md-btitle">Descriptive Storytelling (&ldquo;Narrative Dump&rdquo;)</span></div>
          <span class="ex-marks">Capped ~6&ndash;7 / 12</span>
        </div>
        <p class="eee-cmp-txt">&ldquo;In July 1588 King Philip II sent 130 Spanish ships up the English Channel in a crescent shape. On 7 August the English sent eight fireships into Calais harbour at midnight and Spanish sailors panicked and cut their anchors. The next day they fought at Gravelines and then Elizabeth gave a famous speech at Tilbury saying she had the heart and stomach of a king. After that storms blew the Spanish ships around Scotland and Ireland.&rdquo;</p>
        <div class="eee-cmp-diag"><b>EXAMINER PENALTY:</b> Good chronological facts (AO1), but <b>ZERO causal explanation (AO2)</b>! Worse, Tilbury happened <i>after</i> Gravelines &mdash; it boosted morale, it did NOT sink ships.</div>
      </div>

      <div class="eee-cmp-card eee-cmp-win">
        <div class="md-bhead">
          <div><span class="ex-qnum">GRADE 9</span><span class="md-btitle">Analytical PEEL With Causal Glue</span></div>
          <span class="ex-marks">12 / 12 (Level 4)</span>
        </div>
        <p class="eee-cmp-txt">&ldquo;<b>One key reason why the English defeated the Spanish Armada</b> was that Calais fireships broke Spain&rsquo;s defensive crescent formation. When eight blazing ships drifted towards Calais on 7 August, terrified Spanish captains cut anchor cables and scattered east. <b>This mattered because</b> isolated Spanish galleons could no longer protect each other at Gravelines, letting nimble English warships reload four-wheeled culverins rapidly and drive Spain north away from Parma. <b>Therefore, English tactics caused victory because</b> they shattered Spain&rsquo;s link-up before storms arrived.&rdquo;</p>
        <div class="eee-cmp-diag"><b>WHY IT WINS:</b> Drops irrelevant Tilbury chatter, links <b>fireships &rarr; broken crescent &rarr; Gravelines broadsides &rarr; Parma blocked</b>, and bookends exact question wording!</div>
      </div>
    </div>

    <div class="eee-drill-box">
      <div class="sec-h">YOUR 3-MINUTE UPGRADE DRILL <span>Turn this descriptive sentence into a Grade 9 causal link!</span></div>
      <p class="eee-drill-prompt"><b>Weak Sentence:</b> &ldquo;Sir Francis Drake raided Cadiz in April 1587 and burned 30 Spanish ships and lots of oak barrel wood.&rdquo;<br><b>Upgrade It Below:</b> Add <i>&ldquo;This mattered because&hellip;&rdquo;</i> and <i>&ldquo;Therefore, Cadiz helped cause English victory in 1588 because&hellip;&rdquo;</i></p>
      <div class="exw-lines">${renderExamLines(5)}</div>
    </div>

    <div class="md-cap-strip md-cap-standalone">
      <b>GOLDEN RULE:</b> Every time you finish writing a Tudor fact, ask yourself: <i>&ldquo;So what? How did that cause the exact thing in the question?&rdquo;</i>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Examiner Upgrade Lab &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeeModelsPage4({ meta, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="models-q3a">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Models (4 of 6)</div>
      <div class="mini-right">Q3/Q4 Model A &middot; 16m Essay (0 SPaG)</div>
    </header>

    <div class="md-intro" style="margin-bottom:1.8mm;">
      <h1>Worked Model Q3/Q4 (A): 16-Mark Essay &mdash; KT 1 Religion</h1>
      <p>Full 16/16 Level 4 essay (~365 words, zero SPaG, zero parentheses): Thesis Intro + <b>3 cleanly separated aspects</b> + Sustained Criteria Verdict (<i>short-term parish obedience vs lasting underground dissent</i>).</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q3/Q4 (A)</span><span class="md-btitle">Sustained Criteria Verdict + 3 Distinct Aspects</span></div>
      <span class="ex-marks">16 / 16 marks &middot; 25 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:1.6mm;">&lsquo;Elizabeth&rsquo;s religious settlement of 1559 successfully solved religious divisions in England in the years 1559&ndash;69.&rsquo; How far do you agree? <span>[16 marks]</span></div>
    <div class="md-stim md-stim-lg" style="margin-bottom:2mm;">Stimulus bullets: &bull; The Act of Uniformity (1559) &bull; The Puritan challenge &mdash; <i>Plus own 3rd aspect: domestic &amp; foreign Catholic resistance.</i></div>

    <div class="md-answer eee-q16-prose">
      <p><span class="md-tag-inline">THESIS</span> Elizabeth&rsquo;s 1559 religious settlement only partially solved religious divisions by 1569. Measured by outward parish order, it achieved remarkable calm without civil war, yet deep Catholic and Puritan divisions persisted beneath the surface and grew more dangerous by 1569.</p>
      <p><span class="md-tag-inline">ASPECT 1 &middot; AGREE</span> On the one hand, the Act of Uniformity and careful enforcement succeeded in securing widespread outward conformity across England. Passed in May 1559 alongside the Act of Supremacy naming Elizabeth Supreme Governor, the Act introduced a single English Book of Common Prayer whose blended communion wording allowed Protestants and moderate Catholics to worship together. Gentle one-shilling weekly recusancy fines and fifty-seven Royal Injunctions keeping traditional white surplices avoided creating angry martyrs. Consequently, roughly 8,000 parish priests swore the Oath during 125 royal visitations and only around 400 resigned. Therefore, the settlement successfully calmed everyday parish divisions in the short term.</p>
      <p><span class="md-tag-inline">ASPECT 2 &middot; PURITANS</span> However, the Puritan challenge proved that zealous Protestants returning from Geneva never fully accepted Elizabeth&rsquo;s middle way. Puritan bishops threatened to resign during the Crucifix Controversy, forcing Elizabeth to remove the silver crucifix from her Royal Chapel. Later, vocal London and Oxford clergymen rejected white linen vestments as popish rags until Archbishop Matthew Parker published his 1566 Book of Advertisements and suspended 37 London ministers at Lambeth Palace. Although Puritans lacked a rival claimant and posed no threat to Elizabeth&rsquo;s throne, ongoing arguments over worship showed Protestant divisions were contained rather than solved.</p>
      <p><span class="md-tag-inline">ASPECT 3 &middot; CATHOLICS</span> More seriously, Catholic resistance at home and abroad revealed that deeper religious divisions remained unresolved by 1569. Many traditionalists acted as Church papists, attending Sunday services to avoid fines while hearing secret Latin Masses, and wealthy northern Catholic earls often ignored enforcement completely. Once the Council of Trent banned attendance at Protestant services in 1562, Spain sent the Duke of Alba&rsquo;s 10,000 troops to the Netherlands in 1567, and Mary, Queen of Scots arrived in May 1568, Catholic discontent turned into open armed rebellion by November 1569. Therefore, religious divisions were never genuinely erased.</p>
      <p><span class="md-tag-inline">VERDICT</span> Overall, I only partly agree with the statement. Judging by daily parish stability, the 1559 settlement kept England remarkably peaceful compared with bloody European wars of religion, yet continuing Puritan protests and northern Catholic rebellion by 1569 prove that Elizabeth managed religious divisions rather than solving them permanently.</p>
    </div>

    <div class="md-why md-why-p67" style="padding:2.3mm 3.2mm;">
      <div class="md-why-h">WHY THIS SCORES 16/16 (2024+ LEVEL 4)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. 3 Clear Aspects:</b> 1559 Uniformity/visitations + Puritan controversies + Catholic recusancy/Alba/Mary.</div>
        <div><b>2. Sustained Criteria:</b> Consistently weighs <i>outward parish calm</i> against <i>underlying dissent by 1569</i>.</div>
      </div>
    </div>

    <div class="eee-q16-strip">
      <div><b>COMMON 11/16 CAP:</b> Writing only about Uniformity and Puritans misses <b>Catholic resistance &amp; Mary Stuart</b> &mdash; keeping you stuck below Level 4!</div>
      <div><b>EXAMINER SELF-CHECK:</b> <span class="chk-sq"></span> 3 separate aspects &nbsp; <span class="chk-sq"></span> Named 1566 / 1567 / 1569 dates &nbsp; <span class="chk-sq"></span> Clear verdict criteria</div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeeModelsPage5({ meta, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="models-q3b">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Models (5 of 6)</div>
      <div class="mini-right">Q3/Q4 Model B &middot; 16m Essay (KT 3 Virginia)</div>
    </header>

    <div class="md-intro" style="margin-bottom:1.8mm;">
      <h1>Worked Model Q3/Q4 (B): 16-Mark Essay &mdash; KT 3 Virginia</h1>
      <p>Full 16/16 Level 4 essay (~365 words) directly solving Edexcel&rsquo;s #1 KT 3 weakness: replacing vague &ldquo;bad luck&rdquo; with exact Roanoke failure specifics and weighing <b>root planning flaws</b> against the <b>final trigger</b>.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q3/Q4 (B)</span><span class="md-btitle">Root Cause vs Final Trigger Verdict (3 Aspects)</span></div>
      <span class="ex-marks">16 / 16 marks &middot; 25 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:1.6mm;">&lsquo;Poor relations with Native Americans were the main reason why the first settlement in Virginia failed in 1585&ndash;86.&rsquo; How far do you agree? <span>[16 marks]</span></div>
    <div class="md-stim md-stim-lg" style="margin-bottom:2mm;">Stimulus bullets: &bull; Chief Wingina (Pemisapan) &bull; The grounding of <i>The Tiger</i> &mdash; <i>Plus own 3rd aspect: unsuitable colonists &amp; leadership feuds.</i></div>

    <div class="md-answer eee-q16-prose">
      <p><span class="md-tag-inline">THESIS</span> Although collapsing relations with local Algonquian peoples delivered the fatal blow in June 1586, I largely disagree that this was the main reason the first Virginia settlement failed. Poor English planning and wrong recruitment created desperate hunger from the very start, turning local neighbours from helpful trading partners into enemies.</p>
      <p><span class="md-tag-inline">ASPECT 1 &middot; AGREE</span> On the one hand, violent hostility with the local Secotan people directly forced the colonists to evacuate Roanoke. At first, Algonquian envoys Manteo and Wanchese helped scientist Thomas Harriot and colonists trade for vital maize. However, Sir Richard Grenville burned the village of Aquascogoc in July 1585 over a missing silver cup, while unfamiliar English diseases devastated local communities during a severe spring drought. When Chief Wingina, also known as Pemisapan, halted maize supplies in 1586, military governor Ralph Lane ambushed and killed him on 1 June 1586. Cutting off all local food left the starving garrison no choice except fleeing aboard Francis Drake&rsquo;s ships days later. Therefore, broken Native American relations directly triggered the final evacuation.</p>
      <p><span class="md-tag-inline">ASPECT 2 &middot; SUPPLIES</span> However, catastrophic supply failures during the voyage made settlers dangerously dependent on Algonquian maize in the first place. Because Raleigh&rsquo;s expedition left England late in April 1585, colonists missed the crucial spring sowing season. Worse still, Grenville&rsquo;s flagship The Tiger struck a sandbar at Ocracoke Inlet in June, letting seawater ruin almost all seed corn, salt, dried peas, and gunpowder. Without usable grain to plant or preserve winter meat, starving Englishmen pressured Secotan villages relentlessly for food. Consequently, lost supplies undermined survival long before Lane killed Wingina.</p>
      <p><span class="md-tag-inline">ASPECT 3 &middot; RECRUITS</span> Most fundamentally, Raleigh&rsquo;s flawed recruitment and divided leadership doomed the settlement from day one. Of the 108 male colonists sent in 1585, almost all were soldiers and gentlemen chasing quick gold and Spanish raiding prizes rather than skilled farmers, builders, or fishermen able to feed a self-sufficient colony. Meanwhile, bitter arguments between Grenville and Lane wasted precious summer weeks needed for shelter and peaceful diplomacy. Therefore, poor recruitment and leadership were the root cause of every later disaster.</p>
      <p><span class="md-tag-inline">VERDICT</span> Overall, I largely disagree with the statement. While Wingina&rsquo;s death was the immediate trigger ending the settlement in June 1586, sending 108 soldiers without farmers and losing seed corn aboard The Tiger were the deeper root causes that forced starving settlers into fatal conflict.</p>
    </div>

    <div class="md-why md-why-p67" style="padding:2.3mm 3.2mm;">
      <div class="md-why-h">WHY THIS SCORES 16/16 (2024+ LEVEL 4)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Exact AO1 Taxonomy:</b> Manteo/Wanchese, Aquascogoc, Wingina (1 June 1586), <i>The Tiger</i>, 108 soldiers, Grenville vs Lane.</div>
        <div><b>2. Causal Links:</b> Proves how Aspect 3 (no farmers) + Aspect 2 (<i>The Tiger</i>) directly CAUSED Aspect 1 (maize conflict).</div>
      </div>
    </div>

    <div class="eee-q16-strip">
      <div><b>COMMON 11/16 CAP:</b> Blaming &ldquo;bad luck&rdquo; or stopping at Wingina and <i>The Tiger</i> skips <b>108 soldiers/no farmers &amp; leadership feuds</b>.</div>
      <div><b>EXAMINER SELF-CHECK:</b> <span class="chk-sq"></span> Root cause vs trigger &nbsp; <span class="chk-sq"></span> Never wrote &ldquo;Raleigh sailed&rdquo; &nbsp; <span class="chk-sq"></span> Zero dates past 1588</div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeeModelsPage6({ meta, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill eee-lab-b-page" data-page="${pageNo}" data-kind="models-lab-q16">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Examiner Upgrade Lab B (6 of 6)</div>
      <div class="mini-right">2024+ 3-Aspect Trap (11/16 &rarr; 16/16)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Examiner Upgrade Lab B: Escaping the 2024+ Two-Aspect Cap</h1>
      <p>Since June 2024, Pearson Edexcel abolished the old Level 2 stimulus cap &mdash; <b>but introduced a strict 11/16 ceiling</b> for any 16-mark essay covering only TWO aspects of content, even if both paragraphs are brilliantly written!</p>
    </div>

    <div class="eee-trap-grid">
      <div class="eee-trap-box">
        <div class="eee-trap-h">THE 11/16 TRAP (ONLY 2 ASPECTS)</div>
        <ul>
          <li><b>Paragraph 1:</b> Analyses Stimulus Bullet 1 (Chief Wingina &amp; Algonquian conflict) very well.</li>
          <li><b>Paragraph 2:</b> Analyses Stimulus Bullet 2 (<i>The Tiger</i> sandbar &amp; lost seed corn) very well.</li>
          <li><b>Conclusion:</b> Weighs Wingina vs <i>The Tiger</i> smoothly.</li>
        </ul>
        <div class="eee-trap-score"><b>RESULT:</b> Mathematically capped at <b>mid-Level 3 (max 11 / 16)</b> &mdash; missing 5 full marks!</div>
      </div>

      <div class="eee-trap-box eee-trap-win">
        <div class="eee-trap-h">THE 16/16 UNLOCK (3+ CLEAN ASPECTS)</div>
        <ul>
          <li><b>Paragraph 1:</b> Bullet 1 (Algonquian relations &amp; Wingina).</li>
          <li><b>Paragraph 2:</b> Bullet 2 (<i>The Tiger</i> &amp; ruined supplies).</li>
          <li><b>Paragraph 3 (THE UNLOCK):</b> Dedicated own-knowledge aspect (108 soldiers lacking farmers + Grenville/Lane feud).</li>
          <li><b>Conclusion:</b> Sustained criteria weighing root cause vs trigger.</li>
        </ul>
        <div class="eee-trap-score"><b>RESULT:</b> Unlocks <b>top Level 4 (15&ndash;16 / 16)</b> cleanly!</div>
      </div>
    </div>

    <div class="md-compare-card" style="margin-top:2.8mm;">
      <div class="md-compare-h">PAPER 2B BAND LADDER: EXACT TARGETS FOR Q1, Q2 &amp; Q3/Q4</div>
      <table class="md-diag-tbl">
        <thead><tr><th style="width:14%;">Band</th><th style="width:24%;">Q1 (4m = 2&times;2m)</th><th style="width:30%;">Q2 Explain Why (12m)</th><th>Q3 / Q4 Essay (16m, 0 SPaG)</th></tr></thead>
        <tbody>
          <tr><td><b>Level 1</b></td><td>1&ndash;2m: feature named without exact support.</td><td>1&ndash;3m: simple unsupported assertions or story.</td><td>1&ndash;4m: one-sided opinion; vague Tudor generalisations.</td></tr>
          <tr><td><b>Level 2</b></td><td><i>(3m: 1 full + 1 thin feature)</i></td><td>4&ndash;6m: narrative dump or thin causal links.</td><td>5&ndash;8m: clear facts on both sides, weak links to statement.</td></tr>
          <tr><td><b>Level 3</b></td><td><b>4/4:</b> 2 distinct valid features + exact detail each.</td><td>7&ndash;9m: clear explanation (capped <b>8/12</b> if &lt;3 aspects!).</td><td>9&ndash;12m: analytical balance (capped <b>11/16</b> if &lt;3 aspects!).</td></tr>
          <tr><td><b>Level 4</b></td><td>&mdash;</td><td><b>10&ndash;12/12:</b> 3 aspects, sharp AO1, PEEL Bookends.</td><td><b>13&ndash;16/16:</b> 3+ aspects, exact AO1, sustained criteria verdict.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="cme-phrase-bank" style="margin-top:auto;">
      <div class="cme-phrase-h">HIGH-IMPACT LEVEL 4 SIGNPOSTS (ZERO AI SHEEN, ZERO ROBOTIC &ldquo;FROM OWN KNOWLEDGE&rdquo;)</div>
      <div class="cme-phrase-grid">
        <div><b>Opening Thesis:</b> &ldquo;I largely agree/disagree because, judged by [criteria], X was the root cause while Y was only the trigger.&rdquo;</div>
        <div><b>3rd Aspect Bridge:</b> &ldquo;A third and more fundamental factor was&hellip;&rdquo; <i>(Never write &ldquo;Finally, from own knowledge&rdquo;!)</i></div>
        <div><b>PEEL Bookend Link:</b> &ldquo;Therefore, [aspect] directly caused [exact question words] because&hellip;&rdquo;</div>
        <div><b>Sustained Verdict:</b> &ldquo;Overall, although Y mattered in the short term, X was decisive because without X, Y could never have occurred.&rdquo;</div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Ready for Unseen Mock 1 on page 60 &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// REUSABLE PAPER 2B PROMPT SHEET & 8-PAGE RULED WRITING BOOKLET
// =========================================================================

function renderPaper2BPromptSheet({
  label,
  subTitle,
  focusNote,
  q1a,
  q1b,
  q2Stem,
  q2Stim1,
  q2Stim2,
  q3Stem,
  q3Stim1,
  q3Stim2,
  q4Stem,
  q4Stim1,
  q4Stim2,
  writeRange,
  modelsRange,
  selfMarkP,
  nextP,
  pageNo,
  totalPages,
}) {
  return `
  <section class="page verso info-page practice-page cme-prompt-page" data-page="${pageNo}" data-kind="practice-secA">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)}</div>
      <div class="mini-right">1HI0/B4-Style &middot; 32 Marks</div>
    </header>

    <div class="pr-banner">
      <div class="pr-b-left">
        <div class="pr-kicker">${esc(label.toUpperCase())} &middot; OPTION B4 (1HI0/B4)</div>
        <h1>${esc(subTitle)}</h1>
        <p>${esc(focusNote)} Write directly on the <b>Ruled Writing Pages (pp. ${writeRange})</b> before checking Grade 9 answers on pp. ${modelsRange}.</p>
      </div>
      <div class="pr-b-stats">
        <b>32 Marks</b>
        <span>55 mins</span>
        <span>0 SPaG</span>
      </div>
    </div>

    <div class="pr-sec-bar">
      <span>BRITISH DEPTH STUDY &middot; Answer Q1(a), Q1(b), Q2, and EITHER Q3 OR Q4</span>
      <span>No Sources &middot; 3+ Aspects Rule</span>
    </div>

    <div class="pr-q-list" style="gap:2.8mm;margin-top:2.2mm;">
      <div class="pr-q-card pr-secB-card">
        <div class="pr-q-row">
          <span class="pr-qnum">1</span>
          <span class="pr-qtxt"><b>(a)</b> ${esc(q1a)} <b>[2]</b><br><b>(b)</b> ${esc(q1b)} <b>[2]</b></span>
          <span class="pr-qmk">[4]</span>
        </div>
        <div class="pr-q-total">(Total for Question 1 = 4 marks &middot; Recommended: 6 mins &mdash; 1m feature + 1m exact detail each)</div>
      </div>

      <div class="pr-q-card pr-secB-card">
        <div class="pr-q-row">
          <span class="pr-qnum">2</span>
          <span class="pr-qtxt">${esc(q2Stem)}</span>
          <span class="pr-qmk">[12]</span>
        </div>
        <div class="pr-stim-box">
          <div class="pr-stim-h">You may use the following in your answer:</div>
          <ul>
            <li>${esc(q2Stim1)}</li>
            <li>${esc(q2Stim2)}</li>
          </ul>
          <div class="pr-stim-f">You <b>must</b> also use information of your own.</div>
        </div>
        <div class="pr-q-total">(Total for Question 2 = 12 marks &middot; Recommended: 18 mins &mdash; 3 PEEL paragraphs, 3+ aspects)</div>
      </div>

      <div class="pr-q-card pr-secB-card">
        <div class="pr-q-row">
          <span class="pr-qnum">3 / 4</span>
          <span class="pr-qtxt"><b>Answer EITHER Question 3 OR Question 4</b> (tick ONE box only):</span>
          <span class="pr-qmk">[16]</span>
        </div>
        <div class="eee-essay-choices">
          <div class="eee-echoice">
            <div class="eee-ec-h"><span class="chk-sq"></span> <b>EITHER Question 3:</b> ${esc(q3Stem)} <b>[16 marks]</b></div>
            <div class="eee-ec-stim">Stimulus: &bull; ${esc(q3Stim1)} &nbsp;&bull; ${esc(q3Stim2)} &nbsp;<i>(You must also use information of your own.)</i></div>
          </div>
          <div class="eee-echoice">
            <div class="eee-ec-h"><span class="chk-sq"></span> <b>OR Question 4:</b> ${esc(q4Stem)} <b>[16 marks]</b></div>
            <div class="eee-ec-stim">Stimulus: &bull; ${esc(q4Stim1)} &nbsp;&bull; ${esc(q4Stim2)} &nbsp;<i>(You must also use information of your own.)</i></div>
          </div>
        </div>
        <div class="pr-q-total">(Total for Essay = 16 marks &middot; ZERO SPaG &middot; Recommended: 25 mins + 6 mins planning/checking)</div>
      </div>
    </div>

    <div class="pr-score-wrap" style="margin-top:auto;margin-bottom:2.4mm;">
      <div class="pr-score-h">TIMING &amp; SCORE RECORD <span>(Fill in after checking pp. ${modelsRange} &amp; self-marking on p. ${selfMarkP})</span></div>
      <table class="pr-score-tbl">
        <thead><tr><th>Item</th><th>Q1(a)</th><th>Q1(b)</th><th>Q2 (12m)</th><th>Q3 or Q4 (16m)</th><th>Plan / Check</th><th>TOTAL</th></tr></thead>
        <tbody>
          <tr><td><b>Minutes</b></td><td>3 mins</td><td>3 mins</td><td>18 mins</td><td>25 mins</td><td>6 mins</td><td><b>55 mins</b></td></tr>
          <tr><td><b>My Mark</b></td><td>&nbsp;/ 2</td><td>&nbsp;/ 2</td><td>&nbsp;/ 12</td><td>&nbsp;/ 16</td><td>0 SPaG</td><td><b>&nbsp;/ 32</b></td></tr>
        </tbody>
      </table>
    </div>

    <div class="pr-turn-note">
      <b>START &rarr;</b> Turn directly to <b>page ${nextP}</b> to begin your timed paper. Do not peek at page ${modelsRange.split('&ndash;')[0]} until your 55-minute timer stops!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Practice Paper &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderPaper2BWritingBooklet({ label, promptPage, startPage, modelsRange, q1a, q1b, q2Short, totalPages }) {
  const p = startPage;
  const pages = [];

  // p (R): Q1(a), Q1(b) + Q2 3-Aspect Plan Box
  pages.push(`
  <section class="page recto info-page exw-page" data-page="${p}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (1 of 8)</div>
      <div class="mini-right">Q1(a), Q1(b) &amp; Q2 Plan &middot; Prompt p. ${promptPage}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q1 (a)</span><span class="exw-qtitle">${esc(q1a)}</span></div>
      <div class="exw-meta"><span>3 mins</span><b>___ / 2</b></div>
    </div>
    <div class="exw-tip">1 valid feature + 1 exact supporting detail (~25&ndash;36 words). Stop cleanly!</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(8)}</div>

    <div class="exw-qhead" style="margin-top:4.5mm;">
      <div><span class="exw-qnum">Q1 (b)</span><span class="exw-qtitle">${esc(q1b)}</span></div>
      <div class="exw-meta"><span>3 mins</span><b>___ / 2</b></div>
    </div>
    <div class="exw-tip">1 valid feature + 1 exact supporting detail (~25&ndash;36 words).</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(8)}</div>

    <div class="exw-qhead" style="margin-top:5mm;">
      <div><span class="exw-qnum">Q2 PLAN</span><span class="exw-qtitle">2-Min Plan: ${esc(q2Short)}</span></div>
      <div class="exw-meta"><span>3+ aspects!</span></div>
    </div>
    <div class="cme-plan-strip eee-plan-tall" style="margin-top:1.8mm;">
      <div><b>Aspect 1 (PEEL 1):</b></div>
      <div><b>Aspect 2 (PEEL 2):</b></div>
      <div><b>Aspect 3 (Own Knowledge):</b></div>
    </div>

    <div class="exw-mini-bar"><b>Q1 CHECK:</b> <span class="chk-sq"></span> Exact dates/names used &nbsp; <span class="chk-sq"></span> Zero waffle &nbsp; <span class="chk-sq"></span> Inside 1558&ndash;1588 window</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Q2 Explain Why (12m) on pp. ${p + 1}&ndash;${p + 2}</span>
      <span>Page ${p} of ${totalPages}</span>
    </footer>
  </section>`);

  // p+1 (L): Q2 Start
  pages.push(`
  <section class="page verso info-page exw-page" data-page="${p + 1}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (2 of 8)</div>
      <div class="mini-right">Q2 (12 marks) &middot; Prompt p. ${promptPage}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q2</span><span class="exw-qtitle">${esc(q2Short)}</span></div>
      <div class="exw-meta"><span>18 mins</span><b>___ / 12</b></div>
    </div>
    <div class="exw-tip">Write 3 developed PEEL paragraphs (3 aspects). Mirror exact question words at the start AND end of every paragraph.</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <footer class="footer">
      <span>HistoryStep &middot; Q2 continues on p. ${p + 2}</span>
      <span>Page ${p + 1} of ${totalPages}</span>
    </footer>
  </section>`);

  // p+2 (R): Q2 Continued
  pages.push(`
  <section class="page recto info-page exw-page" data-page="${p + 2}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (3 of 8)</div>
      <div class="mini-right">Q2 (continued)</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q2 (cont.)</span><span class="exw-qtitle">${esc(q2Short)}</span></div>
      <div class="exw-meta"><span>No 4th conclusion!</span></div>
    </div>
    <div class="exw-tip">Finish PEEL 3 cleanly with &ldquo;Therefore, this caused [question words] because&hellip;&rdquo; &mdash; then move straight to Q3/Q4!</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(27)}</div>
    <div class="exw-mini-bar"><b>Q2 CHECK:</b> <span class="chk-sq"></span> 3 distinct aspects &nbsp; <span class="chk-sq"></span> Causal analysis (not a narrative dump) &nbsp; <span class="chk-sq"></span> 6 PEEL Bookend echoes</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Q3 or Q4 16-Mark Essay on pp. ${p + 3}&ndash;${p + 6}</span>
      <span>Page ${p + 2} of ${totalPages}</span>
    </footer>
  </section>`);

  // p+3 (L): Q3/Q4 Plan Box + Start of Essay
  pages.push(`
  <section class="page verso info-page exw-page" data-page="${p + 3}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (4 of 8)</div>
      <div class="mini-right">Q3 or Q4 Plan &amp; Start &middot; Prompt p. ${promptPage}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3 / Q4</span><span class="exw-qtitle">Circle ONE: &nbsp; Q3 &nbsp;/&nbsp; Q4 &nbsp;(16 marks &middot; ZERO SPaG)</span></div>
      <div class="exw-meta"><span>25 mins</span><b>___ / 16</b></div>
    </div>
    <div class="exw-tip"><b>3-MIN PLAN BOX:</b> Plan 3 separate aspects + your sustained criteria before writing a single word!</div>
    <div class="exw-plan-grid" style="margin-bottom:2.2mm;">
      <div class="exw-plan-box" style="height:27mm;"><b>Thesis &amp; Criteria Verdict:</b><span>(e.g. root cause vs trigger / elite vs poor)</span></div>
      <div class="exw-plan-box" style="height:27mm;"><b>3 Cleanly Separated Aspects:</b><span>1. &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 2. &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 3. (Own!)</span></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(25)}</div>
    <footer class="footer">
      <span>HistoryStep &middot; Essay continues on pp. ${p + 4}&ndash;${p + 6}</span>
      <span>Page ${p + 3} of ${totalPages}</span>
    </footer>
  </section>`);

  // p+4 (R), p+5 (L), p+6 (R): Q3/Q4 Ruled Essay Pages
  for (let i = 0; i < 3; i++) {
    const curP = p + 4 + i;
    const side = curP % 2 === 0 ? 'verso' : 'recto';
    const isLastEssay = i === 2;
    pages.push(`
  <section class="page ${side} info-page exw-page" data-page="${curP}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (${5 + i} of 8)</div>
      <div class="mini-right">Q3 / Q4 Essay (continued)</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3/Q4 (cont.)</span><span class="exw-qtitle">${isLastEssay ? 'Final Aspect + Sustained Criteria Verdict' : 'Keep each of your 3 aspects in its own PEEL paragraph'}</span></div>
      <div class="exw-meta"><span>3+ aspects!</span></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(isLastEssay ? 27 : 29)}</div>
    ${
      isLastEssay
        ? `<div class="exw-mini-bar"><b>2024+ ESSAY CHECK:</b> <span class="chk-sq"></span> 3+ distinct aspects (beats 11/16 cap!) &nbsp; <span class="chk-sq"></span> Sustained criteria &nbsp; <span class="chk-sq"></span> Zero dates past 1588</div>`
        : ''
    }
    <footer class="footer">
      <span>HistoryStep &middot; ${isLastEssay ? `Extra Space / Green-Pen Upgrade on p. ${p + 7}` : `Continues on p. ${curP + 1}`}</span>
      <span>Page ${curP} of ${totalPages}</span>
    </footer>
  </section>`);
  }

  // p+7 (L): Extra Space / Green-Pen Upgrade Sheet
  pages.push(`
  <section class="page verso info-page exw-page" data-page="${p + 7}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (8 of 8)</div>
      <div class="mini-right">Extra Space &amp; Green-Pen Upgrades</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">EXTRA</span><span class="exw-qtitle">Continuation Lines OR Green-Pen Paragraph Upgrade</span></div>
      <div class="exw-meta"><span>Answers: pp. ${modelsRange}</span></div>
    </div>
    <div class="exw-tip">Finished early? Re-read every paragraph for missing dates or weak wrap-up links. After marking, rewrite your weakest paragraph here in green pen!</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(27)}</div>
    <div class="exw-mini-bar"><b>DONE?</b> Turn to <b>pages ${modelsRange}</b> for complete Grade 9 worked answers covering Q1, Q2, AND both Q3 &amp; Q4!</div>
    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Answers begin on p. ${p + 8}</span>
      <span>Page ${p + 7} of ${totalPages}</span>
    </footer>
  </section>`);

  return pages;
}

// =========================================================================
// UNSEEN PRACTICE PAPER 2B — MOCK 1 (pp. 60–73)
// =========================================================================

export function renderEeePracticeAPrompt({ pm, totalPages }) {
  return renderPaper2BPromptSheet({
    label: 'Unseen Practice Paper 2B — Mock 1',
    subTitle: 'Early Elizabethan England, 1558–88',
    focusNote: 'First full unseen mock covering 1558 government, Walsingham’s spies, 1569–86 Catholic plots, 1558 financial problems & Elizabethan poor laws.',
    q1a: 'Describe one feature of Elizabethan government in 1558.',
    q1b: 'Describe one feature of Walsingham’s use of spies.',
    q2Stem: 'Explain why Catholic plots against Elizabeth increased in danger in the years 1569–86.',
    q2Stim1: 'The Papal Bull of 1570',
    q2Stim2: 'The Babington Plot (1586)',
    q3Stem: '‘Financial weaknesses were the main problem Elizabeth faced on becoming queen in 1558.’ How far do you agree? Explain your answer.',
    q3Stim1: '£300,000 Crown debt',
    q3Stim2: 'The French threat and Scotland',
    q4Stem: '‘Elizabethan policies towards the poor were designed mainly to punish vagabonds rather than help those in need in the years 1558–88.’ How far do you agree? Explain your answer.',
    q4Stim1: 'The Vagabonds Act (1572)',
    q4Stim2: 'The Poor Relief Act (1576)',
    writeRange: `${pm.practiceAWriteStart}&ndash;${pm.practiceAWriteEnd}`,
    modelsRange: `${pm.practiceAModelsStart}&ndash;${pm.practiceAModelsEnd}`,
    selfMarkP: pm.practiceASelfMark,
    nextP: pm.practiceAWriteStart,
    pageNo: pm.practiceASec,
    totalPages,
  });
}

export function renderEeePracticeAWriting({ pm, totalPages }) {
  return renderPaper2BWritingBooklet({
    label: 'Mock 1',
    promptPage: pm.practiceASec,
    startPage: pm.practiceAWriteStart,
    modelsRange: `${pm.practiceAModelsStart}&ndash;${pm.practiceAModelsEnd}`,
    q1a: 'Describe one feature of Elizabethan government in 1558.',
    q1b: 'Describe one feature of Walsingham’s use of spies.',
    q2Short: 'Why Catholic plots against Elizabeth increased in danger, 1569–86',
    totalPages,
  });
}

export function renderEeePracticeAModels1({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill eee-q1-page eee-q1-mock" data-page="${pageNo}" data-kind="practiceA-models-1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mock 1 Grade 9 Answers (1 of 4)</div>
      <div class="mini-right">Q1(a) &amp; Q1(b) &middot; 4 marks</div>
    </header>
    <div class="md-intro" style="margin-bottom:2.4mm;">
      <h1>Unseen Mock 1 Answers: Q1 Describe Two Features (4 marks)</h1>
      <p>Full 2/2 + 2/2 answers to Q1 from page ${pm.practiceASec}. Check yours with a green pen &mdash; did each feature include one specific Elizabethan fact?</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (a)</span><span class="md-btitle">Elizabethan Government in 1558 &mdash; Privy Council</span></div>
        <span class="ex-marks">2 / 2 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One feature of Elizabethan government in 1558 was the Privy Council, a streamlined group of around 19 key advisers led by Sir William Cecil. Councillors met regularly to advise Elizabeth and oversee daily royal policy.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">FULL-MARK CHECKLIST (OTHER VALID FEATURES ACCEPTED)</div>
        <ul><li>Also valid: unpaid gentry JPs keeping shire order, Lords Lieutenant leading county defence, Royal Court patronage, or Parliament approving extraordinary taxes.</li></ul>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (b)</span><span class="md-btitle">Walsingham&rsquo;s Use of Spies &mdash; Double Agents &amp; Ciphers</span></div>
        <span class="ex-marks">2 / 2 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One feature of Walsingham&rsquo;s spies was intercepting and decoding secret Catholic letters using double agents. During the 1586 Babington Plot, Gilbert Gifford smuggled Mary&rsquo;s mail in beer barrels so Thomas Phelippes could break her code.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">FULL-MARK CHECKLIST</div>
        <ul><li>Valid feature (intercepting/decoding secret mail) + exact supporting detail (Gilbert Gifford, beer barrels, Thomas Phelippes in 1586).</li></ul>
      </div>
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">3 EXTRA RAPID-FIRE Q1(a)/(b) 2-MARK FEATURE DRILLS</div>
      <table class="md-diag-tbl">
        <thead><tr><th style="width:32%;">Topic Prompt</th><th style="width:68%;">Winning 2/2 Fact + Supporting Detail</th></tr></thead>
        <tbody>
          <tr><td><b>Privy Council (1558)</b></td><td>Around 19 trusted advisers led by <b>Sir William Cecil</b> met daily to advise Elizabeth and oversee policy across England.</td></tr>
          <tr><td><b>1570 Papal Bull</b></td><td>Pope Pius V&rsquo;s <i>Regnans in Excelsis</i> excommunicated Elizabeth and told Catholics to <b>disobey their Protestant queen</b>.</td></tr>
          <tr><td><b>1576 Poor Relief Act</b></td><td>Parishes stocked wool, hemp, flax &amp; iron for willing unemployed poor; refusers were sent to <b>Houses of Correction</b>.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">GREEN-PEN Q1 QUALITY CHECK</div>
      <table class="md-diag-tbl">
        <thead><tr><th style="width:45%;">1/2 Pattern (Fix This!)</th><th style="width:55%;">2/2 Pattern (Full Marks!)</th></tr></thead>
        <tbody>
          <tr><td>&ldquo;Walsingham used spies across Europe to catch plotters against the Queen.&rdquo;</td><td>Names a concrete method (double agents, cipher breaking, embassies watched) + specific named example (Gifford/Phelippes or Mendoza).</td></tr>
        </tbody>
      </table>
    </div>

    <div class="md-check-box">
      <b>TICK YOUR Q1 GREEN-PEN CHECK:</b>
      <div class="md-check-row">
        <span><span class="chk-sq"></span> Distinct named body on Q1(a)</span>
        <span><span class="chk-sq"></span> Concrete spy method on Q1(b)</span>
        <span><span class="chk-sq"></span> Finished inside 6 minutes</span>
      </div>
      <div class="eee-gp-sub">Upgrade your weaker Q1 feature below in 1 crisp sentence:</div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Mock 1 Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeePracticeAModels2({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill eee-q2-page" data-page="${pageNo}" data-kind="practiceA-models-2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mock 1 Grade 9 Answers (2 of 4)</div>
      <div class="mini-right">Q2 &middot; Explain Why (12 marks)</div>
    </header>
    <div class="md-intro" style="margin-bottom:2mm;">
      <h1>Unseen Mock 1 Answers: Q2 Explain Why (12 marks)</h1>
      <p>Full 12/12 Level 4 answer (~280 words) to Q2 from page ${pm.practiceASec} &mdash; covering 3 distinct aspects across 1569&ndash;86 with exact PEEL Bookend Links and zero parentheses.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q2</span><span class="md-btitle">Why Catholic Plots Increased in Danger, 1569&ndash;86</span></div>
      <span class="ex-marks">12 / 12 marks</span>
    </div>

    <div class="md-answer md-answer-p67 eee-q2-prose">
      <p><span class="md-tag-inline">PEEL 1 &middot; PAPAL BULL</span> One major reason why Catholic plots against Elizabeth increased in danger between 1569 and 1586 was Pope Pius V&rsquo;s Papal Bull of Excommunication in February 1570. Called Regnans in Excelsis, it declared Elizabeth a heretic and instructed English Catholics to disobey their queen. Although it arrived too late to save the collapsed 1569 Northern Earls rising, it shattered the quiet truce of the 1560s and turned Catholic loyalty into potential treason. Alongside secret Jesuit priests arriving from 1574, the Pope&rsquo;s command gave devout conspirators religious justification to plot Elizabeth&rsquo;s removal. Therefore, the Papal Bull increased the danger of Catholic plots because it directly challenged Catholic obedience to the Crown.</p>
      <p><span class="md-tag-inline">PEEL 2 &middot; FOREIGN BACKING</span> A second reason why Catholic plots increased in danger was growing military backing from Catholic superpowers Spain and France. Whereas the 1569 Northern Earls failed largely because Alba sent no troops to Hartlepool, later conspiracies directly linked English plotters to continental invasion armies. In 1571 Roberto Ridolfi sought Spanish troops from Flanders to wed Mary to Norfolk, and in 1583 Francis Throckmorton plotted a French invasion funded by Philip II with envoy Mendoza. Having wealthy foreign monarchs ready to fund landings turned small court groups into national emergencies. Consequently, foreign backing made Catholic plots far more dangerous after 1569.</p>
      <p><span class="md-tag-inline">PEEL 3 &middot; BABINGTON &amp; MARY</span> A final reason why Catholic plots increased in danger was that Mary, Queen of Scots remained alive in England until the 1586 Babington Plot proved she endorsed assassination. Anthony Babington planned for six killers to murder Elizabeth while 60,000 foreign troops crowned Mary. When Gilbert Gifford smuggled beer-barrel letters to Walsingham and Thomas Phelippes cracked the cipher, Mary&rsquo;s 17 July 1586 reply approved murder directly. Therefore, the Babington Plot raised danger to its peak by linking a legitimate Tudor claimant directly to killing Elizabeth.</p>
    </div>

    <div class="eee-q2-upgrade">
      <div class="eee-up-box"><b>6/12 DESCRIPTIVE TRAP</b> &ldquo;First there was Ridolfi, then Throckmorton, then Babington hid letters in beer barrels.&rdquo; <i>(Plots listed, danger never analysed!)</i></div>
      <div class="eee-up-box eee-up-win"><b>12/12 PEEL BOOKEND</b> &ldquo;Foreign backing plus Mary&rsquo;s signed 1586 murder reply turned small groups into invasion threats &mdash; <b>therefore, plots increased in danger</b>.&rdquo;</div>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 12/12 (LEVEL 4)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. 3 Clean Aspects:</b> 1570 Papal Bull/Jesuits + foreign backing in Ridolfi/Throckmorton + Babington/Mary assassination proof.</div>
        <div><b>2. Zero Blurring of Plots:</b> Clearly separates 1569, 1571, 1583, and 1586 with exact dates, backers, and mechanisms.</div>
        <div><b>3. PEEL Bookends Hit 6 Times:</b> Every paragraph opens AND closes echoing &ldquo;increased in danger&rdquo;.</div>
        <div><b>4. Exact Dates &amp; Names:</b> Feb 1570, 1574 Jesuits, Mendoza, Gilbert Gifford, Thomas Phelippes &amp; 17 July 1586.</div>
      </div>
    </div>

    <div class="eee-q2-greenpen">
      <div class="eee-gp-h">GREEN-PEN Q2 PRACTICE &mdash; REWRITE YOUR WEAKEST CATHOLIC PLOT LINK (1569&ndash;86)</div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Mock 1 Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeePracticeAModels3({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="practiceA-models-3">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mock 1 Grade 9 Answers (3 of 4)</div>
      <div class="mini-right">Q3 Essay &middot; 16 marks (0 SPaG)</div>
    </header>
    <div class="md-intro" style="margin-bottom:1.8mm;">
      <h1>Unseen Mock 1 Answers: Q3 16-Mark Essay (1558 Problems)</h1>
      <p>Full 16/16 Level 4 model (~365 words) for <b>Question 3</b> on page ${pm.practiceASec} (Question 4 is on page ${pageNo + 1}). Check your 3 separate aspects and sustained criteria verdict!</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q3</span><span class="md-btitle">&lsquo;Financial weaknesses were the main problem in 1558.&rsquo; How far?</span></div>
      <span class="ex-marks">16 / 16 marks</span>
    </div>

    <div class="md-answer eee-q16-prose">
      <p><span class="md-tag-inline">THESIS</span> Although inherited debts severely restricted Elizabeth&rsquo;s choices, I largely disagree that financial weaknesses were the main problem she faced in 1558. Measured by immediate survival on the throne, disputed legitimacy and the Franco-Scottish invasion threat posed a far more urgent danger to her crown than royal debt alone.</p>
      <p><span class="md-tag-inline">ASPECT 1 &middot; FINANCES</span> On the one hand, financial weaknesses left Elizabeth with very little room to manoeuvre when she became queen in November 1558. Mary I&rsquo;s war with France had saddled the Crown with a £300,000 debt while ordinary yearly royal income stood at barely £286,000. Officials borrowed heavily on the Antwerp Exchange at steep 14 per cent interest, and earlier Tudor coin debasement weakened English currency. Because Elizabeth had no standing army and needed Parliament to approve extraordinary war taxes, empty coffers stopped her fighting foreign enemies freely. Therefore, financial weakness was a serious practical limit on royal power in 1558.</p>
      <p><span class="md-tag-inline">ASPECT 2 &middot; FRANCE &amp; SCOTLAND</span> However, the foreign threat from France and Scotland posed a far more immediate danger to England&rsquo;s independence. England had lost Calais to France in January 1558, wounding national pride and exposing southern ports. Worse still, under the Auld Alliance, French soldiers stood garrisoned in Scotland under Catholic Regent Mary of Guise right along England&rsquo;s unguarded northern border, while her daughter Mary, Queen of Scots married French Dauphin Francis and quartered England&rsquo;s royal arms. Because France backed a Catholic rival with real troops nearby, Elizabeth risked a two-front invasion that money shortages made even harder to repel. Consequently, the French threat endangered her survival more directly than debt alone.</p>
      <p><span class="md-tag-inline">ASPECT 3 &middot; LEGITIMACY &amp; FAITH</span> Most fundamentally, doubts over Elizabeth&rsquo;s legitimacy, gender, and divided religion shook the very foundations of her rule at home. Strict Catholics rejected Henry VIII&rsquo;s marriage to Anne Boleyn and cited the 1536 Succession Act, making Mary, Queen of Scots look like the rightful heir. Meanwhile, men widely doubted female rule, expressed in John Knox&rsquo;s 1558 pamphlet, and England remained bitterly split between Protestants and northern Catholics after Mary I&rsquo;s burnings. Without legitimacy and religious peace, Elizabeth risked domestic rebellion opening the door to French troops. Therefore, dynastic and religious insecurity was her deepest problem.</p>
      <p><span class="md-tag-inline">VERDICT</span> Overall, I largely disagree with the statement. Financial weakness was a damaging handicap that limited defence, yet disputed legitimacy combined with French troops in Scotland threatened Elizabeth&rsquo;s actual survival far more urgently in 1558.</p>
    </div>

    <div class="md-why md-why-p67" style="padding:2.3mm 3.2mm;">
      <div class="md-why-h">WHY THIS SCORES 16/16 (2024+ LEVEL 4)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. 3 Clean Aspects:</b> £300k debt/14% Antwerp loans + Calais/Auld Alliance/Mary Stuart + legitimacy/gender/religious divisions.</div>
        <div><b>2. Clear Criteria:</b> Consistently judges every problem by <i>immediate threat to survival on the throne</i>.</div>
      </div>
    </div>

    <div class="eee-q16-strip">
      <div><b>COMMON 11/16 CAP:</b> Discussing only £300k debt and France leaves out <b>legitimacy, gender &amp; religious divisions</b> &mdash; capped at 11/16!</div>
      <div><b>EXAMINER SELF-CHECK:</b> <span class="chk-sq"></span> Cited £300k / £286k / 14% &nbsp; <span class="chk-sq"></span> Named John Knox / 1536 Act &nbsp; <span class="chk-sq"></span> Clear survival criteria</div>
    </div>

    <div class="eee-q2-greenpen eee-q16-gp">
      <div class="eee-gp-h">GREEN-PEN VERDICT UPGRADE &mdash; REWRITE YOUR 1558 CONCLUSION USING CLEAR SURVIVAL CRITERIA</div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Mock 1 Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeePracticeAModels4({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="practiceA-models-4">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mock 1 Grade 9 Answers (4 of 4)</div>
      <div class="mini-right">Q4 Essay &middot; 16 marks (0 SPaG)</div>
    </header>
    <div class="md-intro" style="margin-bottom:1.8mm;">
      <h1>Unseen Mock 1 Answers: Q4 16-Mark Essay (Poor Laws, 1558&ndash;88)</h1>
      <p>Full 16/16 Level 4 model (~365 words) for <b>Question 4</b> on page ${pm.practiceASec} &mdash; weighing brutal 1572 punishments against compulsory poor rates and 1576 work schemes strictly inside 1558&ndash;88.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q4</span><span class="md-btitle">&lsquo;Elizabethan policies were designed mainly to punish vagabonds.&rsquo; How far?</span></div>
      <span class="ex-marks">16 / 16 marks</span>
    </div>

    <div class="md-answer eee-q16-prose">
      <p><span class="md-tag-inline">THESIS</span> I partially disagree that Elizabethan policies towards the poor were designed mainly to punish vagabonds between 1558 and 1588. While lawmakers kept ferocious penalties for fit beggars out of fear of social unrest, legislation shifted steadily toward organised parish relief and state-backed work for the genuinely needy.</p>
      <p><span class="md-tag-inline">ASPECT 1 &middot; PUNISHMENT</span> On the one hand, harsh deterrence remained a striking feature of the 1572 Vagabonds Act. Tudor elites sorted sufferers into deserving impotent poor, such as the sick, elderly, and widows, and fit wanderers condemned as idle rogues. Popular pamphlets stoked deep fear of armed vagabond gangs threatening hierarchy and local peace across southern towns. Consequently, Parliament ordered unlicensed beggars aged over fourteen whipped publicly and burned through the right ear with hot iron, escalating to prison or execution as felons for repeat offences. Therefore, deterrence and punishment formed a brutal pillar of Elizabethan poor policy.</p>
      <p><span class="md-tag-inline">ASPECT 2 &middot; PARISH RELIEF</span> However, the very same 1572 Vagabonds Act marked a landmark shift toward helping the deserving impotent poor systematically. Recognising that voluntary charity alone could no longer cope as England&rsquo;s population climbed from 3 to 4 million, the 1572 law forced Justices of the Peace to keep formal parish poor registers and collect a compulsory national weekly poor rate tax to support the helpless. Earlier local pioneers in towns such as Norwich had already trialled municipal surveys and poor rates, proving government increasingly accepted public responsibility for preventing starvation. Consequently, policy moved decisively beyond mere punishment.</p>
      <p><span class="md-tag-inline">ASPECT 3 &middot; WORK SCHEMES</span> Most tellingly, Parliament&rsquo;s 1576 Poor Relief Act proved ministers realised unemployment often came from trade slumps and enclosure rather than laziness. Parishes were instructed to buy stocks of raw wool, hemp, flax, and iron so willing able-bodied poor could earn honest wages spinning or weaving instead of begging. Only persistent refusers entered county Houses of Correction, known as Bridewells, for hard labour rather than going straight to the gallows. Therefore, by 1576 Elizabethan policy combined strict deterrence with genuine welfare and rehabilitation schemes.</p>
      <p><span class="md-tag-inline">VERDICT</span> Overall, I partially disagree with the statement. Brutal ear-burning and execution clauses in 1572 reflected deep elite fear of disorder, yet compulsory weekly poor rates, parish registers, and the 1576 parish work scheme prove Elizabethan governments increasingly aimed to relieve genuine poverty alongside punishing vagabonds.</p>
    </div>

    <div class="md-why md-why-p67" style="padding:2.3mm 3.2mm;">
      <div class="md-why-h">WHY THIS SCORES 16/16 (2024+ LEVEL 4)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. 3 Clean Aspects:</b> 1572 deterrence/ear-burning + 1572 registers/weekly poor rate + 1576 raw wool work &amp; Bridewells.</div>
        <div><b>2. Zero 1601 Bleed:</b> Cites only 1572 &amp; 1576 laws inside Edexcel&rsquo;s strict 1558&ndash;88 window.</div>
      </div>
    </div>

    <div class="eee-q16-strip">
      <div><b>COMMON 11/16 CAP:</b> Listing only ear-burning misses <b>1572 poor rates &amp; 1576 parish work</b> &mdash; or leaks the 1601 Poor Law!</div>
      <div><b>EXAMINER SELF-CHECK:</b> <span class="chk-sq"></span> Impotent vs idle poor &nbsp; <span class="chk-sq"></span> 1572 / 1576 laws &nbsp; <span class="chk-sq"></span> Zero mention of 1601!</div>
    </div>

    <div class="eee-q2-greenpen eee-q16-gp">
      <div class="eee-gp-h">GREEN-PEN VERDICT UPGRADE &mdash; REWRITE YOUR POOR-LAW CONCLUSION (PUNISHMENT VS RELIEF)</div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Mock 1 Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeePracticeASelfMark({ meta, pm, qrSvg, pageNo, totalPages }) {
  const rows = [
    ['Q1(a)', '/ 2', 'Named 1558 government body (Privy Council / JPs / Parliament) + exact detail.', 'KT 1.1 (pp. 6–7)'],
    ['Q1(b)', '/ 2', 'Concrete Walsingham spy method (double agents / ciphers / Gifford) + detail.', 'KT 2.1 (pp. 14–15)'],
    ['Q2', '/ 12', '3 PEELs (3+ aspects: Papal Bull, foreign backing, Babington/Mary) + Bookends.', 'KT 2.1 (pp. 14–15)'],
    ['Q3 / Q4', '/ 16', 'Thesis + 3 cleanly separated aspects + sustained criteria verdict (0 SPaG!).', 'KT 1.1 or KT 3.2'],
  ];

  return `
  <section class="page recto info-page selfmark-page" data-page="${pageNo}" data-kind="practiceA-selfmark">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mock 1 Self-Marking Guide</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="htu-head" style="margin-bottom:2.8mm;">
      <h1>Self-Mark Practice Paper 2B (Mock 1) &amp; Target Weak Spreads</h1>
      <p>Mark honestly with a green pen against pages ${pm.practiceAModelsStart}&ndash;${pm.practiceAModelsEnd}, record your scores below, and re-blurt weak spreads <b>before</b> sitting Mock 2 on page ${pm.practiceBSec}.</p>
    </div>

    <table class="sm-table">
      <thead><tr><th class="sm-q">Q</th><th class="sm-mk">Mark</th><th class="sm-crit">Full-Mark Check (Tick If Hit!)</th><th class="sm-go">Spread to Re-Blurt</th></tr></thead>
      <tbody>
        ${rows.map(([q, mk, crit, go]) => `<tr><td class="sm-q"><b>${esc(q)}</b></td><td class="sm-mk">___ ${esc(mk)}</td><td class="sm-crit"><span class="chk-sq" style="margin-right:1.6mm;"></span>${crit}</td><td class="sm-go">${esc(go)}</td></tr>`).join('')}
        <tr class="sm-total-row"><td class="sm-q"><b>TOTAL</b></td><td class="sm-mk"><b>___ / 32</b></td><td colspan="2" class="sm-crit"><b>Copy this total to page ${pm.practiceBSelfMark} after Mock 2 to measure your progress!</b></td></tr>
      </tbody>
    </table>

    <div class="sm-bench-strip">
      <b>Illustrative Benchmark Guide:</b> Pearson Edexcel does <i>not</i> publish standalone 32-mark Option B4 boundaries (grades use your 168-mark total across all 3 papers). Proportionally against June 2024 overall thresholds, roughly <b>Grade 4: ~16/32</b> &middot; <b>Grade 7: ~23/32</b> &middot; <b>Grade 9: ~28/32</b>.
    </div>

    <div class="sm-feedback-qr">
      <div class="sm-qr-box">${qrSvg(meta.mockReviewUrl)}</div>
      <div class="sm-qr-txt">
        <div class="cp-qr-kicker">FREE DIGITAL TOOL &middot; ZERO LOGINS &middot; 100% PRIVATE IN YOUR BROWSER</div>
        <h3>Get Tailored Mock 1 Feedback &amp; a Revision Plan</h3>
        <p>Scan this QR code to open HistoryStep&rsquo;s free <b>Mock Review Studio</b> with <b>all Mock 1 questions from page ${pm.practiceASec} pre-loaded</b>. Enter your marks above for targeted question advice and direct revision links &mdash; zero sign-up or data upload.</p>
      </div>
    </div>

    <div class="sm-targets-wrap">
      <div class="sec-h">My Top 3 Fixes Before Sitting Mock 2 <span>Write concrete actions</span></div>
      <div class="sm-target-box"><div class="sm-t-lbl">FIX 1 &mdash; Lowest-scoring question type &amp; spread number to re-blurt:</div><div class="line"></div><div class="line"></div></div>
      <div class="sm-target-box"><div class="sm-t-lbl">FIX 2 &mdash; One technique habit to fix (e.g. separating 3 aspects, PEEL Bookend Links):</div><div class="line"></div><div class="line"></div></div>
      <div class="sm-target-box"><div class="sm-t-lbl">FIX 3 &mdash; Three Elizabethan dates, laws, or names I missed (copy onto p. ${pm.retest}):</div><div class="line"></div><div class="line"></div></div>
    </div>

    <div class="sm-retest-strip">
      <b>READY FOR MOCK 2?</b> Leave <b>5&ndash;7 days</b>, re-blurt the spreads in Fix 1, then sit <b>Unseen Practice Paper 2B &mdash; Mock 2 (p. ${pm.practiceBSec})</b> under strict 55-minute timing!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// UNSEEN PRACTICE PAPER 2B — MOCK 2 (pp. 74–87)
// =========================================================================

export function renderEeePracticeBPrompt({ pm, totalPages }) {
  return renderPaper2BPromptSheet({
    label: 'Unseen Practice Paper 2B — Mock 2',
    subTitle: 'Early Elizabethan England, 1558–88',
    focusNote: 'Second full unseen mock covering Northern Earls, Puritan challenge, Mary Queen of Scots (1568–69), English involvement in the Netherlands (1585–88) & education/leisure.',
    q1a: 'Describe one feature of the Revolt of the Northern Earls (1569–70).',
    q1b: 'Describe one feature of the Puritan challenge to the Religious Settlement.',
    q2Stem: 'Explain why Mary, Queen of Scots was a problem for Elizabeth in the years 1568–69.',
    q2Stim1: 'Her claim to the English throne',
    q2Stim2: 'Her arrival in England in 1568',
    q3Stem: '‘English direct involvement in the Netherlands (1585–88) was the main reason why open war broke out between England and Spain by 1588.’ How far do you agree? Explain your answer.',
    q3Stim1: 'The Treaty of Nonsuch (1585) and Robert Dudley',
    q3Stim2: 'Drake’s raid on Cadiz (1587)',
    q4Stem: '‘Education and leisure changed significantly for most people in early Elizabethan England, 1558–88.’ How far do you agree? Explain your answer.',
    q4Stim1: 'Grammar schools',
    q4Stim2: 'Purpose-built London theatres',
    writeRange: `${pm.practiceBWriteStart}&ndash;${pm.practiceBWriteEnd}`,
    modelsRange: `${pm.practiceBModelsStart}&ndash;${pm.practiceBModelsEnd}`,
    selfMarkP: pm.practiceBSelfMark,
    nextP: pm.practiceBWriteStart,
    pageNo: pm.practiceBSec,
    totalPages,
  });
}

export function renderEeePracticeBWriting({ pm, totalPages }) {
  return renderPaper2BWritingBooklet({
    label: 'Mock 2',
    promptPage: pm.practiceBSec,
    startPage: pm.practiceBWriteStart,
    modelsRange: `${pm.practiceBModelsStart}&ndash;${pm.practiceBModelsEnd}`,
    q1a: 'Describe one feature of the Revolt of the Northern Earls (1569–70).',
    q1b: 'Describe one feature of the Puritan challenge to the Religious Settlement.',
    q2Short: 'Why Mary, Queen of Scots was a problem for Elizabeth, 1568–69',
    totalPages,
  });
}

export function renderEeePracticeBModels1({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill eee-q1-page eee-q1-mock" data-page="${pageNo}" data-kind="practiceB-models-1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mock 2 Grade 9 Answers (1 of 4)</div>
      <div class="mini-right">Q1(a) &amp; Q1(b) &middot; 4 marks</div>
    </header>
    <div class="md-intro" style="margin-bottom:2.4mm;">
      <h1>Unseen Mock 2 Answers: Q1 Describe Two Features (4 marks)</h1>
      <p>Full 2/2 + 2/2 answers to Q1 from page ${pm.practiceBSec}. Check for crisp supporting facts and zero unnecessary storytelling!</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (a)</span><span class="md-btitle">Revolt of the Northern Earls (1569&ndash;70) &mdash; Durham Mass</span></div>
        <span class="ex-marks">2 / 2 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One feature of the Revolt of the Northern Earls was public Catholic defiance in November 1569. Northumberland and Westmorland led 4,600 rebels into Durham Cathedral, tearing up English Bibles to celebrate traditional Latin Mass.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">FULL-MARK CHECKLIST (OTHER VALID FEATURES ACCEPTED)</div>
        <ul><li>Also valid: seizing coastal Hartlepool awaiting Spanish ships, moving Mary from Tutbury to Coventry, or harsh aftermath (~450 rebels executed).</li></ul>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (b)</span><span class="md-btitle">Puritan Challenge &mdash; Vestments &amp; Lambeth Suspensions</span></div>
        <span class="ex-marks">2 / 2 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One feature of the Puritan challenge to the Religious Settlement was clergy refusing to wear plain white linen surplices, mocking them as popish rags. When Archbishop Matthew Parker enforced his 1566 rules at Lambeth Palace, 37 of 110 London ministers refused and lost their posts.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">FULL-MARK CHECKLIST (OTHER VALID FEATURES ACCEPTED)</div>
        <ul><li>Also valid: the 1560s Crucifix Controversy over Elizabeth&rsquo;s royal chapel crucifix, returning Geneva exiles attacking statues and church robes, or Puritan bishops threatening resignation.</li></ul>
      </div>
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">3 EXTRA RAPID-FIRE Q1(a)/(b) 2-MARK FEATURE DRILLS</div>
      <table class="md-diag-tbl">
        <thead><tr><th style="width:32%;">Topic Prompt</th><th style="width:68%;">Winning 2/2 Fact + Supporting Detail</th></tr></thead>
        <tbody>
          <tr><td><b>Grammar Schools</b></td><td>Over <b>70 new schools</b> opened in the 1560s&ndash;70s teaching townsmen&rsquo;s sons Latin, Greek &amp; scripture from 6am until 5pm.</td></tr>
          <tr><td><b>Race-Built Galleons</b></td><td>Hawkins lowered forecastles and added <b>triangular lateen sails</b>, making English warships faster and more agile than Spanish galleons.</td></tr>
          <tr><td><b>Roanoke Colony (1587)</b></td><td>John White led <b>115 settlers</b> (men, women &amp; children) to Virginia; Virginia Dare was born in Aug 1587 before the 1588 Armada delayed relief to 1590.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">PRECISION CHECK: AVOID THESE TWO COMMON Q1 SLIPS</div>
      <table class="md-diag-tbl">
        <thead><tr><th style="width:48%;">Slip to Cut</th><th style="width:52%;">Grade 9 Correction</th></tr></thead>
        <tbody>
          <tr><td>&ldquo;Spanish ships landed at Hartlepool to help the Earls.&rdquo;</td><td>Alba sent <b>no Spanish troops</b> &mdash; seizing Hartlepool failed to bring foreign help.</td></tr>
          <tr><td>&ldquo;Puritans tried to overthrow Elizabeth over the Religious Settlement.&rdquo;</td><td>Puritans stayed loyal &mdash; <b>37 London clergy</b> lost posts peacefully rather than rebelling.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="md-check-box">
      <b>TICK YOUR Q1 GREEN-PEN CHECK:</b>
      <div class="md-check-row">
        <span><span class="chk-sq"></span> Named northern earls / Durham</span>
        <span><span class="chk-sq"></span> Exact Puritan fact (vestments / crucifix)</span>
        <span><span class="chk-sq"></span> 25&ndash;40 words per feature</span>
      </div>
      <div class="eee-gp-sub">Upgrade your weaker Q1 feature below in 1 crisp sentence:</div>
      <div class="exw-line"></div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Mock 2 Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeePracticeBModels2({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill eee-q2-page" data-page="${pageNo}" data-kind="practiceB-models-2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mock 2 Grade 9 Answers (2 of 4)</div>
      <div class="mini-right">Q2 &middot; Explain Why (12 marks)</div>
    </header>
    <div class="md-intro" style="margin-bottom:2mm;">
      <h1>Unseen Mock 2 Answers: Q2 Explain Why (12 marks)</h1>
      <p>Full 12/12 Level 4 answer (~285 words) to Q2 from page ${pm.practiceBSec} &mdash; linking Mary&rsquo;s Tudor claim, the Casket Letters dilemma, and 1569 court plots cleanly inside 1568&ndash;69.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q2</span><span class="md-btitle">Why Mary, Queen of Scots Was a Problem, 1568&ndash;69</span></div>
      <span class="ex-marks">12 / 12 marks</span>
    </div>

    <div class="md-answer md-answer-p67 eee-q2-prose">
      <p><span class="md-tag-inline">PEEL 1 &middot; ROYAL CLAIM</span> One major reason why Mary, Queen of Scots was a problem for Elizabeth in 1568 and 1569 was her strong dynastic and religious claim to the English throne. Fleeing to Cumbria in May 1568, Mary carried direct Tudor royal blood from Henry VIII&rsquo;s sister Margaret. Because strict Catholics rejected Henry VIII&rsquo;s marriage to Anne Boleyn, many viewed Elizabeth as illegitimate and recognised Catholic Mary as England&rsquo;s rightful monarch. Worse still, Mary had already borne a healthy heir, Prince James VI, in June 1566, whereas unmarried Elizabeth refused to name any successor. Therefore, Mary&rsquo;s arrival created an immediate rival focal point for Catholic hopes inside England.</p>
      <p><span class="md-tag-inline">PEEL 2 &middot; CASKET LETTERS</span> A second reason why Mary was a serious problem was that every option at the 1568 and 1569 inquiry carried dangerous risks for Elizabeth. Scottish Protestant lords led by Regent Moray accused Mary of plotting Lord Darnley&rsquo;s murder at Kirk o&rsquo; Field in 1567 and produced the Casket Letters at York and Westminster as alleged proof, though Mary&rsquo;s lawyers dismissed them as rebel forgeries. Elizabeth could not execute a fellow anointed queen without weakening monarchy itself, yet helping Mary regain Scotland would put a Catholic ally of France on England&rsquo;s border, while letting her flee abroad risked foreign invasion. Forced to close the inquiry with no verdict in January 1569, William Cecil left Mary trapped under English house arrest, solving nothing permanently.</p>
      <p><span class="md-tag-inline">PEEL 3 &middot; COURT PLOTS</span> A final reason why Mary became an acute problem in 1569 was that holding her in England quickly sparked dangerous domestic conspiracies. Confined inside English castles, Mary acted as a magnet for discontented northern nobles and courtiers. England&rsquo;s senior duke, Thomas Howard of Norfolk, secretly planned to marry Mary and restore northern Catholic favour, alarming Protestant councillors once Robert Dudley confessed the plot in September 1569. When Elizabeth jailed Norfolk in the Tower, panicked Catholic earls launched open rebellion in November 1569. Consequently, Mary&rsquo;s presence in England directly destabilised Elizabeth&rsquo;s court and kingdom across 1568 and 1569.</p>
    </div>

    <div class="eee-q2-upgrade">
      <div class="eee-up-box"><b>6/12 DATE-WINDOW TRAP</b> &ldquo;Mary approved the Babington Plot in beer barrels so Elizabeth executed her at Fotheringhay in 1587.&rdquo; <i>(18 years outside 1568&ndash;69!)</i></div>
      <div class="eee-up-box eee-up-win"><b>12/12 PEEL BOOKEND</b> &ldquo;Her Tudor claim, the Jan 1569 no-verdict dilemma, and Norfolk&rsquo;s 1569 marriage plot <b>made Mary an acute problem in 1568&ndash;69</b>.&rdquo;</div>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 12/12 (LEVEL 4)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Stops Cleanly at 1569:</b> Respects the 1568&ndash;69 question window without drifting into 1571 Ridolfi or 1586 Babington.</div>
        <div><b>2. Three Distinct Strands:</b> Tudor/Catholic claim + Casket Letters no-verdict trap + Norfolk/1569 Northern Earls fallout.</div>
        <div><b>3. PEEL Bookends Hit 6 Times:</b> Every paragraph ties straight back to &ldquo;why Mary was a problem&rdquo;.</div>
        <div><b>4. Exact AO1 Detail:</b> Cumbria May 1568, Prince James VI 1566, Kirk o&rsquo; Field 1567, Jan 1569 no verdict &amp; Dudley Sept 1569.</div>
      </div>
    </div>

    <div class="eee-q2-greenpen">
      <div class="eee-gp-h">GREEN-PEN Q2 PRACTICE &mdash; REWRITE YOUR WEAKEST 1568&ndash;69 MARY DILEMMA LINK</div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Mock 2 Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeePracticeBModels3({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="practiceB-models-3">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mock 2 Grade 9 Answers (3 of 4)</div>
      <div class="mini-right">Q3 Essay &middot; 16 marks (0 SPaG)</div>
    </header>
    <div class="md-intro" style="margin-bottom:1.8mm;">
      <h1>Unseen Mock 2 Answers: Q3 16-Mark Essay (War With Spain, 1585&ndash;88)</h1>
      <p>Full 16/16 Level 4 model (~365 words) for <b>Question 3</b> on page ${pm.practiceBSec} (Question 4 is on page ${pageNo + 1}). Notice how it weighs the <i>point of no return</i> (1585) against <i>1587 provocations</i>.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q3</span><span class="md-btitle">&lsquo;English direct involvement in the Netherlands was the main reason for war.&rsquo;</span></div>
      <span class="ex-marks">16 / 16 marks</span>
    </div>

    <div class="md-answer eee-q16-prose">
      <p><span class="md-tag-inline">THESIS</span> I largely agree that English direct involvement in the Netherlands from 1585 to 1588 was the main turning point that caused open war between England and Spain by 1588. While Mary&rsquo;s execution and Drake&rsquo;s Cadiz raid hardened Philip II&rsquo;s resolve in 1587, sending English troops into Flanders crossed the point of no return by putting English soldiers directly against Spanish forces.</p>
      <p><span class="md-tag-inline">ASPECT 1 &middot; NETHERLANDS &amp; DUDLEY</span> First, English direct involvement under the August 1585 Treaty of Nonsuch ended years of cautious shadow rivalry and triggered formal military hostilities. After Parma captured Antwerp in 1585, Elizabeth agreed to finance 7,400 English soldiers in the Netherlands under Robert Dudley, Earl of Leicester. Philip II treated this intervention as a direct declaration of war, immediately seizing English merchant ships in Spanish harbours and ordering invasion plans to begin. Dudley worsened mistrust further in early 1586 by accepting the Dutch title Governor-General without Elizabeth&rsquo;s consent, implying she claimed authority over Philip&rsquo;s territory. Even though poor funding limited Dudley&rsquo;s battles, holding Ostend kept Spain fighting England directly. Therefore, direct involvement in the Netherlands was decisive because it turned proxy aid into open state warfare.</p>
      <p><span class="md-tag-inline">ASPECT 2 &middot; CADIZ 1587</span> However, Drake&rsquo;s daring raid on Cadiz in spring 1587 deeply humiliated Philip II and locked both crowns onto total naval war. Bursting into Spain&rsquo;s fortified home harbour, Drake sank around 30 warships over three days, burned seasoned oak barrel wood, and captured treasure ships returning from the Americas. Known as singeing the King of Spain&rsquo;s beard, the strike delayed Spain&rsquo;s Armada by one crucial year while destroying any faint hope of negotiated peace. Consequently, Cadiz accelerated preparations for all-out invasion even though Philip had already ordered an Armada after 1585.</p>
      <p><span class="md-tag-inline">ASPECT 3 &middot; MARY&rsquo;S EXECUTION</span> Finally, the execution of Mary, Queen of Scots at Fotheringhay on 8 February 1587 removed Philip II&rsquo;s last political hesitation. Previously, Philip feared invading England might simply place French-allied Mary on the throne, strengthening rival France. When Mary left her Catholic claim to England directly to Philip in her will, Pope Sixtus V backed a Catholic crusade and Philip committed his full imperial fleet to overthrowing Elizabeth. Therefore, Mary&rsquo;s death gave Spain both a religious cause and a dynastic prize.</p>
      <p><span class="md-tag-inline">VERDICT</span> Overall, I largely agree with the statement. Mary&rsquo;s 1587 execution and the Cadiz raid guaranteed that invasion would be massive and unstoppable, yet English direct involvement in the Netherlands from 1585 was the primary trigger that formally broke peace and launched Philip&rsquo;s Armada plans in the first place.</p>
    </div>

    <div class="md-why md-why-p67" style="padding:2.3mm 3.2mm;">
      <div class="md-why-h">WHY THIS SCORES 16/16 (2024+ LEVEL 4)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. 3 Clean Aspects:</b> Nonsuch &amp; Dudley/Governor-General + 1587 Cadiz raid + Feb 1587 execution of Mary Stuart.</div>
        <div><b>2. Deep Causation:</b> Explains WHY Philip hesitated before Mary&rsquo;s death (French-allied Mary) &mdash; pure Grade 9 analysis!</div>
      </div>
    </div>

    <div class="eee-q16-strip">
      <div><b>COMMON 11/16 CAP:</b> Writing only about Dudley and Cadiz skips <b>Mary&rsquo;s Feb 1587 execution</b> and her will handing Philip England&rsquo;s claim.</div>
      <div><b>EXAMINER SELF-CHECK:</b> <span class="chk-sq"></span> 7,400 troops at Nonsuch &nbsp; <span class="chk-sq"></span> 30 Cadiz ships/barrels &nbsp; <span class="chk-sq"></span> Trigger vs escalation</div>
    </div>

    <div class="eee-q2-greenpen eee-q16-gp">
      <div class="eee-gp-h">GREEN-PEN VERDICT UPGRADE &mdash; REWRITE YOUR 1585&ndash;88 WAR CONCLUSION (TRIGGER VS ESCALATION)</div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Mock 2 Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeePracticeBModels4({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="practiceB-models-4">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mock 2 Grade 9 Answers (4 of 4)</div>
      <div class="mini-right">Q4 Essay &middot; 16 marks (0 SPaG)</div>
    </header>
    <div class="md-intro" style="margin-bottom:1.8mm;">
      <h1>Unseen Mock 2 Answers: Q4 16-Mark Essay (Education &amp; Leisure)</h1>
      <p>Full 16/16 Level 4 model (~365 words) for <b>Question 4</b> on page ${pm.practiceBSec} &mdash; using sharp <b>social-group criteria</b> (town middling sort vs rural labourers &amp; women) to earn top Level 4.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q4</span><span class="md-btitle">&lsquo;Education and leisure changed significantly for most people.&rsquo; How far?</span></div>
      <span class="ex-marks">16 / 16 marks</span>
    </div>

    <div class="md-answer eee-q16-prose">
      <p><span class="md-tag-inline">THESIS</span> I largely disagree that education and leisure changed significantly for most people between 1558 and 1588. Measured by the experiences of the majority rural population and women, deep social and gender continuity persisted, even though grammar schools and London theatres brought lively change for wealthier town groups.</p>
      <p><span class="md-tag-inline">ASPECT 1 &middot; SCHOOLS</span> On the one hand, education expanded noticeably for sons of merchants, yeomen, and craftsmen. Influenced by Renaissance humanism and Protestant desires for Bible reading, benefactors and merchant guilds founded over 70 new grammar schools during the 1560s and 1570s, teaching boys Latin, Greek, and scripture from six until five. Younger town children learned letters on wooden hornbooks at petty schools and dame schools, while Oxford and Cambridge expanded with new colleges like Emmanuel College in 1584 training Protestant clergy. Therefore, schooling genuinely widened opportunities for middling town boys.</p>
      <p><span class="md-tag-inline">ASPECT 2 &middot; THEATRE</span> Similarly, commercial drama transformed urban leisure in London. After Parliament&rsquo;s 1572 law forced travelling actors to hold a nobleman&rsquo;s licence, James Burbage built England&rsquo;s first permanent playhouse, The Theatre, in Shoreditch in 1576, soon followed by the Curtain and the Rose. Up to 2,000 spectators packed open-air performances, where ordinary workers stood as penny groundlings alongside rich gentry in roofed galleries, supported by Elizabeth despite Puritan plague warnings. Consequently, the rise of permanent playhouses marked major cultural change inside London.</p>
      <p><span class="md-tag-inline">ASPECT 3 &middot; CONTINUITY</span> However, for the vast majority of English subjects, rigid hierarchy and limited access kept everyday life largely unchanged. By the 1580s barely 30 per cent of men and 10 per cent of women could read or write, because labourers&rsquo; children worked fields from age six rather than attending fee-paying schools and universities excluded women completely. Meanwhile, nobles still educated children separately at home using private tutors like Roger Ascham, and pastimes remained class-divided: only rich landowners hunted in walled deer parks or played real tennis, while poorer villagers played rough football or bet on bear-baiting. Therefore, traditional class and gender barriers changed very little for most people.</p>
      <p><span class="md-tag-inline">VERDICT</span> Overall, I largely disagree with the statement. Seventy new grammar schools and London&rsquo;s playhouses brought exciting urban change, yet widespread rural illiteracy, female exclusion, and class-divided sports prove continuity still governed daily life for most Elizabethans.</p>
    </div>

    <div class="md-why md-why-p67" style="padding:2.3mm 3.2mm;">
      <div class="md-why-h">WHY THIS SCORES 16/16 (2024+ LEVEL 4)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Directly Challenges &ldquo;Most People&rdquo;:</b> Spots the trap word in the stem &mdash; contrasts town boys/Londoners with 70% illiterate rural majority.</div>
        <div><b>2. Strictly Pre-1588:</b> Uses The Theatre (1576), Curtain (1577), Rose (1587) &amp; Emmanuel (1584) &mdash; zero 1599 Globe bleed!</div>
      </div>
    </div>

    <div class="eee-q16-strip">
      <div><b>COMMON 11/16 CAP:</b> Only listing grammar schools and theatres misses <b>rural/female continuity</b> &mdash; or wrongly names the 1599 Globe!</div>
      <div><b>EXAMINER SELF-CHECK:</b> <span class="chk-sq"></span> 30% male / 10% female &nbsp; <span class="chk-sq"></span> Class-divided sports &nbsp; <span class="chk-sq"></span> Pre-1588 playhouses</div>
    </div>

    <div class="eee-q2-greenpen eee-q16-gp">
      <div class="eee-gp-h">GREEN-PEN VERDICT UPGRADE &mdash; REWRITE YOUR CONCLUSION (TOWN SORT VS RURAL MAJORITY)</div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
      <div class="exw-line"></div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Mock 2 Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeePracticeBSelfMark({ meta, pm, qrSvg, pageNo, totalPages }) {
  const rows = [
    ['Q1(a)', '/ 2', 'Northern Earls feature (Durham Latin Mass / Hartlepool / 450 hanged) + detail.', 'KT 2.1 (pp. 14–15)'],
    ['Q1(b)', '/ 2', 'Puritan challenge feature (vestments/surplices, 37 clergy, or crucifixes) + detail.', 'KT 1.3 (pp. 10–11)'],
    ['Q2', '/ 12', '3 PEELs inside 1568–69 (Tudor/Catholic claim, Casket Letters dilemma, Norfolk/1569 plot).', 'KT 1.4 (pp. 12–13)'],
    ['Q3 / Q4', '/ 16', 'Thesis + 3 separate aspects + sustained criteria verdict (0 SPaG; <=1588!).', 'KT 2.3 or KT 3.1'],
  ];

  return `
  <section class="page recto info-page selfmark-page" data-page="${pageNo}" data-kind="practiceB-selfmark">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mock 2 Self-Mark &amp; Progress Tracker</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="htu-head" style="margin-bottom:2.4mm;">
      <h1>Self-Mark Mock 2 &amp; Compare Your Progress</h1>
      <p>Score your script honestly against pages ${pm.practiceBModelsStart}&ndash;${pm.practiceBModelsEnd}, then compare your jump from Mock 1 (p. ${pm.practiceASelfMark})!</p>
    </div>

    <table class="sm-table">
      <thead><tr><th class="sm-q">Q</th><th class="sm-mk">Mark</th><th class="sm-crit">Full-Mark Check (Tick If Hit!)</th><th class="sm-go">Spread to Re-Blurt</th></tr></thead>
      <tbody>
        ${rows.map(([q, mk, crit, go]) => `<tr><td class="sm-q"><b>${esc(q)}</b></td><td class="sm-mk">___ ${esc(mk)}</td><td class="sm-crit"><span class="chk-sq" style="margin-right:1.6mm;"></span>${crit}</td><td class="sm-go">${esc(go)}</td></tr>`).join('')}
        <tr class="sm-total-row"><td class="sm-q"><b>TOTAL</b></td><td class="sm-mk"><b>___ / 32</b></td><td colspan="2" class="sm-crit"><b>Mock 1 Total: ___ / 32 &nbsp;&rarr;&nbsp; Mock 2 Total: ___ / 32 &nbsp;(Change: ______)</b></td></tr>
      </tbody>
    </table>

    <div class="sm-bench-strip">
      <b>Progress Check:</b> Even a <b>+3 to +6 mark jump</b> between Mock 1 and Mock 2 makes a huge difference on exam day. Proportionally vs June 2024 overall 168-mark Edexcel boundaries: <b>~16/32 (G4) &middot; ~23/32 (G7) &middot; ~28/32 (G9)</b> &mdash; indicative only, not standalone official boundaries.
    </div>

    <div class="sm-feedback-qr">
      <div class="sm-qr-box">${qrSvg(meta.mockReviewUrl2)}</div>
      <div class="sm-qr-txt">
        <div class="cp-qr-kicker">FREE DIGITAL TOOL &middot; ZERO LOGINS &middot; 100% PRIVATE IN YOUR BROWSER</div>
        <h3>Get Tailored Mock 2 Feedback &amp; Final Exam Plan</h3>
        <p>Scan this QR code to open HistoryStep&rsquo;s free <b>Mock Review Studio</b> with <b>all Mock 2 questions from page ${pm.practiceBSec} pre-loaded</b>. Enter your marks above for instant targeted advice &mdash; zero sign-up or data upload.</p>
      </div>
    </div>

    <div class="sm-targets-wrap">
      <div class="sec-h">My Final Pre-Exam Action Plan <span>Read this the night before Paper 2!</span></div>
      <div class="sm-target-box"><div class="sm-t-lbl">1. Exam habit I improved MOST between Mock 1 and Mock 2:</div><div class="line"></div><div class="line"></div></div>
      <div class="sm-target-box"><div class="sm-t-lbl">2. One final weak Key Topic or spread number to re-blurt during exam week:</div><div class="line"></div><div class="line"></div></div>
      <div class="sm-target-box"><div class="sm-t-lbl">3. Two exact dates, plots, or laws I will double-check on pages 36&ndash;37:</div><div class="line"></div><div class="line"></div></div>
    </div>

    <div class="sm-retest-strip">
      <b>EXAM-WEEK COUNTDOWN NEXT:</b> Turn over to <b>pages ${pm.countdownPage}&ndash;${pm.evidenceSheetPage}</b> for your 7-Day Exam Countdown &amp; Night-Before Killer Evidence Sheet, then <b>pages ${pm.quizAnsStart}&ndash;${pm.quizAnsEnd}</b> for the complete Q1&ndash;Q120 Answer Key!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// EXAM-WEEK COUNTDOWN (p. 88) & NIGHT-BEFORE KILLER EVIDENCE SHEET (p. 89)
// =========================================================================

export function renderEeeCountdownPage({ meta, pm, pageNo, totalPages }) {
  const days = [
    ['DAY 7 (KT 1)', 'Re-blurt spreads KT 1.1 & 1.2 (pp. 6–9) + test Q1–Q10 (p. 40). Check 1559 Acts & Injunctions on p. 36.'],
    ['DAY 6 (KT 1)', 'Re-blurt KT 1.3 & 1.4 (pp. 10–13) + test Q11–Q20 (p. 41). Contrast Puritans vs Catholics & Mary’s 1568 dilemma.'],
    ['DAY 5 (KT 2)', 'Re-blurt KT 2.1 & 2.2 (pp. 14–17) + check the 4-Plot Matrix (p. 36). Drill Ridolfi, Throckmorton & Babington backers.'],
    ['DAY 4 (KT 2)', 'Re-blurt KT 2.3 & 2.4 (pp. 18–21) + trace Map 3 Armada (p. 35). Review Q2 PEEL Bookend Model (p. 55).'],
    ['DAY 3 (KT 3)', 'Re-blurt KT 3.1 & 3.2 (pp. 22–25) + check Poor Laws (1563/72/76) on p. 37. Ban all post-1588 AQA facts!'],
    ['DAY 2 (KT 3)', 'Re-blurt KT 3.3 & 3.4 (pp. 26–29) + trace Map 4 Virginia (p. 35). Practise Mixed-KT Quiz C (pp. 50–51).'],
    ['NIGHT BEFORE', 'NO CRAMMING! Spend 15 mins scanning Who’s Who (pp. 32–33), 15 Anchor Dates & Killer Evidence Sheet (p. 89). Sleep early!'],
  ];

  const topics = [
    ['KT 1.1', '1558 Accession, Debt & Threats'],
    ['KT 1.2', '1559 Religious Settlement'],
    ['KT 1.3', 'Puritan & Catholic Challenges'],
    ['KT 1.4', 'Mary, Queen of Scots (1568–69)'],
    ['KT 2.1', 'Plots, Spies & Execution (1569–87)'],
    ['KT 2.2', 'Relations with Spain (1569–85)'],
    ['KT 2.3', 'Nonsuch, Dudley & Cadiz (1585–88)'],
    ['KT 2.4', 'The Spanish Armada (1588)'],
    ['KT 3.1', 'Education, Sports & Theatre'],
    ['KT 3.2', 'Poverty & 1572/1576 Poor Laws'],
    ['KT 3.3', 'Tech, Trade & Drake’s Voyage'],
    ['KT 3.4', 'Raleigh & Virginia Colonies'],
  ];

  return `
  <section class="page verso info-page eee-cd-page" data-page="${pageNo}" data-kind="eee-countdown">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; 7-Day Exam-Week Revision Countdown</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="htu-head" style="margin-bottom:2.4mm;">
      <h1>Your Calm 7-Day Countdown to Paper 2</h1>
      <p>Tick off one short 20-minute block each evening during exam week &mdash; paired with your final traffic-light confidence check across all 12 Option B4 topics.</p>
    </div>

    <div class="eee-cd-list">
      ${days
        .map(
          ([d, task]) => `
        <div class="eee-cd-row">
          <div class="eee-cd-day"><span class="chk-sq"></span> <b>${esc(d)}</b></div>
          <p>${esc(task)}</p>
        </div>`,
        )
        .join('')}
    </div>

    <div class="cg-sec" style="margin-top:3.2mm;">
      <div class="sec-h">Final 12-Topic Confidence Check <span>Tick Red, Amber, or Green &mdash; revisit any Red spread first!</span></div>
      <table class="eee-rag-tbl">
        <thead><tr><th style="width:12%;">Topic</th><th>Enquiry Title</th><th style="width:11%;text-align:center;">Red</th><th style="width:13%;text-align:center;">Amber</th><th style="width:12%;text-align:center;">Green</th></tr></thead>
        <tbody>
          ${topics
            .map(
              ([kt, t]) =>
                `<tr><td><b>${esc(kt)}</b></td><td>${esc(t)}</td><td style="text-align:center;"><span class="chk-sq"></span></td><td style="text-align:center;"><span class="chk-sq"></span></td><td style="text-align:center;"><span class="chk-sq"></span></td></tr>`,
            )
            .join('')}
        </tbody>
      </table>
    </div>

    <div class="eee-exam-ready-box">
      <div class="sec-h">Paper 2 Exam-Day Readiness Log <span>Fill this in on Day 1 so your morning feels calm</span></div>
      <div class="eee-ready-grid">
        <div><b>Paper 2 Exam Date &amp; Time:</b><div class="line"></div></div>
        <div><b>My Target Grade &amp; Score (/32):</b><div class="line"></div></div>
        <div><b>Last 2 Red/Amber Spreads to Re-Blurt:</b><div class="line"></div></div>
        <div><b>My 3 Must-Check Dates / Acts:</b><div class="line"></div></div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Exam-Week Countdown &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderEeeEvidenceSheetPage({ meta, pm, pageNo, totalPages }) {
  const killerStats = [
    ['£300,000 debt', 'Inherited Crown debt in 1558 vs £286,000 yearly income; 14% Antwerp loans.'],
    ['8,000 vs ~400', 'Parish priests who swore the 1559 Oath vs ~400 who resigned; all Marian bishops except one refused.'],
    ['1s vs £20', 'Weekly 1559 recusancy fine jumped to £20 per month by 1581 as Jesuit fears grew.'],
    ['37 clergy (1566)', 'London ministers suspended by Archbishop Parker at Lambeth over white surplices.'],
    ['4,600 & ~450', 'Northern Earls rebels at Durham Mass (Nov 1569) and ~450 hanged after collapse.'],
    ['8 Feb 1587', 'Execution of Mary, Queen of Scots at Fotheringhay after Phelippes cracked Babington code.'],
    ['£400k / 4,700%', 'Drake’s 1577–80 Golden Hind silver haul & investor return; knighted at Deptford (1581).'],
    ['7,400 troops', 'English force sent to Netherlands under Nonsuch (Aug 1585) led by Robert Dudley.'],
    ['30 ships (1587)', 'Spanish warships sunk by Drake at Cadiz; burned oak barrel wood delayed Armada 1 year.'],
    ['130 → 67 ships', 'Spanish Armada fleet (30,000 men) reduced to ~67 returning; 8 fireships, 25+ Irish wrecks.'],
    ['70+ / 1576', 'New grammar schools (1560s–70s) & James Burbage’s The Theatre (1576, 1p pit, 2,000 crowd).'],
    ['30% / 10%', 'Literacy by the 1580s (men vs women) — killer continuity statistic for KT 3.1 essays.'],
    ['3m → 4m / 80%', 'Population rise across 1558–88 and woollen cloth share of English exports driving enclosure.'],
    ['1572 & 1576', 'Compulsory poor rate + ear-burning (1572); raw wool/hemp parish work + Bridewells (1576).'],
    ['108 & 115', '1585 Roanoke men (mostly soldiers, Tiger grounded, Wingina killed 1586) vs 1587 White settlers (men, women & children).'],
    ['18 Aug 1587', 'Birth of Virginia Dare on Roanoke; Armada blocked relief ships until CROATOAN (Aug 1590).'],
    ['“Supreme Governor”', 'Elizabeth’s 1559 title — NEVER write Supreme Head! Also “windows into men’s souls”.'],
    ['“God blew…”', '1588 victory coin motto + Tilbury (Aug 1588) “heart and stomach of a king” (morale, not cause!).'],
  ];

  return `
  <section class="page recto info-page eee-ev-page" data-page="${pageNo}" data-kind="eee-evidence">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Night-Before Killer Evidence Sheet</div>
      <div class="mini-right">18 Grade-9 Facts &middot; Paper 2 Pacing</div>
    </header>

    <div class="htu-head" style="margin-bottom:2.2mm;">
      <h1>Night-Before Sheet: 18 Killer Facts, Stats &amp; Phrases</h1>
      <p>Read this single page the night before Paper 2 &mdash; every stat below drops straight into Q1, Q2, and 16-mark essays to prove Grade 8&ndash;9 precision.</p>
    </div>

    <div class="eee-ev-grid">
      ${killerStats
        .map(
          ([stat, desc]) => `
        <div class="eee-ev-card">
          <b>${esc(stat)}</b>
          <span>${esc(desc)}</span>
        </div>`,
        )
        .join('')}
    </div>

    <div class="md-compare-card" style="margin-top:auto;margin-bottom:2.2mm;">
      <div class="md-compare-h">COMBINED PAPER 2 EXAM-ROOM CLOCK (2025/2026+ · 1 HR 50 MINS TOTAL = 110 MINS)</div>
      <table class="md-diag-tbl">
        <thead><tr><th>Booklet</th><th>Marks</th><th>Time Budget</th><th>Hard Stop Rule</th></tr></thead>
        <tbody>
          <tr><td><b>Booklet P: Period Study</b></td><td>32 marks</td><td><b>55 mins</b></td><td>Move on immediately at 55 mins &mdash; never steal essay minutes!</td></tr>
          <tr><td><b>Booklet B: Early Elizabethan (B4)</b></td><td>32 marks</td><td><b>55 mins</b></td><td>Q1a/b (6m) &rarr; Q2 (18m, 3 aspects) &rarr; Q3/Q4 (25m, 3+ aspects) &rarr; Check (6m).</td></tr>
        </tbody>
      </table>
    </div>

    <div class="ex-check-strip">
      <b>FINAL 3-SECOND MANTRA IN THE EXAM HALL:</b> <b>3+ Aspects</b> on Q2 &amp; Q3/Q4 &middot; <b>PEEL Bookends</b> echoing exact question words &middot; <b>Zero SPaG</b> &middot; <b>Hard Stop at 1588!</b>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Complete Q1&ndash;Q120 Quiz Answer Key starts on p. ${pm.quizAnsStart} &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// KDP UPLOAD LISTING SHEET (Early Elizabethan England, 96p)
// =========================================================================

export function buildEeeListingSheetMd({ meta, data, dims, interiorFile, coverFile }) {
  return `# Amazon KDP Upload Listing Sheet — ${meta.displayTitle}

> **Generated:** ${new Date().toISOString().slice(0, 10)} · **Files in this folder:** \`${interiorFile}\` & \`${coverFile}\`

---

## 1. Exact Paperback Details (Tab 1 in KDP)

| Field | Value to Paste |
| :--- | :--- |
| **Language** | English |
| **Book Title** | \`Early Elizabethan England: The 1-Min Knowledge & Blurt Revision Book\` |
| **Subtitle** | \`${meta.kdpSubtitle}\` |
| **Series** | \`HistoryStep GCSE 1-Min Knowledge & Blurt Revision Series\` |
| **Edition Number** | \`1\` |
| **Author** | First Name: *(your chosen public first name / pen name)* · Last Name: *(your chosen surname / pen name)* |
| **Publishing Rights** | Select **I own the copyright and I hold necessary publishing rights.** |
| **Primary Marketplace** | **Amazon.co.uk** |
| **Categories (UK — NOT Teacher Training!)** | 1. \`Young Adult > Education & Reference > History\`<br>2. \`Young Adult > Education & Reference > Study Guides > GCSE\` *(or closest Amazon UK GCSE History Study Guides shelf)* |
| **Reading Age** | Min: \`14\` · Max: \`17\` |

### 7 Backend Keywords (Paste One Per Box)
${meta.kdpKeywords.map((k, i) => `${i + 1}. \`${k}\``).join('\n')}

### Ready-to-Paste Amazon Book Description (HTML Supported by KDP)
\`\`\`html
<p><b>Most GCSE History students know they should revise — fewer know how to make Elizabethan laws, Catholic plots, Armada tactics, and Virginia specifics stick until exam day.</b></p>
<p>The <b>HistoryStep 1-Min Knowledge &amp; Blurt Revision Book</b> combines explained revision notes AND structured active-recall blurt sheets inside one calm A4 paperback. Every single topic sits on a matched <b>2-page facing spread</b>:</p>
<ul>
  <li><b>Left Page (Knowledge Sheet):</b> 3 core pillars, 9 explained specifics with bolded dates and names, causal <b>&rarr;</b> links, Verdict, <i>Or argue</i> counter-point, and offline Going Deeper clues.</li>
  <li><b>Right Page (Recall Blurt Sheet):</b> Cover the left page, write what you remember on spacious 8.5&nbsp;mm ruled lines, uncover immediately, and fix every gap in green pen — zero phone needed.</li>
</ul>
<p><b>Inside this ${dims.totalPages}-page A4 book (aligned to Pearson Edexcel GCSE 9–1 Paper 2 British Depth Study, Option B4, updated for 2024+/2026+ mark schemes):</b></p>
<ul>
  <li>All <b>3 Key Topics strictly within 1558–1588</b> (zero post-1588 AQA bleed): Queen, Government &amp; Religion (1558–69), Challenges at Home &amp; Abroad (1569–88), and Elizabethan Society &amp; Exploration (1558–88).</li>
  <li><b>${data.lessons.length} facing spreads</b> (${data.lessons.length * 9} explained specifics + causal links) with a <b>Contents &amp; Spaced-Recall Tracker</b> (Blurt / Re-test / Ready), <b>30-Year Roadmap</b>, <b>25-Row Re-Test List</b>, and <b>Who&rsquo;s Who Dossier + 15 Anchor Dates</b>.</li>
  <li><b>2-Page 4-Map Elizabethan Historical Atlas</b> (1558 Foreign Threats, 1569 Northern Earls, 1588 Spanish Armada, 1584–90 Raleigh &amp; Roanoke) + <b>2-Page Master Reference Matrices</b> (Government, 1559 Settlement, All 4 Catholic Plots Compared, Poor Laws 1563–76 &amp; Virginia Failure Taxonomy) + <b>Synoptic Turning Points &amp; 16-Mark Essay Planning Lab</b>.</li>
  <li><b>120 Quick-Fire Retrieval Quiz Questions</b> across KT 1–KT 3 plus three Mixed-KT Challenges with a <b>complete 6-page Answer Key</b> at the back.</li>
  <li><b>2024+/2026+ Paper 2B Exam Technique Cheat Sheet</b> (explicitly teaching the 3-Aspect rule, PEEL Bookends &amp; zero SPaG), Top 8 Mark Caps, 10-Term Glossary &amp; <b>6 Pages of Grade 9 Worked Models + Examiner Upgrade Labs</b>.</li>
  <li><b>TWO Full Unseen 32-Mark Practice Paper 2B Mocks</b> + 8 ruled timed writing pages apiece + complete Grade 9 worked answers (covering Q1, Q2, AND BOTH Q3 &amp; Q4) + Self-Marking Guides wired to free <b>1-Click Mock Review Studio QRs</b> + 7-Day Exam Countdown &amp; Night-Before Killer Evidence Sheet.</li>
  <li><b>Free QR Digital Companion:</b> Scan any spread QR for British Studio 1-Min Audio Recaps and interactive Hide &amp; Blurt mode at historystep.co.uk (zero logins, zero ads — works 100% offline too).</li>
</ul>
<p><b>100% genuine museum archives &amp; original cartography — zero AI-generated artwork.</b> Independent publication by HistoryStep; not endorsed by or affiliated with Pearson Education Ltd or Edexcel.</p>
\`\`\`

---

## 2. Exact Paperback Content & Print Settings (Tab 2 in KDP)

| Setting | Exact Selection |
| :--- | :--- |
| **ISBN** | **Free KDP ISBN (£0 — Phase 1 locked)** *(leave Expanded Distribution **OFF**; upgrade to Nielsen UK 100-pack after ~150 sales / before Hardcovers & IngramSpark)* |
| **Low-Content Book?** | **LEAVE UNTICKED!** *(Full educational textbook/revision book with 50%+ explained content.)* |
| **Large-Print Book?** | Leave unticked |
| **AI-Generated Content Disclosure** | **Yes** — Texts: \`Some sections, with extensive editing\` (\`Gemini\`); Images: \`None\`; Translations: \`None\` |
| **Ink and Paper Type** | **Black & white interior with white paper** |
| **Trim Size** | **8.27 x 11.69 in (A4)** |
| **Bleed Settings** | **No Bleed** |
| **Paperback Cover Finish** | **Matte** *(recommended for museum-grade archival look & feel)* |
| **Manuscript Upload** | \`${interiorFile}\` (**${dims.totalPages} pages**, 595.28 × 841.89 pt) |
| **Cover Upload** | Choose **Upload a cover you already have (print-ready PDF only)** → \`${coverFile}\` (**${dims.coverWIn} × ${dims.coverHIn} in** · spine **${dims.spineIn} in / ${dims.spineMm} mm** · **${dims.coverWPt} × ${dims.coverHPt} pt**) |
| **Barcode Checkbox** | **LEAVE UNTICKED** *(Pure solid white 56 × 34 mm clear barcode reserve on the lower-right back cover.)* |

---

## 3. UK Pricing & Profit Breakdown (Tab 3 in KDP)

- **Printing Cost (Amazon.co.uk, Large Trim A4, B&W, 24–110p flat tier):** **£2.15** per copy
- **Royalty Rate:** **60%** at £7.99 or above

| UK List Price | Printing Cost | Net Royalty Per Copy Sold |
| :---: | :---: | :---: |
| **£7.99** *(Recommended — just £1 above Pearson £6.99!)* | £2.15 | **£2.64** |
| **£8.99** | £2.15 | **£3.24** |
| **£9.99** | £2.15 | **£3.84** |

> **UK VAT Watchdog:** Printed books are **0% zero-rated for VAT** in the UK. After launch, check the live Amazon.co.uk listing to confirm Amazon hasn't erroneously added 20% VAT — if it has, message KDP Support quoting HMRC VAT Notice 701/10.

---

## 4. Physical Proof Copy Checklist (Order Before Publishing!)

1. Click **Request Printed Proof** at the bottom of Tab 2 (~£2.15 + ~£3 UK shipping).
2. Inspect the physical copy in daylight:
   - Check ink contrast on the Left Page \`7.25pt\` sub-cards, 2-page 4-Map Atlas (pp. 34–35), and \`13mm\` QR codes (scan Page 2 + one spread QR + Mock 1/2 Feedback QRs!).
   - Check that the \`14mm\` inside glue-binding gutter leaves plenty of room when writing on the Right Page \`8.5mm\` blurt lines.
   - Check front-cover Armada Portrait sharpness, spine text centering (\`>= 1.59 mm\` safe margin each side), and back-cover barcode alignment.
3. Once happy, click **Publish** and upload \`promo_qr_companion.png\` into Amazon A+ Content / social ads!
`;
}

// =========================================================================
// SCOPED CSS FOR EARLY ELIZABETHAN ENGLAND PAGES (ZERO IMPACT ON OTHER BOOKS)
// =========================================================================

export const EEE_EXTRA_CSS = `
    /* 12-row Contents page generous clean layout (zero awkward bottom void) */
    .cw-ct-12 .ct-table td { padding: 4.95mm 2.2mm; font-size: 8.95pt; }
    .cw-ct-12 .ct-table th { padding: 2.5mm 2.2mm; font-size: 7.1pt; }
    .cw-ct-12 .ct-backmatter { margin-top: 8.5mm; padding: 5.5mm 4.8mm; margin-bottom: 2.4mm; }
    .cw-ct-12 .ct-bm-title { font-size: 7.9pt; margin-bottom: 2.8mm; }
    .cw-ct-12 .ct-bm-grid { gap: 3mm 4.5mm; font-size: 8.25pt; }

    /* Roadmap page p. 5 compact fit (0px overflow) */
    .eee-roadmap .htu-head { margin-bottom: 2.2mm; }
    .eee-roadmap .rm-list { gap: 2.4mm; margin-bottom: 2.6mm; }
    .eee-roadmap .rm-row { padding: 2.7mm 3.3mm; }
    .eee-roadmap .rm-row p { font-size: 7.7pt; line-height: 1.35; }
    .eee-roadmap .rm-box { padding: 2.6mm 3.2mm; }
    .eee-roadmap .rm-item { padding: 1.25mm 0; font-size: 7.45pt; }

    /* Master Reference Matrices pp. 36-37 balanced vertical fill */
    .eee-matrix-page .cg-sec { margin-top: 4.2mm !important; }
    .eee-matrix-page .cg-sec:first-of-type { margin-top: 0 !important; }
    .eee-matrix-page .cme-ref-tbl { font-size: 7.7pt; line-height: 1.42; }
    .eee-matrix-page .cme-ref-tbl td { padding: 2.9mm 2.2mm; }
    .eee-matrix-page .cme-term-tbl { font-size: 7.35pt; line-height: 1.38; }
    .eee-matrix-page .cme-term-tbl td { padding: 2.65mm 1.9mm; }
    .eee-matrix-2 .cme-ref-tbl td { padding: 2.9mm 2.2mm; }
    .eee-matrix-2 .cme-term-tbl td { padding: 2.75mm 2mm; }
    .eee-matrix-page .ex-check-strip { margin-top: auto !important; margin-bottom: 2.4mm; padding: 3.2mm 3.6mm; font-size: 7.9pt; }

    /* Paper 2B Exam Technique p. 52 balanced full-page fit (0px overflow) */
    .eee-exam-tech .ex-banner { padding: 2.8mm 3.8mm; margin-bottom: 2.6mm; }
    .eee-exam-tech .ex-banner h1 { font-size: 13.6pt; }
    .eee-exam-tech .ex-timing-strip { margin-bottom: 2.8mm; }
    .eee-exam-tech .cme-ex-cards { gap: 3.4mm; margin-top: 0; flex: 1; }
    .eee-exam-tech .cme-ex-card { padding: 3.4mm 4mm; flex: 1; justify-content: center; }
    .eee-exam-tech .cme-ex-card .ex-stem { font-size: 9.25pt; margin: 1.5mm 0 1.8mm; }
    .eee-exam-tech .cme-ex-card .ex-steps li { font-size: 8.45pt; line-height: 1.44; margin-bottom: 1.35mm; }
    .eee-exam-tech .ex-check-strip { margin-top: 3mm !important; padding: 2.5mm 3.2mm; font-size: 7.85pt; line-height: 1.38; }
    .eee-exam-tech .cme-ao-mini { margin-top: 2.8mm; margin-bottom: 2.2mm; padding: 2.6mm 3.2mm; }

    /* Q1 Model Pages (pp. 54, 69, 83) natural compact cards + extra rapid-fire drills (zero stretched voids) */
    .eee-q1-page .md-block { flex: 0 0 auto; display: block; padding: 3.6mm 4.2mm; margin-bottom: 3.2mm; }
    .eee-q1-page .md-answer { margin: 2.2mm 0 2.4mm; }
    .eee-q1-page .md-answer p { font-size: 9.65pt; line-height: 1.5; }
    .eee-q1-page .md-why-lg { margin-top: 0; }
    .eee-q1-page .md-compare-card { margin-top: 0; margin-bottom: 3mm; padding: 3mm 3.6mm; }
    .eee-q1-page .md-compare-card .md-diag-tbl td { padding: 2.4mm 2.3mm; font-size: 7.95pt; line-height: 1.38; }
    .eee-q1-page .md-cap-standalone,
    .eee-q1-page .md-check-box { margin-top: 0; margin-bottom: 2.4mm; padding: 2.8mm 3.4mm; }
    .eee-q1-mock .md-block { padding: 3.4mm 4.2mm; margin-bottom: 2.8mm; }
    .eee-q1-mock .md-compare-card { margin-bottom: 2.8mm; }
    .eee-q1-mock .eee-gp-sub { font-size: 7.2pt; font-weight: 700; color: #374151; margin-top: 1.8mm; }
    .eee-q1-mock .exw-line { height: 6.8mm; }

    /* Q2 12m Model Pages (pp. 55, 70, 84) natural prose flow + Examiner Upgrade strip + Green-Pen Practice */
    .eee-q2-page .eee-q2-prose { flex: 0 0 auto; display: block; margin: 1.8mm 0 3.6mm; }
    .eee-q2-page .eee-q2-prose p { font-size: 9.75pt; line-height: 1.6; margin-bottom: 4mm; }
    .eee-q2-page .eee-q2-prose p:last-child { margin-bottom: 0; }
    .eee-q2-upgrade { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; margin: 0 0 3.4mm; }
    .eee-up-box { border: 0.9pt solid #000000; border-radius: 1.1mm; padding: 3mm 3.4mm; background: #f9fafb; font-size: 7.95pt; line-height: 1.42; color: #1f2937; }
    .eee-up-box > b:first-child { display: block; font-size: 7pt; letter-spacing: 0.05em; text-transform: uppercase; color: #000000; margin-bottom: 0.9mm; }
    .eee-up-win { background: #ffffff; border-left: 3pt solid #000000; }
    .eee-q2-page .md-why-p67 { margin-top: 0 !important; margin-bottom: 3.2mm; padding: 3mm 3.6mm; }
    .eee-q2-greenpen { border: 1pt solid #000000; border-radius: 1.1mm; padding: 2.6mm 3.4mm 2mm; background: #ffffff; margin-top: auto; margin-bottom: 2.2mm; }
    .eee-gp-h { font-size: 7pt; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: #000000; margin-bottom: 1mm; }
    .eee-q2-greenpen .exw-line { height: 8.5mm; }

    /* Examiner Upgrade Lab B (p. 59) full-page balance */
    .eee-lab-b-page .eee-trap-grid { margin-bottom: 3.6mm; }
    .eee-lab-b-page .eee-trap-box { padding: 3.6mm 4mm; }
    .eee-lab-b-page .md-compare-card { flex: 1; display: flex; flex-direction: column; justify-content: flex-start; margin-top: 0 !important; margin-bottom: 3.4mm; padding: 3.6mm 4mm; }
    .eee-lab-b-page .md-diag-tbl { flex: 1; height: 100%; }
    .eee-lab-b-page .md-diag-tbl td { padding: 3.8mm 2.6mm; font-size: 8.15pt; line-height: 1.44; vertical-align: middle; }
    .eee-lab-b-page .cme-phrase-bank { margin-top: 0 !important; margin-bottom: 2.4mm; padding: 3.2mm 3.8mm; }

    /* Writing Booklet tall Q2 plan strip (pp. 61 & 75) */
    .eee-plan-tall div { height: 48mm; }

    /* Countdown page p. 88 balanced fill + Exam-Day Readiness Log */
    .eee-cd-page .eee-cd-row { padding: 2.25mm 2.8mm; }
    .eee-cd-page .eee-rag-tbl td { padding: 2.05mm 2.2mm; font-size: 7.95pt; }
    .eee-exam-ready-box {
      margin-top: 3.6mm;
      margin-bottom: 2.4mm;
      border: 1.05pt solid #000000;
      border-radius: 1.2mm;
      padding: 2.8mm 3.4mm;
      background: #fafafa;
    }
    .eee-ready-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2.6mm 4mm;
      font-size: 7.6pt;
      color: #000000;
    }
    .eee-ready-grid .line {
      height: 7.5mm;
      border-bottom: 0.7pt dashed #4b5563;
    }

    /* 2-Page 4-Map Elizabethan Atlas (2 large plates stacked per page, pp. 34-35) */
    .eee-map-stack {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 3.2mm;
      min-height: 0;
      margin-bottom: 2.2mm;
    }
    .eee-map-card {
      flex: 1;
      border: 1.05pt solid #000000;
      border-radius: 1.3mm;
      padding: 1.8mm;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      min-height: 0;
      overflow: hidden;
    }
    .eee-map-img {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f8fafc;
      border: 0.6pt solid #cbd5e1;
      overflow: hidden;
      min-height: 0;
    }
    .eee-map-img img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }
    .eee-map-card figcaption {
      padding-top: 1.5mm;
      font-size: 7.45pt;
      line-height: 1.34;
      color: #1f2937;
      flex-shrink: 0;
    }
    .eee-map-card figcaption b { color: #000000; }

    /* Synoptic Turning Points & 1588 Cut-Off Firewall (p. 38) */
    .eee-tp-list {
      display: flex;
      flex-direction: column;
      gap: 3mm;
      flex: 1;
      margin-bottom: 3mm;
    }
    .eee-tp-row {
      flex: 1;
      display: grid;
      grid-template-columns: 19mm 1fr;
      gap: 3mm;
      align-items: center;
      border: 0.95pt solid #000000;
      border-radius: 1.2mm;
      padding: 2.6mm 3.2mm;
      background: #ffffff;
    }
    .eee-tp-row:nth-child(even) { background: #f9fafb; }
    .eee-tp-tag {
      background: #000000;
      color: #ffffff;
      font-size: 7.4pt;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-align: center;
      padding: 2mm 1.5mm;
      border-radius: 1mm;
    }
    .eee-tp-body h3 {
      font-family: 'Lora', Georgia, serif;
      font-size: 9.8pt;
      font-weight: 700;
      color: #000000;
      margin-bottom: 0.9mm;
    }
    .eee-tp-body p {
      font-size: 8.15pt;
      line-height: 1.42;
      color: #1f2937;
    }
    .eee-cutoff-box {
      border: 1.3pt solid #000000;
      border-left: 3.6pt solid #000000;
      border-radius: 1.2mm;
      padding: 3mm 3.6mm;
      background: #f3f4f6;
      margin-bottom: 2.4mm;
    }
    .eee-cutoff-h {
      font-size: 7.5pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #000000;
      border-bottom: 0.9pt solid #000000;
      padding-bottom: 1.1mm;
      margin-bottom: 1.6mm;
    }
    .eee-cutoff-box p {
      font-size: 7.8pt;
      line-height: 1.38;
      color: #1f2937;
      margin-bottom: 2mm;
    }
    .eee-ban-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2.4mm;
    }
    .eee-ban-grid div {
      background: #ffffff;
      border: 0.9pt solid #000000;
      border-radius: 1mm;
      padding: 1.8mm 2.2mm;
      font-size: 7.3pt;
      line-height: 1.32;
    }
    .eee-ban-grid b { display: block; font-size: 7.9pt; color: #000000; margin-bottom: 0.5mm; }

    /* 6-Debate 16-Mark 3-Aspect Essay Planning Lab (p. 39) */
    .eee-lab-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: repeat(3, 1fr);
      gap: 3mm;
      flex: 1;
      margin-bottom: 2.6mm;
    }
    .eee-lab-card {
      border: 1pt solid #000000;
      border-radius: 1.2mm;
      padding: 2.5mm 3mm;
      background: #ffffff;
      display: flex;
      flex-direction: column;
    }
    .eee-lab-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 0.8pt solid #000000;
      padding-bottom: 1mm;
      margin-bottom: 1.4mm;
      font-size: 7.1pt;
    }
    .eee-lab-head span { font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #000000; }
    .eee-lab-head b { font-size: 6.7pt; color: #374151; }
    .eee-lab-q {
      font-family: 'Lora', Georgia, serif;
      font-size: 8.3pt;
      font-weight: 700;
      line-height: 1.28;
      color: #000000;
      margin-bottom: 1.8mm;
    }
    .eee-lab-lines {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .eee-lab-ln {
      border-bottom: 0.7pt dashed #4b5563;
      min-height: 9.8mm;
      padding-top: 1.2mm;
      font-size: 7.1pt;
      color: #1f2937;
    }
    .eee-lab-ln b { color: #000000; }

    /* Grade 9 Model Essays Typography (Q2 12m & Q3/Q4 16m — natural flow, ZERO paragraph rivers) */
    .eee-q2-prose p {
      font-size: 9.3pt;
      line-height: 1.5;
      margin-bottom: 3mm;
    }
    .eee-q2-prose p:last-child { margin-bottom: 0; }
    .eee-q16-prose {
      flex: 0 0 auto;
      display: block;
      margin-bottom: 3.4mm;
    }
    .eee-q16-prose p {
      font-size: 9.65pt;
      line-height: 1.59;
      margin-bottom: 3.6mm;
    }
    .eee-q16-prose p:last-child { margin-bottom: 0; }
    .eee-q16-prose + .md-why-p67 {
      margin-top: 0 !important;
      margin-bottom: 3mm;
      padding: 3mm 3.4mm !important;
    }
    .eee-q16-strip {
      display: grid;
      grid-template-columns: 1.15fr 1fr;
      gap: 2.8mm;
      margin-top: 0;
      margin-bottom: 2.8mm;
    }
    .eee-q16-strip div {
      border: 0.9pt solid #000000;
      border-left: 3pt solid #000000;
      border-radius: 1.1mm;
      padding: 3.4mm 3.4mm;
      background: #f9fafb;
      font-size: 7.75pt;
      line-height: 1.42;
      color: #1f2937;
    }
    .eee-q16-gp { padding: 2mm 3.2mm 1.6mm; margin-bottom: 2mm; }
    .eee-q16-gp .exw-line { height: 6.4mm; }
    .eee-q16-strip b { color: #000000; }

    /* Examiner Upgrade Lab A (p. 56) */
    .eee-lab-compare {
      display: flex;
      flex-direction: column;
      gap: 3mm;
      margin-bottom: 3.2mm;
    }
    .eee-cmp-card {
      border: 1pt solid #000000;
      border-radius: 1.2mm;
      padding: 3mm 3.6mm;
      background: #f9fafb;
    }
    .eee-cmp-win {
      background: #ffffff;
      border-width: 1.35pt;
      border-left: 3.6pt solid #000000;
    }
    .eee-cmp-txt {
      font-family: 'Lora', Georgia, serif;
      font-size: 8.9pt;
      line-height: 1.48;
      color: #111827;
      margin: 2mm 0 2.2mm;
    }
    .eee-cmp-diag {
      border-top: 0.7pt dashed #6b7280;
      padding-top: 1.5mm;
      font-size: 7.75pt;
      line-height: 1.38;
      color: #1f2937;
    }
    .eee-drill-box {
      border: 1.05pt solid #000000;
      border-radius: 1.2mm;
      padding: 3mm 3.6mm;
      background: #ffffff;
      flex: 1;
      display: flex;
      flex-direction: column;
      margin-bottom: 2.6mm;
    }
    .eee-drill-prompt {
      font-size: 8.2pt;
      line-height: 1.42;
      color: #111827;
      margin-bottom: 2mm;
    }

    /* Examiner Upgrade Lab B — 2024+ 11/16 Two-Aspect Trap (p. 59) */
    .eee-trap-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3.2mm;
      margin-bottom: 2.6mm;
    }
    .eee-trap-box {
      border: 1pt solid #000000;
      border-radius: 1.2mm;
      padding: 3.2mm 3.6mm;
      background: #f9fafb;
      display: flex;
      flex-direction: column;
    }
    .eee-trap-win {
      background: #ffffff;
      border-width: 1.4pt;
      border-left: 3.6pt solid #000000;
    }
    .eee-trap-h {
      font-size: 7.5pt;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #000000;
      border-bottom: 0.9pt solid #000000;
      padding-bottom: 1.1mm;
      margin-bottom: 2mm;
    }
    .eee-trap-box ul {
      padding-left: 4mm;
      font-size: 8.1pt;
      line-height: 1.44;
      color: #1f2937;
      margin-bottom: 2.4mm;
      flex: 1;
    }
    .eee-trap-box li { margin-bottom: 1.3mm; }
    .eee-trap-score {
      border-top: 0.8pt solid #000000;
      padding-top: 1.5mm;
      font-size: 7.9pt;
      line-height: 1.35;
      color: #000000;
    }

    /* Paper 2B Prompt Sheet Essay Choices (pp. 60 & 74) */
    .eee-essay-choices {
      display: flex;
      flex-direction: column;
      gap: 3.2mm;
      margin: 2.6mm 0 1.6mm 6.8mm;
    }
    .eee-echoice {
      border: 0.85pt solid #4b5563;
      border-radius: 1mm;
      padding: 3.2mm 3.2mm;
      background: #fafafa;
    }
    .eee-ec-h {
      font-size: 8.65pt;
      line-height: 1.38;
      color: #000000;
    }
    .eee-ec-h .chk-sq { margin-right: 1.4mm; }
    .eee-ec-stim {
      font-size: 7.75pt;
      line-height: 1.35;
      color: #374151;
      margin-top: 1.2mm;
      padding-left: 4.8mm;
    }

    /* 7-Day Exam Countdown & 12-Topic Confidence Check (p. 88) */
    .eee-cd-list {
      display: flex;
      flex-direction: column;
      gap: 1.8mm;
    }
    .eee-cd-row {
      display: grid;
      grid-template-columns: 31mm 1fr;
      gap: 2.5mm;
      align-items: center;
      border: 0.85pt solid #000000;
      border-radius: 1mm;
      padding: 1.9mm 2.6mm;
      background: #ffffff;
    }
    .eee-cd-row:nth-child(even) { background: #f9fafb; }
    .eee-cd-day {
      font-size: 7.5pt;
      color: #000000;
      display: flex;
      align-items: center;
      gap: 1.5mm;
      white-space: nowrap;
    }
    .eee-cd-row p {
      font-size: 7.8pt;
      line-height: 1.35;
      color: #1f2937;
    }
    .eee-rag-tbl {
      width: 100%;
      border-collapse: collapse;
      font-size: 7.75pt;
      line-height: 1.3;
    }
    .eee-rag-tbl th {
      background: #000000;
      color: #ffffff;
      font-size: 6.9pt;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      text-align: left;
      padding: 1.5mm 2mm;
      border: 0.6pt solid #000000;
    }
    .eee-rag-tbl td {
      padding: 1.75mm 2mm;
      border: 0.6pt solid #9ca3af;
      color: #111827;
    }
    .eee-rag-tbl tr:nth-child(even) td { background: #f9fafb; }

    /* Night-Before Killer Evidence Sheet (p. 89) */
    .eee-ev-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2.3mm;
      flex: 1;
      margin-bottom: 2.8mm;
    }
    .eee-ev-card {
      border: 0.9pt solid #000000;
      border-top: 2pt solid #000000;
      border-radius: 1mm;
      padding: 2mm 2.4mm;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
    }
    .eee-ev-card b {
      font-family: 'Lora', Georgia, serif;
      font-size: 9pt;
      color: #000000;
      margin-bottom: 0.8mm;
      display: block;
    }
    .eee-ev-card span {
      font-size: 7.25pt;
      line-height: 1.33;
      color: #1f2937;
      display: block;
    }
`;
