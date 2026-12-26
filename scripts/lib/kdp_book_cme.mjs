/**
 * scripts/lib/kdp_book_cme.mjs
 *
 * Unit-specific data, 94-page map, 2-page 4-map Natural Earth monochrome atlas prep,
 * neutral terminology & UN resolutions reference, 120-question retrieval selector,
 * Who's Who dossier (20 balanced figures & institutions + 15 anchor dates),
 * 2026+ Paper 2 Period Study (Option P5) Exam Technique, 4 Annotated Grade 9 Models,
 * TWO Full Unseen Practice Papers (32 marks each, 55 mins each) + 6 Ruled Writing Pages
 * apiece + Complete Grade 9 Worked Answers + Self-Marking Guides with live
 * 1-Click Mock Review Studio QRs, and KDP Listing Sheet for:
 *
 *   Edexcel GCSE (9–1) History Paper 2 Period Study (Option P5):
 *   Conflict in the Middle East, 1945–95 (`cme_new`).
 *
 * Statutory impartiality compliance: Education Act 1996 ss.406–407 & DfE guidance
 * (Political impartiality in schools, updated 21 March 2025). Balanced Israeli,
 * Palestinian, Arab state, British, US, and UN perspectives throughout.
 * Strictly calibrated to `data/calibration/examiner_memory_bank.json`:
 * zero parentheses in essay models, zero AI sheen, authentic Year 11 timed prose.
 */

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import puppeteer from 'puppeteer';
import { createRequire } from 'node:module';
import { selectCuratedKdpQuizSections, CME_QUIZ_CURATION } from './kdp_quiz_curation.mjs';

const require = createRequire(import.meta.url);
const { hasRetrievalCollision } = require('./retrieval_selector.cjs');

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
// BOOK METADATA (EXACT 94-PAGE EVEN LAYOUT · SPINE 5.377 mm · £2.15 UK TIER)
// =========================================================================

export const CME_META = {
  unitId: 'cme_new',
  slug: 'conflict-in-the-middle-east',
  firstSpreadLabel: 'KT 1.0',
  promoMockBadgeBig: '2 Unseen Mocks',
  promoMockBadgeSub: '+ 4-Map Atlas',
  mockReviewUrl:
    'https://historystep.co.uk/?view=mock-review&unit=cme_new&papers=p2p&p2p=P5&mp_p2p=kdp_book_unseen_1',
  mockReviewUrl2:
    'https://historystep.co.uk/?view=mock-review&unit=cme_new&papers=p2p&p2p=P5&mp_p2p=kdp_book_unseen_2',
  fileBase: 'HistoryStep-GCSE-Conflict-Middle-East-KDP',
  shortTitle: 'Conflict in the Middle East',
  displayTitle: 'Conflict in the Middle East',
  subtitle: '1945–1995',
  coverSubline: '1945–1995',
  coverTitleFontPt: 29.5,
  coverSubFontPt: 15.2,
  coverSubFontWeight: 700,
  coverSubLetterSpacing: '0.12em',
  coverPaperPill: 'FOR EDEXCEL · PAPER 2',
  coverTag: 'FOR EDEXCEL GCSE (9–1) HISTORY · 2026 ONWARDS',
  bookStrap: 'THE 1-MIN KNOWLEDGE & BLURT REVISION BOOK',
  specCode: 'Option P5 (1HI0/P5)',
  examPaper: 'Paper 2: Period Study',
  paperShort: 'Paper 2',
  optionShort: 'Option P5',
  spineCode: 'P2 · P5',
  archiveStampRef: 'CATALOGUE REF: HS-P5-1945',
  archiveStampNote: 'EXAMINER NOTE: CALM, BALANCED & STRICTLY PRE-NOV 1995.',
  ownerLostLine:
    'If found, return promptly and neutrally to the owner above before their next mock.',
  retestCuratorNote:
    'Curator’s note: Even historians double-check whether UN Resolution 242 was 1967 and Resolution 338 was 1973. Write your tricky ones here.',
  examinerWarning:
    'May include calmly weighing both Israeli and Palestinian perspectives in 55 minutes flat.',
  examDuration: '55 mins (of 1h 50m)',
  examDurationLong: '55 Minutes (Paper 2 Period Study)',
  ktCountLabel: '3',
  ktSpanLabel: 'KT 1–KT 3',
  eraLabel: '1945–1995',
  titleStat3Big: '2 Mocks',
  titleStat3Lbl: '+ 4 Maps & Key',
  roadmapTitle: '50-Year Big Picture & Paper 2P Map',
  roadmapSub:
    'Keep this one-page roadmap open as you revise — Paper 2 Period Study rewards tracking clear consequences, turning-point chains, and changing attitudes across 1945–1995.',
  bigPictureTitle: 'Connecting the 3 Key Topics',
  bigPictureSub:
    'Use this page after finishing all 16 spreads to link the Mandate exit, regional wars, diplomatic breakthroughs, and Palestinian nationalism into one clear 1945–95 story.',
  bigPictureThreadLabel: 'Big Thread Across 1945–1995',
  bigPictureThreadPrompt:
    'Why did peace prove so difficult to achieve between 1945 and 1995 — and what shifted diplomacy between 1973 and 1995?',
  whosWhoSub1: 'Mandate Exit, Wars & Escalation',
  whosWhoSub2: 'PLO, Diplomacy, Intifada & Oslo',
  whosWhoTitle1: 'Who’s Who: Mandate, Israel & Wars (1945–1973)',
  whosWhoTitle2: 'Key Figures: Diplomacy, Intifada & Oslo (1968–1995)',
  whosWhoLead1:
    'High-band Paper 2P answers name specific Israeli, Palestinian, Arab, British, US, and UN actors accurately with dates. Cover the details beneath each name to test yourself.',
  whosWhoLead2:
    'Balanced key individuals and movements across KT 2–KT 3 — plus the 15 anchor dates you should recall instantly in the exam room.',
  anchorDatesHeading: '15 MUST-KNOW ANCHOR DATES · 1945–1995',
  modelsCountLabel: '4',
  modelsTocLabel: '4 Grade 9 Worked Model Answers',
  modelsCoverLabel: '4 Annotated Models',
  practiceTitle: '2 Unseen Paper 2P Mocks (32m)',
  practiceShortTitle: '2 Unseen Papers + 4-Map Atlas',
  practiceFullBlurb:
    '4-Map Territorial Atlas, Dual-Perspective Glossary, 4 Annotated Models, TWO full 32-mark Unseen Paper 2P Mocks + Writing Pages & Feedback QRs.',
  backCoverLead:
    'Everything you need <b>for Edexcel Paper 2 (Option P5)</b> in one calm, balanced 94-page workbook &mdash; updated for 2026+ exams, with 16 blurt spreads, 2-page 4-map atlas, 120 quiz questions, TWO unseen mocks, and free audio.',
  backCoverDisclaimer:
    'Independent study guide aligned to Pearson Edexcel GCSE (9&ndash;1) History Paper 2 (Option P5, 2026 onwards); not endorsed by or affiliated with Pearson Education Ltd or Edexcel. Impartiality compliant with Education Act 1996 ss.406&ndash;407. Cover: Camp David Accords signing, White House (17 Sep 1978), U.S. National Archives NAID 181393, Public Domain.',
  backCoverKts: [
    { id: 'KT 1', sub: 'Birth of Israel<br>1945–1963' },
    { id: 'KT 2', sub: 'Escalating Conflict<br>1964–1973' },
    { id: 'KT 3', sub: 'Attempts at Solution<br>1974–1995' },
  ],
  coverUspBullet3: '2 Unseen Paper 2P Mocks, 4 Maps & Grade 9 Answers',
  howToUseTip3Prefix: 'Check Who’s Who, 4-Map Atlas, Quizzes & 2 Unseen Papers at the back:',
  howToUseMixTitle: 'Mix Across Topics',
  howToUseExamText:
    'a <b>4-Map Territorial Atlas</b>, dual-perspective terminology guide, Paper 2P exam technique, 4 Grade 9 worked models, and <b>TWO full Unseen Practice Papers (32 marks each)</b> with ruled writing pages.',
  howToUseLadderPreExam:
    'Jump between KT 1–KT 3 randomly to practise consequences, narratives, and importance.',
  backCoverQuizBlurb:
    'Quick-fire recall questions across KT 1–KT 3 plus three Mixed-KT Challenges with a complete Answer Key at the back — ideal for solo checking or family quizzes.',
  copyrightProvenanceHtml:
    '<p><b>Specification Update Notice (2025/2026+):</b> Fully aligned to Pearson Edexcel&rsquo;s revised Paper 2 assessment model: <b>1 hour 50 minutes total</b> (55 mins Period Study + 55 mins British Depth Study), split <b>Q1(a) &amp; Q1(b)</b> (4 + 4 marks), <b>Q2</b> 3-aspect Level 3 rule, and zero SPaG marks.</p><p><b>Statutory Impartiality Notice:</b> Written strictly within the 1945&ndash;1995 examined syllabus window (with 1915&ndash;39 Mandate background) in full compliance with Sections 406 and 407 of the Education Act 1996 and DfE <i>Political impartiality in schools</i> guidance (updated March 2025). Israeli, Palestinian, Arab state, British, US, and UN perspectives are presented fairly and accurately without partisan advocacy.</p><p><b>Archival &amp; Cartographic Provenance:</b> All four territorial maps on pages 42&ndash;43 (1947 UN Resolution 181, 1949 Armistice Green Line, June 1967 Six-Day War, and 1993&ndash;95 Oslo II Areas A, B &amp; C) are original HistoryStep cartographic plates rendered from Natural Earth public-domain coastlines (100% commercial Hub IP; zero AI artwork). No copyrighted external maps, agency press photos, or fictional historian extracts are reproduced.</p>',
  backInsideMockBullet:
    '<b>Full Printable Mock Papers &amp; Mark Schemes</b> &mdash; practise Paper 2 Period Study under authentic 55-minute timing.',
  contentsMidWidgetHtml: `
    <div class="cme-score-strip">
      <div class="cme-sc-head">MY MIDDLE EAST TARGETS &amp; SCOREBOARD <span>Fill in as you complete quizzes &amp; mocks</span></div>
      <div class="cme-sc-top">
        <div><b>Target GCSE Grade:</b> <span class="cme-sc-line"></span></div>
        <div><b>Paper 2 Exam Date:</b> <span class="cme-sc-line"></span></div>
      </div>
      <div class="cme-sc-grid">
        <div class="cme-sc-cell"><span>KT 1 Quiz</span><b>___ / 20</b></div>
        <div class="cme-sc-cell"><span>KT 2 Quiz</span><b>___ / 20</b></div>
        <div class="cme-sc-cell"><span>KT 3 Quiz</span><b>___ / 20</b></div>
        <div class="cme-sc-cell"><span>Mixed Quizzes</span><b>___ / 60</b></div>
        <div class="cme-sc-cell"><span>Paper 2A</span><b>___ / 32</b></div>
        <div class="cme-sc-cell"><span>Paper 2B</span><b>___ / 32</b></div>
      </div>
    </div>`,
  contentsBackmatterHtml: `
    <div><b>p. 38</b> &mdash; Connecting the 3 Key Topics</div>
    <div><b>p. 39</b> &mdash; My Re-Test List (25 Rows)</div>
    <div><b>pp. 40&ndash;41</b> &mdash; Who&rsquo;s Who &amp; 15 Anchor Dates</div>
    <div><b>pp. 42&ndash;43</b> &mdash; 4-Map Territorial Atlas Spread</div>
    <div><b>pp. 44&ndash;45</b> &mdash; UN Treaties &amp; Balanced Language</div>
    <div><b>pp. 46&ndash;57</b> &mdash; 120 Quick-Fire Quiz Questions</div>
    <div><b>pp. 58&ndash;59</b> &mdash; Technique, Caps &amp; Glossary</div>
    <div><b>pp. 60&ndash;63</b> &mdash; 4 Grade 9 Worked Model Answers</div>
    <div><b>pp. 64&ndash;70</b> &mdash; Unseen Paper 2A + Writing Pages</div>
    <div><b>pp. 71&ndash;75</b> &mdash; Paper 2A Answers &amp; Feedback QR</div>
    <div><b>pp. 76&ndash;82</b> &mdash; Unseen Paper 2B + Writing Pages</div>
    <div><b>pp. 83&ndash;87</b> &mdash; Paper 2B Answers &amp; Progress QR</div>
    <div><b>pp. 88&ndash;94</b> &mdash; Quiz Answer Key &amp; Audio Hub</div>`,
  accentNavy: '#0f243e',
  accentGold: '#d9a441',
  accentCream: '#faf7f0',
  coverImage: '/images/cme_new/kt3/cme_l9_banner_camp_david_signing_1978.jpg',
  coverCaption:
    'Egyptian President Anwar Sadat, US President Jimmy Carter, and Israeli PM Menachem Begin at the Camp David Accords signing, White House, 17 September 1978 (NARA 181393, Public Domain)',
  coverCreditFull:
    'Front cover plate: Egyptian President Anwar Sadat, US President Jimmy Carter, and Israeli Prime Minister Menachem Begin clasping hands at the Camp David Accords signing ceremony in the East Room of the White House, 17 September 1978. White House Staff Photographer, Jimmy Carter Presidential Library / U.S. National Archives (NAID 181393, catalog.archives.gov/id/181393). Public Domain (US Federal Government Work, 17 U.S.C. § 105).',
  sourceAImage: null,
  practiceSourceAImage: null,
  ktSummaries: [
    {
      id: 'KT 1',
      name: 'The Birth of the State of Israel, 1945–63',
      turningPoint:
        'King David Hotel bombing (1946), UN Resolution 181 (1947), 1948–49 Arab-Israeli War (War of Independence / al-Nakba), 1949 Green Line, Law of Return (1950), Nasser, 1955 Gaza Raid, 1956 Suez Crisis & UAR (1958).',
      continuity:
        'Unresolved Palestinian refugee displacement, disputed borders, Suez access tension & Cold War arms competition kept distrust high throughout the 1950s.',
    },
    {
      id: 'KT 2',
      name: 'The Escalating Conflict, 1964–73',
      turningPoint:
        'Cairo Conference (1964), growth of Fatah & PLO, water rows, Samu (1966), 7 April 1967, Six-Day War (June 1967), UN Resolution 242, Black September (1970), Munich (1972) & Yom Kippur War (1973).',
      continuity:
        'Occupied territories (Sinai, Gaza, West Bank, East Jerusalem, Golan Heights), early settlements & rival readings of Resolution 242 blocked peace after 1967.',
    },
    {
      id: 'KT 3',
      name: 'Attempts at a Solution, 1974–95',
      turningPoint:
        '1973–74 oil crisis, Kissinger’s shuttle diplomacy, Sadat (1977), Camp David (1978), Treaty of Washington (1979), 1982 Lebanon invasion, First Intifada (1987–93), 1988 UN speech, Gulf War (1991), Oslo I (1993), Jordan treaty (1994) & Oslo II (1995).',
      continuity:
        'Interim Oslo Areas A, B & C deferred borders, Jerusalem, refugees & settlements beyond 1995, while opponents on both sides resisted compromise.',
    },
  ],
  seriesOthers: [
    { title: 'Medicine Through Time, c1250–present', meta: 'Paper 1 · Option 11' },
    { title: 'Weimar & Nazi Germany, 1918–39', meta: 'Paper 3 · Option 31' },
    { title: 'Early Elizabethan England, 1558–88', meta: 'Paper 2 · Option B4' },
    { title: 'Superpower Relations & the Cold War, 1941–91', meta: 'Paper 2 · Option P4' },
    { title: 'Crime & Punishment in Britain, c1000–present', meta: 'Paper 1 · Option 10' },
    { title: 'The American West, c1835–c1895', meta: 'Paper 2 · Option P3' },
    { title: 'Anglo-Saxon & Norman England, c1060–88', meta: 'Paper 2 · Option B1' },
    { title: 'Migrants in Britain, c800–present', meta: 'Paper 1 · Option 13' },
  ],
  kdpSubtitle:
    'For Edexcel Paper 2 (1HI0/P5): 1945–95 — 16 Blurt Spreads, 4 Maps, 120 Quiz Qs & 2 Unseen Practice Papers',
  kdpKeywords: [
    'edexcel gcse history middle east blurt book',
    'conflict in the middle east 1945 95 revision',
    'edexcel 1hi0 paper 2 option p5 workbook',
    'gcse history active recall blurt workbook',
    'middle east 1945 95 grade 9 model answers',
    'year 10 year 11 edexcel paper 2 revision guide',
    'gcse history period study exam technique 2026',
  ],
};

// =========================================================================
// 94-PAGE EVEN MAP (EXACT L/R PARITY)
// =========================================================================

export function buildCmePageMap(lessonCount) {
  // Expected lessonCount = 16 -> totalPages = 94
  const spreadStart = 6;
  const spreadEnd = 5 + lessonCount * 2; // 37
  const bigPicture = spreadEnd + 1; // 38 (L)
  const retest = spreadEnd + 2; // 39 (R)
  const whosWho1 = spreadEnd + 3; // 40 (L)
  const whosWho2 = spreadEnd + 4; // 41 (R)
  const atlasPage1 = spreadEnd + 5; // 42 (L)
  const atlasPage2 = spreadEnd + 6; // 43 (R)
  const treatiesPage = spreadEnd + 7; // 44 (L)
  const termsPage = spreadEnd + 8; // 45 (R)
  const quizStart = spreadEnd + 9; // 46 (L)
  const quizEnd = quizStart + 11; // 57 (R)
  const examTech = quizEnd + 1; // 58 (L)
  const capsGloss = quizEnd + 2; // 59 (R)
  const modelsStart = quizEnd + 3; // 60 (L)
  const modelsEnd = modelsStart + 3; // 63 (R)
  // Practice Paper 2A (12p: 64-75)
  const practiceASec = modelsEnd + 1; // 64 (L)
  const practiceAWriteStart = practiceASec + 1; // 65 (R)
  const practiceAWriteEnd = practiceAWriteStart + 5; // 70 (L)
  const practiceAModelsStart = practiceAWriteEnd + 1; // 71 (R)
  const practiceAModelsEnd = practiceAModelsStart + 3; // 74 (L)
  const practiceASelfMark = practiceAModelsEnd + 1; // 75 (R)
  // Practice Paper 2B (12p: 76-87)
  const practiceBSec = practiceASelfMark + 1; // 76 (L)
  const practiceBWriteStart = practiceBSec + 1; // 77 (R)
  const practiceBWriteEnd = practiceBWriteStart + 5; // 82 (L)
  const practiceBModelsStart = practiceBWriteEnd + 1; // 83 (R)
  const practiceBModelsEnd = practiceBModelsStart + 3; // 86 (L)
  const practiceBSelfMark = practiceBModelsEnd + 1; // 87 (R)
  // Answer Key (6p: 88-93) + Back Inside (94)
  const quizAnsStart = practiceBSelfMark + 1; // 88 (L)
  const quizAnsEnd = quizAnsStart + 5; // 93 (R)
  const backInside = quizAnsEnd + 1; // 94 (L)
  return {
    lessonCount,
    spreadStart,
    spreadEnd,
    bigPicture,
    retest,
    whosWho1,
    whosWho2,
    atlasPage: atlasPage1,
    atlasPage1,
    atlasPage2,
    treatiesPage,
    termsPage,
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
    quizAnsStart,
    quizAnsEnd,
    backInside,
    totalPages: backInside,
  };
}

// =========================================================================
// IN-MEMORY MONOCHROME HATCH RASTERISER FOR THE 4 NATURAL EARTH HUB SVGs
// =========================================================================

export async function prepareCmeAtlasImages(rootDir) {
  const specs = [
    {
      key: 'map1947',
      file: 'public/images/cme_gcse_map_1947_partition.svg',
      defs: `<pattern id="kdpHatchArab47" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#ffffff"/><line x1="0" y1="0" x2="0" y2="8" stroke="#111827" stroke-width="2.1"/></pattern>`,
      swaps: [
        ['#f59e0b', '#e5e7eb', 'fill'],
        ['#fef3c7', '#e5e7eb', 'fill'],
        ['#10b981', 'url(#kdpHatchArab47)', 'fill'],
        ['#d1fae5', 'url(#kdpHatchArab47)', 'fill'],
        ['#8b5cf6', '#374151', 'fill'],
        ['#cbe8fb', '#f3f4f6', 'both'],
        ['#ede9df', '#f8fafc', 'both'],
        ['#f59e0b', '#111827', 'stroke'],
        ['#10b981', '#111827', 'stroke'],
        ['#065f46', '#000000', 'both'],
        ['#92400e', '#000000', 'both'],
        ['#b45309', '#111827', 'both'],
        ['#047857', '#111827', 'both'],
        ['#5b21b6', '#111827', 'both'],
        ['#4c1d95', '#000000', 'both'],
        ['#0284c7', '#374151', 'both'],
        ['#0369a1', '#1f2937', 'both'],
        ['#fbbf24', '#6b7280', 'both'],
      ],
    },
    {
      key: 'map1949',
      file: 'public/images/cme_gcse_map_1949_green_line.svg',
      defs: `<pattern id="kdpHatchWB49" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#ffffff"/><line x1="0" y1="0" x2="0" y2="8" stroke="#111827" stroke-width="2.1"/></pattern>`,
      swaps: [
        ['#f7b733', '#e5e7eb', 'fill'],
        ['#f59e0b', '#e5e7eb', 'fill'],
        ['#34c38f', 'url(#kdpHatchWB49)', 'fill'],
        ['#10b981', 'url(#kdpHatchWB49)', 'fill'],
        ['#fb7a8e', '#374151', 'fill'],
        ['#fb7185', '#374151', 'fill'],
        ['#cbe8fb', '#f3f4f6', 'both'],
        ['#ede9df', '#f8fafc', 'both'],
        ['#f59e0b', '#111827', 'stroke'],
        ['#10b981', '#111827', 'stroke'],
        ['#fb7185', '#111827', 'stroke'],
        ['#15803d', '#111827', 'both'],
        ['#166534', '#000000', 'both'],
        ['#be123c', '#000000', 'both'],
        ['#9f1239', '#000000', 'both'],
        ['#064e3b', '#000000', 'both'],
        ['#065f46', '#000000', 'both'],
        ['#78350f', '#000000', 'both'],
        ['#92400e', '#000000', 'both'],
        ['#b45309', '#111827', 'both'],
        ['#047857', '#111827', 'both'],
        ['#fbbf24', '#6b7280', 'both'],
      ],
    },
    {
      key: 'map1967',
      file: 'public/images/cme_gcse_map_1967_six_day_war.svg',
      defs: '',
      replacePattern: {
        re: /<pattern\s+id="occupiedHatch67"[\s\S]*?<\/pattern>/i,
        value: `<pattern id="occupiedHatch67" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#ffffff"/><line x1="0" y1="0" x2="0" y2="8" stroke="#111827" stroke-width="2.0"/></pattern>`,
      },
      swaps: [
        ['#cbe8fb', '#f3f4f6'],
        ['#ede9df', '#f8fafc'],
        ['#dbeafe', '#e5e7eb'],
        ['#e0f2fe', '#f3f4f6'],
        ['#f59e0b', '#374151', 'fill'],
        ['#fb923c', 'url(#occupiedHatch67)', 'fill'],
        ['#fb923c', '#111827', 'stroke'],
        ['#ea580c', 'url(#occupiedHatch67)', 'fill'],
        ['#ea580c', '#111827', 'stroke'],
        ['#c2410c', '#111827'],
        ['#9a3412', '#000000'],
        ['#b45309', '#111827'],
        ['#fbbf24', '#6b7280'],
        ['#1d4ed8', '#111827'],
        ['#1e40af', '#000000'],
        ['#1e3a8a', '#000000'],
        ['#dc2626', '#111827'],
        ['#b91c1c', '#000000'],
        ['#991b1b', '#000000'],
      ],
    },
    {
      key: 'map1995',
      file: 'public/images/cme_gcse_map_1995_oslo_accords.svg',
      defs: `<pattern id="kdpHatchB95" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="7" height="7" fill="#ffffff"/><line x1="0" y1="0" x2="0" y2="7" stroke="#374151" stroke-width="1.6"/></pattern>`,
      swaps: [
        ['#15803d', '#1f2937'],
        ['#fbbf24', 'url(#kdpHatchB95)'],
        ['#fca5a5', '#e5e7eb'],
        ['#6366f1', '#6b7280'],
        ['#cbe8fb', '#f3f4f6'],
        ['#ede9df', '#f8fafc'],
        ['#f0f9ff', '#f3f4f6'],
        ['#f0fdfa', '#f3f4f6'],
        ['#0369a1', '#111827'],
        ['#0f766e', '#111827'],
        ['#991b1b', '#000000'],
        ['#b91c1c', '#000000'],
        ['#065f46', '#000000'],
        ['#064e3b', '#000000'],
        ['#312e81', '#000000'],
        ['#4338ca', '#111827'],
        ['#92400e', '#000000'],
      ],
    },
  ];

  const cmePrintBoostCss = `
    .city-lbl, .zone-lbl, .country-lbl, .lake-lbl {
      paint-order: stroke fill !important;
      stroke: #ffffff !important;
      stroke-width: 3.4px !important;
      stroke-linejoin: round !important;
    }
    .city-lbl { font-size: 13px !important; font-weight: 800 !important; }
    .city-sub, .legend-sub { font-size: 11px !important; }
    .legend-txt { font-size: 12.2px !important; }
    .card-body { font-size: 12px !important; }
    .sans.halo { paint-order: stroke fill !important; stroke: #ffffff !important; stroke-width: 3.8px !important; stroke-linejoin: round !important; }
  `;
  const compactScale1967 = `
    <g id="atlas-north-scale">
      <rect x="632" y="886" width="212" height="52" rx="6" fill="#ffffff" fill-opacity="0.96" stroke="#334155" stroke-width="1.3" />
      <g transform="translate(656, 913)">
        <polygon points="0,-13 5.5,6 0,2.5" fill="#0f172a" />
        <polygon points="0,-13 -5.5,6 0,2.5" fill="#94a3b8" stroke="#0f172a" stroke-width="0.6" />
        <text x="0" y="16" text-anchor="middle" class="sans" font-size="9.5" font-weight="800" fill="#0f172a">N</text>
      </g>
      <line x1="674" y1="895" x2="674" y2="929" stroke="#cbd5e1" stroke-width="1" />
      <g transform="translate(690, 915)">
        <rect x="0" y="0" width="65.4" height="5.5" fill="#0f172a" stroke="#0f172a" stroke-width="0.8"/>
        <rect x="65.4" y="0" width="65.4" height="5.5" fill="#ffffff" stroke="#0f172a" stroke-width="0.8"/>
        <line x1="0" y1="-2" x2="0" y2="7.5" stroke="#0f172a" stroke-width="1.1"/>
        <line x1="65.4" y1="-2" x2="65.4" y2="7.5" stroke="#0f172a" stroke-width="1.1"/>
        <line x1="130.9" y1="-2" x2="130.9" y2="7.5" stroke="#0f172a" stroke-width="1.1"/>
        <text x="0" y="-6" text-anchor="middle" class="sans" font-size="9.2" font-weight="700" fill="#1e293b">0</text>
        <text x="65.4" y="-6" text-anchor="middle" class="sans" font-size="9.2" font-weight="700" fill="#1e293b">50</text>
        <text x="130.9" y="-6" text-anchor="middle" class="sans" font-size="9.2" font-weight="700" fill="#0f172a">100 km</text>
      </g>
    </g>`;

  // Balanced <g id="..."> remover so nested <g> elements never leave orphan tags
  function replaceSvgGroupById(src, targetId, replacement = '') {
    const startRe = new RegExp(`<g\\s+id="${targetId}"[^>]*>`, 'i');
    const m = src.match(startRe);
    if (!m) return src;
    const startIdx = m.index;
    let depth = 0;
    const tagRe = /<\/?g(?:\s[^>]*)?>/gi;
    tagRe.lastIndex = startIdx;
    let tm;
    while ((tm = tagRe.exec(src)) !== null) {
      if (tm[0].startsWith('</')) {
        depth--;
        if (depth === 0) {
          return src.slice(0, startIdx) + replacement + src.slice(tm.index + tm[0].length);
        }
      } else if (!tm[0].endsWith('/>')) {
        depth++;
      }
    }
    return src;
  }

  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const out = {};
  try {
    for (const sp of specs) {
      let svg = fs.readFileSync(path.join(rootDir, sp.file), 'utf8');
      svg = svg.replace(/THE HISTORY REVISION HUB/gi, 'HISTORYSTEP');
      let renderW = 860;
      let renderH = 828;
      if (sp.key === 'map1967') {
        // Replace full 1967 legend card with compact Scale Bar + North Arrow matching Maps 1, 2 & 4
        svg = replaceSvgGroupById(svg, 'gcse-legend-1967', compactScale1967);
        svg = svg.replace(/viewBox="0 0 860 960"/, 'viewBox="0 68 860 892"').replace(/height="960"/, 'height="892"');
        svg = svg.replace(/<rect x="0\.75" y="0\.75" width="858\.5" height="958\.5"[^>]*\/>/, '<rect x="0.75" y="68.75" width="858.5" height="890.5" fill="none" stroke="#111827" stroke-width="1.5"/>');
        renderH = 892;
      } else {
        // Strip duplicate bottom legend strip & top-left floating stats card on Maps 1, 2 & 4
        svg = replaceSvgGroupById(svg, 'atlas-legend', '');
        for (const cid of ['land-split-card', 'armistice-outcome-card', 'oslo-breakdown-card']) {
          svg = replaceSvgGroupById(svg, cid, '');
        }
        svg = svg.replace(/viewBox="0 0 860 980"/, 'viewBox="0 68 860 828"').replace(/height="980"/, 'height="828"');
        renderH = 828;
      }
      // Strip top header bar inside the SVG (HTML .cme-map-row-meta holds the title)
      svg = replaceSvgGroupById(svg, 'atlas-header', '');
      if (sp.replacePattern) {
        svg = svg.replace(sp.replacePattern.re, sp.replacePattern.value);
      }
      if (sp.defs) {
        if (/<defs>/i.test(svg)) {
          svg = svg.replace(/<defs>/i, `<defs>${sp.defs}`);
        } else {
          svg = svg.replace(/<svg([^>]*)>/i, `<svg$1><defs>${sp.defs}</defs>`);
        }
      }
      svg = svg.replace(/<\/defs>/i, `</defs><style>${cmePrintBoostCss}</style>`);
      for (const [from, to, mode = 'both'] of sp.swaps) {
        const attr = mode === 'fill' ? 'fill' : mode === 'stroke' ? 'stroke' : '(?:fill|stroke)';
        const re = new RegExp(`(${attr})="${from}"`, 'gi');
        svg = svg.replace(re, `$1="${to}"`);
      }
      svg = svg.replace(/fill-opacity="0\.(?:88|85|82|78|72)"/g, 'fill-opacity="1"');

      // Render via headless Chromium to preserve CSS paint-order: stroke fill halos cleanly
      const page = await browser.newPage();
      await page.setViewport({ width: renderW, height: renderH, deviceScaleFactor: 2 });
      await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;background:#fff;overflow:hidden;">${svg}</body></html>`, { waitUntil: 'load' });
      const rawPng = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: renderW, height: renderH } });
      await page.close();
      const buf = await sharp(rawPng)
        .resize({ width: 1200, fit: 'inside' })
        .grayscale()
        .png({ compressionLevel: 9 })
        .toBuffer();
      out[sp.key] = `data:image/png;base64,${buf.toString('base64')}`;
    }
  } finally {
    await browser.close();
  }
  return out;
}

// =========================================================================
// 120 UNIQUE, NON-MCQ, ZERO-LEAKAGE RETRIEVAL QUIZ QUESTIONS (KT 1–3 + 3 MIXED)
// =========================================================================

export function buildCmeQuizSections(rootDir, selectLessonRetrievalQuestions, getQuizPip) {
  const unitPath = path.join(rootDir, 'data', 'cme_new.json');
  const unitData = JSON.parse(fs.readFileSync(unitPath, 'utf8'));

  const specs = [
    {
      key: 'kt1',
      badge: 'KT 1',
      title: 'The Birth of the State of Israel, 1945–63',
      subtitle: 'Mandate promises, King David Hotel, UN Res 181, 1948–49 war, Nasser & Suez Crisis',
      entries: [
        ['lesson_0', 5],
        ['lesson_1', 5],
        ['lesson_2', 5],
        ['lesson_3', 5],
      ],
    },
    {
      key: 'kt2',
      badge: 'KT 2',
      title: 'The Escalating Conflict, 1964–73',
      subtitle: 'Cairo Conference, water rows, Six-Day War, Res 242, Black September, Munich & 1973',
      entries: [
        ['lesson_4', 4],
        ['lesson_5', 4],
        ['lesson_6', 4],
        ['lesson_7', 4],
        ['lesson_8', 4],
      ],
    },
    {
      key: 'kt3',
      badge: 'KT 3',
      title: 'Attempts at a Solution, 1974–95',
      subtitle: 'Kissinger, Camp David, 1982 Lebanon, First Intifada, 1988 UN speech & Oslo Accords',
      entries: [
        ['lesson_9', 5],
        ['lesson_10', 5],
        ['lesson_11', 5],
        ['lesson_12', 5],
      ],
    },
    {
      key: 'synoptic',
      badge: 'MIXED A',
      title: 'Synoptic Mixed-KT Challenge I (1945–1995)',
      subtitle: 'Interleaved recall across wars, UN resolutions, borders & refugee displacement',
      entries: [
        ['lesson_0', 2, 'KT1'], ['lesson_1', 2, 'KT1'], ['lesson_2', 2, 'KT1'], ['lesson_3', 2, 'KT1'],
        ['lesson_4', 1, 'KT2'], ['lesson_5', 2, 'KT2'], ['lesson_6', 1, 'KT2'], ['lesson_7', 1, 'KT2'], ['lesson_8', 1, 'KT2'],
        ['lesson_9', 2, 'KT3'], ['lesson_10', 1, 'KT3'], ['lesson_11', 1, 'KT3'], ['lesson_12', 2, 'KT3'],
      ],
    },
    {
      key: 'synoptic',
      badge: 'MIXED B',
      title: 'Synoptic Mixed-KT Challenge II (1945–1995)',
      subtitle: 'Second mixed drill — test crises, border raids, oil weapon & superpower shifts',
      entries: [
        ['lesson_0', 1, 'KT1'], ['lesson_1', 1, 'KT1'], ['lesson_2', 2, 'KT1'], ['lesson_3', 2, 'KT1'],
        ['lesson_4', 2, 'KT2'], ['lesson_5', 1, 'KT2'], ['lesson_6', 2, 'KT2'], ['lesson_7', 2, 'KT2'], ['lesson_8', 1, 'KT2'],
        ['lesson_9', 1, 'KT3'], ['lesson_10', 2, 'KT3'], ['lesson_11', 2, 'KT3'], ['lesson_12', 1, 'KT3'],
      ],
    },
    {
      key: 'synoptic',
      badge: 'MIXED C',
      title: 'Synoptic Mixed-KT Challenge III (1945–1995)',
      subtitle: 'Final exam-week sprint — leaders, treaties, Palestinian agency & 1988–95 diplomacy',
      entries: [
        ['lesson_0', 1, 'KT1'], ['lesson_1', 2, 'KT1'], ['lesson_2', 1, 'KT1'], ['lesson_3', 1, 'KT1'],
        ['lesson_4', 2, 'KT2'], ['lesson_5', 2, 'KT2'], ['lesson_6', 2, 'KT2'], ['lesson_7', 2, 'KT2'], ['lesson_8', 2, 'KT2'],
        ['lesson_9', 1, 'KT3'], ['lesson_10', 1, 'KT3'], ['lesson_11', 1, 'KT3'], ['lesson_12', 2, 'KT3'],
      ],
    },
  ];

  return selectCuratedKdpQuizSections({
    unitData,
    specs,
    selectLessonRetrievalQuestions,
    hasRetrievalCollision,
    ...CME_QUIZ_CURATION,
  });
}

// =========================================================================
// WHO'S WHO (20 BALANCED FIGURES & INSTITUTIONS) + 15 ANCHOR DATES
// =========================================================================

export const CME_WHOS_WHO_P1 = [
  {
    name: 'Ernest Bevin',
    dates: 'Foreign Sec. 1945–51',
    era: 'KT 1',
    role: 'British Foreign Secretary (Labour)',
    detail: 'Kept strict 1939 White Paper caps on Jewish immigration, resisted Truman’s call for 100,000 visas, and handed Palestine to the UN in Feb 1947.',
    examLink: 'Shows Britain’s post-WWII exhaustion and fear of angering Arab oil states.',
  },
  {
    name: 'David Ben-Gurion',
    dates: 'PM 1948–54, 1955–63',
    era: 'KT 1',
    role: 'First Prime Minister of Israel',
    detail: 'Proclaimed Israeli independence on 14 May 1948, merged militias into the IDF, passed the 1950 Law of Return, and backed the 1956 Sèvres plan.',
    examLink: 'Core figure in state-building, IDF unity, and early security policy.',
  },
  {
    name: 'King Abdullah I of Jordan',
    dates: 'King 1946–1951',
    era: 'KT 1',
    role: 'Ruler of Transjordan / Jordan',
    detail: 'Led the Arab Legion into East Jerusalem and the West Bank in 1948, annexed the West Bank in 1950, and held secret talks with Zionist leaders.',
    examLink: 'Proves Arab states had competing national aims during the 1948–49 war.',
  },
  {
    name: 'Irgun & Lehi (Stern Gang)',
    dates: 'Active to 1948',
    era: 'KT 1',
    role: 'Revisionist Zionist paramilitary groups',
    detail: 'Smaller breakaways from the mainstream Haganah; bombed the King David Hotel (July 1946, 91 dead) and attacked Deir Yassin (April 1948).',
    examLink: 'Key evidence of why British Mandate rule collapsed after 1946.',
  },
  {
    name: 'The United Nations',
    dates: '1947–1995',
    era: 'KT 1–3',
    role: 'UNSCOP, UNRWA, UNEF & Security Council',
    detail: 'Passed partition Res 181 (1947), refugee Res 194 (1948), UNRWA relief (1949), Suez UNEF peacekeepers (1956), and Res 242 (1967) & 338 (1973).',
    examLink: 'Essential thread for borders, refugees, peacekeepers & diplomacy.',
  },
  {
    name: 'Gamal Abdel Nasser',
    dates: 'President 1954–70',
    era: 'KT 1–2',
    role: 'President of Egypt & Pan-Arab leader',
    detail: 'Signed 1955 Czech Arms Deal, nationalised the Suez Canal (1956), formed the UAR (1958), closed Straits of Tiran (May 1967), and died Sept 1970.',
    examLink: 'Central Arab leader across Suez, 1967 War, and War of Attrition.',
  },
  {
    name: 'Sir Anthony Eden',
    dates: 'UK PM 1955–1957',
    era: 'KT 1',
    role: 'British Prime Minister',
    detail: 'Joined France and Israel in the secret Sèvres Protocol (Oct 1956) to retake the Suez Canal; forced to withdraw under US financial pressure.',
    examLink: 'Marked the end of British imperial power in the Middle East.',
  },
  {
    name: 'Moshe Dayan',
    dates: '1915–1981',
    era: 'KT 1–3',
    role: 'IDF Chief, Defence & Foreign Minister',
    detail: 'Commanded Sinai in 1956, oversaw June 1967 victories as Defence Minister, faced 1973 surprise criticism, then helped shape Camp David (1978).',
    examLink: 'Spans Israeli military confidence (1967) and diplomatic realism (1978).',
  },
  {
    name: 'Golda Meir',
    dates: 'PM 1969–1974',
    era: 'KT 2',
    role: 'Prime Minister of Israel',
    detail: 'Rejected Anwar Sadat’s 1971 interim peace proposal, ordered responses after Munich (1972), and led Israel through the October 1973 Yom Kippur shock.',
    examLink: 'Crucial link between post-1967 deadlock and the 1973 war.',
  },
  {
    name: 'King Hussein of Jordan',
    dates: 'King 1952–1999',
    era: 'KT 2–3',
    role: 'King of Jordan',
    detail: 'Lost West Bank & East Jerusalem after joining Egypt’s pact (May 1967), expelled the PLO in Black September (1970), and signed 1994 peace treaty.',
    examLink: 'Shows the complex split between Arab states and independent PLO aims.',
  },
];

export const CME_WHOS_WHO_P2 = [
  {
    name: 'Yasser Arafat & PLO / Fatah',
    dates: 'Chair 1969–2004',
    era: 'KT 2–3',
    role: 'Co-founder of Fatah & PLO Chairman',
    detail: 'Led Fatah at Karameh (1968), addressed the UN (1974), renounced terrorism (1988), and signed Oslo I (1993) & II (1995) to lead the PNA.',
    examLink: 'Tracks Palestinian nationalism from guerrilla tactics to diplomacy.',
  },
  {
    name: 'PFLP & Black September',
    dates: '1970–1972',
    era: 'KT 2',
    role: 'Radical Palestinian militant factions',
    detail: 'Marxist PFLP hijacked 4 jets to Jordan (Sept 1970); Black September killed 11 Israeli athletes at the Munich Olympics (Sept 1972).',
    examLink: 'Explains Edexcel’s “use of terrorism” and shifting global attitudes.',
  },
  {
    name: 'Anwar Sadat',
    dates: 'President 1970–81',
    era: 'KT 2–3',
    role: 'President of Egypt',
    detail: 'Expelled 15,000 Soviet advisers (1972), launched the 1973 war to break deadlock, flew to Jerusalem (Nov 1977), signed 1979 peace; assassinated 1981.',
    examLink: 'Single biggest catalyst for Egypt–Israel peace and US shift.',
  },
  {
    name: 'Henry Kissinger',
    dates: 'US Sec. State 1973–77',
    era: 'KT 3',
    role: 'US Secretary of State',
    detail: 'Ran the 1973 US airlift to Israel, then used step-by-step shuttle diplomacy (1974–75) to broker Sinai I & II, reopening the Suez Canal.',
    examLink: 'Pioneered US dominance in Middle East peace mediation.',
  },
  {
    name: 'Menachem Begin',
    dates: 'PM 1977–1983',
    era: 'KT 1 & 3',
    role: 'Irgun leader (1943–48) & Likud PM',
    detail: 'First right-wing Israeli PM; expanded West Bank settlements, signed Camp David (1978) & returned Sinai (1982), and ordered the 1982 Lebanon invasion.',
    examLink: 'Shows compromise with Egypt alongside firmness on the West Bank.',
  },
  {
    name: 'Jimmy Carter',
    dates: 'US Pres. 1977–81',
    era: 'KT 3',
    role: 'President of the United States',
    detail: 'Hosted 13 days of intense talks between Begin and Sadat at Camp David (Sept 1978), brokering the March 1979 Treaty of Washington.',
    examLink: 'Proves active US presidential backing secured land-for-peace.',
  },
  {
    name: 'Ariel Sharon',
    dates: 'Defence Min. 1981–83',
    era: 'KT 3',
    role: 'Israeli Defence Minister & General',
    detail: 'Pushed Operation Peace for Galilee (1982) beyond 40 km to Beirut; found indirectly responsible over Sabra & Shatila by Israel’s Kahan Commission (1983).',
    examLink: 'Key figure explaining Israeli divisions and 1982 backlash.',
  },
  {
    name: 'UNLU & Hamas (First Intifada)',
    dates: 'Dec 1987–1993',
    era: 'KT 3',
    role: 'Grassroots uprising & Islamist rival',
    detail: 'Local UNLU ran strikes, tax boycotts & street protests inside Gaza and the West Bank; Hamas formed in Dec 1987 challenging PLO secular leadership.',
    examLink: 'Proves the Intifada erupted locally — not from Arafat’s Tunis HQ.',
  },
  {
    name: 'Hanan Ashrawi & Edward Said',
    dates: '1991–1995',
    era: 'KT 3',
    role: 'Palestinian voices: Madrid & Oslo critic',
    detail: 'Ashrawi led media outreach for the Palestinian team at Madrid (1991); scholar Edward Said criticised Oslo I & II for deferring borders & settlements.',
    examLink: 'Adds vital non-militant Palestinian perspective to KT 3.4 answers.',
  },
  {
    name: 'Yitzhak Rabin',
    dates: 'PM 1974–77, 1992–95',
    era: 'KT 2–3',
    role: 'IDF Chief (1967) & Prime Minister',
    detail: 'Used “Iron Fist” during the Intifada, then signed Oslo I (1993), Jordan treaty (1994) & Oslo II (1995); assassinated by Yigal Amir on 4 Nov 1995.',
    examLink: 'Highlights both courage for Oslo and fierce opposition to peace deals.',
  },
];

export const CME_ANCHOR_DATES = [
  ['Jul 1946', 'King David Hotel'],
  ['Nov 1947', 'UN Res 181'],
  ['14 May 1948', 'Israel declared'],
  ['1949', 'Rhodes / Green Line'],
  ['1950', 'Law of Return'],
  ['Jul 1956', 'Suez nationalised'],
  ['1958', 'UAR formed'],
  ['1964', 'Cairo Conf. / PLO'],
  ['Jun 1967', 'Six-Day War'],
  ['Nov 1967', 'UN Res 242'],
  ['Sep 1970', 'Black September'],
  ['Oct 1973', 'Yom Kippur War'],
  ['Sep 1978', 'Camp David'],
  ['Dec 1987', 'First Intifada'],
  ['Sep 1993', 'Oslo I signed'],
];

// =========================================================================
// ROADMAP (p. 5) & BIG PICTURE (p. 38)
// =========================================================================

export function renderCmeRoadmapPage({ meta, totalPages }) {
  const rows = meta.ktSummaries
    .map(
      (k) => `
      <div class="rm-row">
        <div class="rm-id">${esc(k.id)}</div>
        <div class="rm-content">
          <h3>${esc(k.name)}</h3>
          <div class="rm-cols">
            <div><span class="rm-lbl">KEY TURNING POINTS</span><p>${esc(k.turningPoint)}</p></div>
            <div><span class="rm-lbl">PERSISTING TENSIONS</span><p>${esc(k.continuity)}</p></div>
          </div>
        </div>
      </div>`,
    )
    .join('');

  return `
  <section class="page recto info-page cme-3kt" data-page="5" data-kind="roadmap">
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
        <div class="rm-box-title">4 Core Threads Across 1945&ndash;1995</div>
        <div class="rm-chip-list">
          <div class="rm-item"><b>1. Land, Borders &amp; Refugees</b><span>Res 181, 1949 Green Line, 1967 occupation, settlements &amp; Areas A/B/C.</span></div>
          <div class="rm-item"><b>2. Superpower Involvement</b><span>Britain exits (1948/56); USA &amp; USSR arm allies; post-1991 US leverage.</span></div>
          <div class="rm-item"><b>3. Arab &amp; Palestinian Agency</b><span>Pan-Arabism (Nasser) vs independent Palestinian politics (Fatah, PLO, Intifada).</span></div>
          <div class="rm-item"><b>4. War vs Diplomacy</b><span>1948, 1956, 1967, 1973 &amp; 1982 alongside Res 242, Camp David &amp; Oslo I/II.</span></div>
        </div>
      </div>
      <div class="rm-box">
        <div class="rm-box-title">Paper 2P Format (2025/2026+ &middot; 32 Marks &middot; 55 Mins)</div>
        <div class="rm-chip-list">
          <div class="rm-item"><b>Q1(a) &amp; Q1(b) &middot; Split Consequences (8m = 4 + 4m)</b><span>Two distinct outcomes AFTER each named event + &ldquo;this meant&rdquo; link + facts.</span></div>
          <div class="rm-item"><b>Q2 &middot; Analytical Narrative (8m)</b><span>3&ndash;4 linked stages in order (3+ aspects for Level 3). Zero diary style.</span></div>
          <div class="rm-item"><b>Q3 &middot; Importance of Two Events (16m = 2&times;8m)</b><span>Pick 2 of 3 choices. Explain WHAT DIFFERENCE X made for Y in every paragraph.</span></div>
          <div class="rm-item"><b>NO Sources &middot; NO SPaG Bonus</b><span>Pure AO1/AO2 prose. Combined Paper 2 is now 1 hr 50 mins (55m + 55m).</span></div>
        </div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; historystep.co.uk</span>
      <span>Page 5 of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmeBigPicturePage({ meta, pageNo, totalPages }) {
  const boxes = meta.ktSummaries
    .map(
      (k) => `
    <div class="bp-box">
      <div class="bp-head">
        <span class="kt-pill" style="margin-left:0;">${esc(k.id)}</span>
        <span class="bp-name">${esc(k.name)}</span>
      </div>
      <div class="bp-prompt">Biggest turning point &amp; 4 must-remember facts (dates, treaties, or actors):</div>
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
// PERIOD STUDY VISUAL TOOLKIT: 2-PAGE 4-MAP ATLAS (pp. 42–43),
// UN TREATIES (p. 44) & BALANCED LANGUAGE (p. 45)
// =========================================================================

function renderCmeAtlasSpreadPage({ sideCls, pageNo, totalPages, partLabel, heading, lead, maps, footRule }) {
  return `
  <section class="page ${sideCls} info-page cme-atlas-page cme-atlas-2up" data-page="${pageNo}" data-kind="cme-atlas">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; 4-Map Territorial Shift Atlas (${esc(partLabel)})</div>
      <div class="mini-right">1947&ndash;1995 &middot; Natural Earth Base</div>
    </header>

    <div class="htu-head" style="margin-bottom:2.2mm;">
      <h1>${esc(heading)}</h1>
      <p>${lead}</p>
    </div>

    <div class="cme-map-stack">
      ${maps
        .map(
          (m) => `
        <article class="cme-map-row">
          <div class="cme-map-row-img"><img src="${m.uri}" alt="${esc(m.title)}"></div>
          <div class="cme-map-row-meta">
            <div class="cme-rm-tag">${esc(m.dateTag)}</div>
            <h2>${esc(m.title)}</h2>
            <p class="cme-rm-cap">${esc(m.cap)}</p>
            <div class="cme-rm-stats">
              ${m.stats.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
            </div>
            <div class="cme-rm-key">
              <div class="cme-rm-kh">PRINT SHADING KEY</div>
              ${m.keys.map(([cls, lbl]) => `<div><i class="${cls}"></i><span>${esc(lbl)}</span></div>`).join('')}
            </div>
            <div class="cme-rm-exam"><b>EXAM POINT:</b> ${esc(m.exam)}</div>
          </div>
        </article>`,
        )
        .join('')}
    </div>

    <div class="cme-atlas-foot" style="margin-top:auto;">
      ${footRule}
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Original Hub Cartography (Natural Earth Public Domain Base) &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmeAtlasPage1({ meta, atlasUris, pageNo, totalPages }) {
  return renderCmeAtlasSpreadPage({
    sideCls: 'verso',
    pageNo,
    totalPages,
    partLabel: '1 of 2 · 1947–1949',
    heading: 'UN Partition (1947) & The 1949 Green Line',
    lead: 'Compare <b>UN Resolution 181</b> (proposed, never implemented) directly with the <b>1949 Rhodes Armistice Lines</b> created after the 1948–49 Arab-Israeli War.',
    maps: [
      {
        uri: atlasUris.map1947,
        dateTag: '29 November 1947 · UNGA Res 181',
        title: '1. UN Partition Plan',
        cap: 'Passed 33 for, 13 against, 10 abstain. Proposed two states plus an international Jerusalem zone. Accepted by the Jewish Agency; rejected by Arab leaders.',
        stats: [
          ['Jewish State', '56% (~1/3 pop.)'],
          ['Arab State', '43% (~2/3 pop.)'],
          ['UN Zone', '1% (Jerusalem)'],
        ],
        keys: [
          ['sw-light', 'Proposed Jewish state (light grey)'],
          ['sw-hatch', 'Proposed Arab state (diagonal hatch)'],
          ['sw-dark', 'UN Corpus Separatum (dark grey)'],
        ],
        exam: 'Much of the proposed Jewish state’s 56% share was arid Negev desert, while Jaffa formed an Arab enclave inside the coastal plain.',
      },
      {
        uri: atlasUris.map1949,
        dateTag: 'Feb–July 1949 · Rhodes Armistices',
        title: '2. 1949 Armistice Lines (“Green Line”)',
        cap: 'Temporary military ceasefire lines signed separately with Egypt, Lebanon, Jordan, and Syria after the 1948–49 war — NOT permanent peace borders.',
        stats: [
          ['Israel Held', '≈78% of Mandate'],
          ['West Bank', '~21% (Jordan)'],
          ['Gaza Strip', '~1% (Egypt)'],
        ],
        keys: [
          ['sw-light', 'State of Israel (light grey)'],
          ['sw-hatch', 'Jordanian-held West Bank (hatch)'],
          ['sw-dark', 'Egyptian-administered Gaza (dark)'],
        ],
        exam: 'Over 700,000 Palestinians fled or were expelled (al-Nakba), while hundreds of thousands of Jewish refugees arrived from Europe and Arab states.',
      },
    ],
    footRule:
      '<b>EXAM GEOGRAPHY RULE (1947 vs 1949):</b> Never say the <b>1949 Green Line</b> was a &ldquo;final peace treaty border&rdquo;. Notice Jerusalem was <b>international</b> under UN Res 181, then <b>divided</b> in 1949 (West: Israel; East &amp; Old City: Jordan).',
  });
}

export function renderCmeAtlasPage2({ meta, atlasUris, pageNo, totalPages }) {
  return renderCmeAtlasSpreadPage({
    sideCls: 'recto',
    pageNo,
    totalPages,
    partLabel: '2 of 2 · 1967–1995',
    heading: 'Six-Day War (1967) & Oslo II Zones (1995)',
    lead: 'Track how <b>June 1967</b> redrew regional control — and why <b>Oslo II (Sept 1995)</b> left the West Bank divided into interim Areas A, B &amp; C.',
    maps: [
      {
        uri: atlasUris.map1967,
        dateTag: '5–10 June 1967 · Pre-Emptive Strikes',
        title: '3. Six-Day War & Occupied Territories',
        cap: 'Following UNEF withdrawal and the Straits of Tiran blockade (22 May), Israel struck Egyptian airfields on 5 June (07:45) and captured four territories in six days.',
        stats: [
          ['From Egypt', 'Sinai & Gaza'],
          ['From Jordan', 'W. Bank & E. Jlm'],
          ['From Syria', 'Golan Heights'],
        ],
        keys: [
          ['sw-light', 'Pre-1967 Israel (1949 Green Line)'],
          ['sw-hatch', 'Occupied June 1967 (diagonal hatch)'],
          ['sw-line', 'Air strikes (dashed) / advances (solid)'],
        ],
        exam: 'Sinai was returned to Egypt by 1982 (1979 Treaty of Washington). The Golan Heights and West Bank remained under Israeli control past 1995.',
      },
      {
        uri: atlasUris.map1995,
        dateTag: '28 September 1995 · Oslo II (Taba)',
        title: '4. Oslo II: Areas A, B & C',
        cap: 'Interim five-year arrangement dividing the West Bank after the 1993 Oslo I handshake and May 1994 Gaza–Jericho self-rule accord.',
        stats: [
          ['Area A (PA)', '18% (6 cities + Jericho)'],
          ['Area B (Shared)', '22% (rural villages)'],
          ['Area C (Israel)', '60% (roads & Jordan V.)'],
        ],
        keys: [
          ['sw-dark', 'Area A — full PA control (dark grey)'],
          ['sw-hatch2', 'Area B — shared security (hatch)'],
          ['sw-light', 'Area C — full Israeli control (light)'],
        ],
        exam: 'Hebron was excluded from the 1995 handover (split in 1997). Final-status issues — Jerusalem, borders, refugees, settlements, water — were deferred.',
      },
    ],
    footRule:
      '<b>EXAM GEOGRAPHY RULE (1967 vs 1995):</b> Never confuse <b>Sinai</b> (returned 1982) with the <b>Golan Heights</b> (Syrian plateau), and remember <b>Oslo II did NOT create an independent Palestinian state</b> &mdash; Area C stayed 60% under Israeli control.',
  });
}

export function renderCmeAtlasPage(args) {
  return renderCmeAtlasPage1(args);
}

export function renderCmeTreatiesPage({ meta, pageNo, totalPages }) {
  const treaties = [
    ['UN Res 181', 'Nov 1947', 'UN General Assembly partition plan: 56% Jewish state, 43% Arab state, international Jerusalem. Sparked civil war.'],
    ['UN Res 194', 'Dec 1948', 'Called for Palestinian refugees wishing to live in peace to return home or receive compensation; still cited on Right of Return.'],
    ['Rhodes Armistices', 'Feb–Jul 1949', 'Temporary military ceasefire lines (“Green Line”) between Israel and Egypt, Lebanon, Jordan & Syria — no peace treaty.'],
    ['UN Res 242', 'Nov 1967', '“Land for peace” framework. English omitted “the” before “territories”; French included “des” — sparking decades of dispute.'],
    ['UN Res 338', 'Oct 1973', 'Ceasefire ending the Yom Kippur War and urging urgent talks to implement Resolution 242.'],
    ['Camp David Accords', 'Sep 1978', 'Carter, Begin & Sadat frameworks: Sinai return for Egypt–Israel peace, plus vague autonomy talks for Palestinians.'],
    ['Treaty of Washington', 'Mar 1979', 'First peace treaty between Israel and an Arab state. Egypt regained Sinai by 1982; Egypt suspended from Arab League.'],
    ['Oslo I (DoP)', 'Sep 1993', 'Mutual PLO–Israel recognition and 5-year interim self-rule under the Palestinian National Authority (PNA).'],
    ['Israel–Jordan Treaty', 'Oct 1994', 'Second Israel–Arab peace treaty, signed by Yitzhak Rabin and King Hussein after Oslo opened diplomatic space.'],
    ['Oslo II (Taba)', 'Sep 1995', 'Divided West Bank into Areas A (18%), B (22%), and C (60%). Deferred final-status issues beyond 1995.'],
  ];

  const decoders = [
    ['UN Res 181 (1947)', 'Partition', 'Rejected by Arab states; basis for Israeli Declaration of Independence (14 May 1948).'],
    ['UN Res 194 (1948)', 'Refugees', 'Basis for Palestinian Right of Return claims; disputed over implementation & compensation.'],
    ['UN Res 242 (1967)', 'Land for Peace', '“from territories” (EN) vs “des territoires” (FR) — core legal deadlock after Six-Day War.'],
    ['UN Res 338 (1973)', 'Ceasefire', 'Directly linked ending the 1973 Yom Kippur War back to negotiating Res 242.'],
  ];

  return `
  <section class="page verso info-page cme-terms-page cme-treaties-full" data-page="${pageNo}" data-kind="cme-treaties">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; UN Resolutions &amp; Peace Agreements</div>
      <div class="mini-right">1947&ndash;1995 &middot; Paper 2P Reference</div>
    </header>

    <div class="htu-head" style="margin-bottom:3mm;">
      <h1>10 Essential UN Resolutions &amp; Peace Agreements</h1>
      <p>Quote exact resolution numbers, months, and core compromises in <b>Q1, Q2, and Q3</b> answers — examiners reward distinguishing <i>ceasefires</i> (1949) from <i>peace treaties</i> (1979, 1994) and <i>interim accords</i> (1993–95).</p>
    </div>

    <div class="cg-sec">
      <table class="cme-ref-tbl cme-treaty-spacious">
        <thead><tr><th style="width:23%;">Agreement</th><th style="width:14%;">Date</th><th>Key Terms &amp; Exam Significance</th></tr></thead>
        <tbody>
          ${treaties.map(([a, d, b]) => `<tr><td><b>${esc(a)}</b></td><td><b>${esc(d)}</b></td><td>${esc(b)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="cg-sec" style="margin-top:4mm;">
      <div class="sec-h">Don’t Mix Up the 4 UN Resolution Numbers <span>Common Paper 2P exam slip</span></div>
      <div class="cme-res-grid">
        ${decoders.map(([n, tag, txt]) => `<div class="cme-res-card"><div class="cme-res-top"><b>${esc(n)}</b><span>${esc(tag)}</span></div><p>${esc(txt)}</p></div>`).join('')}
      </div>
    </div>

    <div class="ex-check-strip" style="margin-top:auto;">
      <b>QUICK MEMORY CHECK:</b> Cover the Date column above and recite <b>181 &rarr; 194 &rarr; Rhodes &rarr; 242 &rarr; 338 &rarr; Camp David &rarr; Washington &rarr; Oslo I &rarr; Jordan Treaty &rarr; Oslo II</b> in order!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Aligned to Pearson Edexcel 1HI0/P5 &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmeBalancedTermsPage({ meta, pageNo, totalPages }) {
  const terms = [
    ['1948–49 War', 'War of Independence (survival against 5 Arab armies).', 'al-Nakba (“Catastrophe”: 700,000+ fled or expelled).', 'Use “1948–49 Arab-Israeli War” and explain BOTH terms clearly.'],
    ['Post-1967 Land', 'Often called “Disputed Territories” by post-1977 Likud govts.', 'Occupied Palestinian Territories under international law.', 'Use Edexcel’s “occupied territories” and note the legal dispute neutrally.'],
    ['West Bank', 'Religious Zionists use biblical “Judea and Samaria”.', 'West Bank & East Jerusalem (claimed for future state).', 'Use “West Bank / East Jerusalem”; quote “Judea & Samaria” only for Gush Emunim.'],
    ['1948 Militias', 'Haganah seen as defence; Irgun/Lehi forced British out.', 'All seen as violent colonial militias (e.g. Deir Yassin).', 'Name the exact group: Haganah, Irgun, or Lehi (“Stern Gang”).'],
    ['Armed Factions', 'Fedayeen, PFLP, Black September & Hamas = terrorism.', 'Often framed early PLO/Fatah as armed resistance.', 'Name actors directly; attribute “terrorist” & cite exact Edexcel P5 phrasing.'],
    ['Settlements', 'Security buffers (Allon Plan) or ancestral return.', 'Illegal colonies breaking West Bank land contiguity.', '“Israeli settlements — widely seen as illegal internationally, disputed by Israel.”'],
    ['First Intifada', 'Riots/unrest met with IDF “Iron Fist” policing.', 'Grassroots “shaking off” via strikes, boycotts & stones.', '“First Palestinian Intifada (1987–93)”, noting local UNLU & Hamas origins.'],
    ['Oslo II Areas', 'Staged security handover keeping Area C open.', 'Fragmented enclaves without stopping settlements.', 'Note interim PNA self-rule & deferred Jerusalem, borders, refugees, settlements.'],
  ];

  return `
  <section class="page recto info-page cme-terms-page cme-balance-full" data-page="${pageNo}" data-kind="cme-terms">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Balanced Exam Language Guide</div>
      <div class="mini-right">Education Act 1996 Impartial Standard</div>
    </header>

    <div class="htu-head" style="margin-bottom:3mm;">
      <h1>8 Contested Terms: Balanced GCSE Wording</h1>
      <p>Paper 2P rewards calm, precise historical phrasing. Explain <b>why</b> Israeli and Palestinian perspectives differ — never adopt partisan slogans or treat either population as a single group.</p>
    </div>

    <div class="cg-sec">
      <table class="cme-ref-tbl cme-term-tbl cme-term-spacious">
        <thead><tr><th style="width:15%;">Term</th><th style="width:26%;">Israeli / Zionist Framing</th><th style="width:27%;">Palestinian / Arab Framing</th><th>Neutral GCSE Wording</th></tr></thead>
        <tbody>
          ${terms.map(([t, i, p, n]) => `<tr><td><b>${esc(t)}</b></td><td>${esc(i)}</td><td>${esc(p)}</td><td>${esc(n)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="cme-impartial-box">
      <div class="cme-ib-h">3 Rules for Calm, Top-Band Analytical Writing</div>
      <div class="cme-ib-grid">
        <div><b>1. Name exact actors:</b> Write <i>&ldquo;the Irgun&rdquo;</i>, <i>&ldquo;Nasser&rsquo;s government&rdquo;</i>, <i>&ldquo;Likud&rdquo;</i>, <i>&ldquo;the PFLP&rdquo;</i>, or <i>&ldquo;Hamas&rdquo;</i> &mdash; never sweeping labels like &ldquo;all Israelis&rdquo; or &ldquo;all Arabs&rdquo;.</div>
        <div><b>2. Attribute labels:</b> Instead of taking sides yourself, write <i>&ldquo;Israel viewed&hellip; as a vital buffer&rdquo;</i> or <i>&ldquo;Palestinians saw&hellip; as a catastrophe (al-Nakba)&rdquo;</i>.</div>
        <div><b>3. Stay inside 1945&ndash;95:</b> All Edexcel Paper 2P answers end at <b>Oslo II (1995)</b> &mdash; never drift into post-1995 events or current news.</div>
      </div>
    </div>

    <div class="cme-upgrade-mini">
      <div class="cme-um-h">Loaded vs Balanced: Sample Sentence Upgrades (Top-Band AO2 Style)</div>
      <div class="cme-um-grid">
        <div class="cme-um-col"><b>Avoid One-Sided Wording</b>&ldquo;The UN unfairly gave Palestine away&rdquo; &mdash; or &mdash; &ldquo;Arab armies invaded to destroy peace for no reason.&rdquo;</div>
        <div class="cme-um-col"><b>Use Calm, Balanced Wording</b>&ldquo;Jewish leaders accepted UN Res 181 as a viable state after the Holocaust, whereas Arab leaders rejected giving 56% of the Mandate to one-third of the population.&rdquo;</div>
      </div>
    </div>

    <div class="ex-check-strip" style="margin-top:auto;">
      <b>STATUTORY IMPARTIALITY NOTE:</b> Aligned with Sections 406&ndash;407 of the Education Act 1996 &amp; DfE guidance (updated March 2025). Every viewpoint is presented factually, fairly, and without advocacy.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Aligned to Pearson Edexcel 1HI0/P5 &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmeTerminologyPage({ meta, pageNo, totalPages }) {
  const treaties = [
    ['UN Res 181', 'Nov 1947', 'UN General Assembly partition plan: 56% Jewish state, 43% Arab state, international Jerusalem. Sparked civil war.'],
    ['UN Res 194', 'Dec 1948', 'Called for Palestinian refugees wishing to live in peace to return home or receive compensation; still cited on Right of Return.'],
    ['Rhodes Armistices', 'Feb–Jul 1949', 'Temporary military ceasefire lines (“Green Line”) between Israel and Egypt, Lebanon, Jordan & Syria — no peace treaty.'],
    ['UN Res 242', 'Nov 1967', '“Land for peace” framework. English omitted “the” before “territories”; French included “des” — sparking decades of dispute.'],
    ['UN Res 338', 'Oct 1973', 'Ceasefire ending the Yom Kippur War and urging urgent talks to implement Resolution 242.'],
    ['Camp David Accords', 'Sep 1978', 'Carter, Begin & Sadat frameworks: Sinai return for Egypt–Israel peace, plus vague autonomy talks for Palestinians.'],
    ['Treaty of Washington', 'Mar 1979', 'First peace treaty between Israel and an Arab state. Egypt regained Sinai by 1982; Egypt suspended from Arab League.'],
    ['Oslo I (DoP)', 'Sep 1993', 'Mutual PLO–Israel recognition and 5-year interim self-rule under the Palestinian National Authority (PNA).'],
    ['Israel–Jordan Treaty', 'Oct 1994', 'Second Israel–Arab peace treaty, signed by Yitzhak Rabin and King Hussein after Oslo opened diplomatic space.'],
    ['Oslo II (Taba)', 'Sep 1995', 'Divided West Bank into Areas A (18%), B (22%), and C (60%). Deferred final-status issues beyond 1995.'],
  ];

  const terms = [
    ['1948–49 War', 'War of Independence (survival against 5 Arab armies).', 'al-Nakba (“Catastrophe”: 700,000+ fled or expelled).', 'Use “1948–49 Arab-Israeli War” and explain BOTH terms clearly.'],
    ['Post-1967 Land', 'Often called “Disputed Territories” by post-1977 Likud govts.', 'Occupied Palestinian Territories under international law.', 'Use Edexcel’s “occupied territories” and note the legal dispute neutrally.'],
    ['West Bank', 'Religious Zionists use biblical “Judea and Samaria”.', 'West Bank & East Jerusalem (claimed for future state).', 'Use “West Bank / East Jerusalem”; quote “Judea & Samaria” only for Gush Emunim.'],
    ['1948 Militias', 'Haganah seen as defence; Irgun/Lehi forced British out.', 'All seen as violent colonial militias (e.g. Deir Yassin).', 'Name the exact group: Haganah, Irgun, or Lehi (“Stern Gang”).'],
    ['Armed Factions', 'Fedayeen, PFLP, Black September & Hamas = terrorism.', 'Often framed early PLO/Fatah as armed resistance.', 'Name actors directly; attribute “terrorist” & cite exact Edexcel P5 phrasing.'],
    ['Settlements', 'Security buffers (Allon Plan) or ancestral return.', 'Illegal colonies breaking West Bank land contiguity.', '“Israeli settlements — widely seen as illegal internationally, disputed by Israel.”'],
    ['First Intifada', 'Riots/unrest met with IDF “Iron Fist” policing.', 'Grassroots “shaking off” via strikes, boycotts & stones.', '“First Palestinian Intifada (1987–93)”, noting local UNLU & Hamas origins.'],
    ['Oslo II Areas', 'Staged security handover keeping Area C open.', 'Fragmented enclaves without stopping settlements.', 'Note interim PNA self-rule & deferred Jerusalem, borders, refugees, settlements.'],
  ];

  return `
  <section class="page recto info-page cme-terms-page" data-page="${pageNo}" data-kind="cme-terms">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Resolutions, Treaties &amp; Balanced Language</div>
      <div class="mini-right">Education Act 1996 Impartial Standard</div>
    </header>

    <div class="cg-sec">
      <div class="sec-h">10 Essential UN Resolutions &amp; Agreements <span>Quote exact numbers &amp; dates in Paper 2P</span></div>
      <table class="cme-ref-tbl">
        <thead><tr><th style="width:23%;">Agreement</th><th style="width:14%;">Date</th><th>Key Terms &amp; Exam Significance</th></tr></thead>
        <tbody>
          ${treaties.map(([a, d, b]) => `<tr><td><b>${esc(a)}</b></td><td><b>${esc(d)}</b></td><td>${esc(b)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="cg-sec" style="margin-top:3.2mm;">
      <div class="sec-h">8 Contested Terms: Balanced Exam Wording <span>Never take sides &mdash; explain why views differ</span></div>
      <table class="cme-ref-tbl cme-term-tbl">
        <thead><tr><th style="width:15%;">Term</th><th style="width:26%;">Israeli / Zionist Framing</th><th style="width:27%;">Palestinian / Arab Framing</th><th>Neutral GCSE Wording</th></tr></thead>
        <tbody>
          ${terms.map(([t, i, p, n]) => `<tr><td><b>${esc(t)}</b></td><td>${esc(i)}</td><td>${esc(p)}</td><td>${esc(n)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="ex-check-strip" style="margin-top:auto;">
      <b>PRECISION TIP FOR TOP BANDS:</b> Separate <b>people from governments or armed factions</b>. Always write the exact actor &mdash; e.g. <i>&ldquo;the Irgun&rdquo;</i>, <i>&ldquo;Nasser&rsquo;s government&rdquo;</i>, <i>&ldquo;Likud&rdquo;</i>, <i>&ldquo;the PFLP&rdquo;</i>, or <i>&ldquo;Hamas&rdquo;</i> &mdash; never sweeping labels like &ldquo;all Israelis&rdquo; or &ldquo;all Arabs&rdquo;.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Aligned to Pearson Edexcel 1HI0/P5 &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// PAPER 2 PERIOD STUDY EXAM TECHNIQUE (p. 56) & CAPS/GLOSSARY (p. 57)
// =========================================================================

export function renderCmeExamTechniquePage({ meta, pageNo, totalPages }) {
  const cards = [
    {
      qNum: 'Q1(a) & Q1(b)',
      sec: 'Two Separate Consequences (4 + 4 marks)',
      marks: '8 marks · 12 mins',
      stem: '1(a) Explain one consequence of [Event A] · 1(b) Explain one consequence of [Event B]',
      steps: [
        'Updated 2025/2026+ format: Q1 is now split into two distinct 4-mark consequence questions (6 mins each).',
        'Strictly focus on what happened AFTER and AS A RESULT of the event — zero causes from before it!',
        'Hit ~55–70 words each: name 1 clear consequence + explicit link (“This meant…” / “As a result…”) + 2 exact facts.',
      ],
    },
    {
      qNum: 'Q2',
      sec: 'Analytical Narrative Account',
      marks: '8 marks · 16 mins',
      stem: 'Write a narrative account analysing the key events of… (2 bullet points)',
      steps: [
        'Write 3–4 chronological phases from beginning to turning point to outcome (~210–275 words total).',
        '2025/2026+ update: the old hard Level 2 stimulus cap is gone, BUT Level 3 (6–8m) STILL requires 3+ distinct aspects of content.',
        'Link EVERY step causally (“This triggered…”, “Consequently…”, “The final straw was…”). Never write as a diary!',
      ],
    },
    {
      qNum: 'Q3',
      sec: 'Importance of Two Events (Pick 2 of 3)',
      marks: '16 marks (2 × 8m) · 27 mins',
      stem: 'Explain the importance of X for Y. (Choose TWO of three bullet choices)',
      steps: [
        'Tick your TWO strongest bullet choices clearly before starting — NEVER attempt all three (you only waste time).',
        'Each 8-mark answer needs ~190–235 words: 2–3 tight analytical paragraphs explaining WHAT DIFFERENCE X made for Y.',
        'Do NOT retell X as a Q2 story! End EVERY paragraph with an explicit link back to the second half of the question (Y).',
      ],
    },
  ];

  return `
  <section class="page verso info-page exam-page cme-exam-tech" data-page="${pageNo}" data-kind="exam-technique">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2P Exam Technique Cheat Sheet</div>
      <div class="mini-right">1HI0/P5 &middot; 2025/2026+ Format</div>
    </header>

    <div class="ex-banner">
      <div>
        <h1>Paper 2 Period Study: Conflict in the Middle East, 1945&ndash;95</h1>
        <p>Aligned to Pearson Edexcel GCSE (9&ndash;1) History, Option P5 (2025/2026+) &middot; <b>32 Marks &middot; 55 Minutes</b> (inside extended 1 hr 50 mins Paper 2 total with British Depth Study) &middot; <b>20% of GCSE</b></p>
      </div>
    </div>

    <div class="ex-timing-strip">
      <div class="ex-tbox"><b>Q1(a) &amp; Q1(b) &middot; Split</b><span>2 separate 4m parts<br><b>8 marks &middot; 12 mins</b></span></div>
      <div class="ex-tbox"><b>Q2 &middot; Narrative Account</b><span>3&ndash;4 linked stages in order<br><b>8 marks &middot; 16 mins</b></span></div>
      <div class="ex-tbox"><b>Q3 &middot; Two of Three Choices</b><span>2 &times; 8m &ldquo;importance for Y&rdquo;<br><b>16 marks &middot; 27 mins</b></span></div>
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
      <b>COMBINED PAPER 2 TIMING UPDATE (2025/2026+):</b> Edexcel extended Paper 2 from 1h 45m to <b>1 hr 50 mins</b> (Booklet P Period Study + Booklet B British Depth Study). Set a strict mental alarm at <b>55 minutes</b> so you do not steal time from your British Depth Study 16-mark essay. Remember: there are <b>NO primary sources</b> and <b>NO +4 SPaG marks</b> on Option P5!
    </div>

    <div class="cme-ao-mini">
      <div class="sec-h">Paper 2P Question Formula At A Glance <span>Copy this plan onto your exam paper margin</span></div>
      <div class="cme-ao-grid">
        <div><b>Q1(a)/(b) Formula (4m + 4m):</b><br>Consequence &rarr; Exact fact/date &rarr; <i>&ldquo;This meant that&hellip;&rdquo;</i></div>
        <div><b>Q2 Formula (8m):</b><br>Start &rarr; <i>&ldquo;This led to&hellip;&rdquo;</i> &rarr; Turn &rarr; <i>&ldquo;As a result&hellip;&rdquo;</i> &rarr; Outcome</div>
        <div><b>Q3 Formula (8m &times; 2):</b><br>Factor 1 tied to Y + Link to Y &middot; Factor 2 tied to Y + Link to Y</div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmeCapsGlossaryPage({ meta, pageNo, totalPages }) {
  const traps = [
    ['1. Writing Causes Instead of Consequences on Q1', 'Explaining why a war started earns 0 on a consequence question. Focus strictly on what happened AFTER the named event.'],
    ['2. Overlapping or Mixing Causes Across Q1(a) & Q1(b)', 'On split Q1(a) & Q1(b) (or paired prompts), keep each answer strictly tied to its own post-event result with zero repeated facts.'],
    ['3. Listing Events Without Causal Links on Q2', '“Then… next… after that…” stalls at Level 2 (3–5/8). Use “this provoked”, “consequently”, and “as a result” to prove WHY each step triggered the next.'],
    ['4. Missing a 3rd Aspect of Content on Q2', 'Even after the 2025 cap update, Level 3 (6–8/8) strictly requires 3+ distinct aspects of content. Add a genuine 3rd event from your own knowledge inside the date window.'],
    ['5. Turning Q3 Into a Chronological Story', 'Retelling what happened during Camp David or Oslo without answering “importance for Y” stalls in Level 2. End every paragraph naming Y directly.'],
    ['6. Answering All Three Choices on Q3', 'You only earn marks for TWO of the three options. Trying all three wastes 10–12 minutes needed for your British Depth Study essay.'],
    ['7. Drifting Outside 1945–1995 Dates', 'Never reference events after November 1995 (like Second Intifada or post-2000 conflicts) in Q1, Q2, or Q3. Examiners award zero credit outside the syllabus.'],
    ['8. Using Partisan Labels or Generalisations', 'Sweeping moralising (“all Arabs…” / “all Israelis…”) loses analytical precision. Name the exact government, army, treaty, or faction calmly and neutrally.'],
  ];

  const glossary = [
    ['Consequence', 'A result or change that happened AFTER and BECAUSE of an event — never a background cause.'],
    ['Narrative Account', 'A chronological story linking 3–4 phases from start to outcome through clear cause-and-effect wording.'],
    ['Turning Point', 'A decisive moment inside a sequence that redirected events down a sharply different path.'],
    ['Importance (for Y)', 'What difference event X made specifically to the second half of the question (Y) — not general fame.'],
    ['Analytical Link', 'Explicit connective phrasing (“this meant”, “therefore”, “as a result”) joining a fact straight back to the prompt.'],
    ['Stimulus Bullets', 'Optional Q2 hints to jog memory. You never have to use them, and top answers always add 1+ own aspect.'],
    ['Chronological Window', 'The exact start and end years printed in a question stem (e.g. 1945–48). Stay strictly inside it.'],
    ['Short- vs Long-Term', 'Immediate shock or ceasefire right after an event vs lasting shifts unfolding over later decades.'],
    ['Superpower Leverage', 'Military aid, UN vetoes, oil politics, or peace mediation used by the USA or USSR to steer regional rivals.'],
    ['Dual Perspective', 'Recognising how Israeli, Palestinian, and Arab state actors often experienced the same event very differently.'],
  ];

  return `
  <section class="page recto info-page caps-page cme-caps-page" data-page="${pageNo}" data-kind="caps-glossary">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mark Caps &amp; Command-Word Glossary</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="cg-sec">
      <div class="sec-h">Top 8 Paper 2P Examiner Traps That Cap Marks <span>Avoid these to protect Grades 7–9</span></div>
      <div class="cg-traps">
        ${traps.map(([h, b]) => `<div class="cg-trap"><div class="cg-trap-h">${esc(h)}</div><p>${esc(b)}</p></div>`).join('')}
      </div>
    </div>

    <div class="cg-sec" style="margin-top:4mm;">
      <div class="sec-h">10-Term Exam Command-Word Glossary <span>Plain-English meanings for exam day</span></div>
      <table class="cg-glos">
        <tbody>
          ${glossary.map(([term, def]) => `<tr><td class="cg-term">${esc(term)}</td><td class="cg-def">${def}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="ex-check-strip cme-caps-clock">
      <b>2025/2026+ PAPER 2P CLOCK:</b> <b>55 mins total</b> (of 1 hr 50 mins combined Paper 2) = <b>Q1(a) &amp; Q1(b): 12 mins</b> (6 + 6) &middot; <b>Q2 Narrative: 16 mins</b> &middot; <b>Q3 (2 of 3 choices): 27 mins</b> (13.5 + 13.5) &middot; <b>Zero sources &middot; Zero SPaG</b>.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// 4-PAGE ANNOTATED GRADE 9 WORKED MODEL ANSWERS (pp. 58–61)
// Calibrated strictly to examiner_memory_bank.json (zero parens, zero AI sheen)
// =========================================================================

export function renderCmeModelsPage1({ meta, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill cme-tight-foot" data-page="${pageNo}" data-kind="models-q1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (1 of 4)</div>
      <div class="mini-right">Q1(a) &amp; Q1(b) &middot; Consequences (8m)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.4mm;">
      <h1>Worked Model Q1: Split Consequences (8 marks = 4 + 4m)</h1>
      <p>Notice how concise real 4/4 Year 11 answers are: roughly <b>55&ndash;70 words each</b>, testing <b>two completely different events</b> and strictly what changed <i>after</i> each war.</p>
    </div>

    <div class="md-stem md-stem-lg" style="margin-bottom:3mm;"><b>Question 1(a):</b> Explain one consequence of <b>the Arab-Israeli War of 1948&ndash;49</b>. <b>[4]</b> &nbsp; <b>1(b):</b> Explain one consequence of <b>the Six-Day War (1967)</b>. <b>[4]</b> <span>[8 marks &middot; 12 mins]</span></div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (a)</span><span class="md-btitle">1948&ndash;49 War &mdash; Palestinian Refugee Crisis (al-Nakba)</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One consequence of the 1948&ndash;49 Arab-Israeli War was the mass displacement of Palestinian Arabs, known as al-Nakba or the catastrophe. Between 700,000 and 750,000 Palestinians fled or were expelled during the fighting, settling into crowded camps across Gaza, the West Bank, Jordan, Syria, and Lebanon. Because Israel barred them from returning and the UN set up UNRWA in 1949, this created a permanent refugee crisis that drove future conflict for decades.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Balanced human consequence:</b> Neutral phrasing &ldquo;fled or were expelled&rdquo;, exact 700,000&ndash;750,000 scale, UNRWA 1949, and lasting impact link.</li>
        </ul>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (b)</span><span class="md-btitle">Six-Day War (1967) &mdash; Occupied Territories &amp; UN Res 242</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One consequence of the Six-Day War of June 1967 was that Israel captured vast territories from neighbouring Arab states. In six days Israel seized the Sinai Peninsula, Gaza Strip, West Bank, East Jerusalem, and Golan Heights, placing over one million Palestinians under Israeli military rule and displacing roughly 300,000 more refugees. This led to UN Security Council Resolution 242 and early Israeli settlements, making future peace negotiations far more difficult.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Exact post-June 1967 outcome:</b> Lists all 5 captured areas, over 1 million under military rule, ~300,000 displaced, UN Res 242, and clear aftermath link.</li>
        </ul>
      </div>
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">QUICK DIAGNOSTIC: WHY A MID-TIER ANSWER DROPS TO 2/4</div>
      <table class="md-diag-tbl">
        <thead><tr><th style="width:46%;">Mid-Tier (2/4)</th><th style="width:54%;">Top-Tier (4/4)</th></tr></thead>
        <tbody>
          <tr><td>&ldquo;After 1948 lots of Palestinians left their homes and after 1967 Israel captured land from Arab countries.&rdquo;</td><td>Adds <b>exact figures &amp; treaties</b> (700,000&ndash;750,000, UNRWA 1949; all 5 1967 territories, ~300,000 displaced, UN Res 242), zero causes, clear aftermath links.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="cme-upgrade-box">
      <div class="cme-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: AVOIDING THE &ldquo;CAUSES OR WRONG WAR&rdquo; TRAP</div>
      <div class="cme-up-weak">&ldquo;War broke out in May 1948 after the Irgun bombed the King David Hotel and Israel captured the Golan Heights and Sinai Peninsula in 1949.&rdquo;</div>
      <ul>
        <li><b>Why this scores 0/4 on Q1:</b> Blends a <b>cause before 1948</b> with <b>1967 territories wrongly placed in 1949</b> &mdash; examiners penalise war conflation immediately.</li>
        <li><b>The 4/4 fix (above):</b> Keep wars cleanly separated: <b>1948&ndash;49 = 700,000&ndash;750,000 refugees &amp; UNRWA 1949</b>; <b>June 1967 = Sinai, Gaza, West Bank, East Jerusalem &amp; Golan Heights + Res 242</b>.</li>
      </ul>
    </div>

    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Never mix 1948&ndash;49 with 1967 territories &mdash; Sinai, Golan Heights, West Bank, Gaza &amp; East Jerusalem were captured in <b>June 1967</b>, not 1949!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmeModelsPage2({ meta, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill cme-tight-foot" data-page="${pageNo}" data-kind="models-q2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (2 of 4)</div>
      <div class="mini-right">Q2 &middot; Analytical Narrative (8m)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Worked Model Q2: Analytical Narrative Account (8 marks)</h1>
      <p>Full 8/8 Level 3 script (~245 words): <b>3 distinct chronological phases</b>, <b>3+ aspects of content</b>, and unmistakable cause-and-effect wording moving smoothly from July 1956 to 1958.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q2</span><span class="md-btitle">Linking Cause &amp; Effect Chronologically</span></div>
      <span class="ex-marks">8 / 8 marks &middot; 16 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2mm;">Write a narrative account analysing the key events of the <b>Suez Crisis, 1956&ndash;57</b>. <span>[8 marks]</span></div>
    <div class="md-stim md-stim-lg" style="margin-bottom:2.8mm;">You may use the following in your answer: &bull; Nasser&rsquo;s nationalisation of the Suez Canal &bull; The secret S&egrave;vres agreement &mdash; <i>You must also use information of your own.</i></div>

    <div class="md-answer md-answer-p67 cme-answer-tall">
      <p><span class="md-tag-inline">1 &middot; TRIGGER</span> The crisis began in July 1956 when Egyptian President Gamal Abdel Nasser nationalised the Suez Canal Company to fund the Aswan High Dam after the USA and Britain withdrew their loans. This bold step challenged British and French imperial control over a vital oil waterway and angered Israel, which already faced cross-border fedayeen raids from Gaza and blocked access to the Straits of Tiran.</p>
      <p><span class="md-tag-inline">2 &middot; TURNING POINT</span> As a result of Nasser&rsquo;s move, Britain, France, and Israel signed the secret S&egrave;vres Protocol in October 1956. Under this deal, Israeli troops invaded Sinai on 29 October to threaten the canal, giving Britain and France a pre-arranged excuse to demand a ceasefire and land paratroopers at Port Said in early November. This turned a regional dispute into a full international crisis.</p>
      <p><span class="md-tag-inline">3 &middot; OUTCOME</span> However, the invasion backfired immediately because both superpowers condemned it at the United Nations. US President Eisenhower threatened to block loans supporting the British pound, while the Soviet Union warned of military intervention. Forced to accept a ceasefire, Britain and France withdrew by December 1956, Israel pulled out of Sinai by March 1957 as UNEF peacekeepers arrived, and Anthony Eden resigned. Consequently, British imperial power collapsed while Nasser emerged as a hero of Arab nationalism, helping inspire Egypt and Syria to form the United Arab Republic in 1958.</p>
    </div>

    <div class="cme-plan-bar">
      <div class="cme-pb-h">3-PHASE EXAM PLAN (SUEZ 1956&ndash;57 &mdash; 2 MINS BEFORE WRITING)</div>
      <div class="cme-pb-grid">
        <div><b>1. Trigger (Jul 1956):</b> Aswan loan pulled &rarr; Nasser nationalises Suez Canal.</div>
        <div><b>2. Turning Point (Oct&ndash;Nov):</b> Secret S&egrave;vres Protocol &rarr; Sinai invasion &amp; Port Said.</div>
        <div><b>3. Outcome (1956&ndash;58):</b> Eisenhower/UN pressure &rarr; UNEF, Eden resigns &amp; UAR 1958.</div>
      </div>
    </div>

    <div class="cme-upgrade-box">
      <div class="cme-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: FLAT &ldquo;AND THEN&hellip;&rdquo; LIST VS ANALYTICAL NARRATIVE</div>
      <div class="cme-up-weak">&ldquo;Nasser took the Suez Canal in 1956. Then Israel attacked Egypt and Britain and France joined in. After that America told them to stop so they went home.&rdquo;</div>
      <ul>
        <li><b>Why this caps at Level 1&ndash;2 (3/8):</b> Weak sequencing (&ldquo;Then&rdquo;, &ldquo;After that&rdquo;), skips Aswan loans, secret S&egrave;vres collusion, UNEF, Eden, and UAR 1958.</li>
        <li><b>The 8/8 fix (above):</b> Connects <b>Aswan &rarr; S&egrave;vres &rarr; Port Said &rarr; Eisenhower/USSR pressure &rarr; UNEF &amp; UAR 1958</b> with explicit causal links throughout.</li>
      </ul>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 8/8 (LEVEL 3)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. 3+ Aspects Covered:</b> Aswan loan pull + nationalisation, secret S&egrave;vres collusion + invasion, AND own-knowledge US pressure + UNEF + UAR 1958.</div>
        <div><b>2. Clear Causal Connectives:</b> &ldquo;As a result of&rdquo;, &ldquo;This turned&rdquo;, &ldquo;However&hellip; backfired because&rdquo;, &ldquo;Forced to accept&rdquo;, &ldquo;Consequently&rdquo;.</div>
        <div><b>3. Strictly Inside Date Window:</b> Flows chronologically from July 1956 through March 1957 withdrawal (brief 1958 aftermath link).</div>
        <div><b>4. Balanced Framing:</b> Explains Egyptian sovereignty motives alongside British oil concerns and Israeli shipping/border fears.</div>
      </div>
    </div>
    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Jumping straight from &ldquo;Nasser took the canal&rdquo; to &ldquo;Eisenhower forced Britain out&rdquo; while skipping S&egrave;vres or UNEF breaks the causal chain and caps you at <b>Level 2 (4&ndash;5/8)</b>.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmeModelsPage3({ meta, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill cme-tight-foot" data-page="${pageNo}" data-kind="models-q3a">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (3 of 4)</div>
      <div class="mini-right">Q3 Example A &middot; Importance (8m)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Worked Model Q3(A): Importance of X for Y (8 marks)</h1>
      <p>Full 8/8 Level 3 answer (~210 words). Notice the rule: <b>every paragraph ends by answering WHAT DIFFERENCE the oil crisis made for superpower involvement</b> &mdash; never drift into storytelling!</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q3 (A)</span><span class="md-btitle">Linking Event X Directly Back to Focus Y</span></div>
      <span class="ex-marks">8 / 8 marks &middot; 13.5 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2.8mm;">Explain the importance of <b>the oil crisis of 1973&ndash;74</b> for <b>superpower involvement in the Middle East</b>. <span>[8 marks]</span></div>

    <div class="md-answer md-answer-p67 cme-answer-tall">
      <p><span class="md-tag-inline">POINT 1 &middot; US SHIFT</span> The 1973&ndash;74 oil crisis was vital because it forced the United States to treat Middle East diplomacy as an urgent domestic priority. After OPEC Arab producers cut output and imposed an embargo on Western states backing Israel in the Yom Kippur War, oil prices quadrupled and petrol queues damaged American and European economies. Therefore, US Secretary of State Henry Kissinger could no longer leave the conflict frozen after the 1967 war. He launched relentless shuttle diplomacy between Jerusalem, Cairo, and Damascus in 1974 and 1975, brokering Sinai I and Sinai II to stabilise supplies and reassure allies. This meant US involvement shifted from mainly arming Israel to actively leading regional peace talks.</p>
      <p><span class="md-tag-inline">POINT 2 &middot; USSR DECLINE</span> The oil crisis also transformed superpower rivalry by helping Washington sideline the Soviet Union. Because Arab states needed economic stability and Israeli withdrawal while only the USA had influence over Israel, Egyptian President Anwar Sadat looked to Kissinger rather than Moscow for results after 1973. Although the USSR had rushed arms to Arab allies during the war and pushed a nuclear alert scare, it lacked diplomatic leverage over Jerusalem. Consequently, the crisis mattered deeply for superpower involvement because it established American diplomatic leadership and sharply weakened Soviet influence across Egypt and the wider region.</p>
    </div>

    <div class="cme-plan-bar">
      <div class="cme-pb-h">2-SHIFT EXAM PLAN (FOCUS ON Y: SUPERPOWER INVOLVEMENT)</div>
      <div class="cme-pb-grid">
        <div><b>Shift 1 (US Urgency):</b> OPEC cut &amp; 4&times; oil prices &rarr; Kissinger shuttle talks &amp; Sinai I/II.</div>
        <div><b>Shift 2 (USSR Decline):</b> Only USA held leverage over Israel &rarr; Sadat turned away from Moscow.</div>
        <div><b>Link Back to Y:</b> Replaced arms-only backing with active US diplomatic leadership.</div>
      </div>
    </div>

    <div class="cme-upgrade-box">
      <div class="cme-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: STOP RETELLING 1973 BATTLES ON AN OIL-CRISIS Q3!</div>
      <div class="cme-up-weak">&ldquo;In October 1973 Egypt crossed the Suez Canal using water cannons to break the Bar-Lev Line while Syria attacked the Golan Heights. America flew weapons to Israel and petrol became expensive in the West.&rdquo;</div>
      <ul>
        <li><b>Why this caps at Level 1&ndash;2 (2&ndash;4/8):</b> Spends almost every word retelling Yom Kippur battles instead of explaining how the <b>oil crisis</b> changed <b>superpower involvement</b>.</li>
        <li><b>The 8/8 fix (above):</b> Cuts battle logistics completely and proves how OPEC&rsquo;s embargo drove <b>Kissinger&rsquo;s shuttle diplomacy, Sinai I &amp; II, and Soviet diplomatic decline</b>.</li>
      </ul>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 8/8 (LEVEL 3)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Two Distinct Analytical Themes:</b> US economic urgency leading to mediation + Soviet loss of diplomatic leverage.</div>
        <div><b>2. Exact End-of-Paragraph Links:</b> Both paragraphs close explicitly naming &ldquo;superpower involvement&rdquo; and what shifted.</div>
        <div><b>3. Precise Specifics:</b> OPEC embargo, quadrupled oil prices, Kissinger shuttle diplomacy, Sinai I &amp; II (1974&ndash;75), nuclear alert.</div>
        <div><b>4. Zero Chronological Bloat:</b> Cuts battle details of the 1973 war and stays tightly locked onto the oil crisis.</div>
      </div>
    </div>
    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Spending half your page describing the Bar Lev Line or Golan tank battles wastes time on the wrong topic and caps you at <b>Level 1&ndash;2 (2&ndash;4/8)</b>.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmeModelsPage4({ meta, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill cme-tight-foot" data-page="${pageNo}" data-kind="models-q3b">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (4 of 4)</div>
      <div class="mini-right">Q3 Example B &middot; Importance (8m)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Worked Model Q3(B): Importance of X for Y (8 marks)</h1>
      <p>Full 8/8 Level 3 answer (~215 words) showing how to explain <b>both breakthrough AND limits</b> calmly and neutrally while staying 100% locked onto &ldquo;attempts to resolve the conflict&rdquo;.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q3 (B)</span><span class="md-btitle">Analytical Significance + Balanced Limits</span></div>
      <span class="ex-marks">8 / 8 marks &middot; 13.5 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2.8mm;">Explain the importance of <b>Arafat&rsquo;s speech to the UN in December 1988</b> for <b>attempts to resolve the conflict</b>. <span>[8 marks]</span></div>

    <div class="md-answer md-answer-p67 cme-answer-tall">
      <p><span class="md-tag-inline">POINT 1 &middot; US TALKS UNLOCKED</span> Arafat&rsquo;s December 1988 speech in Geneva was crucial because it removed the main diplomatic barrier blocking formal US talks with Palestinian leaders. Following months of international sympathy stirred by the First Intifada, Arafat publicly recognised Israel&rsquo;s right to exist, accepted UN Security Council Resolutions 242 and 338, and stated his renunciation of terrorism. For over a decade, Washington had refused to speak directly to the PLO until these exact tests were met. Within hours, President Reagan authorised an official dialogue with the PLO through US diplomats in Tunis. This meant attempts to resolve the conflict could finally include the main representative of the Palestinian people rather than relying on neighbouring Arab states alone.</p>
      <p><span class="md-tag-inline">POINT 2 &middot; TWO-STATE PATH &amp; LIMITS</span> The speech also shifted diplomacy toward a two-state framework, even though real progress remained uneven. By moving beyond earlier rejection of Israel, Arafat built credibility with Western governments and strengthened pressure on Israeli leaders to consider eventual negotiations, helping prepare the path toward Madrid in 1991 and the secret Oslo channel in 1993. However, Israeli Prime Minister Yitzhak Shamir dismissed the speech as a tactic, while Hamas rejected compromise completely. Overall, the 1988 speech mattered greatly for attempts to resolve the conflict because it opened official diplomacy, despite fierce resistance delaying direct agreements for five years.</p>
    </div>

    <div class="cme-plan-bar">
      <div class="cme-pb-h">2-SHIFT EXAM PLAN (FOCUS ON Y: ATTEMPTS TO RESOLVE THE CONFLICT)</div>
      <div class="cme-pb-grid">
        <div><b>Shift 1 (Barrier Removed):</b> Res 242/338 + renounced terror &rarr; Reagan opened US&ndash;PLO talks.</div>
        <div><b>Shift 2 (Two-State Path &amp; Limits):</b> Madrid 1991 &amp; Oslo 1993 vs Shamir/Hamas resistance.</div>
        <div><b>Link Back to Y:</b> Brought Palestinians directly into talks, though deals waited five years.</div>
      </div>
    </div>

    <div class="cme-upgrade-box">
      <div class="cme-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: DON&rsquo;T MIX UP 1974 NEW YORK WITH 1988 GENEVA!</div>
      <div class="cme-up-weak">&ldquo;In 1988 Arafat spoke at the UN in New York holding an olive branch and a gun. After that Israel immediately signed peace with him and gave Palestinians their own independent country.&rdquo;</div>
      <ul>
        <li><b>Why this caps at Level 1&ndash;2 (2&ndash;4/8):</b> Confuses Arafat&rsquo;s <b>1974 New York</b> speech with <b>1988 Geneva</b>, and wrongly claims instant peace or statehood.</li>
        <li><b>The 8/8 fix (above):</b> Locks onto <b>Dec 1988 Geneva, Res 242/338, renunciation of terrorism, Reagan&rsquo;s Tunis talks</b>, and balanced limits from <b>Shamir and Hamas</b>.</li>
      </ul>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 8/8 (LEVEL 3)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Exact Edexcel Spec Wording:</b> Uses &ldquo;renunciation of terrorism&rdquo; accurately in its December 1988 UN Geneva context.</div>
        <div><b>2. Balanced Multi-Perspective Analysis:</b> Includes PLO diplomacy, Reagan&rsquo;s Tunis opening, Shamir&rsquo;s scepticism, and Hamas rejection.</div>
        <div><b>3. Tight &ldquo;for Y&rdquo; Anchor:</b> Explains direct change to &ldquo;attempts to resolve the conflict&rdquo; rather than retelling Arafat&rsquo;s biography.</div>
        <div><b>4. Plain Year 11 Timed Prose:</b> Zero parentheses, zero AI-thesaurus bloat, natural paragraph rhythm.</div>
      </div>
    </div>
    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Mixing up Arafat&rsquo;s <b>1974</b> New York &ldquo;olive branch and gun&rdquo; speech with his <b>1988</b> Geneva renunciation speech loses factual accuracy fast!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// HELPER: REUSABLE PAPER 2P PROMPT SHEET & 8-PAGE RULED WRITING BOOKLET
// =========================================================================

function renderPaper2PPromptSheet({ label, subTitle, focusNote, q1a, q1b, q2Stem, q2Stim1, q2Stim2, q3Opts, writeRange, modelsRange, selfMarkP, nextP, pageNo, totalPages }) {
  return `
  <section class="page verso info-page practice-page cme-prompt-page" data-page="${pageNo}" data-kind="practice-secA">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)}</div>
      <div class="mini-right">1HI0/P5-Style &middot; 32 Marks</div>
    </header>

    <div class="pr-banner">
      <div class="pr-b-left">
        <div class="pr-kicker">${esc(label.toUpperCase())} &middot; OPTION P5 (1HI0/P5)</div>
        <h1>${esc(subTitle)}</h1>
        <p>${esc(focusNote)} Write directly on the <b>Ruled Writing Pages (pp. ${writeRange})</b> before checking Grade 9 answers on pp. ${modelsRange}.</p>
      </div>
      <div class="pr-b-stats">
        <b>32 Marks</b>
        <span>55 mins</span>
        <span>2026+ Format</span>
      </div>
    </div>

    <div class="pr-sec-bar">
      <span>PERIOD STUDY &middot; Answer Q1(a), Q1(b), Q2, and TWO of the three options in Q3</span>
      <span>No Sources &middot; No SPaG</span>
    </div>

    <div class="pr-q-list" style="gap:3.2mm;margin-top:2.6mm;">
      <div class="pr-q-card pr-secB-card">
        <div class="pr-q-row">
          <span class="pr-qnum">1</span>
          <span class="pr-qtxt"><b>(a)</b> ${esc(q1a)} <b>[4]</b><br><b>(b)</b> ${esc(q1b)} <b>[4]</b></span>
          <span class="pr-qmk">[8]</span>
        </div>
        <div class="pr-q-total">(Total for Question 1 = 8 marks &middot; 4 + 4m &middot; Recommended: 12 mins &mdash; consequences AFTER the event only)</div>
      </div>

      <div class="pr-q-card pr-secB-card">
        <div class="pr-q-row">
          <span class="pr-qnum">2</span>
          <span class="pr-qtxt">${esc(q2Stem)}</span>
          <span class="pr-qmk">[8]</span>
        </div>
        <div class="pr-stim-box">
          <div class="pr-stim-h">You may use the following in your answer:</div>
          <ul>
            <li>${esc(q2Stim1)}</li>
            <li>${esc(q2Stim2)}</li>
          </ul>
          <div class="pr-stim-f">You <b>must</b> also use information of your own.</div>
        </div>
        <div class="pr-q-total">(Total for Question 2 = 8 marks &middot; Recommended: 16 mins &mdash; 3&ndash;4 linked phases, 3+ aspects for Level 3)</div>
      </div>

      <div class="pr-q-card pr-secB-card">
        <div class="pr-q-row">
          <span class="pr-qnum">3</span>
          <span class="pr-qtxt"><b>Explain TWO of the following</b> (tick the two options you choose):</span>
          <span class="pr-qmk">[16]</span>
        </div>
        <div class="cme-q3-opts">
          ${q3Opts.map((o) => `<div class="cme-q3-opt"><span class="chk-sq"></span><span>${esc(o)} <b>[8 marks]</b></span></div>`).join('')}
        </div>
        <div class="pr-q-total">(Total for Question 3 = 16 marks &middot; 2 &times; 8m &middot; Recommended: 27 mins &mdash; link every paragraph back to Y)</div>
      </div>
    </div>

    <div class="pr-score-wrap" style="margin-top:auto;margin-bottom:2.8mm;">
      <div class="pr-score-h">TIMING &amp; SCORE RECORD <span>(Fill in after checking pp. ${modelsRange} &amp; self-marking on p. ${selfMarkP})</span></div>
      <table class="pr-score-tbl">
        <thead><tr><th>Item</th><th>Q1(a)</th><th>Q1(b)</th><th>Q2</th><th>Q3 Choice 1</th><th>Q3 Choice 2</th><th>TOTAL</th></tr></thead>
        <tbody>
          <tr><td><b>Minutes</b></td><td>6 mins</td><td>6 mins</td><td>16 mins</td><td>13.5 mins</td><td>13.5 mins</td><td><b>55 mins</b></td></tr>
          <tr><td><b>My Mark</b></td><td>&nbsp;/ 4</td><td>&nbsp;/ 4</td><td>&nbsp;/ 8</td><td>&nbsp;/ 8</td><td>&nbsp;/ 8</td><td><b>&nbsp;/ 32</b></td></tr>
        </tbody>
      </table>
    </div>

    <div class="pr-turn-note">
      <b>START &rarr;</b> Turn directly to <b>page ${nextP}</b> to begin writing your timed answers. Do not peek at page ${modelsRange.split('&ndash;')[0]} until your timer hits 55 minutes!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Practice Paper &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderPaper2PWritingBooklet({ label, promptPage, startPage, modelsRange, q1a, q1b, q2Short, q3Hint, totalPages }) {
  const p = startPage;
  const pages = [];

  // p (R): Q1(a) & Q1(b) (1 of 6)
  pages.push(`
  <section class="page recto info-page exw-page cme-exw-page" data-page="${p}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (1 of 6)</div>
      <div class="mini-right">Q1(a) &amp; Q1(b) &middot; Prompt p. ${promptPage}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q1 (a)</span><span class="exw-qtitle">${esc(q1a)}</span></div>
      <div class="exw-meta"><span>6 mins</span><b>___ / 4</b></div>
    </div>
    <div class="exw-tip">Consequence strictly AFTER the event + exact fact + &ldquo;This meant&hellip;&rdquo; link (~55&ndash;70 words).</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(12)}</div>

    <div class="exw-qhead" style="margin-top:8.5mm;">
      <div><span class="exw-qnum">Q1 (b)</span><span class="exw-qtitle">${esc(q1b)}</span></div>
      <div class="exw-meta"><span>6 mins</span><b>___ / 4</b></div>
    </div>
    <div class="exw-tip">Completely separate event from (a)! Consequence strictly AFTER the event + exact fact + &ldquo;This meant&hellip;&rdquo; link.</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(12)}</div>

    <div class="exw-mini-bar"><b>Q1 CHECK:</b> <span class="chk-sq"></span> Zero causes from before the event &nbsp; <span class="chk-sq"></span> Two distinct outcomes &nbsp; <span class="chk-sq"></span> Clear &ldquo;this led to&rdquo; link</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Q2 Analytical Narrative on pp. ${p + 1}&ndash;${p + 2}</span>
      <span>Page ${p} of ${totalPages}</span>
    </footer>
  </section>`);

  // p+1 (L): Q2 Plan + Start (2 of 6)
  pages.push(`
  <section class="page verso info-page exw-page cme-exw-page" data-page="${p + 1}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (2 of 6)</div>
      <div class="mini-right">Q2 Plan &amp; Start &middot; Prompt p. ${promptPage}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q2</span><span class="exw-qtitle">${esc(q2Short)}</span></div>
      <div class="exw-meta"><span>16 mins</span><b>___ / 8</b></div>
    </div>
    <div class="exw-tip"><b>2-MIN PLAN BOX:</b> Jot 3&ndash;4 chronological events in order + the link word joining each step (3+ aspects!).</div>
    <div class="cme-plan-strip">
      <div><b>1. Start:</b></div>
      <div><b>2. Turning Point:</b></div>
      <div><b>3. Outcome:</b></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(24)}</div>
    <footer class="footer">
      <span>HistoryStep &middot; Q2 continues on p. ${p + 2}</span>
      <span>Page ${p + 1} of ${totalPages}</span>
    </footer>
  </section>`);

  // p+2 (R): Q2 Continued (3 of 6)
  pages.push(`
  <section class="page recto info-page exw-page" data-page="${p + 2}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (3 of 6)</div>
      <div class="mini-right">Q2 (continued)</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q2 (cont.)</span><span class="exw-qtitle">${esc(q2Short)}</span></div>
      <div class="exw-meta"><span>3+ aspects!</span></div>
    </div>
    <div class="exw-tip">Link every phase causally: <i>&ldquo;As a result&hellip;&rdquo; &bull; &ldquo;This triggered&hellip;&rdquo; &bull; &ldquo;Consequently&hellip;&rdquo;</i></div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>Q2 CHECK:</b> <span class="chk-sq"></span> In chronological order &nbsp; <span class="chk-sq"></span> 3+ aspects (not just the 2 bullets) &nbsp; <span class="chk-sq"></span> Zero diary / first-person style</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Q3 First Chosen Option on p. ${p + 3}</span>
      <span>Page ${p + 2} of ${totalPages}</span>
    </footer>
  </section>`);

  // p+3 (L): Q3 Choice 1 (4 of 6)
  pages.push(`
  <section class="page verso info-page exw-page" data-page="${p + 3}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (4 of 6)</div>
      <div class="mini-right">Q3 First Choice &middot; Prompt p. ${promptPage}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3 #1</span><span class="exw-qtitle">Which option? __________________________________________</span></div>
      <div class="exw-meta"><span>13.5 mins</span><b>___ / 8</b></div>
    </div>
    <div class="exw-tip">${esc(q3Hint)}</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(27)}</div>
    <div class="exw-mini-bar"><b>Q3 #1 CHECK:</b> <span class="chk-sq"></span> 2&ndash;3 distinct points &nbsp; <span class="chk-sq"></span> Exact dates &amp; actors &nbsp; <span class="chk-sq"></span> Every paragraph ends echoing Y</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Q3 Second Chosen Option on p. ${p + 4}</span>
      <span>Page ${p + 3} of ${totalPages}</span>
    </footer>
  </section>`);

  // p+4 (R): Q3 Choice 2 (5 of 6)
  pages.push(`
  <section class="page recto info-page exw-page" data-page="${p + 4}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (5 of 6)</div>
      <div class="mini-right">Q3 Second Choice &middot; Prompt p. ${promptPage}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3 #2</span><span class="exw-qtitle">Which option? __________________________________________</span></div>
      <div class="exw-meta"><span>13.5 mins</span><b>___ / 8</b></div>
    </div>
    <div class="exw-tip">${esc(q3Hint)}</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(27)}</div>
    <div class="exw-mini-bar"><b>Q3 #2 CHECK:</b> <span class="chk-sq"></span> Exact focus on Y &nbsp; <span class="chk-sq"></span> Dated proof &nbsp; <span class="chk-sq"></span> Extra continuation space on p. ${p + 5} if needed</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Extra Space / Green-Pen Upgrade on p. ${p + 5}</span>
      <span>Page ${p + 4} of ${totalPages}</span>
    </footer>
  </section>`);

  // p+5 (L): Extra Space / Green-Pen Upgrade Page (6 of 6)
  pages.push(`
  <section class="page verso info-page exw-page" data-page="${p + 5}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (6 of 6)</div>
      <div class="mini-right">Extra Space &amp; Green-Pen Redraft</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">EXTRA</span><span class="exw-qtitle">Additional Space or Green-Pen Paragraph Upgrade</span></div>
      <div class="exw-meta"><span>Q#: _____</span></div>
    </div>
    <div class="exw-tip">Use this page if a question ran long &mdash; or after self-marking, re-write your weakest paragraph cleanly in green pen.</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>STOP!</b> Finish writing under 55-minute timing before turning to <b>pp. ${modelsRange}</b> for Grade 9 Answers!</div>
    <footer class="footer">
      <span>HistoryStep &middot; Ready? Turn right to p. ${p + 6} for complete Grade 9 Worked Answers!</span>
      <span>Page ${p + 5} of ${totalPages}</span>
    </footer>
  </section>`);

  return pages;
}

// =========================================================================
// UNSEEN PRACTICE PAPER 2A (pp. 62–73)
// =========================================================================

export function renderCmePracticeAPrompt({ pm, totalPages }) {
  return renderPaper2PPromptSheet({
    label: 'Unseen Practice Paper 2A',
    subTitle: 'Conflict in the Middle East, 1945–95',
    focusNote: 'Spans KT 1, KT 2, and KT 3 (Yom Kippur, Law of Return, creation of Israel, Munich, Kissinger & Intifada).',
    q1a: 'Explain one consequence of the Yom Kippur War (1973).',
    q1b: 'Explain one consequence of the Law of Return (1950).',
    q2Stem: 'Write a narrative account analysing the key events leading to the creation of the state of Israel in the years 1945–48.',
    q2Stim1: 'The bombing of the King David Hotel (July 1946)',
    q2Stim2: 'UN Resolution 181 (November 1947)',
    q3Opts: [
      'Explain the importance of the Munich Olympics attack (1972) for international attitudes towards the Palestine issue.',
      'Explain the importance of Kissinger’s shuttle diplomacy (1973–75) for relations between Israel and Egypt.',
      'Explain the importance of the First Palestinian Intifada (1987–93) for efforts to resolve the conflict.',
    ],
    writeRange: `${pm.practiceAWriteStart}&ndash;${pm.practiceAWriteEnd}`,
    modelsRange: `${pm.practiceAModelsStart}&ndash;${pm.practiceAModelsEnd}`,
    selfMarkP: pm.practiceASelfMark,
    nextP: pm.practiceAWriteStart,
    pageNo: pm.practiceASec,
    totalPages,
  });
}

export function renderCmePracticeAWriting({ pm, totalPages }) {
  return renderPaper2PWritingBooklet({
    label: 'Paper 2A',
    promptPage: pm.practiceASec,
    startPage: pm.practiceAWriteStart,
    modelsRange: `${pm.practiceAModelsStart}&ndash;${pm.practiceAModelsEnd}`,
    q1a: 'Explain one consequence of the Yom Kippur War (1973).',
    q1b: 'Explain one consequence of the Law of Return (1950).',
    q2Short: 'Key events leading to the creation of the state of Israel, 1945–48',
    q3Hint: 'Write 2–3 tight paragraphs explaining WHAT DIFFERENCE your chosen event made for the second half of the question.',
    totalPages,
  });
}

export function renderCmePracticeAModels1({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill cme-tight-foot" data-page="${pageNo}" data-kind="practiceA-models-1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2A Grade 9 Answers (1 of 4)</div>
      <div class="mini-right">Q1(a) &amp; Q1(b) &middot; 8 marks</div>
    </header>
    <div class="md-intro" style="margin-bottom:2.4mm;">
      <h1>Unseen Paper 2A Answers: Q1 Split Consequences (8 marks)</h1>
      <p>Full 4/4 + 4/4 answers to Q1 from page ${pm.practiceASec}. Check yours with a green pen &mdash; did you avoid retelling how the 1973 surprise attack began?</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (a)</span><span class="md-btitle">Yom Kippur War &mdash; Shock &amp; Peace Opening</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One consequence of the Yom Kippur War was that it shattered Israeli belief that military strength alone guaranteed permanent security. Israel suffered around 2,500 to 2,800 soldiers killed and lost over 100 aircraft, sparking public anger that forced Prime Minister Golda Meir to resign in 1974. This meant future Israeli leaders became more willing to consider land-for-peace negotiations with Egypt rather than holding Sinai indefinitely.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">FULL-MARK CHECKLIST</div>
        <ul><li>Exact post-war casualty impact, Meir&rsquo;s 1974 resignation, and explicit shift toward land-for-peace talks.</li></ul>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (b)</span><span class="md-btitle">Law of Return (1950) &mdash; Population Surge &amp; US Aid</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One consequence of the Law of Return of 1950 was massive Jewish immigration that rapidly transformed Israel&rsquo;s population. By guaranteeing automatic Israeli citizenship to Jewish immigrants worldwide, the law roughly doubled Israel&rsquo;s Jewish population within three years as Holocaust survivors and Jewish communities from Arab states arrived. This sudden growth strained housing and food into strict austerity, increasing Israel&rsquo;s reliance on vital US financial aid.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">FULL-MARK CHECKLIST</div>
        <ul><li>Automatic citizenship, population doubled in 3 years, housing/food austerity, and increased reliance on US financial aid.</li></ul>
      </div>
    </div>

    <div class="cme-upgrade-box">
      <div class="cme-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: PAPER 2A Q1 POST-EVENT PRECISION</div>
      <div class="cme-up-weak">&ldquo;On Yom Kippur in October 1973 Egypt crossed the Suez Canal using water cannons, and in 1950 Israel passed a law letting Jews move to Israel.&rdquo;</div>
      <ul>
        <li><b>Why this scores 0&ndash;1/4:</b> Q1(a) describes <i>how the war started</i> instead of what followed; Q1(b) only defines the law without explaining its <b>impact</b>.</li>
        <li><b>The 4/4 fix (above):</b> Focus strictly on consequences: <b>Meir&rsquo;s 1974 resignation &amp; land-for-peace shift</b>; and <b>population doubled, austerity &amp; growing US financial aid</b>.</li>
      </ul>
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">EXAMINER DIAGNOSTIC: HOW TO TURN 2/4 INTO 4/4 ON PAPER 2A Q1</div>
      <table class="md-diag-tbl">
        <thead><tr><th style="width:46%;">Typical Level 1 (2/4)</th><th style="width:54%;">Full-Mark Upgrade (4/4)</th></tr></thead>
        <tbody>
          <tr><td>&ldquo;After 1973 Israel was shocked by losing lots of soldiers, and the 1950 Law of Return brought more people to Israel.&rdquo;</td><td>Replaces vague claims with <b>dated post-event facts</b>: <b>2,500&ndash;2,800 killed, Meir&rsquo;s 1974 resignation</b>; <b>population doubled in 3 yrs, austerity &amp; US aid</b>.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="md-check-box" style="margin-top:0;">
      <b>TICK YOUR Q1 GREEN-PEN CHECK:</b>
      <div class="md-check-row">
        <span><span class="chk-sq"></span> Two separate events (1973 &amp; 1950)</span>
        <span><span class="chk-sq"></span> Exact post-event figures</span>
        <span><span class="chk-sq"></span> &ldquo;This meant / increased&rdquo; links</span>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2A Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmePracticeAModels2({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill cme-tight-foot" data-page="${pageNo}" data-kind="practiceA-models-2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2A Grade 9 Answers (2 of 4)</div>
      <div class="mini-right">Q2 &middot; Analytical Narrative (8m)</div>
    </header>
    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Unseen Paper 2A Answers: Q2 Narrative Account (8 marks)</h1>
      <p>Full 8/8 Level 3 answer (~255 words) to Q2 from page ${pm.practiceASec} &mdash; moving cleanly from 1945 DP camps through 1946&ndash;47 escalation to 14 May 1948.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q2</span><span class="md-btitle">Key Events Leading to the Creation of the State of Israel, 1945&ndash;48</span></div>
      <span class="ex-marks">8 / 8 marks</span>
    </div>

    <div class="md-answer md-answer-p67 cme-answer-tall">
      <p><span class="md-tag-inline">1 &middot; 1945&ndash;46 DEADLOCK</span> In 1945 Britain faced intense pressure over roughly 250,000 Holocaust survivors in European camps. President Truman urged Britain to admit 100,000 Jewish refugees, while Palestinian Arab leaders demanded a halt to immigration and majority rule. When Foreign Secretary Ernest Bevin kept strict immigration limits, Zionist frustration grew and Irgun bombed British Mandate headquarters at the King David Hotel in July 1946, killing 91 people. This alienated British public opinion and destroyed remaining cooperation with Jewish leaders.</p>
      <p><span class="md-tag-inline">2 &middot; 1947 TURNING POINT</span> Following this escalation, Britain struggled to keep order. The July 1947 Sergeants Affair and global anger over turning away the refugee ship SS Exodus exhausted Attlee&rsquo;s cash-strapped government. Consequently, Britain handed Palestine to the United Nations. On 29 November 1947, UN Resolution 181 voted to partition the land into Jewish and Arab states with an international zone for Jerusalem. While the Jewish Agency accepted partition, Palestinian and Arab leaders rejected losing over half the land to a one-third minority.</p>
      <p><span class="md-tag-inline">3 &middot; 1948 OUTCOME</span> As a result, brutal fighting broke out immediately between local Jewish and Arab militias across Mandate towns and roads. Determined not to become trapped between both sides, Britain announced it would withdraw completely on 14 May 1948. Hours before the Mandate expired at midnight, David Ben-Gurion proclaimed the State of Israel in Tel Aviv, triggering invasion by five neighbouring Arab armies the next dawn.</p>
    </div>

    <div class="cme-plan-bar">
      <div class="cme-pb-h">3-PHASE EXAM PLAN (MANDATE EXIT 1945&ndash;48 &mdash; STOP AT MAY 1948!)</div>
      <div class="cme-pb-grid">
        <div><b>1. Deadlock (1945&ndash;46):</b> Truman/Bevin cap &rarr; Irgun King David Hotel (Jul 1946).</div>
        <div><b>2. Turning Point (1947):</b> Sergeants Affair &amp; SS Exodus &rarr; UN Res 181 (Nov 1947).</div>
        <div><b>3. Outcome (May 1948):</b> Civil war &rarr; UK exit &amp; Israel declared (14 May 1948).</div>
      </div>
    </div>

    <div class="cme-upgrade-box">
      <div class="cme-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: VAGUE SUMMARY VS LINKED 1945&ndash;48 CHAIN</div>
      <div class="cme-up-weak">&ldquo;Jews and Arabs kept fighting in Palestine after World War Two, so Britain got tired and left in 1948. Then Israel became a country and the other Arab countries invaded.&rdquo;</div>
      <ul>
        <li><b>Why this caps at Level 1&ndash;2 (2&ndash;3/8):</b> Skips every major turning point &mdash; zero Bevin/Truman, King David Hotel, 1947 backlash, or UN Resolution 181.</li>
        <li><b>The 8/8 fix (above):</b> Links <b>250k DP camps &rarr; King David (91 dead) &rarr; Sergeants Affair/Exodus &rarr; UN Res 181 &rarr; civil war &rarr; 14 May 1948</b> strictly inside the window.</li>
      </ul>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 8/8 (LEVEL 3)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Balanced 1945&ndash;48 Context:</b> Covers both Zionist and Palestinian Arab demands, Truman, Bevin, Irgun, and Attlee&rsquo;s limits.</div>
        <div><b>2. 4+ Aspects Included:</b> Adds 1947 Sergeants Affair, SS Exodus, and 1947&ndash;48 civil war beyond the two stimulus bullets.</div>
        <div><b>3. Tight Causal Links:</b> &ldquo;This alienated&rdquo;, &ldquo;Following this escalation&rdquo;, &ldquo;Consequently&rdquo;, &ldquo;As a result&rdquo;, &ldquo;triggering invasion&rdquo;.</div>
        <div><b>4. Stops Cleanly at May 1948:</b> Respects the 1945&ndash;48 date window without drifting into 1949 Rhodes talks.</div>
      </div>
    </div>

    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Writing &ldquo;Jews and Arabs fought so Britain left&rdquo; misses the King David Hotel, 1947 backlash, and Resolution 181 chain &mdash; stalling at <b>Level 1&ndash;2</b>.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2A Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmePracticeAModels3({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-dual-blocks" data-page="${pageNo}" data-kind="practiceA-models-3">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2A Grade 9 Answers (3 of 4)</div>
      <div class="mini-right">Q3 Options 1 &amp; 2 &middot; 8m each</div>
    </header>
    <div class="md-intro" style="margin-bottom:2mm;">
      <h1>Unseen Paper 2A Answers: Q3 Options 1 &amp; 2 (8 marks each)</h1>
      <p>Full answers for the first two Q3 choices on page ${pm.practiceASec} (Option 3 is printed on page ${pageNo + 1}).</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3 OPT 1</span><span class="md-btitle">Munich Olympics Attack (1972) &rarr; International Attitudes</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>The September 1972 Munich Olympics attack was a decisive turning point because it provoked widespread condemnation of militant tactics across the Western world. During the Games, eight gunmen from the Black September group seized the Israeli team dormitory and killed eleven Israeli athletes and coaches while roughly 900 million people watched live on television. Shocked European and North American governments responded by introducing tougher counter-terrorism laws, improving airport security, and strengthening diplomatic backing for Israeli military reprisals against suspected bases abroad. Consequently, the attack severely damaged Western sympathy for Palestinian armed groups and shaped hostile international attitudes towards militant tactics in the Palestine issue.</p>
        <p>Yet paradoxically, the global broadcast also forced foreign governments to accept that the unresolved Palestine issue could no longer be ignored diplomatically. Before 1972, many Western voters treated Palestinian refugees as a distant humanitarian question rather than a central political dispute. By turning the Olympics into a worldwide news story, Munich pushed newspapers, commentators, and diplomats across Europe and the United Nations to debate why stateless Palestinians demanded self-determination. That unavoidable publicity helped build momentum for Yasser Arafat&rsquo;s invitation to address the UN General Assembly in November 1974. Therefore, the Munich Olympics attack mattered greatly for international attitudes towards the Palestine issue because it combined sharp condemnation of terrorism with inescapable global awareness of Palestinian statelessness.</p>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3 OPT 2</span><span class="md-btitle">Kissinger&rsquo;s Shuttle Diplomacy (1973&ndash;75) &rarr; Israel&ndash;Egypt Relations</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>US Secretary of State Henry Kissinger&rsquo;s step-by-step shuttle diplomacy broke the stalemate after the 1973 Yom Kippur War by flying repeatedly between Jerusalem and Cairo instead of risking collapse at a grand Geneva conference. Through patient mediation, Kissinger secured the Sinai I disengagement deal in January 1974 and the Sinai II accord in September 1975, pulling Israeli troops back from the eastern bank of the Suez Canal and establishing UN buffer zones. This allowed President Anwar Sadat to reopen the Suez Canal in June 1975, restoring vital Egyptian toll revenue while showing sceptical Israeli leaders that Egypt would honour phased security agreements.</p>
        <p>Shuttle diplomacy also reshaped strategic trust and superpower alignment across the region. By delivering tangible Israeli territorial withdrawals that Soviet weapons had failed to win, Kissinger drew Egypt decisively away from Moscow and convinced Sadat that only Washington held real leverage over Israel. Moreover, building direct diplomatic habits during Sinai I and II proved that practical compromise was possible after four wars, laying essential groundwork for Sadat&rsquo;s 1977 Jerusalem initiative and the 1978 Camp David Accords. Therefore, Kissinger&rsquo;s shuttle diplomacy mattered hugely for relations between Israel and Egypt because it replaced military deadlock with step-by-step trust and opened the road to formal peace.</p>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2A Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmePracticeAModels4({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill cme-tight-foot" data-page="${pageNo}" data-kind="practiceA-models-4">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2A Grade 9 Answers (4 of 4)</div>
      <div class="mini-right">Q3 Option 3 &amp; Band Ladder</div>
    </header>
    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Unseen Paper 2A Answers: Q3 Option 3 &amp; Paper 2P Band Ladder</h1>
      <p>Full 8/8 answer for the third Q3 choice on page ${pm.practiceASec}, plus an exact Level 1&ndash;3 self-check table.</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3 OPT 3</span><span class="md-btitle">First Palestinian Intifada (1987&ndash;93) &rarr; Resolving the Conflict</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>The First Palestinian Intifada was deeply important because it showed that twenty years of military occupation could not stay quiet or cost-free forever. Erupting spontaneously in Gaza and the West Bank in December 1987, local strikes, tax boycotts, demonstrations, and stone-throwing strained the Israeli economy and forced Yitzhak Rabin&rsquo;s defence ministry into a harsh Iron Fist response. Broadcast nightly around the world, images of soldiers confronting young protesters shifted Western sympathy, strained US patience with occupation policies, and convinced many Israelis that direct rule over Palestinians carried heavy political, economic, and moral costs.</p>
        <p>The uprising also reshaped diplomacy on the Palestinian side. Taken by surprise inside Tunis, Arafat feared losing local leadership to both the Unified National Leadership and the newly formed Hamas movement, which emerged in December 1987 opposing compromise with Israel. This pressure pushed Arafat to renounce terrorism and accept UN Resolutions 242 and 338 at Geneva in December 1988, unlocking direct US dialogue and preparing the path toward Madrid in 1991 and secret talks in Oslo. Therefore, the Intifada mattered hugely for efforts to resolve the conflict because it pressured both Israel and the PLO toward mutual recognition by 1993.</p>
      </div>
    </div>

    <div class="cme-plan-bar">
      <div class="cme-pb-h">2-SHIFT EXAM PLAN (Q3 OPT 3: INTIFADA &rarr; RESOLVING THE CONFLICT)</div>
      <div class="cme-pb-grid">
        <div><b>Shift 1 (Cost of Occupation):</b> Strikes, boycotts &amp; Iron Fist TV images shifted opinion.</div>
        <div><b>Shift 2 (PLO Urgency):</b> Local UNLU &amp; Hamas pushed Arafat to Geneva Dec 1988 talks.</div>
        <div><b>Link Back to Y:</b> Pressured both Israel and the PLO toward Oslo mutual recognition (1993).</div>
      </div>
    </div>

    <div class="cme-upgrade-box">
      <div class="cme-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: AVOIDING THE &ldquo;ARAFAT STARTED IT&rdquo; MYTH</div>
      <div class="cme-up-weak">&ldquo;In 1987 Yasser Arafat ordered Palestinians in Gaza and the West Bank to start the Intifada so that Israel would have to give them peace talks straight away.&rdquo;</div>
      <ul>
        <li><b>Why this caps at Level 1&ndash;2 (2&ndash;4/8):</b> Factually wrong origin &mdash; Arafat was exiled <b>far away in Tunis</b> and was caught by surprise by the spontaneous December 1987 uprising!</li>
        <li><b>The 8/8 fix (above):</b> Credits grassroots <b>UNLU</b> &amp; new rival <b>Hamas (Dec 1987)</b>, Rabin&rsquo;s Iron Fist, TV impact, and pressure pushing Arafat into <b>Dec 1988 Geneva &rarr; Madrid &rarr; Oslo</b>.</li>
      </ul>
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">PAPER 2P BAND LADDER: HOW TO STEP UP ONE LEVEL</div>
      <table class="md-diag-tbl">
        <thead><tr><th>Level</th><th>Q1 (per 4m)</th><th>Q2 Narrative (8m)</th><th>Q3 Importance (per 8m)</th></tr></thead>
        <tbody>
          <tr><td><b>L1 (1–2m)</b></td><td>Simple guess or cause instead of result.</td><td>1&ndash;2 events retold with no links.</td><td>Describes X generally; ignores Y.</td></tr>
          <tr><td><b>L2 (3–5m)</b></td><td>Result named, thin detail or weak link.</td><td>Clear order, weak causal glue or &lt;3 aspects.</td><td>Good facts on X, drifts into storytelling away from Y.</td></tr>
          <tr><td><b>L3 (6–8m)</b></td><td><i>(3&ndash;4m)</i> Exact post-event fact + clear &ldquo;this meant&rdquo; link.</td><td>3&ndash;4 linked phases, 3+ aspects, clear cause &rarr; effect.</td><td>2&ndash;3 focused points proving what difference X made for Y.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="md-check-box" style="margin-top:0;">
      <b>QUICK CHECK BEFORE SELF-MARKING ON PAGE ${pm.practiceASelfMark}:</b>
      <div class="md-check-row">
        <span><span class="chk-sq"></span> Zero dates past Nov 1995</span>
        <span><span class="chk-sq"></span> Exact actors (not &ldquo;all&rdquo;)</span>
        <span><span class="chk-sq"></span> Every Q3 ends echoing Y</span>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2A Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmePracticeASelfMark({ meta, pm, qrSvg, pageNo, totalPages }) {
  const rows = [
    ['Q1(a)', '/ 4', 'Post-Oct 1973 consequence (shock/resignation) + exact fact + link.', 'KT 2.5b (pp. 28–29)'],
    ['Q1(b)', '/ 4', 'Law of Return 1950 (population doubled, austerity, US aid).', 'KT 1.2 (pp. 10–11)'],
    ['Q2', '/ 8', '3–4 linked phases (1945–48), 3+ aspects, stops cleanly at May 1948.', 'KT 1.1–1.2a (pp. 8–11)'],
    ['Q3 #1', '/ 8', '2–3 points tied straight to Y (attitude / peace / resolution).', 'KT 2.4, 3.1, 3.3'],
    ['Q3 #2', '/ 8', '2–3 points tied straight to Y (zero flat Q2 storytelling).', 'KT 2.4, 3.1, 3.3'],
  ];

  return `
  <section class="page recto info-page selfmark-page" data-page="${pageNo}" data-kind="practiceA-selfmark">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2A Self-Marking Guide</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="htu-head" style="margin-bottom:2.8mm;">
      <h1>Self-Mark Practice Paper 2A &amp; Target Weak Spreads</h1>
      <p>Mark honestly with a green pen against pages ${pm.practiceAModelsStart}&ndash;${pm.practiceAModelsEnd}, record your scores below, and re-blurt weak spreads <b>before</b> attempting Paper 2B on page ${pm.practiceBSec}.</p>
    </div>

    <table class="sm-table">
      <thead><tr><th class="sm-q">Q</th><th class="sm-mk">Mark</th><th class="sm-crit">Full-Mark Check (Tick If Hit!)</th><th class="sm-go">Spread to Re-Blurt</th></tr></thead>
      <tbody>
        ${rows.map(([q, mk, crit, go]) => `<tr><td class="sm-q"><b>${esc(q)}</b></td><td class="sm-mk">___ ${esc(mk)}</td><td class="sm-crit"><span class="chk-sq" style="margin-right:1.6mm;"></span>${crit}</td><td class="sm-go">${esc(go)}</td></tr>`).join('')}
        <tr class="sm-total-row"><td class="sm-q"><b>TOTAL</b></td><td class="sm-mk"><b>___ / 32</b></td><td colspan="2" class="sm-crit"><b>Copy this total to page ${pm.practiceBSelfMark} after Paper 2B to track your progress!</b></td></tr>
      </tbody>
    </table>

    <div class="sm-bench-strip">
      <b>Illustrative Benchmark Guide:</b> Pearson Edexcel does <i>not</i> publish standalone 32-mark P5 boundaries (grades use your 168-mark total across all 3 papers). Proportionally against June 2024 overall thresholds, roughly <b>Grade 4: ~16/32</b> &middot; <b>Grade 7: ~23/32</b> &middot; <b>Grade 9: ~28/32</b>.
    </div>

    <div class="sm-feedback-qr">
      <div class="sm-qr-box">${qrSvg(meta.mockReviewUrl)}</div>
      <div class="sm-qr-txt">
        <div class="cp-qr-kicker">FREE DIGITAL TOOL &middot; ZERO LOGINS &middot; 100% PRIVATE IN YOUR BROWSER</div>
        <h3>Get Tailored Paper 2A Feedback &amp; a Revision Plan</h3>
        <p>Scan this QR code to open HistoryStep&rsquo;s free <b>Mock Review Studio</b> with <b>all Paper 2A questions from page ${pm.practiceASec} pre-loaded</b>. Enter your marks above for targeted question advice and next-step revision links &mdash; zero sign-up or data upload.</p>
      </div>
    </div>

    <div class="sm-targets-wrap">
      <div class="sec-h">My Top 3 Fixes Before Sitting Paper 2B <span>Write concrete actions</span></div>
      <div class="sm-target-box"><div class="sm-t-lbl">FIX 1 &mdash; Lowest-scoring question type &amp; spread number to re-blurt:</div><div class="line"></div><div class="line"></div></div>
      <div class="sm-target-box"><div class="sm-t-lbl">FIX 2 &mdash; One technique habit to fix (e.g. causal links on Q2, echoing Y on Q3):</div><div class="line"></div><div class="line"></div></div>
      <div class="sm-target-box"><div class="sm-t-lbl">FIX 3 &mdash; Three dates, UN resolutions, or names I missed (copy onto p. ${pm.retest}):</div><div class="line"></div><div class="line"></div></div>
    </div>

    <div class="sm-retest-strip">
      <b>READY FOR PAPER 2B?</b> Leave <b>5&ndash;7 days</b>, re-blurt the spreads in Fix 1, then sit <b>Unseen Practice Paper 2B (p. ${pm.practiceBSec})</b> under strict 55-minute timing!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// UNSEEN PRACTICE PAPER 2B (pp. 74–85)
// =========================================================================

export function renderCmePracticeBPrompt({ pm, totalPages }) {
  return renderPaper2PPromptSheet({
    label: 'Unseen Practice Paper 2B',
    subTitle: 'Conflict in the Middle East, 1945–95',
    focusNote: 'Second full unseen mock (PLO expulsion 1970, Camp David 1978, 1988–95 talks, King David, Cairo 1964 & Gaza 1955).',
    q1a: 'Explain one consequence of the expulsion of the PLO from Jordan (1970).',
    q1b: 'Explain one consequence of the Camp David Accords (1978).',
    q2Stem: 'Write a narrative account analysing the key events in the peace process from 1988 to 1995.',
    q2Stim1: 'Arafat’s UN speech (December 1988)',
    q2Stim2: 'The Oslo Accords (September 1993)',
    q3Opts: [
      'Explain the importance of the bombing of the King David Hotel (1946) for the end of the British Mandate in Palestine.',
      'Explain the importance of the Cairo Conference (1964) for the escalation of conflict in the Middle East in the years 1964–67.',
      'Explain the importance of the Israeli attack on Gaza (1955) for relations between Israel and Egypt.',
    ],
    writeRange: `${pm.practiceBWriteStart}&ndash;${pm.practiceBWriteEnd}`,
    modelsRange: `${pm.practiceBModelsStart}&ndash;${pm.practiceBModelsEnd}`,
    selfMarkP: pm.practiceBSelfMark,
    nextP: pm.practiceBWriteStart,
    pageNo: pm.practiceBSec,
    totalPages,
  });
}

export function renderCmePracticeBWriting({ pm, totalPages }) {
  return renderPaper2PWritingBooklet({
    label: 'Paper 2B',
    promptPage: pm.practiceBSec,
    startPage: pm.practiceBWriteStart,
    modelsRange: `${pm.practiceBModelsStart}&ndash;${pm.practiceBModelsEnd}`,
    q1a: 'Explain one consequence of the expulsion of the PLO from Jordan (1970).',
    q1b: 'Explain one consequence of the Camp David Accords (1978).',
    q2Short: 'The peace process from 1988 to 1995',
    q3Hint: 'Write 2–3 tight paragraphs explaining WHAT DIFFERENCE your chosen event made for the second half of the question.',
    totalPages,
  });
}

export function renderCmePracticeBModels1({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill cme-tight-foot" data-page="${pageNo}" data-kind="practiceB-models-1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2B Grade 9 Answers (1 of 4)</div>
      <div class="mini-right">Q1(a) &amp; Q1(b) &middot; 8 marks</div>
    </header>
    <div class="md-intro" style="margin-bottom:2.4mm;">
      <h1>Unseen Paper 2B Answers: Q1 Split Consequences (8 marks)</h1>
      <p>Full 4/4 + 4/4 answers to Q1 from page ${pm.practiceBSec}. Check that you stayed strictly on results <i>after</i> September 1970 and September 1978!</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (a)</span><span class="md-btitle">PLO Expulsion from Jordan (1970) &mdash; Relocation to Lebanon</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One consequence of the expulsion of the PLO from Jordan in 1970 was that Yasser Arafat relocated his headquarters and thousands of armed fighters into southern Lebanon by mid-1971. Setting up autonomous bases nicknamed Fatahland upset Lebanon&rsquo;s delicate Christian-Muslim balance, helping trigger the 1975 Lebanese Civil War while turning Israel&rsquo;s northern border into a new flashpoint for cross-border raids and Israeli military reprisals.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">FULL-MARK CHECKLIST</div>
        <ul><li>Relocation to southern Lebanon by mid-1971, Fatahland bases, 1975 Lebanese Civil War, and northern border raids/reprisals.</li></ul>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (b)</span><span class="md-btitle">Camp David Accords (1978) &mdash; Peace Treaty &amp; Isolation</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One consequence of the Camp David Accords of September 1978 was the first formal peace treaty between Israel and an Arab state. The framework led directly to the March 1979 Treaty of Washington, in which Israel agreed to withdraw from Sinai in return for full Egyptian diplomatic recognition. However, this separate peace outraged neighbouring Arab governments, resulting in Egypt&rsquo;s suspension from the Arab League and leaving Sadat isolated regionally.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">FULL-MARK CHECKLIST</div>
        <ul><li>March 1979 Treaty of Washington, Sinai withdrawal for recognition, Egypt suspended from the Arab League, regional isolation.</li></ul>
      </div>
    </div>

    <div class="cme-upgrade-box">
      <div class="cme-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: PAPER 2B Q1 CAUSES VS CONSEQUENCES</div>
      <div class="cme-up-weak">&ldquo;The PFLP hijacked four planes to Dawson&rsquo;s Field in September 1970, and President Sadat flew to Jerusalem in 1977 because he wanted peace with Israel.&rdquo;</div>
      <ul>
        <li><b>Why this scores 0/4:</b> Every fact happened <i>before</i> the expulsion or September 1978 (<b>causes</b>), not a single <b>consequence</b> after either event!</li>
        <li><b>The 4/4 fix (above):</b> Start straight after each event: <b>PLO relocated to Lebanon, Fatahland &amp; 1975 civil war</b>; <b>1979 Treaty of Washington, Sinai return &amp; Egypt&rsquo;s Arab League suspension</b>.</li>
      </ul>
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">EXAMINER DIAGNOSTIC: HOW TO TURN 2/4 INTO 4/4 ON PAPER 2B Q1</div>
      <table class="md-diag-tbl">
        <thead><tr><th style="width:46%;">Typical Level 1 (2/4)</th><th style="width:54%;">Full-Mark Upgrade (4/4)</th></tr></thead>
        <tbody>
          <tr><td>&ldquo;The PLO moved out of Jordan and Egypt and Israel agreed to be friends after Camp David.&rdquo;</td><td>Adds <b>exact dates, treaties &amp; fallout</b>: <b>mid-1971 Lebanon, Fatahland &amp; 1975 civil war</b>; <b>Treaty of Washington (Mar 1979), Sinai withdrawal &amp; Arab League suspension</b>.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="md-check-box" style="margin-top:0;">
      <b>TICK YOUR Q1 GREEN-PEN CHECK:</b>
      <div class="md-check-row">
        <span><span class="chk-sq"></span> Two separate events (1970 &amp; 1978)</span>
        <span><span class="chk-sq"></span> Named treaty &amp; Arab League link</span>
        <span><span class="chk-sq"></span> Zero pre-event causes</span>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2B Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmePracticeBModels2({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill cme-tight-foot" data-page="${pageNo}" data-kind="practiceB-models-2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2B Grade 9 Answers (2 of 4)</div>
      <div class="mini-right">Q2 &middot; Analytical Narrative (8m)</div>
    </header>
    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Unseen Paper 2B Answers: Q2 Narrative Account (8 marks)</h1>
      <p>Full 8/8 Level 3 answer (~260 words) linking 1988 Geneva, 1991 Madrid/Gulf War, Oslo I, the 1994 Jordan treaty, Oslo II, and November 1995.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q2</span><span class="md-btitle">The Peace Process, 1988&ndash;1995</span></div>
      <span class="ex-marks">8 / 8 marks</span>
    </div>

    <div class="md-answer md-answer-p67 cme-answer-tall">
      <p><span class="md-tag-inline">1 &middot; 1988&ndash;91 SHIFT</span> The peace process opened in December 1988 when Arafat addressed the UN in Geneva, recognised Israel&rsquo;s right to exist, accepted Resolutions 242 and 338, and renounced terrorism, prompting direct US talks. Soon after, the end of the Cold War removed Soviet backing from Arab hardliners, while Arafat&rsquo;s support for Iraq in the 1991 Gulf War cost the PLO Gulf funding. Using unrivalled US leverage, President Bush co-sponsored the 1991 Madrid Conference, bringing Israelis, Arab states, and Palestinian delegates including Hanan Ashrawi face to face.</p>
      <p><span class="md-tag-inline">2 &middot; 1993&ndash;94 BREAKTHROUGH</span> When public Madrid talks stalled, Israeli PM Yitzhak Rabin and the PLO opened secret back-channel talks in Norway. This led to the Oslo I Accord signed on the White House lawn in September 1993, exchanging mutual recognition for interim self-rule under the Palestinian National Authority in Gaza and Jericho. With that taboo broken, Rabin and King Hussein signed the Israel-Jordan Peace Treaty in October 1994.</p>
      <p><span class="md-tag-inline">3 &middot; 1995 STRAIN</span> However, deferred issues like borders, Jerusalem, refugees, and expanding settlements left opponents furious on both sides. Hamas launched suicide bombings against Israeli buses while Jewish extremist Baruch Goldstein killed 29 worshippers in Hebron in February 1994. Although Oslo II divided the West Bank into Areas A, B, and C in September 1995, right-wing Israeli extremist Yigal Amir assassinated Rabin on 4 November 1995, stalling momentum sharply.</p>
    </div>

    <div class="cme-plan-bar">
      <div class="cme-pb-h">3-PHASE EXAM PLAN (FULL 1988&ndash;95 WINDOW &mdash; STOP AT NOV 1995!)</div>
      <div class="cme-pb-grid">
        <div><b>1. Opening (1988&ndash;91):</b> Geneva UN speech, Cold War end, Gulf War &amp; Madrid 1991.</div>
        <div><b>2. Breakthrough (1993&ndash;94):</b> Secret Norway talks &rarr; Oslo I &amp; Israel&ndash;Jordan Treaty.</div>
        <div><b>3. Strain (1994&ndash;95):</b> Hebron, Hamas, Oslo II Areas A/B/C &amp; Rabin killed (Nov 1995).</div>
      </div>
    </div>

    <div class="cme-upgrade-box">
      <div class="cme-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: DON&rsquo;T STOP AT THE 1993 HANDSHAKE!</div>
      <div class="cme-up-weak">&ldquo;In 1993 Yitzhak Rabin and Yasser Arafat shook hands at the White House and signed the Oslo Accords. This brought peace to the Middle East and solved the conflict.&rdquo;</div>
      <ul>
        <li><b>Why this caps at Level 1&ndash;2 (2&ndash;4/8):</b> Skips <b>1988 Geneva, 1991 Madrid, 1994 Jordan treaty, Hebron/Hamas backlash, Oslo II, and Nov 1995</b> &mdash; and falsely claims Oslo solved the conflict!</li>
        <li><b>The 8/8 fix (above):</b> Covers the whole <b>1988&ndash;95</b> span accurately, naming deferred final-status issues and opposition on both sides without drifting past <b>4 November 1995</b>.</li>
      </ul>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 8/8 (LEVEL 3)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. 4+ Aspects Across 1988&ndash;95:</b> 1988 UN speech, Gulf War/Madrid, secret Oslo I, Jordan 1994, Oslo II &amp; Nov 1995.</div>
        <div><b>2. Balanced Perspectives:</b> Includes Hanan Ashrawi, mutual recognition, Hamas attacks, Hebron 1994, and Yigal Amir.</div>
        <div><b>3. Tight Causal Glue:</b> &ldquo;prompting&rdquo;, &ldquo;Using unrivalled US leverage&rdquo;, &ldquo;When public talks stalled&rdquo;, &ldquo;With that taboo broken&rdquo;.</div>
        <div><b>4. Stops Cleanly at Nov 1995:</b> Zero anachronisms or post-1995 commentary.</div>
      </div>
    </div>

    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Mentioning anything after <b>4 November 1995</b> earns zero marks on Option P5 &mdash; end your narrative cleanly with Oslo II and Rabin&rsquo;s assassination.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2B Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmePracticeBModels3({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-dual-blocks" data-page="${pageNo}" data-kind="practiceB-models-3">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2B Grade 9 Answers (3 of 4)</div>
      <div class="mini-right">Q3 Options 1 &amp; 2 &middot; 8m each</div>
    </header>
    <div class="md-intro" style="margin-bottom:2mm;">
      <h1>Unseen Paper 2B Answers: Q3 Options 1 &amp; 2 (8 marks each)</h1>
      <p>Full 8/8 answers for the first two Q3 choices on page ${pm.practiceBSec} (Option 3 is on page ${pageNo + 1}).</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3 OPT 1</span><span class="md-btitle">King David Hotel Bombing (1946) &rarr; End of British Mandate</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>The bombing of the King David Hotel in July 1946 was highly important because it broke remaining British willingness to govern Palestine. Disguised Irgun militants led by Menachem Begin planted explosives in milk churns beneath the British administrative wing, killing 91 British, Arab, and Jewish civilians and staff. Shocked newspapers and MPs in London questioned why British troops were dying to enforce an unworkable Mandate, sharply weakening political support in Attlee&rsquo;s exhausted post-war government for keeping thousands of soldiers stationed in Palestine.</p>
        <p>The attack also fractured cooperation among Zionist groups themselves and hardened government resolve to exit. Horrified by the scale of civilian casualties, mainstream Haganah leaders condemned Irgun&rsquo;s tactics and stepped back from the brief United Resistance Movement. Facing escalating violence alongside heavy financial debt, harsh winter shortages in Britain, and strong US pressure over Holocaust refugees, London soon concluded Palestine could not be policed peacefully at an acceptable cost. Therefore, although Britain waited until February 1947 to refer the issue to the UN, the King David Hotel bombing mattered decisively for ending the Mandate because it shattered British public resolve, split Zionist militias, and pushed ministers toward withdrawal.</p>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3 OPT 2</span><span class="md-btitle">Cairo Conference (1964) &rarr; Escalation of Conflict, 1964&ndash;67</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>The January 1964 Cairo Conference was deeply important because it turned separate Arab complaints into coordinated political and military pressure against Israel. Hosted by Egyptian President Gamal Abdel Nasser, Arab League leaders agreed to create the Palestine Liberation Organization under Ahmad Shukeiri and establish a Unified Arab Command to coordinate armies across neighbouring borders. Even though Arab governments remained divided in practice, uniting behind these new bodies raised rhetoric across the region and alarmed Israeli defence planners, who feared facing a more organised coalition. This meant the conference directly sharpened regional suspicion and helped drive the escalation of conflict in the Middle East in the years 1964&ndash;67.</p>
        <p>Even more immediately, delegates at Cairo approved plans to divert the headwaters of the River Jordan away from Israel&rsquo;s newly built National Water Carrier. Water was vital for Israeli farming and expanding towns, so Israel treated Arab diversion works along the Syrian frontier as a serious threat to survival. Israeli artillery and air strikes destroyed Syrian engineering sites between 1964 and 1966, triggering tit-for-tat clashes, Syria&rsquo;s growing backing for cross-border raids, and the April 1967 air battle that swept away restraint. Therefore, the Cairo Conference mattered hugely for the escalation of conflict in the Middle East in the years 1964&ndash;67 because its military plans and water-diversion scheme sparked border fighting that built directly toward the Six-Day War.</p>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2B Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmePracticeBModels4({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill cme-tight-foot" data-page="${pageNo}" data-kind="practiceB-models-4">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2B Grade 9 Answers (4 of 4)</div>
      <div class="mini-right">Q3 Option 3 &amp; Key Spellings</div>
    </header>
    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Unseen Paper 2B Answers: Q3 Option 3 &amp; Precision Check</h1>
      <p>Full 8/8 answer for the third Q3 choice on page ${pm.practiceBSec}, plus essential names &amp; spellings to lock in before exam day.</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3 OPT 3</span><span class="md-btitle">Israeli Attack on Gaza (1955) &rarr; Israel&ndash;Egypt Relations</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>Israel&rsquo;s February 1955 raid on Gaza shattered hopes of quiet border diplomacy and pushed Egypt rapidly toward a major arms build-up. Responding to cross-border guerrilla raids on 28 February 1955, Israeli paratroopers attacked Egyptian military posts in Gaza under Operation Black Arrow, killing 38 Egyptian soldiers. The stinging defeat publicly humiliated Gamal Abdel Nasser and exposed how poorly equipped Egypt&rsquo;s army was compared with Israeli forces. Determined to defend his leadership and modernise Egypt&rsquo;s military, Nasser turned away from reluctant Western suppliers and signed the September 1955 Czech Arms Deal, trading Egyptian cotton for 200 MiG-15 fighter jets and 300 heavy tanks.</p>
        <p>This sudden arms shift broke the regional balance of power and put Israel and Egypt on a direct collision course toward war. Alarmed by Soviet-bloc weapons pouring into Cairo and Nasser&rsquo;s growing support for fedayeen border raids from Gaza, Prime Minister David Ben-Gurion concluded Egypt was preparing a major offensive and sought French arms and alliance in return. As hostilities spiralled through 1956, Nasser&rsquo;s nationalisation of the Suez Canal gave Israel the chance to join Britain and France in the secret S&egrave;vres plot and invade Sinai in October 1956. Therefore, the 1955 Gaza attack mattered decisively for relations between Israel and Egypt because it triggered an arms race and escalated border tension into the Suez Crisis.</p>
      </div>
    </div>

    <div class="cme-plan-bar">
      <div class="cme-pb-h">2-SHIFT EXAM PLAN (Q3 OPT 3: GAZA ATTACK 1955 &rarr; ISRAEL&ndash;EGYPT RELATIONS)</div>
      <div class="cme-pb-grid">
        <div><b>Shift 1 (Arms Race):</b> 28 Feb 1955 raid killed 38 troops &rarr; Sept 1955 Czech Arms Deal.</div>
        <div><b>Shift 2 (Road to War):</b> Alarmed Ben-Gurion, boosted fedayeen raids &rarr; S&egrave;vres &amp; Oct 1956 Sinai war.</div>
        <div><b>Link Back to Y:</b> Turned local border clashes into an arms race and full Suez Crisis.</div>
      </div>
    </div>

    <div class="cme-upgrade-box">
      <div class="cme-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: AVOIDING &ldquo;THE RAID WAS PART OF SUEZ&rdquo;</div>
      <div class="cme-up-weak">&ldquo;In 1955 Israel attacked Gaza together with Britain and France because Nasser had just taken over the Suez Canal.&rdquo;</div>
      <ul>
        <li><b>Why this caps at Level 1&ndash;2 (2&ndash;3/8):</b> Chronological mix-up &mdash; Feb 1955 Gaza came <b>17 months before</b> July 1956 nationalisation and Oct 1956 S&egrave;vres!</li>
        <li><b>The 8/8 fix (above):</b> Tracks the exact chain: <b>28 Feb 1955 Operation Black Arrow / 38 dead &rarr; Sept 1955 Czech Arms Deal &rarr; fedayeen escalation &rarr; Oct 1956 Suez War</b>.</li>
      </ul>
    </div>

    <div class="md-block md-block-padded" style="margin-top:0;padding:2.4mm 3.2mm;gap:1.4mm;">
      <div class="md-bhead">
        <div><span class="ex-qnum">KEY TERMS</span><span class="md-btitle">15 High-Value Names &amp; Terms to Spell Accurately</span></div>
        <span class="ex-marks">Boost clarity &amp; confidence!</span>
      </div>
      <div class="md-why md-why-lg" style="margin-top:0.6mm;padding:2mm 2.2mm;">
        <div class="md-why-grid md-why-grid-lg" style="grid-template-columns:repeat(5, 1fr);gap:1.8mm 1.8mm;text-align:center;">
          <div><b>Balfour</b><br><span>(1917 letter)</span></div>
          <div><b>Ben-Gurion</b><br><span>(hyphenated)</span></div>
          <div><b>al-Nakba</b><br><span>(1948 crisis)</span></div>
          <div><b>S&egrave;vres</b><br><span>(1956 deal)</span></div>
          <div><b>Nasser</b><br><span>(double s)</span></div>
          <div><b>Karameh</b><br><span>(1968 clash)</span></div>
          <div><b>Shukeiri</b><br><span>(PLO 1964)</span></div>
          <div><b>Yom Kippur</b><br><span>(double p)</span></div>
          <div><b>Kissinger</b><br><span>(double s)</span></div>
          <div><b>Begin</b><br><span>(1977&ndash;83 PM)</span></div>
          <div><b>Intifada</b><br><span>(1987&ndash;93)</span></div>
          <div><b>Arafat</b><br><span>(PLO chair)</span></div>
          <div><b>Ashrawi</b><br><span>(Madrid 1991)</span></div>
          <div><b>Rabin</b><br><span>(Oslo 1993)</span></div>
          <div><b>UNRWA</b><br><span>(1949 relief)</span></div>
        </div>
      </div>
    </div>

    <div class="cme-phrase-bank">
      <div class="cme-phrase-h">3-SECOND SELF-CHECK FOR EVERY PAPER 2P ANSWER</div>
      <div class="cme-phrase-grid">
        <div><b>Q1(a)/(b):</b> Did I write ONLY what changed AFTER each named event?</div>
        <div><b>Q2 (Narrative):</b> Did I join 3+ aspects using &ldquo;as a result / consequently&rdquo;?</div>
        <div><b>Q3 (Importance):</b> Did EVERY paragraph end linking straight back to Y?</div>
        <div><b>Tone (Impartial):</b> Did I name exact factions/governments without taking sides?</div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2B Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmePracticeBSelfMark({ meta, pm, qrSvg, pageNo, totalPages }) {
  const rows = [
    ['Q1(a)', '/ 4', 'PLO relocated to Lebanon (mid-1971), Fatahland, 1975 civil war & raids.', 'KT 2.4 / 3.2 (pp. 24–25)'],
    ['Q1(b)', '/ 4', 'Camp David 1978 → Treaty of Washington 1979, Sinai & Arab League.', 'KT 3.1 (pp. 30–31)'],
    ['Q2', '/ 8', '1988 UN &rarr; Gulf War/Madrid &rarr; Oslo I &rarr; Jordan &rarr; Oslo II/1995.', 'KT 3.3–3.4 (pp. 34–37)'],
    ['Q3 #1', '/ 8', '2–3 points tied straight to Y (Mandate / escalation / Egypt–Israel).', 'KT 1.1 / 1.3 / 2.1'],
    ['Q3 #2', '/ 8', '2–3 points tied straight to Y (zero flat storytelling).', 'KT 1.1 / 1.3 / 2.1'],
  ];

  return `
  <section class="page recto info-page selfmark-page" data-page="${pageNo}" data-kind="practiceB-selfmark">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2B Self-Mark &amp; Progress Tracker</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="htu-head" style="margin-bottom:2.4mm;">
      <h1>Self-Mark Paper 2B &amp; Compare Your Progress</h1>
      <p>Score your script honestly against pages ${pm.practiceBModelsStart}&ndash;${pm.practiceBModelsEnd}, then compare your jump from Paper 2A (p. ${pm.practiceASelfMark})!</p>
    </div>

    <table class="sm-table">
      <thead><tr><th class="sm-q">Q</th><th class="sm-mk">Mark</th><th class="sm-crit">Full-Mark Check (Tick If Hit!)</th><th class="sm-go">Spread to Re-Blurt</th></tr></thead>
      <tbody>
        ${rows.map(([q, mk, crit, go]) => `<tr><td class="sm-q"><b>${esc(q)}</b></td><td class="sm-mk">___ ${esc(mk)}</td><td class="sm-crit"><span class="chk-sq" style="margin-right:1.6mm;"></span>${crit}</td><td class="sm-go">${esc(go)}</td></tr>`).join('')}
        <tr class="sm-total-row"><td class="sm-q"><b>TOTAL</b></td><td class="sm-mk"><b>___ / 32</b></td><td colspan="2" class="sm-crit"><b>Paper 2A Total: ___ / 32 &nbsp;&rarr;&nbsp; Paper 2B Total: ___ / 32 &nbsp;(Change: ______)</b></td></tr>
      </tbody>
    </table>

    <div class="sm-bench-strip">
      <b>Progress Check:</b> Even a <b>+3 to +6 mark jump</b> between Paper 2A and Paper 2B adds real confidence on exam day. Proportionally vs June 2024 overall 168-mark Edexcel boundaries: <b>~16/32 (G4) &middot; ~23/32 (G7) &middot; ~28/32 (G9)</b> &mdash; indicative only, not standalone official boundaries.
    </div>

    <div class="sm-feedback-qr">
      <div class="sm-qr-box">${qrSvg(meta.mockReviewUrl2)}</div>
      <div class="sm-qr-txt">
        <div class="cp-qr-kicker">FREE DIGITAL TOOL &middot; ZERO LOGINS &middot; 100% PRIVATE IN YOUR BROWSER</div>
        <h3>Get Tailored Paper 2B Feedback &amp; Final Exam Plan</h3>
        <p>Scan this QR code to open HistoryStep&rsquo;s free <b>Mock Review Studio</b> with <b>all Paper 2B questions from page ${pm.practiceBSec} pre-loaded</b>. Enter your marks above for instant targeted advice &mdash; zero sign-up or data upload.</p>
      </div>
    </div>

    <div class="sm-targets-wrap">
      <div class="sec-h">My Final Pre-Exam Action Plan <span>Read this the night before Paper 2!</span></div>
      <div class="sm-target-box"><div class="sm-t-lbl">1. Question habit I improved MOST between Paper 2A and Paper 2B:</div><div class="line"></div><div class="line"></div></div>
      <div class="sm-target-box"><div class="sm-t-lbl">2. One final weak Key Topic or spread number to review during exam week:</div><div class="line"></div><div class="line"></div></div>
      <div class="sm-target-box"><div class="sm-t-lbl">3. Two exact dates or treaties I will double-check on pages 42&ndash;43:</div><div class="line"></div><div class="line"></div></div>
    </div>

    <div class="sm-retest-strip">
      <b>QUIZ ANSWER KEY NEXT:</b> Turn over to <b>pages ${pm.quizAnsStart}&ndash;${pm.quizAnsEnd}</b> for the complete <b>Q1&ndash;Q120 Retrieval Answer Key</b> &mdash; then revisit p. ${pm.backInside} for free British Studio audio!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// SCOPED EXTRA CSS — ZERO DOUBLE margin-top:auto, UPGRADE LABS & SCOREBOARD
// =========================================================================

export const CME_EXTRA_CSS = `
    /* Prevent double margin-top:auto splitting whitespace below bottom boxes */
    .cme-tight-foot .footer,
    .cme-ct-16 .footer,
    .cme-terms-page .footer,
    .cme-caps-page .footer,
    .cme-exw-page .footer { margin-top: 0; }

    /* p. 4 Targets & Scoreboard + tightened 16-row Contents */
    .cme-ct-16 .ct-table td { padding: 2.85mm 2.2mm; font-size: 8.2pt; }
    .cme-ct-16 .ct-table th { padding: 2.1mm 2.2mm; }
    .cme-ct-16 .ct-backmatter { margin-top: auto; padding: 3.9mm 4mm; margin-bottom: 2.4mm; }
    .cme-score-strip {
      border: 1.1pt solid #000000;
      border-left: 3.2pt solid #000000;
      border-radius: 1.3mm;
      padding: 2.1mm 3.4mm;
      background: #f8fafc;
      margin: 1.4mm 0 1.4mm;
      flex-shrink: 0;
    }
    .cme-sc-head {
      font-size: 7pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #000000;
      border-bottom: 0.8pt solid #000000;
      padding-bottom: 0.9mm;
      margin-bottom: 1.4mm;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .cme-sc-head span { font-size: 6.7pt; font-weight: 600; text-transform: none; letter-spacing: 0; color: #4b5563; }
    .cme-sc-top {
      display: flex;
      gap: 6mm;
      font-size: 8pt;
      margin-bottom: 1.5mm;
      color: #111827;
    }
    .cme-sc-top > div { display: flex; align-items: flex-end; gap: 1.8mm; flex: 1; }
    .cme-sc-line { display: inline-block; flex: 1; border-bottom: 0.85pt solid #000000; height: 3.4mm; }
    .cme-sc-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 1.8mm;
    }
    .cme-sc-cell {
      border: 0.8pt solid #000000;
      border-radius: 0.9mm;
      background: #ffffff;
      padding: 1.4mm 1mm;
      text-align: center;
    }
    .cme-sc-cell span { display: block; font-size: 6.1pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #4b5563; margin-bottom: 0.8mm; }
    .cme-sc-cell b { display: block; font-size: 8.2pt; font-weight: 800; color: #000000; }

    /* Facing 2-page 4-Map Atlas Spread (pp. 42-43) — 2x larger portrait maps */
    .cme-map-stack {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 3.4mm;
      min-height: 0;
      margin-bottom: 2.2mm;
    }
    .cme-map-row {
      flex: 1;
      display: grid;
      grid-template-columns: 112mm minmax(0, 1fr);
      gap: 3mm;
      border: 1pt solid #000000;
      border-radius: 1.3mm;
      padding: 1.9mm;
      background: #ffffff;
      min-height: 0;
      overflow: hidden;
    }
    .cme-map-row-img {
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f8fafc;
      border: 0.6pt solid #cbd5e1;
      overflow: hidden;
      min-height: 0;
    }
    .cme-map-row-img img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }
    .cme-map-row-meta {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1.6mm;
      min-height: 0;
      padding: 0.5mm 0.4mm;
    }
    .cme-rm-tag {
      font-size: 6.3pt;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      background: #111827;
      color: #ffffff;
      padding: 1mm 1.8mm;
      border-radius: 0.8mm;
      align-self: flex-start;
    }
    .cme-map-row-meta h2 {
      font-family: 'Lora', Georgia, serif;
      font-size: 11.4pt;
      line-height: 1.18;
      color: #000000;
      margin: 0;
    }
    .cme-rm-cap {
      font-size: 7.35pt;
      line-height: 1.36;
      color: #1f2937;
      margin: 0;
    }
    .cme-rm-stats {
      border-top: 0.7pt solid #cbd5e1;
      border-bottom: 0.7pt solid #cbd5e1;
      padding: 1.6mm 0;
      display: flex;
      flex-direction: column;
      gap: 1mm;
    }
    .cme-rm-stats > div {
      display: flex;
      justify-content: space-between;
      gap: 2mm;
      font-size: 7.15pt;
      line-height: 1.25;
    }
    .cme-rm-stats span { color: #4b5563; font-weight: 600; }
    .cme-rm-stats b { color: #000000; font-weight: 800; text-align: right; }
    .cme-rm-key {
      background: #f8fafc;
      border: 0.65pt solid #cbd5e1;
      border-radius: 0.9mm;
      padding: 1.6mm 2mm;
      display: flex;
      flex-direction: column;
      gap: 1.05mm;
      font-size: 6.85pt;
      line-height: 1.25;
      color: #111827;
    }
    .cme-rm-kh { font-size: 5.9pt; font-weight: 800; letter-spacing: 0.06em; color: #374151; margin-bottom: 0.2mm; }
    .cme-rm-key > div { display: flex; align-items: center; gap: 1.6mm; }
    .cme-rm-key i { display: inline-block; width: 4.5mm; height: 2.9mm; border: 0.65pt solid #111827; flex-shrink: 0; border-radius: 0.3mm; }
    .cme-rm-key i.sw-light { background: #e5e7eb; }
    .cme-rm-key i.sw-hatch { background: repeating-linear-gradient(-45deg, #ffffff 0, #ffffff 0.85mm, #111827 0.85mm, #111827 1.3mm); }
    .cme-rm-key i.sw-hatch2 { background: repeating-linear-gradient(45deg, #ffffff 0, #ffffff 0.85mm, #374151 0.85mm, #374151 1.25mm); }
    .cme-rm-key i.sw-dark { background: #374151; }
    .cme-rm-key i.sw-line { border: none; border-top: 1.4pt dashed #111827; height: 0; border-radius: 0; }
    .cme-rm-exam {
      font-size: 7.05pt;
      line-height: 1.34;
      background: #f3f4f6;
      border-left: 2.4pt solid #000000;
      padding: 1.6mm 2mm;
      color: #111827;
    }

    /* Full-page Treaties (p. 44) & Balanced Language (p. 45) */
    .cme-treaty-spacious td { padding: 3.45mm 2.4mm !important; font-size: 8.2pt; line-height: 1.4; }
    .cme-treaty-spacious th { padding: 2.6mm 2.4mm !important; font-size: 7.15pt; }
    .cme-res-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 2.8mm;
      margin-top: 2mm;
    }
    .cme-res-card {
      border: 0.9pt solid #000000;
      border-radius: 1.1mm;
      padding: 3.1mm 3mm;
      background: #f8fafc;
    }
    .cme-res-top { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.2mm; border-bottom: 0.6pt solid #cbd5e1; padding-bottom: 0.9mm; }
    .cme-res-top b { font-size: 8.5pt; color: #000000; }
    .cme-res-top span { font-size: 6.4pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; background: #111827; color: #fff; padding: 0.5mm 1.5mm; border-radius: 0.6mm; }
    .cme-res-card p { font-size: 7.65pt; line-height: 1.4; color: #1f2937; margin: 0; }

    .cme-term-spacious td { padding: 4.05mm 2.4mm !important; font-size: 8.05pt; line-height: 1.38; }
    .cme-term-spacious th { padding: 2.5mm 2.4mm !important; font-size: 7.1pt; }
    .cme-impartial-box {
      margin-top: 3mm;
      border: 1pt solid #000000;
      border-radius: 1.2mm;
      background: #ffffff;
      flex-shrink: 0;
    }
    .cme-ib-h {
      background: #111827;
      color: #ffffff;
      font-size: 7pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 1.8mm 2.8mm;
      border-radius: 0.9mm 0.9mm 0 0;
    }
    .cme-ib-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2.8mm;
      padding: 2.8mm 2.8mm;
      font-size: 7.55pt;
      line-height: 1.4;
      color: #111827;
    }
    .cme-upgrade-mini {
      margin-top: 2.8mm;
      border: 0.9pt solid #000000;
      border-radius: 1.2mm;
      padding: 2.4mm 2.8mm;
      background: #f8fafc;
      flex-shrink: 0;
    }
    .cme-um-h { font-size: 6.7pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 0.7pt solid #000; padding-bottom: 0.9mm; margin-bottom: 1.8mm; }
    .cme-um-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.8mm; font-size: 7.55pt; line-height: 1.38; color: #111827; }
    .cme-um-col b { display: block; font-size: 7pt; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 0.7mm; }

    /* p. 43 legacy hook (used only if compact terms layout renders) */
    .cme-terms-page .cme-ref-tbl td { padding: 2.55mm 2mm; }
    .cme-terms-page .cme-term-tbl td { padding: 2.45mm 1.9mm; }
    .cme-terms-page .ex-check-strip { margin-top: auto; margin-bottom: 2.4mm; padding: 2.6mm 3.2mm; }

    /* p. 57 Caps & Glossary bottom clock strip */
    .cme-caps-clock { margin-top: auto; margin-bottom: 2.4mm; padding: 2.3mm 3.2mm; }

    /* Writing Booklet Q1a/b & Q2 Plan pages */
    .cme-exw-page .exw-mini-bar { margin-top: auto; margin-bottom: 2.2mm; padding: 1.9mm 2.8mm; }
    .cme-exw-page:not(:has(.exw-mini-bar)) .footer { margin-top: auto; }
    .cme-exw-page .cme-plan-strip div { height: 30mm; }

    /* Grade 5 -> Grade 9 Upgrade Lab & 3-Phase / 2-Shift Plan Bars */
    .cme-plan-bar {
      border: 0.95pt solid #000000;
      border-radius: 1.2mm;
      padding: 2.4mm 3mm;
      background: #f8fafc;
      margin-top: 2.4mm;
      margin-bottom: 2.4mm;
      flex-shrink: 0;
    }
    .cme-pb-h {
      font-size: 6.7pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #000000;
      border-bottom: 0.7pt solid #000000;
      padding-bottom: 0.9mm;
      margin-bottom: 1.5mm;
    }
    .cme-pb-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2.6mm;
      font-size: 7.45pt;
      line-height: 1.35;
      color: #1f2937;
    }
    .cme-pb-grid b { color: #000000; }

    .cme-upgrade-box {
      border: 1pt solid #000000;
      border-radius: 1.2mm;
      overflow: hidden;
      background: #ffffff;
      margin-top: 0;
      margin-bottom: 2.4mm;
      flex-shrink: 0;
    }
    .cme-up-h {
      background: #111827;
      color: #ffffff;
      font-size: 6.75pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 1.5mm 2.8mm;
    }
    .cme-up-weak {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 8.1pt;
      line-height: 1.4;
      color: #1f2937;
      background: #f3f4f6;
      border-bottom: 0.7pt dashed #6b7280;
      padding: 2.1mm 2.8mm;
    }
    .cme-upgrade-box ul {
      padding: 2mm 2.8mm 2.1mm 6mm;
      margin: 0;
    }
    .cme-upgrade-box li {
      font-size: 7.65pt;
      line-height: 1.37;
      color: #111827;
      margin-bottom: 1mm;
    }
    .cme-upgrade-box li:last-child { margin-bottom: 0; }

    /* Tight-foot model pages: flush bottom boxes & balanced vertical fill */
    .cme-tight-foot .md-why-p67 { margin-top: 0; margin-bottom: 2.2mm; padding: 2.6mm 3.4mm; }
    .cme-tight-foot .md-compare-card { margin-top: 0; margin-bottom: 2.4mm; }
    .cme-tight-foot .md-check-box { margin-top: 0; margin-bottom: 2.2mm; }
    .cme-tight-foot .cme-phrase-bank { margin-top: 0; margin-bottom: 2.2mm; padding: 2.4mm 3mm; }
    .cme-tight-foot .cme-answer-tall {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .cme-tight-foot .cme-answer-tall p { font-size: 9.55pt; line-height: 1.6; margin-bottom: 3.1mm; }
    .cme-tight-foot .cme-answer-tall p:last-child { margin-bottom: 0; }
    .cme-tight-foot[data-kind="models-q2"] .cme-answer-tall p,
    .cme-tight-foot[data-kind="practiceA-models-2"] .cme-answer-tall p,
    .cme-tight-foot[data-kind="practiceB-models-2"] .cme-answer-tall p {
      font-size: 9.35pt;
      line-height: 1.53;
      margin-bottom: 2.6mm;
    }
    .cme-tight-foot[data-kind="models-q2"] .cme-plan-bar,
    .cme-tight-foot[data-kind="practiceA-models-2"] .cme-plan-bar,
    .cme-tight-foot[data-kind="practiceB-models-2"] .cme-plan-bar {
      margin: 2mm 0;
      padding: 2mm 2.8mm;
    }
    .cme-tight-foot[data-kind="models-q1"] .md-block {
      flex: 1;
      justify-content: center;
      padding: 3.4mm 4mm;
      margin-bottom: 2.8mm;
    }
    .cme-tight-foot[data-kind="practiceA-models-1"] .md-block,
    .cme-tight-foot[data-kind="practiceB-models-1"] .md-block {
      flex: 1;
      justify-content: space-between;
      padding: 4mm 4.2mm;
      margin-bottom: 3mm;
    }
    .cme-tight-foot[data-kind="practiceA-models-1"] .md-answer-p66 p,
    .cme-tight-foot[data-kind="practiceB-models-1"] .md-answer-p66 p {
      font-size: 9.7pt;
      line-height: 1.62;
    }
    .cme-tight-foot[data-kind="practiceA-models-4"] .md-block {
      flex: 1;
      justify-content: center;
      padding: 3.6mm 4.2mm;
      margin-bottom: 2.4mm;
    }
    .cme-tight-foot[data-kind="practiceA-models-4"] .md-answer-p66 p {
      font-size: 9.8pt;
      line-height: 1.68;
      margin-bottom: 3.2mm;
    }
    .cme-tight-foot[data-kind="practiceA-models-4"] .md-answer-p66 p:last-child { margin-bottom: 0; }
    .cme-tight-foot[data-kind="practiceB-models-4"] .md-block:first-of-type {
      flex: 1;
      justify-content: center;
      padding: 3.4mm 4mm;
      margin-bottom: 2.2mm;
    }
`;

// =========================================================================
// KDP UPLOAD LISTING SHEET (Conflict in the Middle East, 92p)
// =========================================================================

export function buildCmeListingSheetMd({ meta, data, dims, interiorFile, coverFile }) {
  return `# Amazon KDP Upload Listing Sheet — ${meta.displayTitle}

> **Generated:** ${new Date().toISOString().slice(0, 10)} · **Files in this folder:** \`${interiorFile}\` & \`${coverFile}\`

---

## 1. Exact Paperback Details (Tab 1 in KDP)

| Field | Value to Paste |
| :--- | :--- |
| **Language** | English |
| **Book Title** | \`Conflict in the Middle East: The 1-Min Knowledge & Blurt Revision Book\` |
| **Subtitle** | \`For Edexcel Paper 2 (1HI0/P5): 1945–95 — 16 Blurt Spreads, 4 Maps, 120 Quiz Qs & 2 Unseen Practice Papers\` |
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
<p><b>Most GCSE History students know they should revise — fewer know how to make facts, dates, treaties, and calm balanced analysis stick until exam day.</b></p>
<p>The <b>HistoryStep 1-Min Knowledge &amp; Blurt Revision Book</b> combines explained revision notes AND structured active-recall blurt sheets inside one calm, strictly impartial A4 paperback. Every single topic sits on a matched <b>2-page facing spread</b>:</p>
<ul>
  <li><b>Left Page (Knowledge Sheet):</b> 3 core pillars, 9 explained specifics with bolded dates and names, causal <b>&rarr;</b> links, Verdict, <i>Or argue</i> counter-point, and offline Going Deeper clues.</li>
  <li><b>Right Page (Recall Blurt Sheet):</b> Cover the left page, write what you remember on spacious 8.5&nbsp;mm ruled lines, uncover immediately, and fix every gap in green pen — zero phone needed.</li>
</ul>
<p><b>Inside this ${dims.totalPages}-page A4 book (aligned to Pearson Edexcel GCSE 9–1 Paper 2 Period Study, Option P5, 2026 onwards):</b></p>
<ul>
  <li>All <b>3 Key Topics</b> (1945–95, plus 1915–39 Mandate background): The Birth of the State of Israel (1945–63), The Escalating Conflict (1964–73), and Attempts at a Solution (1974–95).</li>
  <li><b>${data.lessons.length} facing spreads</b> (${data.lessons.length * 9} explained facts + causal links), strictly balanced across Israeli, Palestinian, Arab state, British, US, and UN perspectives in line with UK Education Act 1996 ss.406–407.</li>
  <li><b>4-Map Territorial Shift Atlas (1947, 1949, 1967 &amp; 1995 Oslo II)</b> plus a <b>10-Agreement Resolutions &amp; Treaties Reference</b> and <b>8 Contested Terms Balanced Wording Table</b>.</li>
  <li><b>Contents &amp; Spaced-Recall Tracker</b> (Blurt / Re-test / Ready mastery ticks), <b>50-Year Roadmap</b>, <b>25-row Re-Test List</b> &amp; <b>Who&rsquo;s Who Dossier (20 balanced figures &amp; institutions) + 15 Anchor Dates</b>.</li>
  <li><b>120 Quick-Fire Retrieval Quiz Questions</b> (KT 1–KT 3 + three Mixed-KT Challenges) with a <b>complete Answer Key at the back</b>.</li>
  <li><b>Paper 2P Exam Technique Cheat Sheet</b> (32 marks, 55 mins — updated 1h 50m Paper 2 timing &amp; 2025/2026+ split Q1(a)/(b) format), Top 8 Mark Caps, 10-Term Glossary &amp; <b>4 Annotated Grade 9 Worked Model Answers</b> (Q1 4+4m, Q2 Narrative 8m, Q3a &amp; Q3b Importance 8m each).</li>
  <li><b>TWO Full Unseen Exam-Style Practice Papers (Option P5, 32 marks each!)</b>, each with <b>6 ruled timed writing pages</b> (12 total), complete Grade 9 worked answers for <b>all</b> Q3 choices, Self-Marking Guides, a Progress Comparison Tracker &amp; <b>free QR Mock Feedback Generators</b> (zero logins, 100% browser-private).</li>
  <li><b>Free QR Digital Companion:</b> Scan any spread QR for British Studio 1-Min Audio Recaps, interactive Hide &amp; Blurt mode, and extra mock papers at historystep.co.uk (zero logins).</li>
</ul>
<p><b>100% genuine archives &amp; original Natural Earth cartography — zero AI-generated artwork.</b> Independent publication by HistoryStep; not endorsed by or affiliated with Pearson Education Ltd or Edexcel.</p>
\`\`\`

---

## 2. Exact Paperback Content & Print Settings (Tab 2 in KDP)

| Setting | Exact Selection |
| :--- | :--- |
| **ISBN** | **Free KDP ISBN (£0 — Phase 1 locked)** *(leave Expanded Distribution **OFF**; upgrade to Nielsen UK 100-pack after ~150 sales / before Hardcovers & IngramSpark)* |
| **Low-Content Book?** | **LEAVE UNTICKED!** *(This is a full educational revision book with 50%+ explained content — ticking Low-Content kills Look Inside & free ISBN!)* |
| **Large-Print Book?** | Leave unticked |
| **AI-Generated Content Disclosure** | **Yes** — Texts: \`Some sections, with extensive editing\`; Images: \`None\`; Translations: \`None\` |
| **Ink and Paper Type** | **Black & white interior with white paper** |
| **Trim Size** | **8.27 x 11.69 in (A4)** |
| **Bleed Settings** | **No Bleed** |
| **Paperback Cover Finish** | **Matte** *(recommended for museum-grade archival look & feel)* |
| **Manuscript Upload** | \`${interiorFile}\` (**${dims.totalPages} pages**, 595.28 × 841.89 pt) |
| **Cover Upload** | Choose **Upload a cover you already have (print-ready PDF only)** → \`${coverFile}\` (**${dims.coverWIn} × ${dims.coverHIn} in** · spine **${dims.spineIn} in / ${dims.spineMm} mm** · **${dims.coverWPt} × ${dims.coverHPt} pt**) |
| **Barcode Checkbox** | **LEAVE UNTICKED** *(Pure solid white 56 × 34 mm barcode reserve on lower-right back cover.)* |

---

## 3. UK Pricing & Profit Breakdown (Tab 3 in KDP)

- **Printing Cost (Amazon.co.uk, Large Trim A4, B&W, 24–110p flat tier):** **£2.15** per copy
- **Royalty Rate:** **60%** at £7.99 or above

| UK List Price | Printing Cost | Net Royalty Per Copy Sold |
| :---: | :---: | :---: |
| **£7.99** *(Recommended — matches Medicine & Weimar series!)* | £2.15 | **£2.64** |
| **£8.99** | £2.15 | **£3.24** |
| **£9.99** | £2.15 | **£3.84** |

> **UK VAT Watchdog:** Printed books are **0% zero-rated for VAT** in the UK. After launch, check Amazon.co.uk to confirm 0% VAT.

---

## 4. Physical Proof Copy Checklist (Order Before Publishing!)

1. Click **Request Printed Proof** at the bottom of Tab 2 (~£2.15 + ~£3 UK shipping).
2. Inspect the physical copy in daylight:
   - Check ink contrast on the 2-page 4-Map Territorial Atlas (pp. 42–43 hatching & swatch match), Left Page \`7.25pt\` sub-cards, and \`13mm\` QR codes (scan 2 QRs with your phone!).
   - Check that the \`14mm\` inside glue-binding gutter leaves plenty of room on the \`8.5mm\` blurt lines and timed writing pages.
   - Check front-cover 1978 Camp David Accords signing (NARA 181393) colour sharpness, printed spine centring, and back-cover barcode alignment.
3. Once happy, click **Publish** and film a 15-second flip-through clip for Facebook, Instagram & YouTube!
`;
}
