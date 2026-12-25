/**
 * scripts/lib/kdp_book_cold_war.mjs
 *
 * Unit-specific data, 96-page even map, 6-map Natural Earth monochrome atlas prep,
 * Superpower Summits/Treaties/Doctrines reference matrix, US Presidents vs Soviet Leaders
 * alignment + Cold War Tension Wave vector graph, Examiner Trap Buster & Spec Firewall,
 * Q2/Q3 Active Recall Drill Lab, 120-question retrieval selector, Who's Who dossier
 * (20 key figures + 15 anchor dates), 2025/2026+ Paper 2 Period Study (Option P4)
 * Exam Technique (1h 50m / 55m, Q1a/1b split, Q2 3-aspect rule, 0 SPaG), 4 Annotated
 * Grade 9 Models, TWO Full Unseen Practice Papers (32 marks each, 55 mins each) +
 * 8 Ruled Writing Pages apiece + Complete Grade 9 Worked Answers + Self-Marking Guides
 * with live 1-Click Mock Review Studio QRs, 2-Page Exam-Week Countdown, and KDP Listing
 * Sheet for:
 *
 *   Edexcel GCSE (9–1) History Paper 2 Period Study (Option P4):
 *   Superpower Relations and the Cold War, 1941–91 (`gcse_cold_war`).
 *
 * Strictly calibrated to `data/calibration/examiner_memory_bank.json`:
 * zero parentheses in essay models, zero AI sheen, authentic Year 11 timed prose,
 * and zero out-of-spec Asian proxy war drift.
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

export const COLD_WAR_META = {
  unitId: 'gcse_cold_war',
  slug: 'gcse-cold-war-1941-1991',
  firstSpreadLabel: 'KT 1.1',
  promoMockBadgeBig: '2 Unseen Mocks',
  promoMockBadgeSub: '+ 6-Map Atlas',
  mockReviewUrl:
    'https://historystep.co.uk/?view=mock-review&unit=gcse_cold_war&papers=p2p&p2p=P4&mp_p2p=kdp_book_unseen_1',
  mockReviewUrl2:
    'https://historystep.co.uk/?view=mock-review&unit=gcse_cold_war&papers=p2p&p2p=P4&mp_p2p=kdp_book_unseen_2',
  fileBase: 'HistoryStep-GCSE-Cold-War-KDP',
  shortTitle: 'Superpower Relations & Cold War',
  displayTitle: 'The Cold War',
  subtitle: 'Superpower Relations, 1941–1991',
  coverSubline: 'Superpower Relations, 1941–1991',
  coverTitleFontPt: 46,
  coverSubFontPt: 15.2,
  coverSubFontWeight: 700,
  coverSubLetterSpacing: '0.03em',
  coverPaperPill: 'FOR EDEXCEL · PAPER 2',
  coverTag: 'FOR EDEXCEL GCSE (9–1) HISTORY · 2026 ONWARDS',
  bookStrap: 'THE 1-MIN KNOWLEDGE & BLURT REVISION BOOK',
  specCode: 'Option P4 (1HI0/P4)',
  examPaper: 'Paper 2: Period Study',
  paperShort: 'Paper 2',
  optionShort: 'Option P4',
  spineCode: 'P2 · P4',
  archiveStampRef: 'CATALOGUE REF: HS-P4-1941',
  archiveStampNote: 'DECLASSIFIED · CONTAINS ZERO KOREAN WAR.',
  ownerLostLine:
    'If found, do not cable Moscow or Washington — return to the owner above before their next mock.',
  retestCuratorNote:
    'Curator’s note: Even historians double-check whether Cominform was 1947 and Comecon was 1949. Write your tricky ones here.',
  examinerWarning:
    'May include accidentally remembering exact summit dates in June (zero Korean War guaranteed).',
  examDuration: '55 mins (of 1h 50m)',
  examDurationLong: '55 Minutes (Paper 2 Period Study)',
  ktCountLabel: '3',
  ktSpanLabel: 'KT 1–KT 3',
  eraLabel: '1941–1991',
  titleStat3Big: '2 Mocks',
  titleStat3Lbl: '+ 6 Maps & Key',
  roadmapTitle: '50-Year Big Picture & Paper 2P Map',
  roadmapSub:
    'Keep this one-page roadmap open as you revise — Paper 2 Period Study rewards tracking clear consequences, cause-and-effect chains, and superpower shifts across 1941–1991.',
  bigPictureTitle: 'Connecting the 3 Key Topics',
  bigPictureSub:
    'Use this page after finishing all 12 spreads to join wartime origins, nuclear brinkmanship, Détente, and the collapse of Soviet power into one clear 1941–91 story.',
  bigPictureThreadLabel: 'Big Thread Across 1941–1991',
  bigPictureThreadPrompt:
    'Why did superpower relations swing from Grand Alliance to nuclear brinkmanship, brief Détente, Second Cold War, and sudden peaceful collapse by 1991?',
  whosWhoSub1: 'Grand Alliance, Containment & Early Crises',
  whosWhoSub2: 'Cuba, Prague, Détente & Collapse',
  whosWhoTitle1: 'Who’s Who: Origins, Blocs & Berlin (1941–1963)',
  whosWhoTitle2: 'Key Figures: Crises, Détente & Collapse (1959–1991)',
  whosWhoLead1:
    'High-band Option P4 answers pair exact US, Soviet, British, and Eastern European leaders with the right crisis and date. Cover the details beneath each name to test yourself.',
  whosWhoLead2:
    'Essential leaders across Cuba, Prague Spring, Détente, Second Cold War, and 1989–91 — plus the 15 anchor dates you should recall instantly in the exam room.',
  anchorDatesHeading: '15 MUST-KNOW ANCHOR DATES · 1941–1991',
  modelsCountLabel: '4',
  modelsTocLabel: '4 Grade 9 Worked Model Answers',
  modelsCoverLabel: '4 Annotated Models',
  practiceTitle: '2 Unseen Paper 2P Mocks (32m)',
  practiceShortTitle: '2 Unseen Papers + 6-Map Atlas',
  practiceFullBlurb:
    '6-Map Cold War Atlas, Summits & Leaders Guide, Trap Buster, 4 Annotated Models, TWO full 32-mark Unseen Paper 2P Mocks + Writing Pages & Feedback QRs.',
  backCoverLead:
    'Everything you need for <b>Edexcel Paper 2 (Option P4)</b> in one calm 96-page workbook &mdash; updated for 2025/2026+ exams (1h 50m timing &amp; Q1a/1b format), with 12 blurt spreads, 6 maps, 120 quiz Qs, TWO unseen mocks, and free audio.',
  backCoverDisclaimer:
    'Independent study guide aligned to Pearson Edexcel GCSE (9&ndash;1) History Paper 2 (Option P4, 2026 onwards); not endorsed by or affiliated with Pearson Education Ltd or Edexcel. 100% genuine archives &mdash; cover: Reagan &amp; Gorbachev signing the INF Treaty, White House (8 Dec 1987), White House Photographic Office / U.S. National Archives NAID 198588, Public Domain.',
  backCoverKts: [
    { id: 'KT 1', sub: 'Origins of Cold War<br>1941–1958' },
    { id: 'KT 2', sub: 'Cold War Crises<br>1958–1970' },
    { id: 'KT 3', sub: 'End of Cold War<br>1970–1991' },
  ],
  coverUspBullet3: '2 Unseen Paper 2P Mocks, 6 Maps & Grade 9 Answers',
  howToUseTip3Prefix: 'Check Who’s Who, 6-Map Atlas, Trap Buster, Quizzes & 2 Unseen Papers at the back:',
  howToUseMixTitle: 'Mix Across Topics',
  howToUseExamText:
    'a <b>6-Map Cold War Atlas</b>, Summits &amp; Leaders alignment guide, Examiner Trap Buster, Q2/Q3 recall drills, 2026+ Paper 2P technique, 4 Grade 9 models, and <b>TWO full Unseen Practice Papers (32 marks each)</b> with ruled writing pages.',
  howToUseLadderPreExam:
    'Jump between KT 1–KT 3 randomly to practise consequences, narratives, and importance.',
  backCoverQuizBlurb:
    'Tiered recall questions across KT 1–KT 3 plus three Mixed-KT Challenges with a complete Answer Key at the back — ideal for solo checking or family quizzes.',
  copyrightProvenanceHtml:
    '<p><b>Specification Update Notice (2025/2026+):</b> Fully aligned to Pearson Edexcel&rsquo;s revised Paper 2 assessment model: <b>1 hour 50 minutes</b> total exam time (55 minutes for Option P4 Period Study), split <b>Q1(a) &amp; Q1(b)</b> consequence stems (4 + 4 marks), removal of the Q2 Level 2 stimulus cap while enforcing the 3-aspect requirement for Level 3, and zero SPaG marks.</p><p><b>Archival &amp; Cartographic Provenance:</b> All six maps on pages 34&ndash;36 (1945 Four Zones, 1955 NATO vs Warsaw Pact, 1961 Berlin Wall, 1962 Cuban Missile Crisis, 1979 Afghanistan &amp; Carter Doctrine, and 1989&ndash;91 Collapse) plus the Tension Wave on page 38 are original HistoryStep plates rendered from Natural Earth public-domain coastlines (100% commercial Hub IP; zero AI artwork).</p>',
  backInsideMockBullet:
    '<b>Full Printable Mock Papers &amp; Mark Schemes</b> &mdash; practise Paper 2 Period Study under authentic 55-minute timing.',
  contentsMidWidgetHtml: `
    <div class="cw-score-strip">
      <div class="cw-sc-head">MY COLD WAR TARGETS &amp; SCOREBOARD <span>Fill in as you complete quizzes &amp; mocks</span></div>
      <div class="cw-sc-top">
        <div><b>Target GCSE Grade:</b> <span class="cw-sc-line"></span></div>
        <div><b>Paper 2 Exam Date:</b> <span class="cw-sc-line cw-sc-line-lg"></span></div>
      </div>
      <div class="cw-sc-grid">
        <div class="cw-sc-cell"><span>KT 1 Quiz</span><b>___ / 20</b></div>
        <div class="cw-sc-cell"><span>KT 2 Quiz</span><b>___ / 20</b></div>
        <div class="cw-sc-cell"><span>KT 3 Quiz</span><b>___ / 20</b></div>
        <div class="cw-sc-cell"><span>Mixed Quizzes</span><b>___ / 60</b></div>
        <div class="cw-sc-cell"><span>Paper 2A</span><b>___ / 32</b></div>
        <div class="cw-sc-cell"><span>Paper 2B</span><b>___ / 32</b></div>
      </div>
    </div>`,
  contentsBackmatterHtml: `
    <div><b>p. 30</b> &mdash; Connecting the 3 Key Topics</div>
    <div><b>p. 31</b> &mdash; My Re-Test List (25 Rows)</div>
    <div><b>pp. 32&ndash;33</b> &mdash; Who&rsquo;s Who &amp; 15 Anchor Dates</div>
    <div><b>pp. 34&ndash;36</b> &mdash; 6-Map Cold War Crisis Atlas</div>
    <div><b>pp. 37&ndash;39</b> &mdash; Summits, Leaders &amp; Trap Buster</div>
    <div><b>pp. 40&ndash;41</b> &mdash; Q2 Chain &amp; Q3 Link Recall Lab</div>
    <div><b>pp. 42&ndash;53</b> &mdash; 120 Quick-Fire Quiz Questions</div>
    <div><b>pp. 54&ndash;59</b> &mdash; Technique, Caps &amp; 4 Models</div>
    <div><b>pp. 60&ndash;73</b> &mdash; Unseen Paper 2A, Key &amp; QR</div>
    <div><b>pp. 74&ndash;87</b> &mdash; Unseen Paper 2B, Key &amp; QR</div>
    <div><b>pp. 88&ndash;89</b> &mdash; 7-Day Exam Countdown &amp; Audit</div>
    <div><b>pp. 90&ndash;96</b> &mdash; Quiz Answer Key &amp; Audio Hub</div>`,
  accentNavy: '#0f243e',
  accentGold: '#d9a441',
  accentCream: '#faf7f0',
  coverImage: 'scripts/assets/kdp/cover_gcse_cold_war_inf_1987.jpg',
  coverCaption:
    'Soviet General Secretary Mikhail Gorbachev and US President Ronald Reagan signing the INF Treaty, White House, 8 December 1987 (NARA 198588, Public Domain)',
  coverCreditFull:
    'Front cover plate: Soviet General Secretary Mikhail Gorbachev (1931–2022) and US President Ronald Reagan (1911–2004) signing the Intermediate-Range Nuclear Forces (INF) Treaty in the East Room of the White House, 8 December 1987. White House Photographic Office, courtesy Ronald Reagan Presidential Library / U.S. National Archives (NAID / ARC Identifier 198588, c44071-15a). Public Domain (US Federal Government Work, 17 U.S.C. § 105).',
  sourceAImage: null,
  practiceSourceAImage: null,
  ktSummaries: [
    {
      id: 'KT 1',
      name: 'The Origins of the Cold War, 1941–58',
      turningPoint:
        'Grand Alliance, Tehran (1943), Yalta & Potsdam (1945), US atomic bomb, Long & Novikov telegrams (1946), satellite states, Truman Doctrine & Marshall Plan (1947), Cominform/Comecon, Berlin Blockade & Airlift (1948–49), NATO (1949), Arms Race, Warsaw Pact (1955) & Hungarian Uprising (1956).',
      continuity:
        'Deep ideological clash between US capitalism and Soviet one-party communism, mutual security fears over Germany, and Western refusal to risk nuclear war behind the Iron Curtain.',
    },
    {
      id: 'KT 2',
      name: 'Cold War Crises, 1958–70',
      turningPoint:
        'Berlin refugee drain, 1958 Ultimatum, 1959–61 Summits & U-2 crisis, Berlin Wall (Aug 1961), JFK in Berlin (1963), Cuban Revolution (1959), Bay of Pigs (1961), Cuban Missile Crisis (Oct 1962), Hotline & 1963–68 treaties, Prague Spring & Brezhnev Doctrine (1968).',
      continuity:
        'Superpower brinkmanship repeatedly stopped short of direct war, while Moscow enforced strict one-party bloc discipline across Eastern Europe whenever reform threatened control.',
    },
    {
      id: 'KT 3',
      name: 'The End of the Cold War, 1970–91',
      turningPoint:
        '1970s Détente, SALT 1 (1972), Helsinki Accords (1975), SALT 2 (1979), Soviet invasion of Afghanistan (Dec 1979), Carter Doctrine & Olympic boycotts (1980/84), Reagan’s Second Cold War & SDI (1983), Gorbachev’s New Thinking, INF Treaty (1987), Fall of Berlin Wall (1989), end of Warsaw Pact & USSR (1991).',
      continuity:
        'Crushing arms-race costs and lagging consumer economies pressured Moscow across two decades until Gorbachev abandoned military force and Eastern European regimes collapsed rapidly.',
    },
  ],
  seriesOthers: [
    { title: 'Medicine Through Time, c1250–present', meta: 'Paper 1 · Option 11' },
    { title: 'Weimar & Nazi Germany, 1918–39', meta: 'Paper 3 · Option 31' },
    { title: 'Conflict in the Middle East, 1945–95', meta: 'Paper 2 · Option P5' },
    { title: 'Early Elizabethan England, 1558–88', meta: 'Paper 2 · Option B4' },
    { title: 'Crime & Punishment in Britain, c1000–present', meta: 'Paper 1 · Option 10' },
    { title: 'The American West, c1835–c1895', meta: 'Paper 2 · Option P3' },
    { title: 'Anglo-Saxon & Norman England, c1060–88', meta: 'Paper 2 · Option B1' },
    { title: 'Migrants in Britain, c800–present', meta: 'Paper 1 · Option 13' },
  ],
  kdpSubtitle:
    'The 1-Min Knowledge & Blurt Revision Book — For Edexcel Paper 2 (1HI0/P4): 12 Blurt Spreads, 6 Maps, 120 Quiz Qs & 2 Unseen Practice Papers',
  kdpKeywords: [
    'edexcel gcse history cold war blurt book',
    'superpower relations cold war 1941 91 revision',
    'edexcel 1hi0 paper 2 option p4 workbook',
    'gcse history active recall blurt workbook',
    'cold war 1941 91 grade 9 model answers',
    'year 10 year 11 edexcel paper 2 revision guide',
    'gcse history period study exam technique 2026',
  ],
};

// =========================================================================
// 96-PAGE EVEN MAP (EXACT L/R PARITY · 12 SPREADS + 6 MAPS + 2 UNSEEN MOCKS)
// =========================================================================

export function buildColdWarPageMap(lessonCount) {
  // Expected lessonCount = 12 -> totalPages = 96
  const spreadStart = 6;
  const spreadEnd = 5 + lessonCount * 2; // 29
  const bigPicture = spreadEnd + 1; // 30 (L)
  const retest = spreadEnd + 2; // 31 (R)
  const whosWho1 = spreadEnd + 3; // 32 (L)
  const whosWho2 = spreadEnd + 4; // 33 (R)
  // Visual Atlas & Reference Toolkit (6p: 34–39) + Active Recall Lab (2p: 40–41)
  const atlasPage1 = spreadEnd + 5; // 34 (L)
  const atlasPage2 = spreadEnd + 6; // 35 (R)
  const atlasPage3 = spreadEnd + 7; // 36 (L)
  const summitsPage = spreadEnd + 8; // 37 (R)
  const leadersPage = spreadEnd + 9; // 38 (L)
  const trapsPage = spreadEnd + 10; // 39 (R)
  const recallLab1 = spreadEnd + 11; // 40 (L)
  const recallLab2 = spreadEnd + 12; // 41 (R)
  // 120 Quick-Fire Quiz Questions (12p: 42–53)
  const quizStart = recallLab2 + 1; // 42 (L)
  const quizEnd = quizStart + 11; // 53 (R)
  // Technique & 4 Grade 9 Models (6p: 54–59)
  const examTech = quizEnd + 1; // 54 (L)
  const capsGloss = quizEnd + 2; // 55 (R)
  const modelsStart = quizEnd + 3; // 56 (L)
  const modelsEnd = modelsStart + 3; // 59 (R)
  // Unseen Practice Paper 2A (14p: 60–73)
  const practiceASec = modelsEnd + 1; // 60 (L)
  const practiceAWriteStart = practiceASec + 1; // 61 (R)
  const practiceAWriteEnd = practiceAWriteStart + 7; // 68 (L)
  const practiceAModelsStart = practiceAWriteEnd + 1; // 69 (R)
  const practiceAModelsEnd = practiceAModelsStart + 3; // 72 (L)
  const practiceASelfMark = practiceAModelsEnd + 1; // 73 (R)
  // Unseen Practice Paper 2B (14p: 74–87)
  const practiceBSec = practiceASelfMark + 1; // 74 (L)
  const practiceBWriteStart = practiceBSec + 1; // 75 (R)
  const practiceBWriteEnd = practiceBWriteStart + 7; // 82 (L)
  const practiceBModelsStart = practiceBWriteEnd + 1; // 83 (R)
  const practiceBModelsEnd = practiceBModelsStart + 3; // 86 (L)
  const practiceBSelfMark = practiceBModelsEnd + 1; // 87 (R)
  // Exam-Week Countdown & Confidence Audit (2p: 88–89)
  const countdown1 = practiceBSelfMark + 1; // 88 (L)
  const countdown2 = countdown1 + 1; // 89 (R)
  // Complete Quiz Answer Key (6p: 90–95) + Back Inside (96)
  const quizAnsStart = countdown2 + 1; // 90 (L)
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
    atlasPage3,
    summitsPage,
    leadersPage,
    trapsPage,
    recallLab1,
    recallLab2,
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
    countdown1,
    countdown2,
    quizAnsStart,
    quizAnsEnd,
    backInside,
    totalPages: backInside,
  };
}

// =========================================================================
// IN-MEMORY MONOCHROME HATCH RASTERISER FOR 6 NATURAL EARTH COLD WAR SVGs
// =========================================================================

export async function prepareColdWarAtlasImages(rootDir) {
  const monoCssOverride = `
    .hdr-eyebrow { fill: #ffffff !important; }
    .hdr-title { fill: #ffffff !important; }
    .hdr-pill { fill: #ffffff !important; }
    .inset-hdr { fill: #ffffff !important; }
    .sea-lbl, .sea-lbl-sm, .sea-lbl-xs, .riv-lbl { fill: #374151 !important; stroke: #f3f4f6 !important; }
    .lbl-ctx, .lbl-ctx-sm { fill: #4b5563 !important; }
    .lbl-west, .lbl-west-sm, .lbl-truman, .lbl-sat, .lbl-sat-sm, .lbl-ussr, .lbl-pact, .lbl-pact-sm, .lbl-yugo,
    .zone-lbl-uk, .zone-lbl-us, .zone-lbl-fr, .zone-lbl-su, .pol-lbl, .curtain-lbl, .sec-lbl,
    .city-lbl, .city-lbl-maj, .inset-city, .leg-title { fill: #000000 !important; }
    .lbl-sub, .leg-sub, .grat-lbl, .grat-lbl text { fill: #1f2937 !important; }
  `;

  const hatchFine = `<pattern id="kdpHatchFine" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#ffffff"/><line x1="0" y1="0" x2="0" y2="7" stroke="#4b5563" stroke-width="1.05"/></pattern>`;
  const hatchMed = `<pattern id="kdpHatchMed" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#e5e7eb"/><line x1="0" y1="0" x2="0" y2="7" stroke="#374151" stroke-width="1.1"/></pattern>`;
  const hatchRev = `<pattern id="kdpHatchRev" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="7" height="7" fill="#ffffff"/><line x1="0" y1="0" x2="0" y2="7" stroke="#4b5563" stroke-width="1.15"/></pattern>`;
  const cross = `<pattern id="kdpCross" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#e5e7eb"/><path d="M0,0 L7,7 M7,0 L0,7" stroke="#1f2937" stroke-width="1.05"/></pattern>`;
  const dots = `<pattern id="kdpDots" width="6.5" height="6.5" patternUnits="userSpaceOnUse"><rect width="6.5" height="6.5" fill="#ffffff"/><circle cx="3.25" cy="3.25" r="1.05" fill="#4b5563"/></pattern>`;

  const specs = [
    {
      key: 'map1945',
      file: 'public/images/gcse_cold_war/kt1/cw_map_l1_germany_berlin_four_zones_1945.svg',
      defs: `${hatchMed}${hatchRev}${dots}`,
      swaps: [
        ['#0f172a', '#000000', 'fill'],
        ['#1e293b', '#111827', 'fill'],
        ['#cbe7f9', '#f3f4f6', 'fill'],
        ['#f1f5f9', '#f3f4f6', 'fill'],
        ['#ece7dc', '#ffffff', 'fill'],
        ['#bfdbfe', '#d1d5db', 'fill'],
        ['#93c5fd', '#d1d5db', 'fill'],
        ['#dbeafe', 'url(#kdpDots)', 'fill'],
        ['#bae6fd', 'url(#kdpDots)', 'fill'],
        ['#7dd3fc', 'url(#kdpDots)', 'fill'],
        ['#e0e7ff', 'url(#kdpHatchRev)', 'fill'],
        ['#c7d2fe', 'url(#kdpHatchRev)', 'fill'],
        ['#fecdd3', 'url(#kdpHatchMed)', 'fill'],
        ['#fee2e2', 'url(#kdpHatchMed)', 'fill'],
        ['#ffe4e6', 'url(#kdpHatchMed)', 'fill'],
        ['#fda4af', 'url(#kdpHatchMed)', 'fill'],
        ['#fef3c7', '#e5e7eb', 'fill'],
        ['#fef08a', '#e5e7eb', 'fill'],
        ['#dc2626', '#000000', 'both'],
        ['#881337', '#000000', 'both'],
        ['#1e3a8a', '#000000', 'both'],
        ['#312e81', '#000000', 'both'],
        ['#0c4a6e', '#000000', 'both'],
        ['#1d4ed8', '#000000', 'both'],
        ['#4338ca', '#000000', 'both'],
        ['#0369a1', '#000000', 'both'],
        ['#be123c', '#000000', 'both'],
        ['#f59e0b', '#000000', 'stroke'],
        ['#d97706', '#000000', 'stroke'],
        ['#94a3b8', '#64748b', 'stroke'],
      ],
    },
    {
      key: 'map1955',
      file: 'public/images/gcse_cold_war/kt1/cw_map_l3_nato_vs_warsaw_pact_1955.svg',
      defs: `${hatchFine}${cross}`,
      swaps: [
        ['#0f172a', '#000000', 'fill'],
        ['#1e293b', '#111827', 'fill'],
        ['#cbe7f9', '#f8fafc', 'fill'],
        ['#ece7dc', '#ffffff', 'fill'],
        ['#dbeafe', '#d1d5db', 'fill'],
        ['url(#frg-nato-hatch)', 'url(#kdpCross)', 'fill'],
        ['#fda4af', 'url(#kdpHatchFine)', 'fill'],
        ['#fecdd3', '#9ca3af', 'fill'],
        ['#dc2626', '#000000', 'both'],
        ['#881337', '#000000', 'both'],
        ['#9f1239', '#000000', 'both'],
        ['#1d4ed8', '#000000', 'stroke'],
        ['#1e40af', '#000000', 'stroke'],
        ['#94a3b8', '#64748b', 'stroke'],
      ],
    },
    {
      key: 'map1961',
      file: 'public/images/gcse_cold_war/kt2/cw_map_l5_berlin_wall_sectors_1961.svg',
      defs: `${hatchFine}`,
      swaps: [
        ['#0f172a', '#000000', 'fill'],
        ['#1e293b', '#111827', 'fill'],
        ['#fed7aa', '#e5e7eb', 'fill'],
        ['#c7d2fe', '#ffffff', 'fill'],
        ['#bae6fd', '#f8fafc', 'fill'],
        ['#93c5fd', '#f1f5f9', 'fill'],
        ['#7dd3fc', '#d1d5db', 'fill'],
        ['#fecdd3', 'url(#kdpHatchFine)', 'fill'],
        ['#fef08a', '#ffffff', 'stroke'],
        ['#dc2626', '#000000', 'both'],
        ['#991b1b', '#000000', 'both'],
        ['#881337', '#000000', 'both'],
        ['#450a0a', '#000000', 'both'],
        ['#be123c', '#000000', 'both'],
        ['#ea580c', '#000000', 'both'],
        ['#1d4ed8', '#000000', 'both'],
        ['#1e40af', '#000000', 'both'],
        ['#1e3a8a', '#000000', 'both'],
        ['#312e81', '#000000', 'both'],
        ['#0c4a6e', '#000000', 'both'],
      ],
    },
    {
      key: 'map1962',
      file: 'public/images/gcse_cold_war/kt2/cw_map_l6_cuban_missile_crisis_ranges_1962.svg',
      defs: '',
      swaps: [
        ['#0f172a', '#000000', 'fill'],
        ['#1e293b', '#111827', 'fill'],
        ['#cbe7f9', '#e8edf2', 'fill'],
        ['#ece7dc', '#f5f5f4', 'fill'],
        ['#eff6ff', '#ffffff', 'fill'],
        ['#dbeafe', '#ffffff', 'fill'],
        ['#fecdd3', '#374151', 'fill'],
        ['#be123c', '#000000', 'both'],
        ['#dc2626', '#000000', 'both'],
        ['#991b1b', '#000000', 'both'],
        ['#ef4444', '#000000', 'both'],
        ['#1d4ed8', '#000000', 'both'],
        ['#f59e0b', '#374151', 'both'],
        ['#94a3b8', '#64748b', 'stroke'],
      ],
    },
    {
      key: 'map1979',
      file: 'public/images/gcse_cold_war/kt3/cw_map_l10_soviet_invasion_afghanistan_1979.svg',
      defs: `${hatchFine}${dots}`,
      swaps: [
        ['#0f172a', '#000000', 'fill'],
        ['#1e293b', '#111827', 'fill'],
        ['#cbe7f9', '#f3f4f6', 'fill'],
        ['#bae6fd', '#e5e7eb', 'fill'],
        ['#0284c7', '#000000', 'stroke'],
        ['#38bdf8', '#4b5563', 'both'],
        ['#ece7dc', '#fafafa', 'fill'],
        ['#ffe4e6', 'url(#kdpHatchFine)', 'fill'],
        ['#fde68a', '#d1d5db', 'fill'],
        ['#e9d5ff', 'url(#kdpDots)', 'fill'],
        ['#d1fae5', '#ffffff', 'fill'],
        ['#be123c', '#000000', 'both'],
        ['#dc2626', '#000000', 'both'],
        ['#047857', '#000000', 'both'],
        ['#1d4ed8', '#000000', 'both'],
        ['#b45309', '#000000', 'both'],
        ['#6b21a8', '#000000', 'both'],
        ['#94a3b8', '#64748b', 'stroke'],
      ],
    },
    {
      key: 'map1989',
      file: 'public/images/gcse_cold_war/kt3/cw_map_l12_collapse_eastern_bloc_ussr_1989_91.svg',
      defs: `${hatchRev}${cross}`,
      swaps: [
        ['#0f172a', '#000000', 'fill'],
        ['#1e293b', '#111827', 'fill'],
        ['#cbe7f9', '#f8fafc', 'fill'],
        ['#ece7dc', '#f3f4f6', 'fill'],
        ['#dbeafe', '#ffffff', 'fill'],
        ['#fde68a', 'url(#kdpHatchRev)', 'fill'],
        ['url(#gdr-reunify-hatch)', 'url(#kdpCross)', 'fill'],
        ['#fbbf24', '#9ca3af', 'fill'],
        ['#ffe4e6', '#e5e7eb', 'fill'],
        ['#fecdd3', '#e5e7eb', 'fill'],
        ['#881337', '#000000', 'both'],
        ['#9f1239', '#000000', 'both'],
        ['#dc2626', '#000000', 'both'],
        ['#b45309', '#000000', 'both'],
        ['#92400e', '#000000', 'both'],
        ['#94a3b8', '#64748b', 'stroke'],
      ],
    },
  ];

  const out = {};
  for (const sp of specs) {
    let svg = fs.readFileSync(path.join(rootDir, sp.file), 'utf8');
    svg = svg.replace(/THE HISTORY REVISION HUB/gi, 'HISTORYSTEP');
    if (sp.defs) {
      if (/<defs>/i.test(svg)) {
        svg = svg.replace(/<defs>/i, `<defs>${sp.defs}`);
      } else {
        svg = svg.replace(/<svg([^>]*)>/i, `<svg$1><defs>${sp.defs}</defs>`);
      }
    }
    if (/\]\]><\/style>/i.test(svg)) {
      svg = svg.replace(/\]\]><\/style>/i, `\n${monoCssOverride}\n]]></style>`);
    } else if (/<\/style>/i.test(svg)) {
      svg = svg.replace(/<\/style>/i, `\n${monoCssOverride}\n</style>`);
    }
    for (const [from, to, mode = 'both'] of sp.swaps) {
      const attr = mode === 'fill' ? 'fill' : mode === 'stroke' ? 'stroke' : '(?:fill|stroke)';
      const escapedFrom = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(${attr})="${escapedFrom}"`, 'gi');
      svg = svg.replace(re, `$1="${to}"`);
    }
    svg = svg.replace(/fill-opacity="0\.(?:8|85|88|9)"/g, 'fill-opacity="1"');
    const buf = await sharp(Buffer.from(svg))
      .resize({ width: 1600, fit: 'inside' })
      .grayscale()
      .sharpen(0.5)
      .png({ compressionLevel: 9 })
      .toBuffer();
    out[sp.key] = `data:image/png;base64,${buf.toString('base64')}`;
  }
  return out;
}

// =========================================================================
// 120 UNIQUE, NON-MCQ, ZERO-LEAKAGE RETRIEVAL QUIZ QUESTIONS (KT 1–3 + 3 MIXED)
// =========================================================================

export function buildColdWarQuizSections(rootDir, selectLessonRetrievalQuestions, getQuizPip) {
  const unitPath = path.join(rootDir, 'data', 'gcse_cold_war.json');
  const unitData = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
  const badRe =
    /which of the following|which statement|which option|all of the above|none of the above|select the|tick the|source [a-e]\b|this (?:source|poster|photo|photograph|image|cartoon|extract|graph|chart|speech|document|map)|shown above|above extract|in the box|in the passage|as shown|refer to/i;
  const used = new Set();

  const pickFromLesson = (lessonId, k, ktTag) => {
    const lesson = unitData.lessons.find((l) => l.id === lessonId);
    if (!lesson) throw new Error(`Missing lesson "${lessonId}" in data/gcse_cold_war.json`);
    const clean = (lesson.quiz || []).filter((x) => {
      const qt = String(x.question || x.q || '').trim();
      const at = String(x.answer || x.a || '').trim();
      return qt && at && !badRe.test(qt) && !used.has(qt.toLowerCase());
    });
    const picked = selectLessonRetrievalQuestions(clean, k);
    if (picked.length < k) {
      throw new Error(`Lesson "${lessonId}" supplied only ${picked.length}/${k} clean quiz questions`);
    }
    return picked.map((item) => {
      const q = String(item.question || item.q || '').trim();
      const a = String(item.answer || item.a || '').trim();
      used.add(q.toLowerCase());
      const { pips, level } = getQuizPip(item, a);
      return { lessonId, ktTag, q, a, pips, level };
    });
  };

  const specs = [
    {
      key: 'kt1',
      badge: 'KT 1',
      title: 'The Origins of the Cold War, 1941–58',
      subtitle: 'Grand Alliance, conferences, telegrams, Truman/Marshall, Berlin 1948–49, NATO & Hungary 1956',
      entries: [
        ['lesson_1', 5],
        ['lesson_2', 5],
        ['lesson_3', 5],
        ['lesson_4', 5],
      ],
    },
    {
      key: 'kt2',
      badge: 'KT 2',
      title: 'Cold War Crises, 1958–70',
      subtitle: 'Berlin Ultimatum, Summits, Berlin Wall (1961), Cuba (1959–62), Treaties & Czechoslovakia (1968)',
      entries: [
        ['lesson_5', 5],
        ['lesson_6', 5],
        ['lesson_7', 5],
        ['lesson_8', 5],
      ],
    },
    {
      key: 'kt3',
      badge: 'KT 3',
      title: 'The End of the Cold War, 1970–91',
      subtitle: 'Détente, SALT 1 & 2, Helsinki, Afghanistan, Reagan/SDI, Gorbachev, Berlin Wall 1989 & USSR collapse',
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
      title: 'Synoptic Mixed-KT Challenge I (1941–1991)',
      subtitle: 'Interleaved recall across conferences, containment, Berlin, Cuba, Détente & collapse',
      entries: [
        ['lesson_1', 2, 'KT1'], ['lesson_2', 2, 'KT1'], ['lesson_3', 2, 'KT1'], ['lesson_4', 1, 'KT1'],
        ['lesson_5', 2, 'KT2'], ['lesson_6', 2, 'KT2'], ['lesson_7', 1, 'KT2'], ['lesson_8', 2, 'KT2'],
        ['lesson_9', 2, 'KT3'], ['lesson_10', 1, 'KT3'], ['lesson_11', 2, 'KT3'], ['lesson_12', 1, 'KT3'],
      ],
    },
    {
      key: 'synoptic',
      badge: 'MIXED B',
      title: 'Synoptic Mixed-KT Challenge II (1941–1991)',
      subtitle: 'Second mixed drill — test doctrines, satellite crises, arms treaties & Second Cold War',
      entries: [
        ['lesson_1', 1, 'KT1'], ['lesson_2', 2, 'KT1'], ['lesson_3', 1, 'KT1'], ['lesson_4', 2, 'KT1'],
        ['lesson_5', 2, 'KT2'], ['lesson_6', 1, 'KT2'], ['lesson_7', 2, 'KT2'], ['lesson_8', 2, 'KT2'],
        ['lesson_9', 2, 'KT3'], ['lesson_10', 2, 'KT3'], ['lesson_11', 1, 'KT3'], ['lesson_12', 2, 'KT3'],
      ],
    },
    {
      key: 'synoptic',
      badge: 'MIXED C',
      title: 'Synoptic Mixed-KT Challenge III (1941–1991)',
      subtitle: 'Final exam-week sprint — leaders, treaties, Eastern European resistance & 1989–91',
      entries: [
        ['lesson_1', 2, 'KT1'], ['lesson_2', 1, 'KT1'], ['lesson_3', 2, 'KT1'], ['lesson_4', 2, 'KT1'],
        ['lesson_5', 1, 'KT2'], ['lesson_6', 2, 'KT2'], ['lesson_7', 2, 'KT2'], ['lesson_8', 1, 'KT2'],
        ['lesson_9', 1, 'KT3'], ['lesson_10', 2, 'KT3'], ['lesson_11', 2, 'KT3'], ['lesson_12', 2, 'KT3'],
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
// WHO'S WHO (20 ESSENTIAL LEADERS & ACTORS) + 15 ANCHOR DATES
// =========================================================================

export const COLD_WAR_WHOS_WHO_P1 = [
  {
    name: 'Franklin D. Roosevelt',
    dates: 'US Pres. 1933–45',
    era: 'KT 1',
    role: 'US President (Tehran & Yalta)',
    detail: 'Prioritised beating Germany and Japan; trusted personal diplomacy with Stalin at Tehran (1943) and Yalta (Feb 1945) to build the UN.',
    examLink: 'His death in April 1945 removed the warmer bridge before Potsdam.',
  },
  {
    name: 'Winston Churchill',
    dates: 'UK PM 1940–45, 51–55',
    era: 'KT 1',
    role: 'British Prime Minister',
    detail: 'Deeply suspicious of Stalin’s aims in Poland; replaced by Attlee mid-Potsdam (Jul 1945); gave the March 1946 Fulton “Iron Curtain” speech.',
    examLink: 'Shows early British fear of Soviet expansion across Eastern Europe.',
  },
  {
    name: 'Joseph Stalin',
    dates: 'USSR Leader 1924–53',
    era: 'KT 1',
    role: 'General Secretary of the USSR',
    detail: 'Built Eastern European satellite states as a buffer zone, launched Cominform (1947) & Comecon (1949), and ordered the 1948–49 Berlin Blockade.',
    examLink: 'Never put Stalin in 1956 Hungary or 1961 Berlin Wall — he died in 1953!',
  },
  {
    name: 'Harry S. Truman',
    dates: 'US Pres. 1945–53',
    era: 'KT 1',
    role: 'US President (Potsdam & Containment)',
    detail: 'Confronted Stalin at Potsdam after the Trinity test, declared the 1947 Truman Doctrine, backed the Marshall Plan, Berlin Airlift, and NATO (1949).',
    examLink: 'Ended US peacetime isolationism and built Western containment.',
  },
  {
    name: 'George Kennan & George Marshall',
    dates: '1946–1948',
    era: 'KT 1',
    role: 'US Diplomat & US Secretary of State',
    detail: 'Kennan’s Feb 1946 Long Telegram urged firm containment; Marshall’s 1947 plan sent $13bn+ to 16 Western nations, branded “dollar imperialism” by Moscow.',
    examLink: 'Turned US containment from words into economic reality in Europe.',
  },
  {
    name: 'Dwight D. Eisenhower',
    dates: 'US Pres. 1953–61',
    era: 'KT 1–2',
    role: 'US President (Hungary & U-2 Crisis)',
    detail: 'Refused to send US troops into Hungary (1956) to avoid nuclear war; met Khrushchev at Camp David (1959) before the 1960 U-2 spy plane wrecked Paris.',
    examLink: 'Shows US restraint inside the Soviet sphere and limits of summitry.',
  },
  {
    name: 'Nikita Khrushchev',
    dates: 'USSR Leader 1953–64',
    era: 'KT 1–2',
    role: 'Soviet Premier (“Peaceful Coexistence”)',
    detail: 'Formed the Warsaw Pact (1955), crushed Hungary (1956), issued the 1958 Berlin Ultimatum, backed the 1961 Wall, and placed missiles in Cuba (1962).',
    examLink: 'Ousted in Oct 1964 after backing down publicly in the Cuban crisis.',
  },
  {
    name: 'Imre Nagy & Mátyás Rákosi',
    dates: 'Hungary, 1949–58',
    era: 'KT 1',
    role: 'Hungarian Reformer vs Stalinist Hardliner',
    detail: 'Rákosi’s ÁVH terror sparked Oct 1956 protests; Nagy promised free votes and Warsaw Pact exit on 1 Nov, provoking tanks and his 1958 execution.',
    examLink: 'Never confuse Nagy (Hungary 1956) with Dubček (Czechoslovakia 1968)!',
  },
  {
    name: 'Walter Ulbricht',
    dates: 'GDR Leader 1949–71',
    era: 'KT 1–2',
    role: 'East German Communist Leader',
    detail: 'Presided over a 2.7m+ skilled “brain drain” to West Berlin, pressed Khrushchev to build the 1961 Berlin Wall, and feared 1968 Czech reform contagion.',
    examLink: 'Key local driver behind both the 1961 Wall and 1968 Warsaw Letter.',
  },
  {
    name: 'John F. Kennedy (JFK)',
    dates: 'US Pres. 1961–63',
    era: 'KT 2',
    role: 'US President (Bay of Pigs, Wall & Cuba)',
    detail: 'Suffered Bay of Pigs (Apr 1961), stood firm at Vienna, gave the 1963 “Ich bin ein Berliner” speech, and used a quarantine + Turkey swap to end Cuba (1962).',
    examLink: 'Signed the Hotline and 1963 Limited Test Ban Treaty after Cuba.',
  },
];

export const COLD_WAR_WHOS_WHO_P2 = [
  {
    name: 'Fidel Castro',
    dates: 'Cuba, 1959–2008',
    era: 'KT 2',
    role: 'Revolutionary Leader of Cuba',
    detail: 'Ousted US-backed Batista in Jan 1959, nationalised US firms, traded sugar for Soviet oil after US embargoes, beat Bay of Pigs (1961), and hosted missiles.',
    examLink: 'Brought Cold War nuclear rivalry just 90 miles from the US coast.',
  },
  {
    name: 'Alexander Dubček',
    dates: 'Prague, Jan–Aug 1968',
    era: 'KT 2',
    role: 'First Secretary of Czechoslovakia',
    detail: 'Led the 1968 Prague Spring (“socialism with a human face”), ended press censorship, yet pledged Warsaw Pact loyalty; urged peaceful resistance in Aug 1968.',
    examLink: 'Crucial contrast with Nagy: Dubček stayed loyal yet was still invaded.',
  },
  {
    name: 'Leonid Brezhnev',
    dates: 'USSR Leader 1964–82',
    era: 'KT 2–3',
    role: 'Soviet General Secretary',
    detail: 'Issued the 1968 Brezhnev Doctrine after Prague, signed SALT 1 (1972), Helsinki (1975) & SALT 2 (1979), then ordered the Dec 1979 Afghan invasion.',
    examLink: 'Spans both peak Détente and the fatal Afghanistan overstretch.',
  },
  {
    name: 'Gustáv Husák & Jan Palach',
    dates: 'Czechoslovakia, 1969',
    era: 'KT 2',
    role: 'Hardline Normaliser vs Student Martyr',
    detail: 'Student Jan Palach set himself on fire in Jan 1969 protesting occupation; Moscow installed Husák (Apr 1969), who purged 500,000 reformers for 20 years.',
    examLink: 'Adds sharp AO1 detail on “normalisation” and human cost after 1968.',
  },
  {
    name: 'Richard Nixon & Henry Kissinger',
    dates: 'US Govt 1969–74',
    era: 'KT 3',
    role: 'US President & National Security Adviser',
    detail: 'Visited China (Feb 1972) to pressure Moscow, signed SALT 1 and the ABM Treaty (May 1972), and pushed pragmatic Détente to curb Vietnam-era costs.',
    examLink: 'Shows Détente grew from practical self-interest, not sudden friendship.',
  },
  {
    name: 'Jimmy Carter',
    dates: 'US Pres. 1977–81',
    era: 'KT 3',
    role: 'US President (SALT 2 & Carter Doctrine)',
    detail: 'Backed Soviet dissidents like Sakharov, signed SALT 2 (1979), then withdrew it after Afghanistan, issuing the 1980 Carter Doctrine & Moscow Olympic boycott.',
    examLink: 'Marks the pivot from late Détente into renewed superpower freeze.',
  },
  {
    name: 'Ronald Reagan',
    dates: 'US Pres. 1981–89',
    era: 'KT 3',
    role: 'US President (Second Cold War & INF)',
    detail: 'Spent $1tn+ on arms, called USSR an “Evil Empire” & announced SDI (1983), then forged trust with Gorbachev at Geneva, Reykjavik & INF Treaty (1987).',
    examLink: 'Combined economic/tech pressure (SDI) with personal summit diplomacy.',
  },
  {
    name: 'Mikhail Gorbachev',
    dates: 'USSR Leader 1985–91',
    era: 'KT 3',
    role: 'Last General Secretary & Soviet President',
    detail: 'Launched Perestroika, Glasnost & “new thinking”, signed INF (1987), cut 500k troops, dropped the Brezhnev Doctrine (1988), and resigned 25 Dec 1991.',
    examLink: 'Tried to save communism by reforming it — unintentionally ended it.',
  },
  {
    name: 'Lech Wałęsa & Václav Havel',
    dates: 'Poland & Prague, 1989',
    era: 'KT 3',
    role: 'Solidarity Leader & Velvet Revolution Icon',
    detail: 'Wałęsa’s Solidarity swept 99/100 Polish Senate seats (June 1989); Charter 77 playwright Havel became Czechoslovak president in Nov 1989’s Velvet Revolution.',
    examLink: 'Proves Eastern European citizens — not just summits — toppled regimes.',
  },
  {
    name: 'Boris Yeltsin & George H. W. Bush',
    dates: '1989–1991',
    era: 'KT 3',
    role: 'Russian President & US President',
    detail: 'Bush declared the Cold War over at Malta (Dec 1989); Yeltsin stood on a tank to crush the Aug 1991 coup and formed the CIS, dissolving the USSR.',
    examLink: 'Essential named actors for the final 1989–91 narrative arc.',
  },
];

export const COLD_WAR_ANCHOR_DATES = [
  ['Feb 1945', 'Yalta Conference'],
  ['Jul 1945', 'Potsdam & A-bomb'],
  ['Mar 1947', 'Truman Doctrine'],
  ['Jun 1948', 'Berlin Blockade'],
  ['Apr 1949', 'NATO formed'],
  ['May 1955', 'Warsaw Pact'],
  ['Nov 1956', 'Hungary crushed'],
  ['Aug 1961', 'Berlin Wall built'],
  ['Oct 1962', 'Cuban Missiles'],
  ['Aug 1968', 'Prague invaded'],
  ['May 1972', 'SALT 1 & ABM'],
  ['Aug 1975', 'Helsinki Accords'],
  ['Dec 1979', 'Afghanistan'],
  ['Mar 1983', 'Reagan SDI'],
  ['Nov 1989', 'Berlin Wall fell'],
];

// =========================================================================
// ROADMAP (p. 5) & BIG PICTURE (p. 30)
// =========================================================================

export function renderColdWarRoadmapPage({ meta, totalPages }) {
  const rows = meta.ktSummaries
    .map(
      (k) => `
      <div class="rm-row">
        <div class="rm-id">${esc(k.id)}</div>
        <div class="rm-content">
          <h3>${esc(k.name)}</h3>
          <div class="rm-cols">
            <div><span class="rm-lbl">KEY TURNING POINTS</span><p>${esc(k.turningPoint)}</p></div>
            <div><span class="rm-lbl">UNDERLYING DRIVERS</span><p>${esc(k.continuity)}</p></div>
          </div>
        </div>
      </div>`,
    )
    .join('');

  return `
  <section class="page recto info-page cme-3kt cw-roadmap" data-page="5" data-kind="roadmap">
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
        <div class="rm-box-title">4 Core Threads Across 1941&ndash;1991</div>
        <div class="rm-chip-list">
          <div class="rm-item"><b>1. Ideology &amp; Spheres of Influence</b><span>Capitalist democracy vs one-party communism; buffer satellites vs containment.</span></div>
          <div class="rm-item"><b>2. Germany &amp; Berlin as Flashpoint</b><span>1945 zones, 1948&ndash;49 Blockade, 1958&ndash;61 Wall, 1989 Fall &amp; 1990 Reunification.</span></div>
          <div class="rm-item"><b>3. Nuclear Arms vs Arms Control</b><span>1945 A-bomb, H-bombs, Cuba 1962, 1963&ndash;68 Treaties, SALT 1/2, SDI &amp; INF 1987.</span></div>
          <div class="rm-item"><b>4. Economic Strain &amp; People Power</b><span>25% Soviet GDP on arms, Chernobyl, Solidarity, Velvet Revolution &amp; CIS 1991.</span></div>
        </div>
      </div>
      <div class="rm-box">
        <div class="rm-box-title">Paper 2P Format (2025/2026+ &middot; 32 Marks &middot; 55 Mins)</div>
        <div class="rm-chip-list">
          <div class="rm-item"><b>Q1(a) &amp; Q1(b) &middot; Consequences (8m = 4 + 4m)</b><span>Two separate 4m consequences AFTER the event + &ldquo;this meant&rdquo; link + facts.</span></div>
          <div class="rm-item"><b>Q2 &middot; Analytical Narrative (8m &middot; 16 mins)</b><span>3&ndash;4 linked phases in order; 3+ aspects required for Level 3. Zero diary style.</span></div>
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

export function renderColdWarBigPicturePage({ meta, pageNo, totalPages }) {
  const boxes = meta.ktSummaries
    .map(
      (k) => `
    <div class="bp-box">
      <div class="bp-head">
        <span class="kt-pill" style="margin-left:0;">${esc(k.id)}</span>
        <span class="bp-name">${esc(k.name)}</span>
      </div>
      <div class="bp-prompt">Biggest turning point &amp; 4 must-remember facts (dates, treaties, or leaders):</div>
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
// 6-MAP COLD WAR CRISIS ATLAS (3 FULL-WIDTH PAGES: pp. 34, 35, 36)
// =========================================================================

function renderColdWarAtlasSpreadPage({ pageNo, sideCls, partLabel, heading, lead, maps, ruleHtml, totalPages }) {
  return `
  <section class="page ${sideCls} info-page cw-atlas-page" data-page="${pageNo}" data-kind="cw-atlas">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Cold War Crisis Atlas (${esc(partLabel)})</div>
      <div class="mini-right">Original Hub Cartography &middot; Natural Earth</div>
    </header>

    <div class="htu-head" style="margin-bottom:2.2mm;">
      <h1 style="font-size:15.5pt;margin-bottom:0.8mm;">${esc(heading)}</h1>
      <p style="font-size:8pt;">${lead}</p>
    </div>

    <div class="cw-map-stack">
      ${maps
        .map(
          (m) => `
        <figure class="cw-map-plate">
          <div class="cw-map-img"><img src="${m.uri}" alt="${esc(m.title)}"></div>
          <figcaption><b>${esc(m.title)}:</b> ${esc(m.cap)}</figcaption>
        </figure>`,
        )
        .join('')}
    </div>

    <div class="cme-atlas-foot" style="margin-top:auto;">
      ${ruleHtml}
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Original Hub Cartography (Natural Earth Public Domain Base) &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderColdWarAtlasPage1({ atlasUris, pageNo, totalPages }) {
  return renderColdWarAtlasSpreadPage({
    pageNo,
    sideCls: 'verso',
    partLabel: '1 of 3 · Origins & Blocs',
    heading: 'Divided Germany (1945) & Europe’s Armed Blocs (1955)',
    lead: 'Track how four temporary Allied occupation zones hardened into two armed military alliances facing one another across the Iron Curtain.',
    maps: [
      {
        uri: atlasUris.map1945,
        title: 'Map 1 · Four-Zone Germany & Berlin (1945)',
        cap: 'Agreed at Yalta and Potsdam: West Berlin lay 100 miles inside the Soviet Zone (hatched), supplied via three Western air corridors during the 1948–49 Berlin Airlift.',
      },
      {
        uri: atlasUris.map1955,
        title: 'Map 2 · NATO (1949–55) vs Warsaw Pact (May 1955)',
        cap: 'West Germany’s admission into NATO in May 1955 triggered Khrushchev’s Warsaw Pact days later, placing seven Eastern European armies under Moscow’s unified command.',
      },
    ],
    ruleHtml:
      '<b>EXAM GEOGRAPHY RULE:</b> Never confuse <b>West Germany (FRG, capital Bonn)</b> with <b>West Berlin</b> (an exposed enclave 100 miles inside East Germany). That exact geography made Berlin Stalin&rsquo;s easiest 1948 pressure point!',
    totalPages,
  });
}

export function renderColdWarAtlasPage2({ atlasUris, pageNo, totalPages }) {
  return renderColdWarAtlasSpreadPage({
    pageNo,
    sideCls: 'recto',
    partLabel: '2 of 3 · Peak Brinkmanship',
    heading: 'The Berlin Wall (1961) & Cuban Missile Crisis (1962)',
    lead: 'Two flashpoints brought the superpowers closest to war — sealing West Berlin’s 155 km ring and confronting Soviet missile sites 90 miles from Florida.',
    maps: [
      {
        uri: atlasUris.map1961,
        title: 'Map 3 · Berlin Wall Sectors & Checkpoint Charlie (1961)',
        cap: 'Over 2.7m East Germans fled west before 13 August 1961. The 155 km wall encircled all of West Berlin; US and Soviet tanks faced off at Checkpoint Charlie in October 1961.',
      },
      {
        uri: atlasUris.map1962,
        title: 'Map 4 · Cuban Missile Ranges & US Quarantine (Oct 1962)',
        cap: 'Soviet SS-4 (1,100 NM) and SS-5 (2,200 NM) pads in Cuba threatened major US cities. Kennedy’s 500-mile naval quarantine halted Soviet ships on 24 October before the secret Turkey swap.',
      },
    ],
    ruleHtml:
      '<b>EXAM GEOGRAPHY RULE:</b> The Berlin Wall did <i>not</i> run along the West German border — it surrounded <b>West Berlin</b> inside the GDR. And in Cuba, remember the secret swap traded Soviet missiles in Cuba for US <b>Jupiter missiles in Turkey</b>!',
    totalPages,
  });
}

export function renderColdWarAtlasPage3({ atlasUris, pageNo, totalPages }) {
  return renderColdWarAtlasSpreadPage({
    pageNo,
    sideCls: 'verso',
    partLabel: '3 of 3 · Freeze & Collapse',
    heading: 'Afghanistan (1979) & Collapse of the Eastern Bloc (1989–91)',
    lead: 'Compare Moscow’s fatal 1979 overstretch into Central Asia with the rapid dismantling of Soviet control across Eastern Europe and the USSR’s 15 republics.',
    maps: [
      {
        uri: atlasUris.map1979,
        title: 'Map 5 · Soviet Invasion of Afghanistan & Carter Doctrine (1979–80)',
        cap: 'Soviet troops crossed into Kabul in Dec 1979, killing Amin. Fearing threats to Persian Gulf oil, Carter vowed military defence, withdrew SALT 2, and backed Mujahideen via Pakistan.',
      },
      {
        uri: atlasUris.map1989,
        title: 'Map 6 · 1989 Revolutions, German Unity (1990) & USSR End (1991)',
        cap: 'Once Gorbachev dropped the Brezhnev Doctrine, six Eastern Bloc regimes fell in 1989, Germany reunited (Oct 1990), the Warsaw Pact dissolved (Jul 1991), and 15 republics left the USSR (Dec 1991).',
      },
    ],
    ruleHtml:
      '<b>EXAM GEOGRAPHY RULE:</b> Separate the <b>Eastern Bloc satellite states</b> (Poland, GDR, Czechoslovakia, Hungary, Romania, Bulgaria — freed in 1989) from the <b>15 Soviet republics inside the USSR</b> (Baltics, Ukraine, Russia, Kazakhstan — dissolved Dec 1991)!',
    totalPages,
  });
}

// =========================================================================
// SUMMITS, TREATIES & DOCTRINES MATRIX (p. 37)
// =========================================================================

export function renderColdWarSummitsPage({ pageNo, totalPages }) {
  const summits = [
    ['Tehran Conference', 'Nov 1943', 'Churchill, Roosevelt & Stalin agreed a Second Front in France, Soviet entry vs Japan, UN plans & shifting Poland west.'],
    ['Yalta Conference', 'Feb 1945', 'Agreed 4 Allied zones for Germany & Berlin, $20bn reparations, and free elections — but clashed over Poland.'],
    ['Potsdam Conference', 'Jul–Aug 1945', 'New leaders Truman & Attlee clashed with Stalin over reparations & Poland; US Trinity atomic test shattered trust.'],
    ['1959–61 Summits', '1959–61', 'Geneva, Camp David (warm), Paris (wrecked by May 1960 U-2 spy plane), Vienna (June 1961 clash with JFK over Berlin).'],
    ['1963–68 Nuclear Pacts', '1963–68', 'Post-Cuba Hotline (Jun 1963), Limited Test Ban (Aug 1963), Outer Space Treaty (1967) & Non-Proliferation Treaty (1968).'],
    ['SALT 1 & ABM Treaty', 'May 1972', 'Nixon & Brezhnev capped missile launchers and limited each side to 2 ABM shields — left multi-warhead MIRVs unchecked.'],
    ['Helsinki Accords', 'Aug 1975', '35 nations signed 3 Baskets: (1) European borders fixed, (2) trade cooperation, (3) human rights (used by dissidents).'],
    ['SALT 2', 'Jun 1979', 'Carter & Brezhnev capped launchers at 2,400 and curbed MIRVs; pulled from US Senate ratification after Afghanistan.'],
    ['Geneva & Reykjavik', '1985–86', 'Reagan & Gorbachev built personal trust; Reykjavik stalled over SDI yet proved deep arms cuts were possible.'],
    ['INF Treaty', 'Dec 1987', 'Historic first treaty to eliminate an entire missile class (500–5,500 km): 2,600+ missiles destroyed with live inspections.'],
  ];

  const doctrines = [
    ['Truman Doctrine (Mar 1947)', 'US containment pledge ($400m Greece & Turkey); ended US peacetime isolationism.'],
    ['Marshall Plan (Jun 1947)', '$13bn+ US aid to 16 Western states to stop communism; Stalin called it “dollar imperialism”.'],
    ['Cominform (47) & Comecon (49)', 'Moscow’s political control of Communist parties & directed Eastern Bloc trade system.'],
    ['NATO (Apr 1949)', '12-nation Western collective defence pact (Article 5: attack on one = attack on all).'],
    ['Warsaw Pact (May 1955)', 'Soviet military alliance of 7 Eastern satellites created days after West Germany joined NATO.'],
    ['Brezhnev Doctrine (Sep 1968)', 'Declared one-party rule & bloc unity outranked national sovereignty — justified Prague invasion.'],
    ['Carter Doctrine (Jan 1980)', 'US vowed force to shield Persian Gulf oil after Kabul; ended grain sales & armed Mujahideen.'],
    ['Reagan Doctrine & SDI (1981–85)', 'US $1tn arms build-up, backing anti-communist rebels & 1983 “Star Wars” shield to pressure Moscow.'],
    ['New Thinking / Sinatra (1985–89)', 'Perestroika, Glasnost, 500k UN troop cut & abandoning Soviet tanks in Eastern Europe.'],
    ['Malta & Belavezha (1989–91)', 'Bush & Gorbachev declared Cold War over (Dec 1989); Russia/Ukraine/Belarus dissolved USSR (Dec 1991).'],
  ];

  return `
  <section class="page recto info-page cme-terms-page cw-summits-page cw-tight-foot" data-page="${pageNo}" data-kind="cw-summits">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Summits, Treaties &amp; Doctrines Matrix</div>
      <div class="mini-right">1943&ndash;1991 Reference Sheet</div>
    </header>

    <div class="cg-sec">
      <div class="sec-h">10 Essential Conferences, Summits &amp; Treaties <span>Quote exact years &amp; outcomes in Q2 &amp; Q3</span></div>
      <table class="cme-ref-tbl">
        <thead><tr><th style="width:24%;">Summit / Treaty</th><th style="width:13%;">Date</th><th>Key Outcomes &amp; Exam Significance</th></tr></thead>
        <tbody>
          ${summits.map(([a, d, b]) => `<tr><td><b>${esc(a)}</b></td><td><b>${esc(d)}</b></td><td>${esc(b)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="cg-sec" style="margin-top:3.6mm;">
      <div class="sec-h">10 Core Doctrines, Blocs &amp; Turning Points <span>Keep political, economic &amp; military tools distinct</span></div>
      <table class="cme-ref-tbl cme-term-tbl">
        <thead><tr><th style="width:32%;">Doctrine / Organisation</th><th>Core Purpose &amp; Cold War Impact</th></tr></thead>
        <tbody>
          ${doctrines.map(([a, b]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="ex-check-strip" style="margin-top:auto;margin-bottom:2.4mm;">
      <b>TREATY TRAP CHECK:</b> Never mix up <b>1963 Limited Test Ban</b> (banned atmospheric/sea/space tests), <b>1968 NPT</b> (stopped nuclear spread), <b>1972 SALT 1</b> (capped launchers, ignored MIRVs), and <b>1987 INF</b> (actually destroyed 2,600+ existing missiles)!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Aligned to Pearson Edexcel 1HI0/P4 &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// US PRESIDENTS VS SOVIET LEADERS & TENSION WAVE SVG (p. 38)
// =========================================================================

export function renderColdWarLeadersWavePage({ pageNo, totalPages }) {
  const pairs = [
    ['1941–Apr 1945', 'Franklin D. Roosevelt', 'Joseph Stalin', 'Grand Alliance, Tehran (1943), Yalta (Feb 1945)'],
    ['Apr 1945–1953', 'Harry S. Truman', 'Joseph Stalin', 'Potsdam, A-bomb, Telegrams, Truman/Marshall, Berlin Airlift, NATO'],
    ['1953–1961', 'Dwight D. Eisenhower', 'Nikita Khrushchev', 'Warsaw Pact (55), Hungary (56), Berlin Ultimatum (58), U-2 Crisis (60)'],
    ['1961–1963', 'John F. Kennedy', 'Nikita Khrushchev', 'Bay of Pigs, Vienna, Berlin Wall (61), Cuba (62), Hotline, Test Ban (63)'],
    ['1963–1969', 'Lyndon B. Johnson', 'Leonid Brezhnev*', 'Outer Space (67), NPT (68), Prague Spring & Brezhnev Doctrine (68)'],
    ['1969–1977', 'Nixon (to 74) / Ford', 'Leonid Brezhnev', 'Peak Détente: China visit, SALT 1 & ABM (72), Apollo-Soyuz & Helsinki (75)'],
    ['1977–1981', 'Jimmy Carter', 'Leonid Brezhnev', 'Human rights clash, SALT 2 (79), Afghanistan (Dec 79), Carter Doctrine, 1980 boycott'],
    ['1981–1985', 'Ronald Reagan', 'Brezhnev / Andropov / Chernenko', 'Second Cold War: $1tn arms, Evil Empire & SDI (83), LA Olympic boycott (84)'],
    ['1985–1989', 'Ronald Reagan', 'Mikhail Gorbachev', 'New Thinking: Geneva (85), Reykjavik (86), INF Treaty (87), Moscow (88)'],
    ['1989–1991', 'George H. W. Bush', 'Mikhail Gorbachev', 'Sinatra Doctrine, Berlin Wall fell (89), Malta, Germany (90), USSR ended (91)'],
  ];

  // Clean custom monochrome SVG Tension Wave (Freeze peaks vs Thaw troughs across 1941-1991)
  const waveSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 256" width="100%" style="display:block;">
    <rect x="0" y="0" width="680" height="256" fill="#ffffff" stroke="#000000" stroke-width="1.2"/>
    <!-- Zones -->
    <rect x="44" y="18" width="620" height="66" fill="#f3f4f6"/>
    <rect x="44" y="84" width="620" height="70" fill="#ffffff"/>
    <rect x="44" y="154" width="620" height="66" fill="#f8fafc"/>
    <line x1="44" y1="84" x2="664" y2="84" stroke="#9ca3af" stroke-dasharray="4,3" stroke-width="0.9"/>
    <line x1="44" y1="154" x2="664" y2="154" stroke="#9ca3af" stroke-dasharray="4,3" stroke-width="0.9"/>
    <line x1="44" y1="220" x2="664" y2="220" stroke="#000000" stroke-width="1.2"/>
    <line x1="44" y1="18" x2="44" y2="220" stroke="#000000" stroke-width="1.2"/>
    <!-- Y labels -->
    <text x="22" y="53" font-family="Inter, sans-serif" font-size="8.4" font-weight="800" fill="#000000" text-anchor="middle" transform="rotate(-90 22 53)">FREEZE</text>
    <text x="22" y="120" font-family="Inter, sans-serif" font-size="7.7" font-weight="700" fill="#4b5563" text-anchor="middle" transform="rotate(-90 22 120)">TENSE</text>
    <text x="22" y="189" font-family="Inter, sans-serif" font-size="8.4" font-weight="800" fill="#000000" text-anchor="middle" transform="rotate(-90 22 189)">THAW</text>
    <!-- X Decade ticks -->
    ${[
      [56, '1941'], [118, '1946'], [180, '1951'], [242, '1956'], [304, '1961'],
      [366, '1966'], [428, '1971'], [490, '1976'], [552, '1981'], [614, '1986'], [656, '1991'],
    ]
      .map(
        ([x, yr]) =>
          `<line x1="${x}" y1="220" x2="${x}" y2="226" stroke="#000000" stroke-width="1"/><text x="${x}" y="239" font-family="Inter, sans-serif" font-size="8.5" font-weight="700" fill="#111827" text-anchor="middle">${yr}</text>`,
      )
      .join('')}
    <!-- KT dividers -->
    <line x1="266" y1="18" x2="266" y2="220" stroke="#6b7280" stroke-dasharray="2,3" stroke-width="0.9"/>
    <line x1="416" y1="18" x2="416" y2="220" stroke="#6b7280" stroke-dasharray="2,3" stroke-width="0.9"/>
    <text x="155" y="13" font-family="Inter, sans-serif" font-size="8" font-weight="800" fill="#000000" text-anchor="middle">KT 1: ORIGINS (1941–58)</text>
    <text x="341" y="13" font-family="Inter, sans-serif" font-size="8" font-weight="800" fill="#000000" text-anchor="middle">KT 2: CRISES (1958–70)</text>
    <text x="538" y="13" font-family="Inter, sans-serif" font-size="8" font-weight="800" fill="#000000" text-anchor="middle">KT 3: END (1970–91)</text>
    <!-- Tension Curve -->
    <polyline fill="none" stroke="#000000" stroke-width="2.6" stroke-linejoin="round"
      points="56,189 92,180 105,134 142,52 180,96 242,54 278,113 304,40 318,24 346,140 392,58 440,176 478,184 528,40 572,33 606,128 626,172 646,198 656,207"/>
    <!-- Key dots & labels -->
    ${[
      [56, 189, 'Alliance 41–45', 32, 16],
      [142, 52, 'Berlin 48–49', 0, -11],
      [242, 54, 'Hungary 56', 0, -11],
      [318, 24, 'Wall 61 & Cuba 62', 24, 15],
      [392, 58, 'Prague 68', 18, -9],
      [462, 181, 'Détente 72–75', 0, 17],
      [528, 40, 'Kabul 79', -10, -11],
      [572, 33, 'SDI 83', 2, 16],
      [626, 172, 'INF 87', -18, 13],
      [656, 207, 'End 91', -18, -9],
    ]
      .map(
        ([cx, cy, lbl, dx, dy]) =>
          `<circle cx="${cx}" cy="${cy}" r="3.8" fill="#000000" stroke="#ffffff" stroke-width="1.2"/><text x="${cx + dx}" y="${cy + dy}" font-family="Inter, sans-serif" font-size="7.7" font-weight="800" fill="#000000" stroke="#ffffff" stroke-width="3.2" paint-order="stroke fill" stroke-linejoin="round" text-anchor="middle">${lbl}</text>`,
      )
      .join('')}
  </svg>`;

  return `
  <section class="page verso info-page cw-leaders-page cw-tight-foot" data-page="${pageNo}" data-kind="cw-leaders">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Superpower Leaders &amp; Tension Wave</div>
      <div class="mini-right">Eliminate Chronology Errors</div>
    </header>

    <div class="htu-head" style="margin-bottom:2mm;">
      <h1 style="font-size:15.5pt;margin-bottom:0.6mm;">Cold War &ldquo;Freeze vs Thaw&rdquo; Wave &amp; Leadership Match</h1>
      <p style="font-size:7.9pt;">Edexcel Examiner Reports flag <b>wrong-leader errors</b> (like putting JFK in 1948 or Stalin in 1961) as a top mark loser. Lock this pairing table into memory!</p>
    </div>

    <div class="cw-wave-wrap">${waveSvg}</div>

    <div class="cg-sec" style="margin-top:2.8mm;">
      <div class="sec-h">Exact US President &harr; Soviet Leader Pairing (1941&ndash;1991) <span>*Khrushchev fell in Oct 1964</span></div>
      <table class="cme-ref-tbl cw-ldr-tbl">
        <thead><tr><th style="width:16%;">Years</th><th style="width:20%;">US President</th><th style="width:22%;">Soviet Leader</th><th>Key Events They Faced Together</th></tr></thead>
        <tbody>
          ${pairs.map(([y, u, s, e]) => `<tr><td><b>${esc(y)}</b></td><td><b>${esc(u)}</b></td><td><b>${esc(s)}</b></td><td>${esc(e)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="ex-check-strip" style="margin-top:auto;margin-bottom:2.4mm;">
      <b>INSTANT SANITY CHECK:</b> Stalin died in <b>1953</b> (never 1956/1961) &bull; Khrushchev fell in <b>1964</b> (never 1968 Prague) &bull; Nixon/Ford led <b>D&eacute;tente</b> &bull; Carter faced <b>Afghanistan (1979)</b> &bull; Reagan announced <b>SDI (1983)</b> &amp; signed <b>INF (1987)</b>!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Aligned to Pearson Edexcel 1HI0/P4 &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// EXAMINER TRAP BUSTER & SPEC FIREWALL (p. 39)
// =========================================================================

export function renderColdWarTrapBusterPage({ pageNo, totalPages }) {
  const berlinRows = [
    ['1948–49 Blockade & Airlift', 'Truman vs Stalin', 'Trizonia + Deutschmark trigger → Stalin cut roads/rails → 275k Airlift flights → NATO (Apr 49) & FRG/GDR created.'],
    ['1958–61 Ultimatum & Wall', 'Eisenhower/JFK vs Khrushchev', '2.7m+ East German brain drain → 1958 6-month Ultimatum → U-2 wrecked summits → 13 Aug 1961 Wall sealed city; JFK 1963 speech.'],
    ['Nov 1989 Fall of the Wall', 'Bush vs Gorbachev', 'Sinatra Doctrine + Hungary cut fence + Leipzig marches + Schabowski press slip (9 Nov 89) → crowds opened gates → 1990 Reunification.'],
  ];

  const hungCzechRows = [
    ['Year & Local Leader', 'Oct–Nov 1956 · Imre Nagy (replaced Stalinist Rákosi)', 'Jan–Aug 1968 · Alexander Dubček (replaced Novotný)'],
    ['Key Reforms', 'Free multi-party votes, disbanded ÁVH secret police, neutrality', '“Socialism with a human face”: ended censorship, curbed StB, Ota Šik economy'],
    ['Warsaw Pact Stance', 'ANNOUNCED EXIT from Warsaw Pact on 1 Nov 1956 (crossed red line!)', 'STAYED LOYAL to Warsaw Pact & Comecon (invaded anyway!)'],
    ['Soviet Leader & Force', 'Khrushchev · Operation Whirlwind (1,000+ tanks, 4 Nov 1956)', 'Brezhnev · 500,000 joint Pact troops (USSR, Poland, Hungary, Bulgaria, 20 Aug)'],
    ['Local Resistance & Cost', 'Armed street fighting · ~2,500 Hungarians killed · 200,000 fled west', 'Peaceful passive resistance (road signs, cellar radio) · under 100 killed'],
    ['Aftermath & Doctrine', 'János Kádár installed; Imre Nagy secretly executed (June 1958)', 'Brezhnev Doctrine published; Moscow Protocol; Gustáv Husák purged 500k'],
    ['Western Reaction', 'Suez Crisis split NATO; no US troops; UN protests & aid', 'US tied down in Vietnam; UN vetoed; Romania, China & Eurocommunists broke off'],
  ];

  const treatyRows = [
    ['1963–68 Post-Cuba Pacts', 'Test Ban (63), Outer Space (67), NPT (68)', 'Built basic safety rails (no atmospheric tests, no orbital nukes, no spread) without cutting existing stockpiles.'],
    ['1972–79 Détente Treaties', 'SALT 1 & ABM (72), Helsinki (75), SALT 2 (79)', 'Capped missile launchers & fixed borders, yet left MIRVs unchecked (SALT 1) and stalled unratified after Kabul (SALT 2).'],
    ['1987 INF Disarmament', 'Reagan & Gorbachev in Washington (Dec 87)', 'First treaty to ELIMINATE an entire nuclear class (2,600+ intermediate missiles destroyed under live inspections).'],
  ];

  return `
  <section class="page recto info-page cw-traps-page cw-tight-foot" data-page="${pageNo}" data-kind="cw-trap-buster">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Examiner Trap Buster &amp; Spec Firewall</div>
      <div class="mini-right">2024&ndash;2026 Examiner Report Fixes</div>
    </header>

    <div class="cg-sec">
      <div class="sec-h">Trap #1: Never Confuse the Three Berlin Crises! <span>1948&ndash;49 vs 1961 vs 1989</span></div>
      <table class="cme-ref-tbl">
        <thead><tr><th style="width:24%;">Berlin Crisis</th><th style="width:21%;">Leaders</th><th>Trigger, Core Events &amp; Outcome</th></tr></thead>
        <tbody>
          ${berlinRows.map(([c, l, d]) => `<tr><td><b>${esc(c)}</b></td><td><b>${esc(l)}</b></td><td>${esc(d)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="cg-sec" style="margin-top:2.8mm;">
      <div class="sec-h">Trap #2: Hungary (1956) vs Prague Spring (1968) <span>#1 Examiner Report Conflation</span></div>
      <table class="cme-ref-tbl cme-term-tbl">
        <thead><tr><th style="width:19%;">Feature</th><th style="width:40%;">Hungarian Uprising (1956)</th><th style="width:41%;">Czechoslovakia / Prague Spring (1968)</th></tr></thead>
        <tbody>
          ${hungCzechRows.map(([f, h, c]) => `<tr><td><b>${esc(f)}</b></td><td>${esc(h)}</td><td>${esc(c)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="cg-sec" style="margin-top:2.8mm;">
      <div class="sec-h">Trap #3: 1960s Treaties vs 1970s D&eacute;tente vs 1987 INF <span>Keep the 3 arms-control phases separate</span></div>
      <table class="cme-ref-tbl cme-term-tbl">
        <thead><tr><th style="width:23%;">Phase</th><th style="width:26%;">Named Agreements</th><th>Exact Exam Distinction</th></tr></thead>
        <tbody>
          ${treatyRows.map(([p, a, d]) => `<tr><td><b>${esc(p)}</b></td><td><b>${esc(a)}</b></td><td>${esc(d)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="cg-sec" style="margin-top:2.8mm;">
      <div class="sec-h">Trap #4: Five Leader Pairs Students Constantly Mix Up <span>Check the exact year before naming a leader!</span></div>
      <table class="cme-ref-tbl cme-term-tbl">
        <thead><tr><th style="width:28%;">Leader Pair</th><th>Instant Exam-Room Distinction</th></tr></thead>
        <tbody>
          <tr><td><b>Imre Nagy (56) vs Alexander Dub&#x010D;ek (68)</b></td><td>Nagy led Hungary and announced Warsaw Pact EXIT (executed 1958). Dub&#x010D;ek led Prague Spring and STAYED loyal to Warsaw Pact (demoted, survived).</td></tr>
          <tr><td><b>M&aacute;ty&aacute;s R&aacute;kosi vs J&aacute;nos K&aacute;d&aacute;r (Hungary)</b></td><td>R&aacute;kosi was the hated Stalinist dictator removed BEFORE the 1956 rising; K&aacute;d&aacute;r was the loyal Soviet replacement installed AFTER tanks crushed Nagy.</td></tr>
          <tr><td><b>George Kennan vs Nikolai Novikov (1946)</b></td><td>Kennan sent the US Long Telegram FROM Moscow warning Stalin wanted expansion; Novikov sent the Soviet telegram FROM Washington accusing the US of world domination.</td></tr>
          <tr><td><b>Harry Truman vs George Marshall (1947)</b></td><td>Truman Doctrine (Mar 1947) = political containment pledge ($400m Greece/Turkey). Marshall Plan (Jun 1947) = $13bn+ economic aid to rebuild 16 Western states.</td></tr>
          <tr><td><b>Leonid Brezhnev vs Mikhail Gorbachev</b></td><td>Brezhnev (1964&ndash;82) enforced Prague invasion, signed 1970s D&eacute;tente &amp; invaded Afghanistan. Gorbachev (1985&ndash;91) ended Brezhnev Doctrine, signed INF &amp; resigned Dec 1991.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="cw-firewall-box" style="margin-top:auto;">
      <div class="cw-fw-head">TRAP #5 &middot; EDEXCEL OPTION P4 SPECIFICATION FIREWALL (WHAT NOT TO WRITE!)</div>
      <div class="cw-fw-grid">
        <div><b>ZERO Korean War (1950&ndash;53):</b> That belongs to AQA, not Edexcel Option P4. Writing about MacArthur or the 38th Parallel earns <b>0 AO1 marks</b>.</div>
        <div><b>NO Vietnam War Battle Narratives:</b> Mention Vietnam <i>only</i> briefly as a financial/military pressure explaining US restraint in 1968 and 1970s D&eacute;tente.</div>
        <div><b>Full 1941&ndash;1991 Window:</b> Never stop revising at 1972 (an AQA cutoff!). Key Topic 3 (1970&ndash;91) carries a full third of Edexcel Option P4 marks.</div>
        <div><b>D&eacute;tente &ne; End of Cold War:</b> D&eacute;tente was a temporary, pragmatic thaw in the 1970s &mdash; shattered rapidly by Afghanistan in Dec 1979.</div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Aligned to Pearson Edexcel 1HI0/P4 &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// ACTIVE RECALL DRILL LAB: Q2 CAUSAL CHAINS (p. 40) & Q3 LINKS (p. 41)
// =========================================================================

export function renderColdWarRecallLab1({ pageNo, totalPages }) {
  const chains = [
    ['1. Breakdown of Grand Alliance (1945–48)', 'Yalta / Potsdam clashes (1945)', 'Long/Novikov → Truman/Marshall (46–47)', 'Cominform/Comecon & divided Europe'],
    ['2. Road to the Berlin Wall (1958–61)', '2.7m refugee brain drain + 1958 Ultimatum', '1960 U-2 wrecks Paris; tense Vienna', '13 Aug 1961 Wall + JFK 1963 visit'],
    ['3. Cuban Missile Crisis (1959–62)', 'Castro 1959 → US embargo → Bay of Pigs', 'Oct 1962 U-2 pads → 500-mi quarantine', 'Secret Turkey swap → Hotline & 1963–68 pacts'],
    ['4. End of Détente & Second Cold War (1979–85)', 'Dec 1979 Soviet invasion of Afghanistan', 'Carter Doctrine, boycotts & Reagan $1tn', '1983 SDI “Star Wars” strains Soviet economy'],
    ['5. Collapse of Soviet Control (1985–91)', 'Gorbachev New Thinking & INF (1985–87)', 'UN troop cut & 1989 Fall of Berlin Wall', 'Warsaw Pact ends (Jul 91) & USSR falls (Dec 91)'],
  ];

  return `
  <section class="page verso pad-page cw-lab-page" data-page="${pageNo}" data-kind="cw-recall-lab-1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Active Recall Lab (1 of 2)</div>
      <div class="mini-right">Q2 Analytical Narrative Chains</div>
    </header>

    <div class="pad-intro" style="margin-bottom:2mm;">
      <h1>Q2 Narrative Chain Builder: Practise Causal Links</h1>
      <p>Top Level 3 answers on Q2 never just list events (&ldquo;then&hellip; next&hellip;&rdquo;). Below each arrow, write the <b>exact causal link</b> explaining <i>how</i> one phase triggered the next &mdash; using <b>3+ aspects</b> from memory!</p>
    </div>

    <div class="cw-chain-list">
      ${chains
        .map(
          ([title, s1, s2, s3]) => `
        <div class="cw-chain-card">
          <div class="cw-ch-title">${esc(title)}</div>
          <div class="cw-ch-boxes">
            <div class="cw-ch-node"><span>PHASE 1</span><b>${esc(s1)}</b></div>
            <div class="cw-ch-arr">&rarr;</div>
            <div class="cw-ch-node"><span>PHASE 2</span><b>${esc(s2)}</b></div>
            <div class="cw-ch-arr">&rarr;</div>
            <div class="cw-ch-node"><span>PHASE 3</span><b>${esc(s3)}</b></div>
          </div>
          <div class="cw-ch-prompt">Write your 2 causal bridges (&ldquo;This provoked&hellip;&rdquo; / &ldquo;As a result&hellip;&rdquo;) + 1 extra own-knowledge fact:</div>
          <div class="line"></div>
          <div class="line"></div>
        </div>`,
        )
        .join('')}
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Check against Spreads pp. 6&ndash;29 &amp; Models pp. 56&ndash;59</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderColdWarRecallLab2({ pageNo, totalPages }) {
  const drills = [
    ['1. Atomic Bomb (1945)', 'US-Soviet relations, 1945–49'],
    ['2. Berlin Airlift (1948–49)', 'the division of Germany & NATO'],
    ['3. Kennedy’s Visit to Berlin (1963)', 'superpower relations'],
    ['4. SALT 1 (1972) & Helsinki (1975)', 'attempts to reduce tension in the 1970s'],
    ['5. Olympic Boycotts (1980 & 1984)', 'superpower relations during the Second Cold War'],
    ['6. Fall of the Berlin Wall (1989)', 'the collapse of Soviet control in Eastern Europe'],
  ];

  return `
  <section class="page recto pad-page cw-lab-page" data-page="${pageNo}" data-kind="cw-recall-lab-2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Active Recall Lab (2 of 2)</div>
      <div class="mini-right">Q3 Importance Link-Builder</div>
    </header>

    <div class="pad-intro" style="margin-bottom:2mm;">
      <h1>Q3 Importance Drill: What Difference Did X Make for Y?</h1>
      <p>The #1 Q3 trap is telling a story about X while forgetting Y. For each prompt below, write <b>1 exact dated fact</b> AND a crisp <b>&ldquo;This mattered for Y because&hellip;&rdquo;</b> sentence from memory!</p>
    </div>

    <div class="cw-q3-drill-list">
      ${drills
        .map(
          ([x, y]) => `
        <div class="cw-q3-drill">
          <div class="cw-q3-dh"><b>${esc(x)}</b> <span>&rarr; importance for <b>${esc(y)}</b></span></div>
          <div class="line"><span class="ln-num" style="font-size:6.8pt;font-weight:700;color:#4b5563;">Fact:</span></div>
          <div class="line"><span class="ln-num" style="font-size:6.8pt;font-weight:700;color:#4b5563;">Link:</span></div>
        </div>`,
        )
        .join('')}
    </div>

    <div class="ex-check-strip" style="margin-top:auto;">
      <b>GREEN-PEN RULE:</b> Cross out any sentence that merely says <i>&ldquo;it increased tension&rdquo;</i>! Replace it with a concrete outcome &mdash; e.g. <i>&ldquo;triggered Cominform&rdquo;</i>, <i>&ldquo;cemented two German states&rdquo;</i>, or <i>&ldquo;gave dissidents international leverage&rdquo;</i>.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Ready for 120 Quick-Fire Quiz Questions next (pp. 42&ndash;53)!</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// PAPER 2 PERIOD STUDY EXAM TECHNIQUE (p. 54) & CAPS/GLOSSARY (p. 55)
// =========================================================================

export function renderColdWarExamTechniquePage({ pageNo, totalPages }) {
  const cards = [
    {
      qNum: 'Q1(a) & Q1(b)',
      sec: 'Two Separate Consequences (4 + 4 marks)',
      marks: '8 marks · 12 mins',
      stem: '1(a) Explain one consequence of [Event A] · 1(b) Explain one consequence of [Event B]',
      steps: [
        'Updated 2025/2026+ format: Q1 is now split into two distinct 4-mark consequence questions (6 mins each).',
        'Focus strictly on what happened AFTER and AS A RESULT of the event — writing causes from before it earns 0!',
        'Aim for ~55–70 words per part: name 1 clear consequence + explicit link (“This meant…” / “As a result…”) + 2 exact facts.',
      ],
    },
    {
      qNum: 'Q2',
      sec: 'Analytical Narrative Account',
      marks: '8 marks · 16 mins',
      stem: 'Write a narrative account analysing the key events of… (2 bullet points)',
      steps: [
        'Write 3–4 chronological phases from beginning to turning point to outcome (~215–270 words total).',
        '2025/2026+ update: the old hard Level 2 stimulus cap is gone, BUT Level 3 (6–8m) STILL requires 3+ distinct aspects of content.',
        'Link EVERY stage causally (“This triggered…”, “Consequently…”, “In retaliation…”). Never write as a diary!',
      ],
    },
    {
      qNum: 'Q3',
      sec: 'Importance of Two Events (Pick 2 of 3)',
      marks: '16 marks (2 × 8m) · 27 mins',
      stem: 'Explain the importance of X for Y. (Choose TWO of three bullet choices)',
      steps: [
        'Tick your TWO strongest options clearly before starting — NEVER attempt all three (you only lose time!).',
        'Each 8-mark answer needs ~190–235 words: 2–3 tight paragraphs explaining WHAT DIFFERENCE X made for Y.',
        'Do NOT explain why X happened or turn Q3 into a Q2 story! End EVERY paragraph explicitly echoing Y.',
      ],
    },
  ];

  return `
  <section class="page verso info-page exam-page cme-exam-tech" data-page="${pageNo}" data-kind="exam-technique">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2P Exam Technique Cheat Sheet</div>
      <div class="mini-right">1HI0/P4 &middot; 2025/2026+ Format</div>
    </header>

    <div class="ex-banner">
      <div>
        <h1>Paper 2 Period Study: Superpower Relations &amp; Cold War, 1941&ndash;91</h1>
        <p>Aligned to Pearson Edexcel GCSE (9&ndash;1) History, Option P4 (2025/2026+) &middot; <b>32 Marks &middot; 55 Minutes</b> (inside extended <b>1 hr 50 mins</b> combined Paper 2 with British Depth Study) &middot; <b>20% of GCSE</b></p>
      </div>
    </div>

    <div class="ex-timing-strip">
      <div class="ex-tbox"><b>Q1(a) &amp; Q1(b) &middot; Consequences</b><span>2 separate 4m prompts<br><b>8 marks &middot; 12 mins</b></span></div>
      <div class="ex-tbox"><b>Q2 &middot; Narrative Account</b><span>3&ndash;4 linked stages, 3+ aspects<br><b>8 marks &middot; 16 mins</b></span></div>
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

    <div class="ex-check-strip" style="margin-top:3.2mm;">
      <b>COMBINED PAPER 2 TIMING UPDATE (2025/2026+):</b> Edexcel extended Paper 2 from 1h 45m to <b>1 hr 50 mins</b> (two separate booklets: Booklet P + Booklet B). Keep a strict <b>55-minute cutoff</b> on Option P4 so your British Depth Study gets its full 55 minutes. Remember: <b>ZERO sources</b> and <b>ZERO +4 SPaG marks</b> on Option P4!
    </div>

    <div class="cme-ao-mini">
      <div class="sec-h">Paper 2P Question Formula At A Glance <span>Copy this plan onto your exam paper margin</span></div>
      <div class="cme-ao-grid">
        <div><b>Q1 Formula (4m &times; 2):</b><br>Result AFTER event &rarr; Exact fact/date &rarr; <i>&ldquo;This meant that&hellip;&rdquo;</i></div>
        <div><b>Q2 Formula (8m):</b><br>Start &rarr; <i>&ldquo;This led to&hellip;&rdquo;</i> &rarr; Turn &rarr; <i>&ldquo;As a result&hellip;&rdquo;</i> &rarr; Outcome</div>
        <div><b>Q3 Formula (8m &times; 2):</b><br>Impact 1 tied to Y + Link to Y &middot; Impact 2 tied to Y + Link to Y</div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderColdWarCapsGlossaryPage({ meta, pageNo, totalPages }) {
  const traps = [
    ['1. Writing Causes Instead of Consequences on Q1', 'Describing what caused the event or retelling the event itself caps Q1 at Level 1 (1–2/4). Focus 100% on what changed AFTERWARDS.'],
    ['2. Confusing Hungary (1956) & Prague (1968)', 'Putting Dubček in Hungary or claiming Nagy wanted “socialism with a human face” destroys AO1 accuracy. Check page 39!'],
    ['3. Wrong US President or Soviet Leader', 'Writing “JFK during the 1948 Berlin Blockade” or “Stalin built the 1961 Wall” loses examiner confidence fast. Memorise page 38.'],
    ['4. Listing Q2 Events Without Causal Glue', '“Then… next… after that…” stalls in Level 2 (3–5/8). Prove HOW each step triggered the next using “as a result”, “in retaliation”, “consequently”.'],
    ['5. Using Only the 2 Stimulus Bullets on Q2', 'Even after the 2025 cap update, Level 3 (6–8/8) strictly requires 3+ distinct aspects of content. Always bring in own knowledge!'],
    ['6. Explaining “Why X Happened” on Q3', 'Q3 asks importance of X FOR Y — what difference it made afterwards. Narrating causes of X instead of impact on Y caps you at Level 2.'],
    ['7. Hollow “It Increased Tension” Conclusions', 'Generic statements like “this made the Cold War worse” score zero AO2 credit. Name the exact treaty, bloc, doctrine, or diplomatic shift!'],
    ['8. Writing About Korea or Vietnam Battles', 'Korean War (1950–53) and Vietnam combat details are NOT on Edexcel Option P4 — they belong to AQA and earn 0 AO1 marks here.'],
  ];

  const glossary = [
    ['Consequence', 'A result or change happening AFTER and BECAUSE of an event — never a background cause or retelling.'],
    ['Analytical Narrative', 'A chronological account linking 3–4 phases from start to outcome with explicit cause-and-effect wording.'],
    ['Importance (for Y)', 'What concrete difference event X made specifically to the second half of the prompt (Y) — never generic fame.'],
    ['Three Aspects Rule', 'Edexcel’s Level 3 threshold for Q2: you must cover 3+ distinct aspects of content, going beyond the 2 stimulus bullets.'],
    ['Containment', 'US policy from 1947 (Kennan & Truman) aiming to stop communism spreading further without invading existing Soviet territory.'],
    ['Satellite States', 'Eastern European nations controlled politically and militarily by Moscow as a post-1945 defensive buffer zone.'],
    ['Brinkmanship', 'Pushing a crisis to the edge of nuclear war (e.g. Berlin 1961, Cuba 1962) to force the rival superpower to back down.'],
    ['Détente', 'A temporary, pragmatic 1970s easing of superpower tensions (SALT 1, Helsinki) driven by costs and nuclear fear — not permanent peace.'],
    ['Perestroika & Glasnost', 'Gorbachev’s mid-1980s “restructuring” (economic reform) and “openness” (freer speech/press) intended to rescue Soviet communism.'],
    ['Sinatra Doctrine', 'Nickname for Gorbachev’s 1988–89 policy letting Eastern European states “do it their way” without Soviet tank intervention.'],
  ];

  return `
  <section class="page recto info-page caps-page" data-page="${pageNo}" data-kind="caps-glossary">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mark Caps &amp; Command-Word Glossary</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="cg-sec">
      <div class="sec-h">Top 8 Option P4 Examiner Traps That Cap Marks <span>Avoid these to protect Grades 7–9</span></div>
      <div class="cg-traps">
        ${traps.map(([h, b]) => `<div class="cg-trap"><div class="cg-trap-h">${esc(h)}</div><p>${esc(b)}</p></div>`).join('')}
      </div>
    </div>

    <div class="cg-sec" style="margin-top:4mm;">
      <div class="sec-h">10-Term Cold War &amp; Exam Glossary <span>Plain-English meanings for exam day</span></div>
      <table class="cg-glos">
        <tbody>
          ${glossary.map(([term, def]) => `<tr><td class="cg-term">${esc(term)}</td><td class="cg-def">${esc(def)}</td></tr>`).join('')}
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
// 4-PAGE ANNOTATED GRADE 9 WORKED MODEL ANSWERS (pp. 56–59)
// Calibrated strictly to examiner_memory_bank.json (zero parens, zero AI sheen)
// =========================================================================

export function renderColdWarModelsPage1({ pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill cw-tight-foot" data-page="${pageNo}" data-kind="models-q1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (1 of 4)</div>
      <div class="mini-right">Q1(a) &amp; Q1(b) &middot; Consequences (8m)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.4mm;">
      <h1>Worked Model Q1: Split Consequences (8 marks = 4 + 4m)</h1>
      <p>Notice how concise real 4/4 Year 11 answers are: roughly <b>55&ndash;70 words each</b>, focused strictly on what changed <i>after</i> the event with dated facts and an unmistakable link.</p>
    </div>

    <div class="md-stem md-stem-lg" style="margin-bottom:3mm;"><b>Question 1(a):</b> Explain one consequence of <b>the Truman Doctrine (1947)</b>. <b>[4]</b> &nbsp; <b>1(b):</b> Explain one consequence of <b>the construction of the Berlin Wall (1961)</b>. <b>[4]</b></div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (a)</span><span class="md-btitle">Truman Doctrine &rarr; Marshall Plan &amp; Cominform Split</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One consequence of the Truman Doctrine was that America abandoned peacetime isolationism and backed active economic containment through the Marshall Plan in June 1947. Congress later approved over thirteen billion dollars to rebuild sixteen Western European nations so poverty would not help communist parties win elections. This meant Stalin saw American aid as dollar imperialism and retaliated by creating Cominform in September 1947, hardening Europe into two rival blocs.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Clear post-March 1947 chain:</b> Names Marshall Plan, $13 billion, 16 states, dollar imperialism, and Cominform &mdash; zero repetition of Greece background causes.</li>
        </ul>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (b)</span><span class="md-btitle">Berlin Wall &rarr; Halted Flight &amp; Western Propaganda Win</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One consequence of building the Berlin Wall in August 1961 was that it reduced the immediate risk of nuclear war over Berlin while handing the West a major propaganda victory. Once barbed wire and concrete stopped the East German refugee drain, Khrushchev quietly dropped his 1958 ultimatum demanding Western withdrawal. However, deaths like Peter Fechter in 1962 and Kennedy&rsquo;s 1963 visit to West Berlin exposed communism as needing walls to trap its own people.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Concrete post-Aug 1961 results:</b> Dropped ultimatum, Peter Fechter 1962, JFK 1963 visit, and clear propaganda shift.</li>
        </ul>
      </div>
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">QUICK DIAGNOSTIC: WHY A MID-TIER ANSWER DROPS TO 2/4</div>
      <table class="md-diag-tbl">
        <thead><tr><th style="width:46%;">Mid-Tier (2/4)</th><th style="width:54%;">Top-Tier (4/4)</th></tr></thead>
        <tbody>
          <tr><td>&ldquo;After the Truman Doctrine America helped Greece and Turkey because Britain was broke, and it increased tension with Russia.&rdquo;</td><td>Cuts background causes (&ldquo;Britain was broke&rdquo;), swaps vague &ldquo;increased tension&rdquo; for <b>Marshall Plan ($13bn) &amp; Cominform (Sept 1947)</b>, and states the aftermath link cleanly.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="cw-upgrade-box">
      <div class="cw-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: AVOIDING THE &ldquo;CAUSES INSTEAD OF CONSEQUENCES&rdquo; TRAP</div>
      <div class="cw-up-weak">&ldquo;The Berlin Wall was built in August 1961 because over 2.7 million East Germans were escaping to West Berlin for better wages and freedom, and Khrushchev failed to push the West out at the 1960 Paris Summit.&rdquo;</div>
      <ul>
        <li><b>Why this scores 0/4 on Q1(b):</b> Every single fact happened <i>before</i> 13 August 1961 &mdash; it explains the <b>causes</b> of building the Wall, not its <b>consequences</b>.</li>
        <li><b>The 4/4 fix (above):</b> Start straight after 13 August 1961: halted refugee drain &rarr; Khrushchev dropped his ultimatum &rarr; Peter Fechter (1962) &amp; JFK&rsquo;s 1963 visit turned the Wall into a Western propaganda victory.</li>
      </ul>
    </div>

    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Explaining <b>why</b> the Berlin Wall was built (the 2.7m refugee brain drain or failed 1960 Paris Summit) earns <b>0 marks</b> on a consequence question!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderColdWarModelsPage2({ pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill cw-tight-foot" data-page="${pageNo}" data-kind="models-q2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (2 of 4)</div>
      <div class="mini-right">Q2 &middot; Analytical Narrative (8m)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Worked Model Q2: Analytical Narrative Account (8 marks)</h1>
      <p>Full 8/8 Level 3 script (~248 words): <b>3 distinct chronological phases</b>, <b>4+ aspects of content</b> beyond the bullets, and crisp causal links from June 1948 to October 1949.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q2</span><span class="md-btitle">Linking Cause &amp; Effect Chronologically</span></div>
      <span class="ex-marks">8 / 8 marks &middot; 16 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2mm;">Write a narrative account analysing the key events of <b>the Berlin Crisis, 1948&ndash;49</b>. <span>[8 marks]</span></div>
    <div class="md-stim md-stim-lg" style="margin-bottom:2.8mm;">You may use the following in your answer: &bull; The introduction of the Deutschmark &bull; The Berlin Airlift &mdash; <i>You must also use information of your own.</i></div>

    <div class="md-answer md-answer-p67 cme-answer-tall">
      <p><span class="md-tag-inline">1 &middot; TRIGGER</span> The crisis began after Britain, America, and France merged their occupation zones into Trizonia and introduced a strong new currency, the Deutschmark, in June 1948 without consulting Moscow. Stalin viewed this prosperous western currency inside West Berlin as a deliberate attempt to weaken his Soviet zone and push him out of economic control over Germany. In direct retaliation, Stalin cut every road, rail, and canal route linking West Germany to West Berlin on 24 June 1948, hoping food and coal shortages would force the Western allies to abandon the city.</p>
      <p><span class="md-tag-inline">2 &middot; TURNING POINT</span> However, President Truman refused to retreat or send armed convoys that might trigger war. Instead, American and British crews launched the Berlin Airlift, flying over 275,000 supply flights along three agreed air corridors into Tempelhof and Gatow airfields. At its peak, aircraft landed every ninety seconds delivering food, medicine, and fuel for over two million West Berliners. Because shooting down unarmed cargo planes risked nuclear war, Stalin was outmanoeuvred peacefully and lifted the blockade on 12 May 1949.</p>
      <p><span class="md-tag-inline">3 &middot; OUTCOME</span> Consequently, the blockade backfired and cemented Europe&rsquo;s division permanently. While planes were still flying, twelve Western nations signed NATO in April 1949 for collective military defence. Days after the blockade ended in May 1949, the Western powers united Trizonia into the Federal Republic of Germany, prompting Stalin to establish the communist German Democratic Republic in October 1949.</p>
    </div>

    <div class="cw-plan-bar">
      <div class="cw-pb-h">3-PHASE EXAM PLAN (2 MINS BEFORE WRITING)</div>
      <div class="cw-pb-grid">
        <div><b>1. Trigger (Jun 1948):</b> Trizonia + Deutschmark &rarr; Stalin cuts roads, rails &amp; canals.</div>
        <div><b>2. Turning Point (1948&ndash;49):</b> 275,000 Airlift flights &rarr; Stalin lifts blockade (May 1949).</div>
        <div><b>3. Outcome (1949):</b> NATO (Apr 49) &amp; permanent FRG / GDR split (May &amp; Oct 49).</div>
      </div>
    </div>

    <div class="cw-upgrade-box">
      <div class="cw-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: FLAT &ldquo;AND THEN&hellip;&rdquo; LIST VS ANALYTICAL NARRATIVE</div>
      <div class="cw-up-weak">&ldquo;America and Britain made the Deutschmark and Stalin blocked Berlin. Then planes flew food over the Berlin Wall for nearly a year. After that Stalin stopped the blockade and Germany stayed split in two.&rdquo;</div>
      <ul>
        <li><b>Why this caps at Level 1&ndash;2 (3/8):</b> Confuses 1948 with the 1961 Berlin Wall, uses weak sequencing (&ldquo;Then&rdquo;, &ldquo;After that&rdquo;), and stops short of NATO &amp; FRG/GDR.</li>
        <li><b>The 8/8 fix (above):</b> Adds exact own knowledge (Trizonia, Tempelhof/Gatow, 275k flights, Apr 1949 NATO, Oct 1949 GDR) linked causally (&ldquo;In direct retaliation&rdquo;, &ldquo;Consequently&rdquo;).</li>
      </ul>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 8/8 (LEVEL 3)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. 4+ Aspects Included:</b> Trizonia + Deutschmark, June 1948 blockade, 275,000 Airlift flights, AND own-knowledge NATO (Apr 1949) + FRG/GDR (May &amp; Oct 1949).</div>
        <div><b>2. Clear Causal Glue:</b> &ldquo;In direct retaliation&rdquo;, &ldquo;Instead&rdquo;, &ldquo;Because shooting down&rdquo;, &ldquo;Consequently&rdquo;, &ldquo;prompting Stalin to&rdquo;.</div>
        <div><b>3. Strictly Inside 1948&ndash;49:</b> Moves cleanly from June 1948 through October 1949 without confusing the 1961 Wall.</div>
        <div><b>4. Plain Timed Year 11 English:</b> Zero parentheses, zero AI-thesaurus bloat, and crisp factual recall.</div>
      </div>
    </div>
    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Saying the airlift flew &ldquo;over the Berlin Wall&rdquo; (wrong decade &mdash; the Wall was built in 1961!) or stopping at the airlift without linking to NATO &amp; FRG/GDR weakens your Level 3 finish.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderColdWarModelsPage3({ pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill cw-tight-foot" data-page="${pageNo}" data-kind="models-q3a">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (3 of 4)</div>
      <div class="mini-right">Q3 Example A &middot; Importance (8m)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Worked Model Q3(A): Importance of X for Y (8 marks)</h1>
      <p>Full 8/8 Level 3 answer (~212 words). Notice the rule: <b>cuts the 13-day story completely</b> and locks both paragraphs onto <b>what difference Cuba made for superpower relations</b>!</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q3 (A)</span><span class="md-btitle">Linking Event X Directly Back to Focus Y</span></div>
      <span class="ex-marks">8 / 8 marks &middot; 13&ndash;14 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2.8mm;">Explain the importance of <b>the Cuban Missile Crisis (1962)</b> for <b>superpower relations</b>. <span>[8 marks]</span></div>

    <div class="md-answer md-answer-p67 cme-answer-tall">
      <p><span class="md-tag-inline">POINT 1 &middot; CRISIS RULES &amp; TREATIES</span> The Cuban Missile Crisis was deeply important for superpower relations because coming within hours of nuclear war forced both leaders to build direct crisis controls and arms agreements. During October 1962, slow telegrams and miscommunication nearly triggered global destruction, so Washington and Moscow opened a direct teletype Hotline in June 1963 to allow instant leader-to-leader contact. Soon afterwards, both powers signed the Limited Test Ban Treaty in August 1963 outlawing atmospheric, underwater, and space nuclear blasts, followed by the 1967 Outer Space Treaty and the 1968 Nuclear Non-Proliferation Treaty. This meant superpower relations shifted from reckless nuclear brinkmanship toward cautious rules designed to prevent accidental war.</p>
      <p><span class="md-tag-inline">POINT 2 &middot; LEADERSHIP &amp; RESPECTED LIMITS</span> The crisis also reshaped leadership authority and long-term Cold War strategy. Because America&rsquo;s pledge to withdraw Jupiter missiles from Turkey stayed secret, Kennedy emerged stronger in the West while Khrushchev looked humiliated before Soviet hardliners, helping lead to his removal from power in October 1964. Although Leonid Brezhnev later expanded the Soviet nuclear arsenal to reach rough equality with America, neither superpower ever again placed nuclear missiles directly beside the other&rsquo;s homeland. Consequently, the Cuban Missile Crisis mattered enormously for superpower relations because it set lasting limits on direct confrontation and paved the way for 1970s D&eacute;tente.</p>
    </div>

    <div class="cw-plan-bar">
      <div class="cw-pb-h">2-SHIFT EXAM PLAN (FOCUS ON Y: SUPERPOWER RELATIONS)</div>
      <div class="cw-pb-grid">
        <div><b>Shift 1 (Safety Rails):</b> 1963 Hotline &amp; Test Ban &rarr; 1967 Outer Space &amp; 1968 NPT.</div>
        <div><b>Shift 2 (Limits &amp; Leaders):</b> Secret Turkey swap &rarr; Khrushchev ousted (Oct 1964).</div>
        <div><b>Link Back to Y:</b> Curbed nuclear brinkmanship &amp; paved the way for 1970s D&eacute;tente.</div>
      </div>
    </div>

    <div class="cw-upgrade-box">
      <div class="cw-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: STOP RETELLING THE 13-DAY STORY ON Q3!</div>
      <div class="cw-up-weak">&ldquo;In October 1962 American U-2 spy planes photographed Soviet missiles in Cuba. President Kennedy set up a naval blockade to stop Soviet ships, and after thirteen tense days Khrushchev agreed to turn the ships around and remove the missiles.&rdquo;</div>
      <ul>
        <li><b>Why this caps at Level 2 (3&ndash;4/8):</b> Accurate facts, yet <b>zero analysis of what changed afterwards</b> for superpower relations &mdash; reads like a Q2 narrative instead of Q3 importance.</li>
        <li><b>The 8/8 fix (above):</b> Cuts the 13-day logistics completely and spends 100% of words proving how Cuba created the Hotline, 1963&ndash;68 treaties, leadership shifts, and lasting limits on confrontation.</li>
      </ul>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 8/8 (LEVEL 3)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Two Distinct Analytical Shifts:</b> Crisis controls + 1963&ndash;68 nuclear treaties, AND leadership fallout + deterrence limits.</div>
        <div><b>2. Exact End-of-Paragraph Links:</b> Both paragraphs close explicitly naming &ldquo;superpower relations&rdquo; and what changed.</div>
        <div><b>3. Precise Specifics:</b> June 1963 Hotline, Aug 1963 Test Ban, 1967 Outer Space, 1968 NPT, secret Turkey swap, Oct 1964 ousting.</div>
        <div><b>4. Zero 13-Day Storytelling:</b> Skips U-2 photos and blockade logistics to spend 100% of words on significance.</div>
      </div>
    </div>
    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Spending two paragraphs retelling the U-2 discovery, ExComm meetings, and blockade ships without analysing the 1963&ndash;68 aftermath caps you at <b>Level 1&ndash;2 (2&ndash;4/8)</b>!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderColdWarModelsPage4({ pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill cw-tight-foot" data-page="${pageNo}" data-kind="models-q3b">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (4 of 4)</div>
      <div class="mini-right">Q3 Example B &middot; Importance (8m)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Worked Model Q3(B): Importance of X for Y (8 marks)</h1>
      <p>Full 8/8 Level 3 answer (~214 words) showing how to separate <b>military withdrawal (Sinatra Doctrine)</b> from <b>domestic reform spillover (Glasnost &amp; Perestroika)</b> cleanly.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q3 (B)</span><span class="md-btitle">Two Distinct Causal Impacts Locked onto Y</span></div>
      <span class="ex-marks">8 / 8 marks &middot; 13&ndash;14 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2.8mm;">Explain the importance of <b>Gorbachev&rsquo;s &lsquo;new thinking&rsquo;</b> for <b>the collapse of Soviet control of Eastern Europe</b>. <span>[8 marks]</span></div>

    <div class="md-answer md-answer-p67 cme-answer-tall">
      <p><span class="md-tag-inline">POINT 1 &middot; ENDING BREZHNEV DOCTRINE</span> Gorbachev&rsquo;s new thinking was decisive because it removed the threat of Soviet tanks that had kept unpopular Eastern European communist regimes in power since 1945. Unable to afford spending a quarter of Soviet national wealth on defence and foreign subsidies, Gorbachev told the United Nations in December 1988 that Moscow would cut 500,000 troops and allow satellite nations to choose their own political path. Nicknamed the Sinatra Doctrine, this pledge explicitly replaced the 1968 Brezhnev Doctrine. Once Hungary opened its barbed-wire border with Austria in May 1989 and Solidarity swept Polish elections in June without Soviet intervention, hardliners like Erich Honecker lost their ultimate military shield, causing Soviet control of Eastern Europe to crumble rapidly.</p>
      <p><span class="md-tag-inline">POINT 2 &middot; GLASNOST &amp; PEOPLE POWER</span> New thinking also accelerated collapse by unleashing public criticism that Moscow could no longer contain. Gorbachev&rsquo;s policies of Glasnost and Perestroika were meant to strengthen communism inside the USSR, yet freer speech encouraged ordinary citizens across East Germany, Czechoslovakia, and Romania to demand genuine democracy rather than mild reform. Peaceful marches in Leipzig led directly to the fall of the Berlin Wall on 9 November 1989, followed swiftly by Prague&rsquo;s Velvet Revolution. Therefore, Gorbachev&rsquo;s new thinking mattered profoundly for the collapse of Soviet control of Eastern Europe because it simultaneously ended Soviet military backing and emboldened mass opposition across the Warsaw Pact.</p>
    </div>

    <div class="cw-plan-bar">
      <div class="cw-pb-h">2-SHIFT EXAM PLAN (FOCUS ON Y: EASTERN EUROPE COLLAPSE)</div>
      <div class="cw-pb-grid">
        <div><b>Shift 1 (Military Shield Gone):</b> Dec 1988 UN 500k cut &rarr; Sinatra replaces Brezhnev Doctrine.</div>
        <div><b>Shift 2 (Public Pressure):</b> Glasnost &amp; Perestroika spill into Leipzig &amp; Prague marches.</div>
        <div><b>Link Back to Y:</b> Hardliners lost Soviet tanks just as mass opposition peaked in 1989.</div>
      </div>
    </div>

    <div class="cw-upgrade-box">
      <div class="cw-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: FIXING THE &ldquo;GORBACHEV WANTED COLLAPSE&rdquo; MYTH</div>
      <div class="cw-up-weak">&ldquo;Gorbachev wanted to end communism and free Eastern Europe so he brought in Glasnost and Perestroika. People liked having more freedom so they protested and knocked down the Berlin Wall in 1989.&rdquo;</div>
      <ul>
        <li><b>Why this caps at Level 2 (3&ndash;4/8):</b> Factually flawed intention (Gorbachev wanted to <b>save</b> socialism, not abolish it) and lacks specific 1988&ndash;89 evidence explaining <i>why</i> regimes fell.</li>
        <li><b>The 8/8 fix (above):</b> Quotes the 25% GDP defence burden, Dec 1988 UN 500k cut, Sinatra Doctrine, May 1989 Hungary fence, June Solidarity sweep, and 9 Nov Wall.</li>
      </ul>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 8/8 (LEVEL 3)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Exact Spec Wording:</b> Directly ties &ldquo;new thinking&rdquo;, Glasnost, Perestroika, Sinatra Doctrine &amp; Brezhnev Doctrine together.</div>
        <div><b>2. Concrete 1988&ndash;89 Proof:</b> 25% GDP, Dec 1988 UN 500k cut, May 1989 Hungary fence, June Solidarity, 9 Nov Wall, Velvet Revolution.</div>
        <div><b>3. Tight &ldquo;for Y&rdquo; Anchor:</b> Both paragraphs end explicitly linking straight to the collapse of Soviet control in Eastern Europe.</div>
        <div><b>4. Zero Parentheses / Zero Fluff:</b> Crisp Year 11 timed prose throughout.</div>
      </div>
    </div>
    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Claiming Gorbachev <i>wanted</i> to destroy communism or dissolve the USSR is factually wrong &mdash; he introduced new thinking to <b>save</b> socialism from bankruptcy, and events outran his plan!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// REUSABLE PAPER 2P PROMPT SHEET & 8-PAGE RULED WRITING BOOKLET (55 MINS)
// =========================================================================

function renderColdWarPromptSheet({ label, subTitle, focusNote, q1a, q1b, q2Stem, q2Stim1, q2Stim2, q3Opts, writeRange, modelsRange, selfMarkP, nextP, pageNo, totalPages }) {
  return `
  <section class="page verso info-page practice-page cme-prompt-page" data-page="${pageNo}" data-kind="practice-secA">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)}</div>
      <div class="mini-right">1HI0/P4-Style &middot; 32 Marks</div>
    </header>

    <div class="pr-banner">
      <div class="pr-b-left">
        <div class="pr-kicker">${esc(label.toUpperCase())} &middot; OPTION P4 (1HI0/P4)</div>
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
        <div class="pr-q-total">(Total for Question 1 = 8 marks &middot; 4 + 4m &middot; Recommended: 12 mins &mdash; consequences AFTER each event only)</div>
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

function renderColdWarWritingBooklet({ label, promptPage, startPage, modelsRange, q1a, q1b, q2Short, q3Hint, totalPages }) {
  const p = startPage;
  const pages = [];

  pages.push(`
  <section class="page recto info-page exw-page" data-page="${p}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (1 of 8)</div>
      <div class="mini-right">Q1(a) &amp; Q1(b) &middot; Prompt p. ${promptPage}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q1 (a)</span><span class="exw-qtitle">${esc(q1a)}</span></div>
      <div class="exw-meta"><span>6 mins</span><b>___ / 4</b></div>
    </div>
    <div class="exw-tip">Result strictly AFTER the event + exact fact + &ldquo;This meant&hellip;&rdquo; link (~55&ndash;70 words).</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(12)}</div>

    <div class="exw-qhead" style="margin-top:4.5mm;">
      <div><span class="exw-qnum">Q1 (b)</span><span class="exw-qtitle">${esc(q1b)}</span></div>
      <div class="exw-meta"><span>6 mins</span><b>___ / 4</b></div>
    </div>
    <div class="exw-tip">Focus purely on what happened AFTER the event &mdash; zero background causes!</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(12)}</div>

    <div class="exw-mini-bar"><b>Q1 CHECK:</b> <span class="chk-sq"></span> Zero causes from before the event &nbsp; <span class="chk-sq"></span> Exact dates &amp; names &nbsp; <span class="chk-sq"></span> Clear &ldquo;this led to&rdquo; link</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Q2 Analytical Narrative on pp. ${p + 1}&ndash;${p + 2}</span>
      <span>Page ${p} of ${totalPages}</span>
    </footer>
  </section>`);

  pages.push(`
  <section class="page verso info-page exw-page" data-page="${p + 1}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (2 of 8)</div>
      <div class="mini-right">Q2 Plan &amp; Start &middot; Prompt p. ${promptPage}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q2</span><span class="exw-qtitle">${esc(q2Short)}</span></div>
      <div class="exw-meta"><span>16 mins</span><b>___ / 8</b></div>
    </div>
    <div class="exw-tip"><b>2-MIN PLAN BOX:</b> Jot 3&ndash;4 chronological phases in order + the link word joining each step (3+ aspects!).</div>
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

  pages.push(`
  <section class="page recto info-page exw-page" data-page="${p + 2}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (3 of 8)</div>
      <div class="mini-right">Q2 (continued)</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q2 (cont.)</span><span class="exw-qtitle">${esc(q2Short)}</span></div>
      <div class="exw-meta"><span>3+ aspects!</span></div>
    </div>
    <div class="exw-tip">Link every phase causally: <i>&ldquo;As a result&hellip;&rdquo; &bull; &ldquo;This triggered&hellip;&rdquo; &bull; &ldquo;Consequently&hellip;&rdquo;</i></div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>Q2 CHECK:</b> <span class="chk-sq"></span> Chronological order &nbsp; <span class="chk-sq"></span> 3+ aspects (not just 2 bullets) &nbsp; <span class="chk-sq"></span> Zero diary / first-person style</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Q3 First Chosen Option on pp. ${p + 3}&ndash;${p + 4}</span>
      <span>Page ${p + 2} of ${totalPages}</span>
    </footer>
  </section>`);

  pages.push(`
  <section class="page verso info-page exw-page" data-page="${p + 3}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (4 of 8)</div>
      <div class="mini-right">Q3 First Choice (1 of 2) &middot; p. ${promptPage}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3 #1</span><span class="exw-qtitle">Which option? __________________________________________</span></div>
      <div class="exw-meta"><span>13.5 mins</span><b>___ / 8</b></div>
    </div>
    <div class="exw-tip">${esc(q3Hint)}</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>Q3 REMINDER:</b> Explain <b>what difference X made for Y</b> &mdash; avoid retelling X as a flat story.</div>
    <footer class="footer">
      <span>HistoryStep &middot; Q3 Choice 1 continues on p. ${p + 4}</span>
      <span>Page ${p + 3} of ${totalPages}</span>
    </footer>
  </section>`);

  pages.push(`
  <section class="page recto info-page exw-page" data-page="${p + 4}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (5 of 8)</div>
      <div class="mini-right">Q3 First Choice (2 of 2)</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3 #1 (cont.)</span><span class="exw-qtitle">First Chosen Option &mdash; Second Analytical Theme &amp; Link to Y</span></div>
      <div class="exw-meta"><span>Echo Y!</span></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>Q3 #1 CHECK:</b> <span class="chk-sq"></span> 2 distinct themes &nbsp; <span class="chk-sq"></span> Exact dates &amp; leaders &nbsp; <span class="chk-sq"></span> Every paragraph ends echoing Y</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Q3 Second Chosen Option on pp. ${p + 5}&ndash;${p + 6}</span>
      <span>Page ${p + 4} of ${totalPages}</span>
    </footer>
  </section>`);

  pages.push(`
  <section class="page verso info-page exw-page" data-page="${p + 5}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (6 of 8)</div>
      <div class="mini-right">Q3 Second Choice (1 of 2) &middot; p. ${promptPage}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3 #2</span><span class="exw-qtitle">Which option? __________________________________________</span></div>
      <div class="exw-meta"><span>13.5 mins</span><b>___ / 8</b></div>
    </div>
    <div class="exw-tip">${esc(q3Hint)}</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>Q3 REMINDER:</b> Stay locked onto the exact focus Y &mdash; avoid generic &ldquo;increased tension&rdquo; claims!</div>
    <footer class="footer">
      <span>HistoryStep &middot; Q3 Choice 2 continues on p. ${p + 6}</span>
      <span>Page ${p + 5} of ${totalPages}</span>
    </footer>
  </section>`);

  pages.push(`
  <section class="page recto info-page exw-page" data-page="${p + 6}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (7 of 8)</div>
      <div class="mini-right">Q3 Second Choice (2 of 2)</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3 #2 (cont.)</span><span class="exw-qtitle">Second Chosen Option &mdash; Final Link &amp; Check</span></div>
      <div class="exw-meta"><span>Echo Y!</span></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>FINISHED?</b> Check your dates and leader names, then turn to <b>pp. ${modelsRange}</b> for full Grade 9 answers!</div>
    <footer class="footer">
      <span>HistoryStep &middot; Extra continuation space on p. ${p + 7} if needed</span>
      <span>Page ${p + 6} of ${totalPages}</span>
    </footer>
  </section>`);

  pages.push(`
  <section class="page verso info-page exw-page" data-page="${p + 7}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (8 of 8)</div>
      <div class="mini-right">Additional Answer Space</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">EXTRA</span><span class="exw-qtitle">Continuation Space &mdash; Label Question Number Clearly in the Margin</span></div>
      <div class="exw-meta"><span>Optional</span></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>STOP!</b> Finish writing under 55-minute timing before turning to <b>pp. ${modelsRange}</b> for Grade 9 Answers!</div>
    <footer class="footer">
      <span>HistoryStep &middot; ${esc(label)} Complete &middot; Turn over for Grade 9 Answers</span>
      <span>Page ${p + 7} of ${totalPages}</span>
    </footer>
  </section>`);

  return pages;
}

// =========================================================================
// UNSEEN PRACTICE PAPER 2A (pp. 60–73)
// =========================================================================

export function renderColdWarPracticeAPrompt({ pm, totalPages }) {
  return renderColdWarPromptSheet({
    label: 'Unseen Practice Paper 2A',
    subTitle: 'Superpower Relations & the Cold War, 1941–91',
    focusNote: 'First full unseen mock (Potsdam 1945, Afghanistan 1979, Hungary 1956, Marshall Plan, Brezhnev Doctrine & SALT 2).',
    q1a: 'Explain one consequence of the Potsdam Conference (1945).',
    q1b: 'Explain one consequence of the Soviet invasion of Afghanistan (1979).',
    q2Stem: 'Write a narrative account analysing the key events of the Hungarian Uprising in 1956.',
    q2Stim1: 'Imre Nagy’s reforms',
    q2Stim2: 'Khrushchev’s response',
    q3Opts: [
      'Explain the importance of the Marshall Plan (1947) for the development of the Cold War.',
      'Explain the importance of the Brezhnev Doctrine (1968) for Soviet control of Eastern Europe.',
      'Explain the importance of SALT 2 (1979) for relations between the USA and the Soviet Union.',
    ],
    writeRange: `${pm.practiceAWriteStart}&ndash;${pm.practiceAWriteEnd}`,
    modelsRange: `${pm.practiceAModelsStart}&ndash;${pm.practiceAModelsEnd}`,
    selfMarkP: pm.practiceASelfMark,
    nextP: pm.practiceAWriteStart,
    pageNo: pm.practiceASec,
    totalPages,
  });
}

export function renderColdWarPracticeAWriting({ pm, totalPages }) {
  return renderColdWarWritingBooklet({
    label: 'Paper 2A',
    promptPage: pm.practiceASec,
    startPage: pm.practiceAWriteStart,
    modelsRange: `${pm.practiceAModelsStart}&ndash;${pm.practiceAModelsEnd}`,
    q1a: 'Explain one consequence of the Potsdam Conference (1945).',
    q1b: 'Explain one consequence of the Soviet invasion of Afghanistan (1979).',
    q2Short: 'The Hungarian Uprising in 1956',
    q3Hint: 'Write 2–3 tight paragraphs explaining WHAT DIFFERENCE your chosen event made for the second half of the question.',
    totalPages,
  });
}

export function renderColdWarPracticeAModels1({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill cw-tight-foot" data-page="${pageNo}" data-kind="practiceA-models-1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2A Grade 9 Answers (1 of 4)</div>
      <div class="mini-right">Q1(a) &amp; Q1(b) &middot; 8 marks</div>
    </header>
    <div class="md-intro" style="margin-bottom:2.4mm;">
      <h1>Unseen Paper 2A Answers: Q1 Split Consequences (8 marks)</h1>
      <p>Full 4/4 + 4/4 answers to Q1 from page ${pm.practiceASec}. Check with a green pen &mdash; did you stay strictly on results <i>after</i> Potsdam and Kabul?</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (a)</span><span class="md-btitle">Potsdam Conference (1945) &rarr; Nuclear Race &amp; Broken Trust</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One consequence of the Potsdam Conference was a sharp breakdown in wartime trust that accelerated the nuclear arms race. When President Truman casually mentioned America&rsquo;s successful July 1945 Trinity test and used atomic bombs on Japan weeks later without consulting Moscow, Stalin viewed this atomic monopoly as a direct warning. This meant Stalin ordered Soviet scientists to build their own bomb rapidly, detonating it in August 1949 and ending alliance cooperation.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">FULL-MARK CHECKLIST</div>
        <ul><li>Links Potsdam atomic tension straight to Stalin&rsquo;s accelerated nuclear drive and August 1949 Soviet A-bomb.</li></ul>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (b)</span><span class="md-btitle">Afghanistan Invasion (1979) &rarr; Death of D&eacute;tente</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One consequence of the December 1979 Soviet invasion of Afghanistan was the immediate collapse of 1970s D&eacute;tente. President Jimmy Carter withdrew SALT 2 from Senate ratification, cut grain sales to Moscow, and announced the January 1980 Carter Doctrine promising force to protect Persian Gulf oil. He also led over sixty nations in boycotting the 1980 Moscow Olympics and armed Afghan Mujahideen via Pakistan, plunging superpower relations back into hostility.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">FULL-MARK CHECKLIST</div>
        <ul><li>Names SALT 2 withdrawal, Jan 1980 Carter Doctrine, 60+ nation Olympic boycott, and Mujahideen aid.</li></ul>
      </div>
    </div>

    <div class="cw-upgrade-box">
      <div class="cw-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: PAPER 2A Q1 POST-EVENT PRECISION</div>
      <div class="cw-up-weak">&ldquo;At Potsdam in July 1945 Truman took over from Roosevelt and disagreed with Stalin over Germany and Poland. In 1979 Russia sent tanks into Afghanistan to help the communist government stay in power.&rdquo;</div>
      <ul>
        <li><b>Why this scores 1&ndash;2/4:</b> Repeats what happened <i>during</i> Potsdam and <i>why</i> Moscow invaded Kabul &mdash; never explains a concrete <b>consequence afterwards</b>.</li>
        <li><b>The 4/4 fix (above):</b> Jump strictly past each event: <b>Aug 1949 Soviet A-bomb</b> ending alliance trust; <b>SALT 2 pulled, Jan 1980 Carter Doctrine, 60+ nation boycott &amp; Mujahideen aid</b>.</li>
      </ul>
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">EXAMINER DIAGNOSTIC: HOW TO TURN 2/4 INTO 4/4 ON PAPER 2A Q1</div>
      <table class="md-diag-tbl">
        <thead><tr><th style="width:46%;">Typical Level 1 (2/4)</th><th style="width:54%;">Full-Mark Upgrade (4/4)</th></tr></thead>
        <tbody>
          <tr><td>&ldquo;At Potsdam Truman and Stalin argued about Poland and Germany, and Afghanistan made the Cold War worse.&rdquo;</td><td>Replaces conference description and &ldquo;made it worse&rdquo; with <b>post-event outcomes</b>: <b>Aug 1949 Soviet A-bomb</b>, <b>SALT 2 withdrawal</b>, <b>Jan 1980 Carter Doctrine</b> &amp; <b>1980 Moscow boycott</b>.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="md-check-box" style="margin-top:0;">
      <b>TICK YOUR Q1 GREEN-PEN CHECK:</b>
      <div class="md-check-row">
        <span><span class="chk-sq"></span> Strictly post-event results</span>
        <span><span class="chk-sq"></span> Exact dates &amp; named policies</span>
        <span><span class="chk-sq"></span> Clear &ldquo;this meant&rdquo; links</span>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2A Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderColdWarPracticeAModels2({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill cw-tight-foot" data-page="${pageNo}" data-kind="practiceA-models-2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2A Grade 9 Answers (2 of 4)</div>
      <div class="mini-right">Q2 &middot; Analytical Narrative (8m)</div>
    </header>
    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Unseen Paper 2A Answers: Q2 Narrative Account (8 marks)</h1>
      <p>Full 8/8 Level 3 answer (~252 words) to Q2 from page ${pm.practiceASec} &mdash; moving cleanly from R&aacute;kosi &amp; Khrushchev&rsquo;s Secret Speech through Nagy&rsquo;s exit threat to Operation Whirlwind and K&aacute;d&aacute;r.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q2</span><span class="md-btitle">The Hungarian Uprising, 1956</span></div>
      <span class="ex-marks">8 / 8 marks</span>
    </div>

    <div class="md-answer md-answer-p67 cme-answer-tall">
      <p><span class="md-tag-inline">1 &middot; SPARK &amp; REFORMS</span> Unrest erupted in Hungary after years of brutal &Aacute;VH secret-police rule under Stalinist hardliner M&aacute;ty&aacute;s R&aacute;kosi and low wages driven by Comecon exports. Encouraged by Khrushchev&rsquo;s February 1956 Secret Speech criticising Stalin, Budapest students marched on 23 October and toppled Stalin&rsquo;s statue. Hoping to restore calm, Moscow allowed reformer Imre Nagy to become Prime Minister on 24 October. Nagy dissolved the secret police, freed prisoners, and promised free multi-party elections, quickly raising public expectations far beyond mild Soviet limits.</p>
      <p><span class="md-tag-inline">2 &middot; TURNING POINT</span> The decisive turning point arrived on 1 November 1956 when Nagy broadcast that Hungary would leave the Warsaw Pact and become a neutral country like Austria, appealing to the United Nations for protection. Khrushchev could not tolerate a gap opening in Moscow&rsquo;s defensive buffer shield, especially under pressure from Kremlin hawks and Mao Zedong. Consequently, on 4 November 1956, Khrushchev launched Operation Whirlwind, sending over 1,000 Soviet tanks into Budapest.</p>
      <p><span class="md-tag-inline">3 &middot; OUTCOME</span> Outgunned Hungarian workers and students fought for two weeks, leaving roughly 2,500 Hungarians and 700 Soviet troops dead while 200,000 refugees fled into Austria. Distracted by the Suez Crisis and unwilling to risk nuclear war, President Eisenhower sent no troops. Moscow installed loyal J&aacute;nos K&aacute;d&aacute;r and secretly executed Nagy in June 1958, warning every Eastern European ally that leaving the Warsaw Pact meant ruthless military crushing.</p>
    </div>

    <div class="cw-plan-bar">
      <div class="cw-pb-h">3-PHASE EXAM PLAN (HUNGARY 1956 &mdash; ZERO PRAGUE MIX-UP!)</div>
      <div class="cw-pb-grid">
        <div><b>1. Spark (Oct 1956):</b> R&aacute;kosi rule + Secret Speech &rarr; Nagy restores reforms.</div>
        <div><b>2. Red Line (1 Nov 1956):</b> Nagy announces Warsaw Pact EXIT &amp; neutrality.</div>
        <div><b>3. Crushed (Nov 1956):</b> Operation Whirlwind, Suez distraction &amp; K&aacute;d&aacute;r installed.</div>
      </div>
    </div>

    <div class="cw-upgrade-box">
      <div class="cw-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: #1 HUNGARY VS PRAGUE CONFLATION TRAP</div>
      <div class="cw-up-weak">&ldquo;In 1956 Imre Nagy wanted socialism with a human face in Hungary and promised to stay inside the Warsaw Pact. Brezhnev panicked and sent 500,000 tanks to stop him, and America was too busy in Vietnam to help.&rdquo;</div>
      <ul>
        <li><b>Why this caps at Level 1&ndash;2 (2&ndash;4/8):</b> Mixes up <b>four</b> 1968 Prague Spring facts (&ldquo;human face&rdquo;, stayed in Pact, Brezhnev, Vietnam) inside a 1956 Hungary answer!</li>
        <li><b>The 8/8 fix (above):</b> Locks every name onto 1956: <b>R&aacute;kosi, &Aacute;VH, Nagy, Warsaw Pact EXIT (1 Nov), Khrushchev, Operation Whirlwind, Suez/Eisenhower, K&aacute;d&aacute;r (1958 execution)</b>.</li>
      </ul>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 8/8 (LEVEL 3)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. 4+ Aspects Covered:</b> R&aacute;kosi/Secret Speech, Nagy&rsquo;s reforms &amp; 1 Nov Pact exit, Operation Whirlwind, AND Suez/Eisenhower inaction + K&aacute;d&aacute;r/1958 execution.</div>
        <div><b>2. Zero Prague Conflation:</b> Keeps Nagy, R&aacute;kosi, &Aacute;VH, Khrushchev &amp; K&aacute;d&aacute;r 100% locked onto Hungary 1956.</div>
        <div><b>3. Clear Causal Glue:</b> &ldquo;Encouraged by&rdquo;, &ldquo;The decisive turning point arrived&rdquo;, &ldquo;Consequently&rdquo;, &ldquo;Distracted by&rdquo;.</div>
        <div><b>4. Plain Year 11 Timed Prose:</b> Zero parentheses, exact dates and casualty figures.</div>
      </div>
    </div>

    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Calling Nagy&rsquo;s plan &ldquo;socialism with a human face&rdquo; or naming Brezhnev mixes up 1956 with 1968 and drops your AO1 band immediately!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2A Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderColdWarPracticeAModels3({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-dual-blocks" data-page="${pageNo}" data-kind="practiceA-models-3">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2A Grade 9 Answers (3 of 4)</div>
      <div class="mini-right">Q3 Options 1 &amp; 2 &middot; 8m each</div>
    </header>
    <div class="md-intro" style="margin-bottom:2mm;">
      <h1>Unseen Paper 2A Answers: Q3 Options 1 &amp; 2 (8 marks each)</h1>
      <p>Full 8/8 answers for the first two Q3 choices on page ${pm.practiceASec} (Option 3 is printed on page ${pageNo + 1}).</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3 OPT 1</span><span class="md-btitle">Marshall Plan (1947) &rarr; Development of the Cold War</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>The Marshall Plan was crucial for the development of the Cold War because it turned America&rsquo;s policy of containment into lasting economic and political control across Western Europe. Shocked by the February 1948 communist coup in Czechoslovakia, US Congress approved over thirteen billion dollars to rebuild sixteen Western economies including Britain, France, and West Germany. Factories reopened, food shortages eased, and communist parties in France and Italy lost voters rapidly. This meant Western Europe became firmly tied to American trade and capitalism, strengthening the western camp against Soviet influence.</p>
        <p>Equally important, Marshall Aid hardened Europe into two opposing economic blocs by provoking direct Soviet retaliation. Because applicants had to open their accounts and trade freely with America, Stalin denounced the scheme as dollar imperialism designed to pull Eastern Europe away from Moscow. He banned Poland and Czechoslovakia from taking aid, founded Cominform in September 1947 to enforce communist loyalty across foreign parties, and launched Comecon in January 1949 to bind Eastern trade to Soviet factories. Consequently, the Marshall Plan mattered hugely for the development of the Cold War because it drew an unmistakable economic border across Europe alongside political rivalry.</p>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3 OPT 2</span><span class="md-btitle">Brezhnev Doctrine (1968) &rarr; Soviet Control of Eastern Europe</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>The Brezhnev Doctrine was vital for Soviet control of Eastern Europe because it wrote down an official rule justifying military invasion against any satellite threatening one-party communism. Because Alexander Dub&#x010D;ek had never left the Warsaw Pact during the 1968 Prague Spring, Moscow needed fresh justification after 500,000 Pact troops invaded in August. Published in Pravda in September 1968, the doctrine stated that bloc unity and communist rule outranked national independence. This immediately enabled the Moscow Protocol, restoring strict press censorship and Soviet troops, and launched Gust&aacute;v Hus&aacute;k&rsquo;s harsh twenty-year normalisation, purging half a million Czech reformers and crushing domestic liberty.</p>
        <p>Beyond Prague, the doctrine froze reform across every Warsaw Pact state for the next two decades. Neighbouring leaders and ordinary citizens in Poland, Hungary, and East Germany realised Moscow would send tanks even if reformers stayed inside the alliance, discouraging open political challenges until Gorbachev took power in 1985. Although it split world communism by angering Romania, China, and Western Eurocommunists, it achieved Moscow&rsquo;s main regional aim. Therefore, the Brezhnev Doctrine mattered deeply for Soviet control of Eastern Europe because it locked satellite regimes behind an iron threat of joint military intervention.</p>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2A Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderColdWarPracticeAModels4({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill cw-tight-foot" data-page="${pageNo}" data-kind="practiceA-models-4">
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
        <div><span class="ex-qnum">Q3 OPT 3</span><span class="md-btitle">SALT 2 (1979) &rarr; US&ndash;Soviet Relations</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>Signing SALT 2 in Vienna in June 1979 represented the most ambitious nuclear arms-control agreement of 1970s D&eacute;tente, trying to fix major loopholes left open by SALT 1. President Jimmy Carter and Leonid Brezhnev agreed to cap each superpower at 2,400 strategic nuclear launchers and restrict multi-warhead MIRV missiles more strictly than before, while limiting new long-range missile programmes. Reaching agreement after seven years of hard talks briefly showed that both Washington and Moscow still wanted predictable limits to slow nuclear spending and lower the risk of accidental war.</p>
        <p>However, the fierce struggle over ratifying SALT 2 exposed how fragile superpower trust had become and marked the collapse of D&eacute;tente. Critics in the US Senate already opposed the treaty because Moscow had deployed new SS-20 missiles aimed at Western Europe, backed Marxist forces in Africa, and clashed with Carter&rsquo;s public backing for Soviet dissidents like Andrei Sakharov. When Soviet troops invaded Afghanistan in December 1979, Carter withdrew SALT 2 from Senate consideration completely, leaving the treaty unratified and clearing the path for Ronald Reagan&rsquo;s Second Cold War rearmament. Therefore, SALT 2 mattered greatly for US&ndash;Soviet relations because its failure ended 1970s arms-control cooperation and signalled the return of open nuclear rivalry.</p>
      </div>
    </div>

    <div class="cw-plan-bar">
      <div class="cw-pb-h">2-SHIFT EXAM PLAN (Q3 OPT 3: SALT 2 1979 &rarr; US&ndash;SOVIET RELATIONS)</div>
      <div class="cw-pb-grid">
        <div><b>Shift 1 (Peak of D&eacute;tente):</b> Vienna June 1979 capped launchers at 2,400 &amp; restricted MIRVs.</div>
        <div><b>Shift 2 (Collapse of Trust):</b> SS-20 missiles, Africa &amp; Dec 1979 Kabul killed Senate ratification.</div>
        <div><b>Link Back to Y:</b> Ended 1970s arms control and opened the Second Cold War arms build-up.</div>
      </div>
    </div>

    <div class="cw-upgrade-box">
      <div class="cw-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: DON&rsquo;T CLAIM SALT 2 BECAME LAW!</div>
      <div class="cw-up-weak">&ldquo;In 1979 Carter and Brezhnev signed SALT 2 and destroyed thousands of nuclear missiles, which kept D&eacute;tente strong into the 1980s.&rdquo;</div>
      <ul>
        <li><b>Why this caps at Level 1 (1&ndash;2/8):</b> SALT 2 was <b>never ratified by the US Senate</b> and destroyed zero missiles &mdash; missile destruction happened under the <b>Dec 1987 INF Treaty</b>!</li>
        <li><b>The 8/8 fix (above):</b> Pairs <b>Vienna June 1979, 2,400 launcher cap &amp; MIRV limits</b> with <b>SS-20s, Sakharov &amp; Dec 1979 Afghanistan withdrawal</b> ending D&eacute;tente.</li>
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
        <span><span class="chk-sq"></span> Zero Korea/Vietnam drift</span>
        <span><span class="chk-sq"></span> Right leader for right year</span>
        <span><span class="chk-sq"></span> Every Q3 ends echoing Y</span>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2A Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderColdWarPracticeASelfMark({ meta, pm, qrSvg, pageNo, totalPages }) {
  const rows = [
    ['Q1(a)', '/ 4', 'Post-Potsdam consequence (atomic mistrust / arms race) + exact fact + link.', 'KT 1.1 (pp. 6–7)'],
    ['Q1(b)', '/ 4', 'Post-Dec 1979 consequence (SALT 2 / Carter Doctrine / boycotts) + link.', 'KT 3.2 (pp. 24–25)'],
    ['Q2', '/ 8', '3–4 linked phases (Hungary 1956), 3+ aspects, zero Prague mix-up.', 'KT 1.4 (pp. 12–13)'],
    ['Q3 #1', '/ 8', '2–3 points tied straight to Y (Cold War / Eastern Europe / US–Soviet).', 'KT 1.2 / 2.4 / 3.1'],
    ['Q3 #2', '/ 8', '2–3 points tied straight to Y (zero flat Q2 storytelling).', 'KT 1.2 / 2.4 / 3.1'],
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
      <b>Illustrative Benchmark Guide:</b> Pearson Edexcel does <i>not</i> publish standalone 32-mark P4 boundaries (grades use your 168-mark total across all 3 papers). Proportionally against recent overall thresholds, roughly <b>Grade 4: ~16/32</b> &middot; <b>Grade 7: ~23/32</b> &middot; <b>Grade 9: ~28/32</b>.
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
      <div class="sm-target-box"><div class="sm-t-lbl">FIX 2 &mdash; One technique habit to fix (e.g. 3+ aspects on Q2, echoing Y on Q3):</div><div class="line"></div><div class="line"></div></div>
      <div class="sm-target-box"><div class="sm-t-lbl">FIX 3 &mdash; Three dates, treaties, or leaders I missed (copy onto p. ${pm.retest}):</div><div class="line"></div><div class="line"></div></div>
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
// UNSEEN PRACTICE PAPER 2B (pp. 74–87)
// =========================================================================

export function renderColdWarPracticeBPrompt({ pm, totalPages }) {
  return renderColdWarPromptSheet({
    label: 'Unseen Practice Paper 2B',
    subTitle: 'Superpower Relations & the Cold War, 1941–91',
    focusNote: 'Second full unseen mock (1946 Telegrams, Helsinki 1975, Berlin Crisis 1958–61, NATO 1949, Cuban Revolution 1959 & Reagan–Gorbachev).',
    q1a: 'Explain one consequence of the Long and Novikov telegrams (1946).',
    q1b: 'Explain one consequence of the Helsinki Accords (1975).',
    q2Stem: 'Write a narrative account analysing the key events of the Berlin Crisis, 1958–61.',
    q2Stim1: 'Khrushchev’s Berlin ultimatum (November 1958)',
    q2Stim2: 'The construction of the Berlin Wall (August 1961)',
    q3Opts: [
      'Explain the importance of the formation of NATO (1949) for the development of the Cold War.',
      'Explain the importance of the Cuban Revolution (1959) for relations between the USA and the Soviet Union.',
      'Explain the importance of Reagan and Gorbachev’s changing attitudes (1985–88) for reducing superpower tensions.',
    ],
    writeRange: `${pm.practiceBWriteStart}&ndash;${pm.practiceBWriteEnd}`,
    modelsRange: `${pm.practiceBModelsStart}&ndash;${pm.practiceBModelsEnd}`,
    selfMarkP: pm.practiceBSelfMark,
    nextP: pm.practiceBWriteStart,
    pageNo: pm.practiceBSec,
    totalPages,
  });
}

export function renderColdWarPracticeBWriting({ pm, totalPages }) {
  return renderColdWarWritingBooklet({
    label: 'Paper 2B',
    promptPage: pm.practiceBSec,
    startPage: pm.practiceBWriteStart,
    modelsRange: `${pm.practiceBModelsStart}&ndash;${pm.practiceBModelsEnd}`,
    q1a: 'Explain one consequence of the Long and Novikov telegrams (1946).',
    q1b: 'Explain one consequence of the Helsinki Accords (1975).',
    q2Short: 'The Berlin Crisis, 1958–61',
    q3Hint: 'Write 2–3 tight paragraphs explaining WHAT DIFFERENCE your chosen event made for the second half of the question.',
    totalPages,
  });
}

export function renderColdWarPracticeBModels1({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill cw-tight-foot" data-page="${pageNo}" data-kind="practiceB-models-1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2B Grade 9 Answers (1 of 4)</div>
      <div class="mini-right">Q1(a) &amp; Q1(b) &middot; 8 marks</div>
    </header>
    <div class="md-intro" style="margin-bottom:2.4mm;">
      <h1>Unseen Paper 2B Answers: Q1 Split Consequences (8 marks)</h1>
      <p>Full 4/4 + 4/4 answers to Q1 from page ${pm.practiceBSec}. Check that you explained what changed <i>after</i> 1946 and 1975 rather than just summarising the documents!</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (a)</span><span class="md-btitle">1946 Telegrams &rarr; Containment Policy &amp; Hardened Blocs</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One consequence of the Long and Novikov telegrams was that both governments abandoned wartime cooperation and built long-term Cold War policies based on mutual fear. George Kennan&rsquo;s February 1946 report convinced Truman that Stalin would only stop before firm resistance, directly inspiring the March 1947 Truman Doctrine of containment. Meanwhile, Nikolai Novikov&rsquo;s report encouraged Stalin to tighten his grip over Eastern European satellite states, locking superpower suspicion into permanent division.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">FULL-MARK CHECKLIST</div>
        <ul><li>Connects Kennan directly to 1947 containment and Novikov to Soviet satellite tightening.</li></ul>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (b)</span><span class="md-btitle">Helsinki Accords (1975) &rarr; Dissident Pressure Inside the Bloc</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One consequence of the 1975 Helsinki Accords was growing human-rights pressure inside the Soviet bloc despite Western acceptance of post-1945 European borders. Because Brezhnev signed Basket 3 promising freedom of speech and travel, citizens formed Helsinki Watch groups in Moscow and Charter 77 in Prague under V&aacute;clav Havel to expose political arrests to foreign reporters. This meant Moscow&rsquo;s own signature handed peaceful Eastern critics international leverage that steadily weakened communist authority.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">FULL-MARK CHECKLIST</div>
        <ul><li>Pairs Basket 3 rights pledge with Helsinki Watch, Charter 77, Havel, and lasting pressure on Moscow.</li></ul>
      </div>
    </div>

    <div class="cw-upgrade-box">
      <div class="cw-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: PAPER 2B Q1 SUMMARY VS IMPACT</div>
      <div class="cw-up-weak">&ldquo;George Kennan sent the Long Telegram from Moscow and Novikov sent one from Washington saying the other side was aggressive. At Helsinki in 1975 countries signed three baskets about borders, trade, and human rights.&rdquo;</div>
      <ul>
        <li><b>Why this scores 1&ndash;2/4:</b> Accurately summarises <i>what</i> the documents said, yet never states a single <b>consequence</b> that followed afterwards.</li>
        <li><b>The 4/4 fix (above):</b> Turn summaries into results: telegrams &rarr; <b>Mar 1947 Truman containment &amp; satellite control</b>; Basket 3 &rarr; <b>Helsinki Watch, Charter 77 &amp; Havel</b> weakening Soviet authority.</li>
      </ul>
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">EXAMINER DIAGNOSTIC: HOW TO TURN 2/4 INTO 4/4 ON PAPER 2B Q1</div>
      <table class="md-diag-tbl">
        <thead><tr><th style="width:46%;">Typical Level 1 (2/4)</th><th style="width:54%;">Full-Mark Upgrade (4/4)</th></tr></thead>
        <tbody>
          <tr><td>&ldquo;Kennan wrote the Long Telegram from Moscow and the Helsinki Accords had three baskets signed in 1975.&rdquo;</td><td>Goes beyond summarising the documents to prove <b>what changed afterwards</b>: <b>March 1947 containment</b>, tightened satellites, <b>Helsinki Watch</b> &amp; <b>Charter 77</b> dissident pressure.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="md-check-box" style="margin-top:0;">
      <b>TICK YOUR Q1 GREEN-PEN CHECK:</b>
      <div class="md-check-row">
        <span><span class="chk-sq"></span> Links telegrams to 1947 policy</span>
        <span><span class="chk-sq"></span> Names Basket 3 &amp; dissidents</span>
        <span><span class="chk-sq"></span> Zero summary-only drift</span>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2B Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderColdWarPracticeBModels2({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill cw-tight-foot" data-page="${pageNo}" data-kind="practiceB-models-2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2B Grade 9 Answers (2 of 4)</div>
      <div class="mini-right">Q2 &middot; Analytical Narrative (8m)</div>
    </header>
    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Unseen Paper 2B Answers: Q2 Narrative Account (8 marks)</h1>
      <p>Full 8/8 Level 3 answer (~258 words) linking the 1949&ndash;61 refugee drain, Khrushchev&rsquo;s Nov 1958 ultimatum, 1959&ndash;61 summits and U-2 incident, Aug 1961 Wall, and Checkpoint Charlie.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q2</span><span class="md-btitle">The Berlin Crisis, 1958&ndash;61</span></div>
      <span class="ex-marks">8 / 8 marks</span>
    </div>

    <div class="md-answer md-answer-p67 cme-answer-tall">
      <p><span class="md-tag-inline">1 &middot; REFUGEES &amp; ULTIMATUM</span> Between 1949 and 1961, over 2.7 million East Germans escaped through open West Berlin, draining skilled doctors, teachers, and engineers and threatening to bankrupt Walter Ulbricht&rsquo;s communist state. Determined to stop this brain drain and expose Western weakness, Soviet leader Nikita Khrushchev issued his Berlin Ultimatum in November 1958, demanding Western troops leave West Berlin within six months so it became a demilitarised free city. Refusing to surrender West Berlin yet hoping to avoid war, President Eisenhower agreed to open superpower summit talks.</p>
      <p><span class="md-tag-inline">2 &middot; SUMMITS FAIL</span> Although the Geneva and Camp David summits in 1959 eased immediate pressure and paused Khrushchev&rsquo;s six-month deadline, diplomacy shattered in May 1960 when Soviet missiles shot down American U-2 pilot Gary Powers days before the Paris Summit. Furious after Eisenhower refused to apologise, Khrushchev stormed out of Paris. When young President John F. Kennedy met Khrushchev at Vienna in June 1961, Khrushchev judged him inexperienced and renewed his Berlin ultimatum. Expecting the border to slam shut, 40,000 East Germans fled west during the first twelve days of August 1961 alone.</p>
      <p><span class="md-tag-inline">3 &middot; WALL &amp; STANDOFF</span> Faced with economic collapse, East German troops unrolled barbed wire past midnight on 13 August 1961 and rapidly built the concrete Berlin Wall, sealing families apart overnight. Tensions peaked on 27 October 1961 when American and Soviet tanks faced off just 100 metres apart at Checkpoint Charlie until secret back-channel talks pulled both sides back. Although the Wall became a hated symbol of oppression, stopping the refugee flood allowed Khrushchev to drop his ultimatum quietly while keeping West Berlin free and avoiding nuclear war.</p>
    </div>

    <div class="cw-plan-bar">
      <div class="cw-pb-h">3-PHASE EXAM PLAN (BERLIN 1958&ndash;61 &mdash; ZERO 1948 BLOCKADE MIX-UP!)</div>
      <div class="cw-pb-grid">
        <div><b>1. 1958 Spark:</b> 2.7m+ refugee drain &rarr; Khrushchev&rsquo;s 6-month Berlin Ultimatum (Nov 58).</div>
        <div><b>2. 1959&ndash;61 Summits:</b> Geneva/Camp David &rarr; May 60 U-2 Paris wreck &rarr; Vienna renewed threat.</div>
        <div><b>3. Aug&ndash;Oct 1961:</b> 40,000 flee &rarr; Berlin Wall (13 Aug 61) &amp; Checkpoint Charlie standoff.</div>
      </div>
    </div>

    <div class="cw-upgrade-box">
      <div class="cw-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: 1948 BLOCKADE VS 1958&ndash;61 WALL TRAP!</div>
      <div class="cw-up-weak">&ldquo;In 1958 Stalin blocked all roads into West Berlin because of the new Deutschmark, so Truman flew food in by airlift until Khrushchev built the Berlin Wall in 1961.&rdquo;</div>
      <ul>
        <li><b>Why this caps at Level 1&ndash;2 (2&ndash;3/8):</b> Blurs the <b>1948&ndash;49 Stalin Blockade &amp; Airlift</b> directly into the <b>1958&ndash;61 Khrushchev Ultimatum &amp; Wall</b> crisis!</li>
        <li><b>The 8/8 fix (above):</b> Locks every leader onto 1958&ndash;61: <b>Ulbricht, Khrushchev, Eisenhower, Gary Powers U-2, JFK at Vienna, 13 Aug 1961 Wall &amp; Checkpoint Charlie</b>.</li>
      </ul>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 8/8 (LEVEL 3)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. 5+ Aspects Covered:</b> 2.7m refugees, Nov 1958 Ultimatum, Geneva/Camp David/Paris U-2, Vienna, 13 Aug Wall &amp; Checkpoint Charlie.</div>
        <div><b>2. Tight Causal Glue:</b> &ldquo;Determined to stop&rdquo;, &ldquo;Although&rdquo;, &ldquo;Furious after&rdquo;, &ldquo;Expecting the border&rdquo;, &ldquo;Faced with economic collapse&rdquo;.</div>
        <div><b>3. Zero 1948 Conflation:</b> Keeps Stalin, Deutschmark &amp; Airlift strictly separate from Khrushchev &amp; the Wall.</div>
        <div><b>4. Exact Dates &amp; Names:</b> Nov 1958, May 1960, Jun 1961, 13 Aug 1961, 27 Oct 1961, Ulbricht, Gary Powers, JFK.</div>
      </div>
    </div>

    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Mixing Stalin&rsquo;s <b>1948&ndash;49 Blockade</b> with Khrushchev&rsquo;s <b>1958&ndash;61 Wall</b> drops your AO1 band sharply &mdash; keep Berlin&rsquo;s two crises ten years apart!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2B Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderColdWarPracticeBModels3({ pm, pageNo, totalPages }) {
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
        <div><span class="ex-qnum">Q3 OPT 1</span><span class="md-btitle">Formation of NATO (1949) &rarr; Development of the Cold War</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>The formation of NATO in April 1949 was decisive for the development of the Cold War because it locked the United States into permanent peacetime military defence of Western Europe for the very first time. Shaken by the 1948 Prague coup and the Berlin Blockade, twelve nations including America, Britain, France, and Canada signed Article 5 in Washington, pledging that an attack on any single member counted as an attack on them all. This placed American troops, air bases, and nuclear deterrence directly in Western Europe, turning political and economic containment into an armed western front.</p>
        <p>NATO also hardened the Cold War by provoking a direct Soviet military mirror alliance. Stalin and later Nikita Khrushchev saw NATO as an aggressive capitalist ring aimed straight at Moscow, especially once Western powers rearmed West Germany and admitted it into NATO in May 1955. Remembering two devastating German invasions, Moscow reacted within days by forming the Warsaw Pact under Soviet generals, binding seven Eastern European armies together. Consequently, NATO mattered enormously for the development of the Cold War because it formalised Europe&rsquo;s division into two rival nuclear military camps for forty years.</p>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3 OPT 2</span><span class="md-btitle">Cuban Revolution (1959) &rarr; US&ndash;Soviet Relations</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>Fidel Castro&rsquo;s January 1959 revolution transformed superpower relations by placing a hostile nationalist regime just 90 miles from Florida and pushing Cuba directly into Moscow&rsquo;s orbit. After overthrowing US-backed dictator Fulgencio Batista, Castro seized American-owned sugar plantations and oil refineries. Furious at losing business control in its own sphere of influence, Washington refused to recognise Castro&rsquo;s government and imposed a strict trade embargo. Cut off from American markets, Castro welcomed Nikita Khrushchev&rsquo;s offer to buy Cuban sugar and supply vital Soviet oil, machinery, and weapons, handing the USSR an extraordinary strategic foothold in the Western Hemisphere.</p>
        <p>Washington&rsquo;s failed attempt to reverse the revolution deepened superpower hostility further and led directly toward nuclear confrontation. In April 1961, President Kennedy backed 1,400 CIA-trained Cuban exiles landing at the Bay of Pigs without US air support, where Castro&rsquo;s forces crushed them within 72 hours. Humiliated internationally, Kennedy looked weak while Castro declared himself a Marxist-Leninist and requested direct Soviet military protection against a full US invasion. This opened the door for Khrushchev to ship nuclear missiles to Cuba in 1962. Therefore, the Cuban Revolution mattered hugely for US&ndash;Soviet relations because it brought Cold War rivalry directly into America&rsquo;s backyard and triggered the crisis that nearly caused nuclear war.</p>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2B Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderColdWarPracticeBModels4({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cme-model-fill cw-tight-foot" data-page="${pageNo}" data-kind="practiceB-models-4">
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
        <div><span class="ex-qnum">Q3 OPT 3</span><span class="md-btitle">Reagan &amp; Gorbachev&rsquo;s Changing Attitudes (1985&ndash;88) &rarr; Reducing Tensions</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>Reagan and Gorbachev&rsquo;s changing attitudes between 1985 and 1988 were vital for reducing superpower tensions because both leaders chose face-to-face diplomacy to replace Second Cold War suspicion with genuine personal trust. At Geneva in November 1985, both men stepped away from advisers for fireside talks and signed a joint pledge that nuclear war could never be won and must never be fought. Even though Reykjavik in October 1986 stalled over Reagan&rsquo;s refusal to scrap SDI, both saw sweeping nuclear reductions were possible, shifting superpower relations away from angry speeches toward practical compromise.</p>
        <p>That willingness to compromise soon delivered unprecedented, verifiable arms destruction and public warmth. At Washington in December 1987, Reagan and Gorbachev signed the INF Treaty, banning all land-based missiles spanning 500 to 5,500 kilometres and destroying over 2,600 SS-20, Pershing II, and Cruise missiles while rival inspectors watched. Five months later at the May 1988 Moscow Summit, Reagan strolled across Red Square declaring his old Evil Empire phrase belonged to another era. Consequently, Reagan and Gorbachev&rsquo;s changing attitudes mattered hugely for reducing superpower tensions because they ended nuclear deadlock and built the confidence that soon allowed peaceful change across Eastern Europe.</p>
      </div>
    </div>

    <div class="cw-plan-bar">
      <div class="cw-pb-h">2-SHIFT EXAM PLAN (Q3 OPT 3: CHANGING ATTITUDES 1985&ndash;88 &rarr; REDUCING TENSIONS)</div>
      <div class="cw-pb-grid">
        <div><b>Shift 1 (Trust Built):</b> Geneva fireside pledge (1985) &amp; Reykjavik scope (1986).</div>
        <div><b>Shift 2 (Real Cuts):</b> Washington INF Treaty (Dec 1987) destroyed 2,600+ missiles.</div>
        <div><b>Link Back to Y:</b> Red Square stroll (May 88) ended Second Cold War hostility.</div>
      </div>
    </div>

    <div class="cw-upgrade-box">
      <div class="cw-up-h">GRADE 5 &rarr; GRADE 9 UPGRADE LAB: &ldquo;THEY BECAME FRIENDS&rdquo; VS DATED PROOF</div>
      <div class="cw-up-weak">&ldquo;Reagan and Gorbachev met lots of times in the 1980s and became friends. They agreed to get rid of some nuclear weapons and stopped calling each other enemies, which made the Cold War much friendlier.&rdquo;</div>
      <ul>
        <li><b>Why this caps at Level 2 (3/8):</b> Vague and undated &mdash; zero summit names, zero treaty rules, and skips Reykjavik&rsquo;s SDI deadlock entirely.</li>
        <li><b>The 8/8 fix (above):</b> Names all four summits (<b>Geneva Nov 85, Reykjavik Oct 86, Washington Dec 87, Moscow May 88</b>), exact 500&ndash;5,500 km INF missile band, and 2,600+ destroyed warheads with inspections.</li>
      </ul>
    </div>

    <div class="md-block md-block-padded" style="margin-top:2.2mm;padding:2.6mm 3.2mm;gap:1.5mm;">
      <div class="md-bhead">
        <div><span class="ex-qnum">KEY TERMS</span><span class="md-btitle">15 High-Value Cold War Names &amp; Terms to Spell Accurately</span></div>
        <span class="ex-marks">Boost clarity &amp; confidence!</span>
      </div>
      <div class="md-why md-why-lg" style="margin-top:0.8mm;padding:2.2mm 2.4mm;">
        <div class="md-why-grid md-why-grid-lg" style="grid-template-columns:repeat(5, 1fr);gap:2mm 1.8mm;text-align:center;">
          <div><b>Tehran</b><br><span>(1943 summit)</span></div>
          <div><b>Cominform</b><br><span>(Sept 1947)</span></div>
          <div><b>Comecon</b><br><span>(Jan 1949)</span></div>
          <div><b>Deutschmark</b><br><span>(June 1948)</span></div>
          <div><b>Khrushchev</b><br><span>(1953&ndash;64)</span></div>
          <div><b>Imre Nagy</b><br><span>(Hungary 56)</span></div>
          <div><b>Ulbricht</b><br><span>(GDR leader)</span></div>
          <div><b>Dub&#x010D;ek</b><br><span>(Prague 68)</span></div>
          <div><b>Brezhnev</b><br><span>(1964&ndash;82)</span></div>
          <div><b>D&eacute;tente</b><br><span>(1970s thaw)</span></div>
          <div><b>Helsinki</b><br><span>(Aug 1975)</span></div>
          <div><b>Mujahideen</b><br><span>(Afghanistan)</span></div>
          <div><b>Perestroika</b><br><span>(restructure)</span></div>
          <div><b>Glasnost</b><br><span>(openness)</span></div>
          <div><b>Gorbachev</b><br><span>(1985&ndash;91)</span></div>
        </div>
      </div>
    </div>

    <div class="cme-phrase-bank">
      <div class="cme-phrase-h">3-SECOND SELF-CHECK FOR EVERY PAPER 2P ANSWER</div>
      <div class="cme-phrase-grid">
        <div><b>Q1(a)/(b):</b> Did I write ONLY what changed AFTER each named event?</div>
        <div><b>Q2 (Narrative):</b> Did I include 3+ aspects linked by &ldquo;as a result / consequently&rdquo;?</div>
        <div><b>Q3 (Importance):</b> Did EVERY paragraph end echoing the exact second half (Y)?</div>
        <div><b>Chronology:</b> Did I match the right US President &amp; Soviet Leader to the right crisis?</div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Paper 2B Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderColdWarPracticeBSelfMark({ meta, pm, qrSvg, pageNo, totalPages }) {
  const rows = [
    ['Q1(a)', '/ 4', 'Links 1946 telegrams straight to 1947 containment / satellite tightening.', 'KT 1.2 (pp. 8–9)'],
    ['Q1(b)', '/ 4', 'Links 1975 Basket 3 rights to Helsinki Watch / Charter 77 pressure.', 'KT 3.1 (pp. 22–23)'],
    ['Q2', '/ 8', 'Refugee drain &rarr; 1958 Ultimatum &rarr; 1959&ndash;61 Summits/U-2 &rarr; Aug 1961 Wall &amp; Checkpoint Charlie.', 'KT 2.1 (pp. 14–15)'],
    ['Q3 #1', '/ 8', '2–3 points tied straight to Y (Cold War / US&ndash;Soviet / tensions).', 'KT 1.3 / 2.2 / 3.3'],
    ['Q3 #2', '/ 8', '2–3 points tied straight to Y (zero flat storytelling).', 'KT 1.3 / 2.2 / 3.3'],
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
      <b>Progress Check:</b> Even a <b>+3 to +6 mark jump</b> between Paper 2A and Paper 2B adds real confidence on exam day. Proportionally vs recent overall 168-mark Edexcel boundaries: <b>~16/32 (G4) &middot; ~23/32 (G7) &middot; ~28/32 (G9)</b> &mdash; indicative only, not standalone official boundaries.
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
      <div class="sm-target-box"><div class="sm-t-lbl">3. Two exact dates, leaders, or treaties I will double-check on pp. 37&ndash;39:</div><div class="line"></div><div class="line"></div></div>
    </div>

    <div class="sm-retest-strip">
      <b>NEXT UP:</b> Turn to <b>pages ${pm.countdown1}&ndash;${pm.countdown2}</b> for your <b>7-Day Exam Countdown &amp; Confidence Audit</b>, then <b>pp. ${pm.quizAnsStart}&ndash;${pm.quizAnsEnd}</b> for the Q1&ndash;Q120 Answer Key!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// EXAM-WEEK COUNTDOWN & SPEC CONFIDENCE AUDIT (pp. 88–89)
// =========================================================================

export function renderColdWarCountdownPage1({ pm, pageNo, totalPages }) {
  const days = [
    ['Day 7 (Mon)', 'KT 1 Spreads (pp. 6–13)', 'Re-blurt KT 1.1–1.4 + check 1945 & 1955 Atlas maps (p. 34) + Quiz Q1–Q20.'],
    ['Day 6 (Tue)', 'KT 2 Spreads (pp. 14–21)', 'Re-blurt KT 2.1–2.4 + check Berlin 61 & Cuba 62 maps (p. 35) + Quiz Q21–Q40.'],
    ['Day 5 (Wed)', 'KT 3 Spreads (pp. 22–29)', 'Re-blurt KT 3.1–3.4 + check Kabul 79 & Collapse 89–91 maps (p. 36) + Q41–Q60.'],
    ['Day 4 (Thu)', 'Leaders, Treaties & Traps', 'Cover & self-test Summits (p. 37), Leaders Wave (p. 38) & Trap Buster (p. 39).'],
    ['Day 3 (Fri)', 'Mixed Quiz Sprint', 'Sit Mixed Challenges A, B & C (pp. 48–53) under 20-min timer; fix gaps in green.'],
    ['Day 2 (Sat)', 'Timed Paper 2P Practice', 'Re-read Models (pp. 56–59) & re-sit your 2 weakest questions from Paper 2A/2B.'],
    ['Day 1 (Eve)', 'Calm 20-Min Audio Blitz', 'Scan QR on p. 96, listen to 1-Min Studio Audio on weak spreads & check p. 31 Re-Test List.'],
  ];

  const instantChecks = [
    ['Yalta vs Potsdam (1945)', 'Yalta (Feb) = Roosevelt/Churchill/Stalin (4 zones, free votes). Potsdam (Jul) = Truman/Attlee + Trinity A-bomb clash.'],
    ['Cominform vs Comecon', 'Cominform (Sept 1947) = political control of Communist parties. Comecon (Jan 1949) = Eastern Bloc trade coordination.'],
    ['NATO vs Warsaw Pact', 'NATO (Apr 1949, Western collective security). Warsaw Pact (May 1955, Soviet reply after West Germany joined NATO).'],
    ['1948 Blockade vs 1961 Wall', 'Blockade/Airlift = 1948–49 (Stalin/Truman). Concrete Berlin Wall = 13 Aug 1961 (Khrushchev/JFK).'],
    ['1956 Hungary vs 1968 Prague', 'Hungary = Nagy left Warsaw Pact → Khrushchev tanks. Prague = Dubček stayed loyal → Brezhnev tanks & Doctrine.'],
    ['SALT 1 vs SALT 2 vs INF', 'SALT 1 (1972) capped launchers/ABM (ignored MIRVs). SALT 2 (1979) unratified. INF (1987) destroyed 2,600+ missiles.'],
    ['Helsinki 3 Baskets (1975)', 'Basket 1 = European borders fixed; Basket 2 = trade/science; Basket 3 = human rights (armed dissidents).'],
    ['Perestroika vs Glasnost', 'Perestroika = economic restructuring (small private firms). Glasnost = political openness & freer press (post-Chernobyl).'],
  ];

  return `
  <section class="page verso info-page cw-countdown-page cw-tight-foot" data-page="${pageNo}" data-kind="cw-countdown-1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; 7-Day Exam Countdown (1 of 2)</div>
      <div class="mini-right">Final Week Calm Plan</div>
    </header>

    <div class="htu-head" style="margin-bottom:2.2mm;">
      <h1 style="font-size:15.8pt;margin-bottom:0.7mm;">7-Day Cold War Exam Countdown &amp; Instant Checks</h1>
      <p style="font-size:8pt;">Follow this calm 25-minute-a-day final week sprint &mdash; zero panic cramming, 100% high-yield active recall.</p>
    </div>

    <div class="cg-sec">
      <div class="sec-h">Your 7-Day Final Revision Schedule <span>Tick off each day as you complete it</span></div>
      <table class="cme-ref-tbl">
        <thead><tr><th style="width:15%;">Day</th><th style="width:26%;">Focus</th><th>Exact 25-Minute Active Recall Task</th><th style="width:8%;text-align:center;">Done</th></tr></thead>
        <tbody>
          ${days.map(([d, f, t]) => `<tr><td><b>${esc(d)}</b></td><td><b>${esc(f)}</b></td><td>${esc(t)}</td><td style="text-align:center;"><span class="chk-sq"></span></td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="cg-sec" style="margin-top:3.2mm;">
      <div class="sec-h">8 Exam-Morning &ldquo;Don&rsquo;t Mix These Up!&rdquo; Flash Checks <span>Read on the morning of Paper 2</span></div>
      <table class="cme-ref-tbl cme-term-tbl">
        <thead><tr><th style="width:28%;">Common Pair</th><th>Instant Exam-Room Distinction</th></tr></thead>
        <tbody>
          ${instantChecks.map(([p, d]) => `<tr><td><b>${esc(p)}</b></td><td>${esc(d)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="cw-routine-box" style="margin-top:auto;margin-bottom:2.6mm;">
      <div class="cw-rt-h">NIGHT-BEFORE 10-MINUTE CALM ROUTINE</div>
      <div class="cw-rt-grid">
        <div><b>1. Trap Buster Scan (4 mins):</b> Re-read p. 39 (Berlin &times;3, Hungary vs Prague, 5 Leader Pairs, Zero Korea).</div>
        <div><b>2. Weakest 3 Audio Clips (4 mins):</b> Scan p. 96 QR for 1-Min Studio Audio on any red/amber spread.</div>
        <div><b>3. Pack &amp; Sleep (2 mins):</b> Black pens, watch, water &amp; 8 hours sleep &mdash; tired brains mix up dates!</div>
      </div>
    </div>

    <div class="ex-check-strip" style="margin-top:0;margin-bottom:2.4mm;">
      <b>PAPER 2 TIMING REMINDER:</b> Total Paper 2 = <b>1 hr 50 mins</b> (55 mins Option P4 + 55 mins British Depth). On Option P4: <b>Q1a/b (12m) &rarr; Q2 (16m) &rarr; Q3 Choice 1 (13.5m) &rarr; Q3 Choice 2 (13.5m)</b>. Never attempt all three Q3 options!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Aligned to Pearson Edexcel 1HI0/P4 &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderColdWarCountdownPage2({ pm, pageNo, totalPages }) {
  const specTopics = [
    ['KT 1.1', 'Early tension: Grand Alliance, Tehran/Yalta/Potsdam, ideology, A-bomb, Telegrams & satellites', 'pp. 6–9'],
    ['KT 1.2', 'Development: Truman Doctrine, Marshall Plan, Cominform, Comecon, Berlin 1948–49, FRG/GDR & NATO', 'pp. 8–11'],
    ['KT 1.3', 'Intensifies: Nuclear arms race, Warsaw Pact (1955), Hungarian Uprising (1956) & international reaction', 'pp. 10–13'],
    ['KT 2.1', 'Increased tension: Berlin refugees, 1958 Ultimatum, 1959–61 summits, Cuba (59–61) & Prague Spring', 'pp. 14–19'],
    ['KT 2.2', 'Cold War crises: Berlin Wall (1961), Cuban Missile Crisis (1962), Brezhnev Doctrine & Prague invasion', 'pp. 14–21'],
    ['KT 2.3', 'Reaction to crisis: JFK 1963 visit, Hotline, Test Ban/Space/NPT (1963–68) & reaction to Prague', 'pp. 14–21'],
    ['KT 3.1', '1970s Détente: Reasons for thaw, SALT 1 & ABM (1972), Helsinki Accords (1975) & SALT 2 (1979)', 'pp. 22–23'],
    ['KT 3.2', 'Second Cold War: Afghanistan (1979), Carter Doctrine, Olympic boycotts, Reagan, SDI & summits', 'pp. 24–27'],
    ['KT 3.3', 'Collapse (1985–91): Gorbachev new thinking, Eastern Europe, Fall of Berlin Wall, collapse of the Soviet Union & Warsaw Pact', 'pp. 26–29'],
  ];

  return `
  <section class="page recto pad-page cw-audit-page" data-page="${pageNo}" data-kind="cw-countdown-2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Official Spec Confidence Audit (2 of 2)</div>
      <div class="mini-right">All 9 Edexcel P4 Sub-Topics</div>
    </header>

    <div class="pad-intro" style="margin-bottom:2.4mm;">
      <h1>Official Edexcel Option P4 Specification Checklist</h1>
      <p>Tick <b>R</b> (Red &mdash; shaky), <b>A</b> (Amber &mdash; mostly there), or <b>G</b> (Green &mdash; can blurt dates &amp; links cold) across all 9 official Edexcel sub-topics before exam day.</p>
    </div>

    <table class="cme-ref-tbl cw-spec-tbl">
      <thead><tr><th style="width:11%;">Spec</th><th>Mandatory Option P4 Syllabus Coverage (1941&ndash;91)</th><th style="width:12%;">Spreads</th><th style="width:6%;text-align:center;">R</th><th style="width:6%;text-align:center;">A</th><th style="width:6%;text-align:center;">G</th></tr></thead>
      <tbody>
        ${specTopics
          .map(
            ([code, desc, pg]) =>
              `<tr><td><b>${esc(code)}</b></td><td>${esc(desc)}</td><td><b>${esc(pg)}</b></td><td style="text-align:center;"><span class="chk-sq"></span></td><td style="text-align:center;"><span class="chk-sq"></span></td><td style="text-align:center;"><span class="chk-sq"></span></td></tr>`,
          )
          .join('')}
      </tbody>
    </table>

    <div class="sm-targets-wrap" style="margin-top:3.2mm;">
      <div class="sec-h">My Final 48-Hour Exam-Room Notes <span>Keep this crisp and calm</span></div>
      <div class="sm-target-box"><div class="sm-t-lbl">1. Any RED or AMBER sub-topic above I will re-blurt and listen to on audio tonight:</div><div class="line"></div><div class="line"></div></div>
      <div class="sm-target-box"><div class="sm-t-lbl">2. My 5 strongest Q3 &ldquo;importance&rdquo; facts (dates, treaties &amp; leaders I refuse to forget):</div><div class="line"></div><div class="line"></div><div class="line"></div></div>
      <div class="sm-target-box"><div class="sm-t-lbl">3. My personal exam-room mantra (e.g. &ldquo;55-min cutoff &bull; 3+ aspects on Q2 &bull; Echo Y on Q3&rdquo;):</div><div class="line"></div><div class="line"></div></div>
    </div>

    <div class="sm-retest-strip">
      <b>QUIZ ANSWER KEY NEXT:</b> Turn straight over to <b>pages ${pm.quizAnsStart}&ndash;${pm.quizAnsEnd}</b> for the complete <b>Q1&ndash;Q120 Retrieval Answer Key</b> &mdash; then p. ${pm.backInside} for free British Studio audio!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// SCOPED CSS FOR COLD WAR SPECIFIC PAGES (ZERO IMPACT ON OTHER BOOKS)
// =========================================================================

export const COLD_WAR_EXTRA_CSS = `
    /* Prevent double margin-top:auto splitting whitespace below bottom boxes */
    .cw-tight-foot .footer,
    .cw-ct-12 .footer { margin-top: 0; }
    .cw-tight-foot .cme-answer-tall p { font-size: 9.85pt; line-height: 1.72; margin-bottom: 4.5mm; }
    .cw-tight-foot .md-answer-p66 p { font-size: 9.45pt; line-height: 1.56; }

    /* Page 5 Roadmap crisp fit (0px overflow) */
    .cw-roadmap .htu-head { margin: 1mm 0 2.6mm; }
    .cw-roadmap .rm-list { flex: 1; gap: 3mm; margin-bottom: 3.4mm; }
    .cw-roadmap .rm-content { padding: 2.7mm 3.8mm; }
    .cw-roadmap .rm-content h3 { font-size: 10.6pt; margin-bottom: 1.5mm; padding-bottom: 0.9mm; }
    .cw-roadmap .rm-cols p { font-size: 8.15pt; line-height: 1.38; }
    .cw-roadmap .rm-bottom-grid { margin-top: auto; margin-bottom: 2.2mm; }
    .cw-roadmap .rm-box { padding: 3.1mm 3.6mm; }
    .cw-roadmap .rm-chip-list { gap: 2mm; }
    .cw-roadmap .rm-item b { font-size: 8.15pt; }
    .cw-roadmap .rm-item span { font-size: 7.45pt; line-height: 1.34; }

    /* 12-row Contents page generous clean layout */
    .cw-ct-12 .ct-table td { padding: 3.7mm 2.2mm; font-size: 8.7pt; }
    .cw-ct-12 .ct-table th { padding: 2.3mm 2.2mm; font-size: 7.1pt; }
    .cw-score-strip {
      border: 1.1pt solid #000000;
      border-left: 3.2pt solid #000000;
      border-radius: 1.3mm;
      padding: 3.3mm 4mm;
      background: #f8fafc;
      margin: 3.4mm 0 3mm;
      flex-shrink: 0;
    }
    .cw-sc-head {
      font-size: 7.1pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #000000;
      border-bottom: 0.8pt solid #000000;
      padding-bottom: 1.2mm;
      margin-bottom: 2.6mm;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .cw-sc-head span { font-size: 6.8pt; font-weight: 600; text-transform: none; letter-spacing: 0; color: #4b5563; }
    .cw-sc-top {
      display: flex;
      gap: 6mm;
      font-size: 8.2pt;
      margin-bottom: 3mm;
      color: #111827;
    }
    .cw-sc-top > div { display: flex; align-items: flex-end; gap: 1.8mm; flex: 1; }
    .cw-sc-line { display: inline-block; flex: 1; border-bottom: 0.85pt solid #000000; height: 4.2mm; }
    .cw-sc-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 2.2mm;
    }
    .cw-sc-cell {
      border: 0.8pt solid #000000;
      border-radius: 0.9mm;
      background: #ffffff;
      padding: 2.5mm 1.2mm;
      text-align: center;
    }
    .cw-sc-cell span { display: block; font-size: 6.2pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #4b5563; margin-bottom: 1mm; }
    .cw-sc-cell b { display: block; font-size: 8.4pt; font-weight: 800; color: #000000; }
    .cw-ct-12 .ct-backmatter { margin-top: auto; padding: 4.8mm 4.8mm; margin-bottom: 2.6mm; }
    .cw-ct-12 .ct-bm-title { font-size: 7.9pt; margin-bottom: 2.6mm; }
    .cw-ct-12 .ct-bm-grid { gap: 2.8mm 4.5mm; font-size: 8.3pt; }

    /* Summits, Leaders, Trap Buster & Countdown generous fill */
    .cw-summits-page .cme-ref-tbl td { padding: 2.45mm 2.1mm; font-size: 7.65pt; line-height: 1.35; }
    .cw-summits-page .cme-term-tbl td { padding: 2.2mm 2mm; font-size: 7.45pt; }
    .cw-countdown-page .cme-ref-tbl td { padding: 2.25mm 2.1mm; font-size: 7.65pt; line-height: 1.35; }
    .cw-countdown-page .cme-term-tbl td { padding: 2.25mm 2mm; font-size: 7.45pt; }

    /* Trap Buster p. 39 crisp fill (0px overflow & <12mm gap with all 5 Traps) */
    .cw-traps-page .cg-sec { margin-top: 2.3mm !important; }
    .cw-traps-page .cg-sec:first-of-type { margin-top: 0 !important; }
    .cw-traps-page .sec-h { margin-bottom: 1.25mm; padding-bottom: 0.75mm; font-size: 7.3pt; }
    .cw-traps-page .cme-ref-tbl th { padding: 1.3mm 1.8mm; font-size: 6.55pt; }
    .cw-traps-page .cme-ref-tbl td { padding: 1.48mm 1.8mm; font-size: 7.0pt; line-height: 1.28; }
    .cw-traps-page .cw-firewall-box { margin-top: auto; padding: 2.3mm 2.8mm; margin-bottom: 2mm; }
    .cw-traps-page .cw-fw-head { font-size: 6.95pt; padding-bottom: 0.8mm; margin-bottom: 1.4mm; }
    .cw-traps-page .cw-fw-grid { font-size: 7.15pt; line-height: 1.31; gap: 1.6mm 3mm; }

    /* Night-before routine box (p. 88) */
    .cw-routine-box {
      border: 1.05pt solid #000000;
      border-radius: 1.2mm;
      padding: 2.5mm 3mm;
      background: #f8fafc;
      flex-shrink: 0;
    }
    .cw-rt-h {
      font-size: 6.9pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #000000;
      border-bottom: 0.8pt solid #000000;
      padding-bottom: 0.9mm;
      margin-bottom: 1.6mm;
    }
    .cw-rt-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2.8mm;
      font-size: 7.35pt;
      line-height: 1.35;
      color: #1f2937;
    }
    .cw-rt-grid b { color: #000000; }

    /* Grade 5 -> Grade 9 Upgrade Lab & 3-Step Plan Strip (Model & Practice pages) */
    .cw-plan-bar {
      border: 0.95pt solid #000000;
      border-radius: 1.2mm;
      padding: 2.7mm 3.2mm;
      background: #f8fafc;
      margin-top: 2.8mm;
      margin-bottom: 2.8mm;
      flex-shrink: 0;
    }
    .cw-pb-h {
      font-size: 6.7pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #000000;
      border-bottom: 0.7pt solid #000000;
      padding-bottom: 0.9mm;
      margin-bottom: 1.6mm;
    }
    .cw-pb-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2.6mm;
      font-size: 7.5pt;
      line-height: 1.36;
      color: #1f2937;
    }
    .cw-pb-grid b { color: #000000; }

    .cw-upgrade-box {
      border: 1pt solid #000000;
      border-radius: 1.2mm;
      overflow: hidden;
      background: #ffffff;
      margin-top: 0;
      margin-bottom: 2.8mm;
      flex-shrink: 0;
    }
    .cw-up-h {
      background: #111827;
      color: #ffffff;
      font-size: 6.8pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 1.6mm 2.8mm;
    }
    .cw-up-weak {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 8.2pt;
      line-height: 1.42;
      color: #1f2937;
      background: #f3f4f6;
      border-bottom: 0.7pt dashed #6b7280;
      padding: 2.3mm 2.8mm;
    }
    .cw-upgrade-box ul {
      padding: 2.2mm 2.8mm 2.3mm 6mm;
      margin: 0;
    }
    .cw-upgrade-box li {
      font-size: 7.75pt;
      line-height: 1.38;
      color: #111827;
      margin-bottom: 1.1mm;
    }
    .cw-upgrade-box li:last-child { margin-bottom: 0; }
    .cw-tight-foot .md-why-p67 { margin-top: 0; margin-bottom: 2.4mm; }
    .cw-tight-foot .md-compare-card { margin-top: 0; margin-bottom: 2.6mm; }
    .cw-tight-foot .cme-answer-tall {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .cw-tight-foot .cme-answer-tall p { font-size: 9.65pt; line-height: 1.62; margin-bottom: 3.3mm; }
    .cw-tight-foot .cme-answer-tall p:last-child { margin-bottom: 0; }
    .cw-tight-foot[data-kind="models-q2"] .cme-answer-tall p { font-size: 9.4pt; line-height: 1.54; margin-bottom: 2.8mm; }
    .cw-tight-foot[data-kind="models-q2"] .cw-upgrade-box { margin-bottom: 2mm; }
    .cw-tight-foot[data-kind="models-q2"] .cw-plan-bar { margin: 2mm 0; padding: 2.1mm 2.8mm; }
    .cw-tight-foot[data-kind="practiceA-models-1"] .md-block,
    .cw-tight-foot[data-kind="practiceB-models-1"] .md-block {
      flex: 1;
      justify-content: space-between;
      padding: 4.2mm 4.2mm;
      margin-bottom: 3.4mm;
    }
    .cw-tight-foot[data-kind="practiceA-models-1"] .md-answer-p66 p,
    .cw-tight-foot[data-kind="practiceB-models-1"] .md-answer-p66 p {
      font-size: 9.75pt;
      line-height: 1.64;
    }
    .cw-tight-foot[data-kind="practiceA-models-4"] .md-block {
      flex: 1;
      justify-content: center;
      padding: 4.2mm 4.2mm;
      margin-bottom: 2.8mm;
    }
    .cw-tight-foot[data-kind="models-q1"] .md-block {
      flex: 1;
      justify-content: center;
      padding: 3.5mm 4mm;
      margin-bottom: 3mm;
    }

    /* 6-Map Full-Width Atlas (2 large plates per page, pp. 34-36) */
    .cw-map-stack {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 3.2mm;
      min-height: 0;
      margin-bottom: 2.4mm;
    }
    .cw-map-plate {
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
    .cw-map-img {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f8fafc;
      border: 0.6pt solid #cbd5e1;
      overflow: hidden;
      min-height: 0;
    }
    .cw-map-img img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }
    .cw-map-plate figcaption {
      padding-top: 1.5mm;
      font-size: 7.35pt;
      line-height: 1.32;
      color: #1f2937;
      flex-shrink: 0;
    }
    .cw-map-plate figcaption b { color: #000000; }

    /* Leaders & Tension Wave (p. 38) */
    .cw-wave-wrap {
      border: 0.9pt solid #000000;
      border-radius: 1.2mm;
      padding: 1.4mm;
      background: #ffffff;
      flex-shrink: 0;
    }
    .cw-ldr-tbl td { padding: 2.85mm 2mm; font-size: 7.8pt; line-height: 1.38; }

    /* Examiner Trap Buster Firewall (p. 39) */
    .cw-firewall-box {
      border: 1.2pt solid #000000;
      border-left: 3.4pt solid #000000;
      border-radius: 1.2mm;
      padding: 2.6mm 3.2mm;
      background: #f8fafc;
      margin-bottom: 2.2mm;
    }
    .cw-fw-head {
      font-size: 7.2pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #000000;
      border-bottom: 0.8pt solid #000000;
      padding-bottom: 1mm;
      margin-bottom: 1.8mm;
    }
    .cw-fw-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2mm 3.5mm;
      font-size: 7.45pt;
      line-height: 1.35;
      color: #1f2937;
    }
    .cw-fw-grid b { color: #000000; }

    /* Active Recall Drill Lab (pp. 40-41) */
    .cw-chain-list {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 2.6mm;
      margin-bottom: 2.2mm;
    }
    .cw-chain-card {
      flex: 1;
      border: 1pt solid #000000;
      border-radius: 1.3mm;
      padding: 2.2mm 2.8mm;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .cw-ch-title { font-size: 8.3pt; font-weight: 800; color: #000000; margin-bottom: 1.2mm; }
    .cw-ch-boxes {
      display: grid;
      grid-template-columns: 1fr 4.5mm 1fr 4.5mm 1fr;
      align-items: center;
      gap: 1.2mm;
      margin-bottom: 1.3mm;
    }
    .cw-ch-node {
      border: 0.75pt solid #000000;
      background: #f8fafc;
      border-radius: 0.8mm;
      padding: 1.1mm 1.6mm;
    }
    .cw-ch-node span { display: block; font-size: 6pt; font-weight: 800; color: #4b5563; letter-spacing: 0.06em; }
    .cw-ch-node b { display: block; font-size: 7pt; line-height: 1.22; color: #000000; }
    .cw-ch-arr { text-align: center; font-weight: 800; font-size: 9pt; color: #000000; }
    .cw-ch-prompt { font-size: 6.9pt; font-style: italic; color: #374151; }
    .cw-chain-card .line { height: 7.4mm; }

    .cw-q3-drill-list {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 2.8mm;
      margin-bottom: 2.4mm;
    }
    .cw-q3-drill {
      flex: 1;
      border: 1pt solid #000000;
      border-left: 2.8pt solid #000000;
      border-radius: 1.2mm;
      padding: 2.4mm 3mm;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .cw-q3-dh { font-size: 8.4pt; color: #000000; border-bottom: 0.6pt solid #d1d5db; padding-bottom: 1mm; }
    .cw-q3-dh span { color: #374151; font-size: 8pt; }
    .cw-q3-drill .line { height: 8.2mm; }

    /* Spec Audit table (p. 89) */
    .cw-spec-tbl td { padding: 2.05mm 2mm; font-size: 7.55pt; line-height: 1.32; }
    .cw-audit-page .sm-target-box .line { height: 7.8mm; }
`;

// =========================================================================
// KDP UPLOAD LISTING SHEET (Superpower Relations & Cold War, 96p)
// =========================================================================

export function buildColdWarListingSheetMd({ meta, data, dims, interiorFile, coverFile }) {
  return `# Amazon KDP Upload Listing Sheet — ${meta.displayTitle}: ${meta.subtitle}

> **Generated:** ${new Date().toISOString().slice(0, 10)} · **Files in this folder:** \`${interiorFile}\` & \`${coverFile}\`

---

## 1. Exact Paperback Details (Tab 1 in KDP)

| Field | Value to Paste |
| :--- | :--- |
| **Language** | English |
| **Book Title** | \`The Cold War: Superpower Relations, 1941–1991\` |
| **Subtitle** | \`The 1-Min Knowledge & Blurt Revision Book — For Edexcel Paper 2 (1HI0/P4): 12 Blurt Spreads, 6 Maps, 120 Quiz Qs & 2 Unseen Practice Papers\` |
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
<p><b>Most GCSE History students know they should revise — fewer know how to stop mixing up 1948 Berlin, 1961 Berlin, 1956 Hungary, 1968 Prague, and all the Cold War treaties under exam pressure.</b></p>
<p>The <b>HistoryStep 1-Min Knowledge &amp; Blurt Revision Book</b> combines explained revision notes AND structured active-recall blurt sheets inside one calm A4 paperback. Every single topic sits on a matched <b>2-page facing spread</b>:</p>
<ul>
  <li><b>Left Page (Knowledge Sheet):</b> 3 core pillars, 9 explained specifics with bolded dates and names, causal <b>&rarr;</b> links, Verdict, <i>Or argue</i> counter-point, and offline Going Deeper clues.</li>
  <li><b>Right Page (Recall Blurt Sheet):</b> Cover the left page, write what you remember on spacious 8.5&nbsp;mm ruled lines, uncover immediately, and fix every gap in green pen — zero phone needed.</li>
</ul>
<p><b>Inside this ${dims.totalPages}-page A4 book (fully updated for Pearson Edexcel GCSE 9–1 Paper 2, Option P4, 2025/2026 onwards):</b></p>
<ul>
  <li>All <b>3 Key Topics</b>: The Origins of the Cold War (1941–58), Cold War Crises (1958–70), and The End of the Cold War (1970–91).</li>
  <li><b>${data.lessons.length} facing blurt spreads</b> (${data.lessons.length * 9} explained facts + causal links), Spaced-Recall Tracker, <b>Targets &amp; Scoreboard</b>, 50-Year Roadmap, 25-Row Re-Test List &amp; <b>Who&rsquo;s Who Dossier + 15 Anchor Dates</b>.</li>
  <li><b>6-Map Full-Width Cold War Crisis Atlas</b> (1945 Four Zones, 1955 NATO vs Warsaw Pact, 1961 Berlin Wall, 1962 Cuba, 1979 Afghanistan &amp; 1989–91 Collapse), <b>Summits &amp; Doctrines Matrix</b>, <b>US Presidents vs Soviet Leaders Alignment + Tension Wave</b>, <b>5-Trap Examiner Buster</b> (curing Hungary 1956 vs Prague 1968, 5 Leader Pairs &amp; Korea/Vietnam traps), and <b>Q2/Q3 Active Recall Drills</b>.</li>
  <li><b>120 Quick-Fire Retrieval Quiz Questions</b> (KT 1, KT 2, KT 3 + three Mixed-KT Challenges) with a <b>complete 6-page Answer Key</b> at the back.</li>
  <li><b>2025/2026+ Paper 2P Exam Technique</b> (updated 1h 50m / 55-min timing, split Q1a/1b format &amp; Q2 3-aspect rule), Top 8 Mark Caps, <b>4 Annotated Grade 9 Models</b>, <b>10 Grade 5 &rarr; Grade 9 Examiner Upgrade Labs</b>, and <b>TWO Full Unseen 32-Mark Practice Papers</b> + 16 ruled writing pages, complete Grade 9 answers, Self-Marking Guides &amp; <b>free 1-Click Mock Feedback QRs</b>.</li>
  <li><b>7-Day Exam Countdown &amp; Official Spec Audit</b> + <b>Free QR Digital Companion</b> (12 British Studio 1-Min Audio Recaps &amp; Interactive Hide &amp; Blurt at historystep.co.uk — zero logins).</li>
</ul>
<p><b>100% genuine archives &amp; cartography — zero AI-generated artwork.</b> Independent publication by HistoryStep; not endorsed by or affiliated with Pearson Education Ltd or Edexcel.</p>
\`\`\`

---

## 2. Exact Paperback Content & Print Settings (Tab 2 in KDP)

| Setting | Exact Selection |
| :--- | :--- |
| **ISBN** | **Free KDP ISBN (£0 — Phase 1 locked)** *(leave Expanded Distribution **OFF**; upgrade to Nielsen UK 100-pack after ~150 sales / before Hardcovers & IngramSpark)* |
| **Low-Content Book?** | **LEAVE UNTICKED!** *(Full educational revision book with 50%+ explained content — ticking Low-Content kills Look Inside & free ISBN!)* |
| **Large-Print Book?** | Leave unticked |
| **AI-Generated Content Disclosure** | **Yes** — Texts: \`Some sections, with extensive editing\` (\`Gemini\`); Images: \`None\`; Translations: \`None\` |
| **Ink and Paper Type** | **Black & white interior with white paper** |
| **Trim Size** | **8.27 x 11.69 in (A4)** |
| **Bleed Settings** | **No Bleed** |
| **Paperback Cover Finish** | **Matte** *(recommended for museum-grade archival look & feel)* |
| **Manuscript Upload** | \`${interiorFile}\` (**${dims.totalPages} pages**, 595.28 × 841.89 pt) |
| **Cover Upload** | Choose **Upload a cover you already have (print-ready PDF only)** → \`${coverFile}\` (**${dims.coverWIn} × ${dims.coverHIn} in** · spine **${dims.spineIn} in / ${dims.spineMm} mm** · **${dims.coverWPt} × ${dims.coverHPt} pt**) |
| **Barcode Checkbox** | **LEAVE UNTICKED** *(Pure solid white 56 × 34 mm clear barcode reserve on lower-right back cover.)* |

---

## 3. UK Pricing & Profit Breakdown (Tab 3 in KDP)

- **Printing Cost (Amazon.co.uk, Large Trim A4, B&W, 24–110p flat tier):** **£2.15** per copy
- **Royalty Rate:** **60%** at £7.99 or above

| UK List Price | Printing Cost | Net Royalty Per Copy Sold |
| :---: | :---: | :---: |
| **£7.99** *(Recommended — beats Pearson £6.99 with 2 full mocks + 6 maps + audio!)* | £2.15 | **£2.64** |
| **£8.99** | £2.15 | **£3.24** |
| **£9.99** | £2.15 | **£3.84** |

> **UK VAT Watchdog:** Printed books are **0% zero-rated for VAT** in the UK. After launch, check the live Amazon.co.uk listing to confirm Amazon hasn't erroneously added 20% VAT — if it has, message KDP Support quoting HMRC VAT Notice 701/10.

---

## 4. Physical Proof Copy Checklist (Order Before Publishing!)

1. Click **Request Printed Proof** at the bottom of Tab 2 (~£2.15 + ~£3 UK shipping).
2. Inspect the physical copy in daylight:
   - Check ink contrast on the 6 full-width monochrome Atlas maps (pp. 34–36) and the Tension Wave (p. 38).
   - Scan 2 spread QRs + Paper 2A/2B Mock Review Studio QRs with your phone!
   - Check the \`14mm\` inside glue-binding gutter when writing on Right Page \`8.5mm\` lines and Ruled Exam Writing pages.
   - Check front-cover Reagan & Gorbachev INF Treaty photo sharpness (NARA 198588) and spine text centering (\`${dims.spineMm} mm\`).
3. Once happy, click **Publish**!
`;
}
