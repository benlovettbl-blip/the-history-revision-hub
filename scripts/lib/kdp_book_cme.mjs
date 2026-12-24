/**
 * scripts/lib/kdp_book_cme.mjs
 *
 * Unit-specific data, 96-page map, 4-map Natural Earth monochrome atlas prep,
 * neutral terminology & UN resolutions reference, 120-question retrieval selector,
 * Who's Who dossier (20 balanced figures & institutions + 15 anchor dates),
 * 2026+ Paper 2 Period Study (Option P5) Exam Technique, 4 Annotated Grade 9 Models,
 * TWO Full Unseen Practice Papers (32 marks each, 52 mins each) + 8 Ruled Writing Pages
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
  coverPaperPill: 'EDEXCEL · PAPER 2',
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
    'May include calmly weighing both Israeli and Palestinian perspectives in 52 minutes flat.',
  examDuration: '52 mins (of 1h 45m)',
  examDurationLong: '52 Minutes (Paper 2 Period Study)',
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
    'Everything you need for <b>Edexcel Paper 2 (Option P5)</b> in one calm, balanced 96-page workbook &mdash; updated for 2026+ exams, with 16 blurt spreads, 4 maps, 120 quiz questions, TWO unseen mocks, and free audio.',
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
    'Tiered recall questions across KT 1–KT 3 plus three Mixed-KT Challenges with a complete Answer Key at the back — ideal for solo checking or family quizzes.',
  copyrightProvenanceHtml:
    '<p><b>Statutory Impartiality Notice:</b> Written strictly within the 1945&ndash;1995 examined syllabus window (with 1915&ndash;39 Mandate background) in full compliance with Sections 406 and 407 of the Education Act 1996 and DfE <i>Political impartiality in schools</i> guidance (updated March 2025). Israeli, Palestinian, Arab state, British, US, and UN perspectives are presented fairly and accurately without partisan advocacy.</p><p><b>Archival &amp; Cartographic Provenance:</b> All four territorial maps on page 42 (1947 UN Resolution 181, 1949 Armistice Green Line, June 1967 Six-Day War, and 1993&ndash;95 Oslo II Areas A, B &amp; C) are original HistoryStep cartographic plates rendered from Natural Earth public-domain coastlines (100% commercial Hub IP; zero AI artwork). No copyrighted external maps, agency press photos, or fictional historian extracts are reproduced.</p>',
  backInsideMockBullet:
    '<b>Full Printable Mock Papers &amp; Mark Schemes</b> &mdash; practise Paper 2 Period Study under authentic 52-minute timing.',
  contentsBackmatterHtml: `
    <div><b>p. 38</b> &mdash; Connecting the 3 Key Topics</div>
    <div><b>p. 39</b> &mdash; My Re-Test List (25 Rows)</div>
    <div><b>pp. 40&ndash;41</b> &mdash; Who&rsquo;s Who &amp; 15 Anchor Dates</div>
    <div><b>pp. 42&ndash;43</b> &mdash; 4-Map Atlas &amp; Treaties / Terms</div>
    <div><b>pp. 44&ndash;55</b> &mdash; 120 Quick-Fire Quiz Questions</div>
    <div><b>pp. 56&ndash;57</b> &mdash; Technique, Caps &amp; Glossary</div>
    <div><b>pp. 58&ndash;61</b> &mdash; 4 Grade 9 Worked Model Answers</div>
    <div><b>pp. 62&ndash;70</b> &mdash; Unseen Paper 2A + Writing Pages</div>
    <div><b>pp. 71&ndash;75</b> &mdash; Paper 2A Answers &amp; Feedback QR</div>
    <div><b>pp. 76&ndash;84</b> &mdash; Unseen Paper 2B + Writing Pages</div>
    <div><b>pp. 85&ndash;89</b> &mdash; Paper 2B Answers &amp; Progress QR</div>
    <div><b>pp. 90&ndash;96</b> &mdash; Quiz Answer Key &amp; Audio Hub</div>`,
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
    'Edexcel Paper 2 (1HI0/P5): 1945–95 — 16 Blurt Spreads, 4 Maps, 120 Quiz Qs & 2 Unseen Practice Papers',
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
// 96-PAGE EVEN MAP (EXACT L/R PARITY)
// =========================================================================

export function buildCmePageMap(lessonCount) {
  // Expected lessonCount = 16 -> totalPages = 96
  const spreadStart = 6;
  const spreadEnd = 5 + lessonCount * 2; // 37
  const bigPicture = spreadEnd + 1; // 38 (L)
  const retest = spreadEnd + 2; // 39 (R)
  const whosWho1 = spreadEnd + 3; // 40 (L)
  const whosWho2 = spreadEnd + 4; // 41 (R)
  const atlasPage = spreadEnd + 5; // 42 (L)
  const termsPage = spreadEnd + 6; // 43 (R)
  const quizStart = spreadEnd + 7; // 44 (L)
  const quizEnd = quizStart + 11; // 55 (R)
  const examTech = quizEnd + 1; // 56 (L)
  const capsGloss = quizEnd + 2; // 57 (R)
  const modelsStart = quizEnd + 3; // 58 (L)
  const modelsEnd = modelsStart + 3; // 61 (R)
  // Practice Paper 2A (14p: 62-75)
  const practiceASec = modelsEnd + 1; // 62 (L)
  const practiceAWriteStart = practiceASec + 1; // 63 (R)
  const practiceAWriteEnd = practiceAWriteStart + 7; // 70 (L)
  const practiceAModelsStart = practiceAWriteEnd + 1; // 71 (R)
  const practiceAModelsEnd = practiceAModelsStart + 3; // 74 (L)
  const practiceASelfMark = practiceAModelsEnd + 1; // 75 (R)
  // Practice Paper 2B (14p: 76-89)
  const practiceBSec = practiceASelfMark + 1; // 76 (L)
  const practiceBWriteStart = practiceBSec + 1; // 77 (R)
  const practiceBWriteEnd = practiceBWriteStart + 7; // 84 (L)
  const practiceBModelsStart = practiceBWriteEnd + 1; // 85 (R)
  const practiceBModelsEnd = practiceBModelsStart + 3; // 88 (L)
  const practiceBSelfMark = practiceBModelsEnd + 1; // 89 (R)
  // Answer Key (6p: 90-95) + Back Inside (96)
  const quizAnsStart = practiceBSelfMark + 1; // 90 (L)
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
    atlasPage,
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
        ['#f7b733', '#e5e7eb'],
        ['#34c38f', 'url(#kdpHatchWB49)'],
        ['#fb7a8e', '#374151'],
        ['#fb7185', '#111827'],
        ['#cbe8fb', '#f3f4f6'],
        ['#ede9df', '#f8fafc'],
        ['#f59e0b', '#111827'],
        ['#10b981', '#111827'],
        ['#15803d', '#111827'],
        ['#166534', '#000000'],
        ['#be123c', '#000000'],
        ['#9f1239', '#000000'],
        ['#064e3b', '#000000'],
        ['#065f46', '#000000'],
        ['#78350f', '#000000'],
        ['#92400e', '#000000'],
        ['#b45309', '#111827'],
        ['#047857', '#111827'],
        ['#fbbf24', '#6b7280'],
      ],
    },
    {
      key: 'map1967',
      file: 'public/images/cme_gcse_map_1967_six_day_war.svg',
      defs: '',
      swaps: [
        ['#cbe8fb', '#f3f4f6'],
        ['#ede9df', '#f8fafc'],
        ['#dbeafe', '#e5e7eb'],
        ['#e0f2fe', '#f3f4f6'],
        ['#f59e0b', '#374151'],
        ['#fb923c', '#4b5563'],
        ['#ea580c', '#1f2937'],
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
    for (const [from, to, mode = 'both'] of sp.swaps) {
      const attr = mode === 'fill' ? 'fill' : mode === 'stroke' ? 'stroke' : '(?:fill|stroke)';
      const re = new RegExp(`(${attr})="${from}"`, 'gi');
      svg = svg.replace(re, `$1="${to}"`);
    }
    svg = svg.replace(/fill-opacity="0\.88"/g, 'fill-opacity="1"');
    const buf = await sharp(Buffer.from(svg))
      .resize({ width: 1050, fit: 'inside' })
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

export function buildCmeQuizSections(rootDir, selectLessonRetrievalQuestions, getQuizPip) {
  const unitPath = path.join(rootDir, 'data', 'cme_new.json');
  const unitData = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
  const badRe =
    /which of the following|which statement|which option|all of the above|none of the above|select the|tick the|source [a-e]\b|this (?:source|poster|photo|photograph|image|cartoon|extract|graph|chart|speech|document|map)|shown above|above extract|in the box|in the passage|as shown|refer to/i;
  const used = new Set();

  const pickFromLesson = (lessonId, k, ktTag) => {
    const lesson = unitData.lessons.find((l) => l.id === lessonId);
    if (!lesson) throw new Error(`Missing lesson "${lessonId}" in data/cme_new.json`);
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
        <div class="rm-box-title">Paper 2 Period Study Format (32 Marks &middot; ~52 Mins)</div>
        <div class="rm-chip-list">
          <div class="rm-item"><b>Q1 &middot; Two Consequences (8m = 2&times;4m)</b><span>Two distinct outcomes AFTER the event + &ldquo;this meant&rdquo; link + facts.</span></div>
          <div class="rm-item"><b>Q2 &middot; Analytical Narrative (8m)</b><span>3&ndash;4 linked stages in order (start &rarr; turning point &rarr; outcome). Zero diary style.</span></div>
          <div class="rm-item"><b>Q3 &middot; Importance of Two Events (16m = 2&times;8m)</b><span>Pick 2 of 3 choices. Explain WHAT DIFFERENCE X made for Y in every paragraph.</span></div>
          <div class="rm-item"><b>NO Sources &middot; NO SPaG Bonus</b><span>Pure AO1/AO2 prose. Paper 2 combines Period Study (52m) + British Depth (53m).</span></div>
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
// PERIOD STUDY VISUAL TOOLKIT: 4-MAP ATLAS (p. 42) & TERMS/TREATIES (p. 43)
// =========================================================================

export function renderCmeAtlasPage({ meta, atlasUris, pageNo, totalPages }) {
  const maps = [
    {
      uri: atlasUris.map1947,
      title: '1. UN Partition Plan (Nov 1947)',
      cap: 'Res 181 proposed 56% Jewish state (light grey), 43% Arab state (hatched), and 1% UN zone around Jerusalem (dark). Accepted by Jewish Agency; rejected by Arab leaders.',
    },
    {
      uri: atlasUris.map1949,
      title: '2. 1949 Armistice Lines (“Green Line”)',
      cap: 'Temporary Rhodes ceasefires: Israel held ~78% (light grey); Jordan held the West Bank & East Jerusalem (hatched); Egypt ran Gaza (dark). Not permanent borders.',
    },
    {
      uri: atlasUris.map1967,
      title: '3. Six-Day War & Occupied Territories (1967)',
      cap: 'In June 1967 Israel captured Sinai & Gaza from Egypt, the West Bank & East Jerusalem from Jordan, and the Golan Heights from Syria (hatched zones).',
    },
    {
      uri: atlasUris.map1995,
      title: '4. Oslo II: Areas A, B & C (Sept 1995)',
      cap: 'Interim West Bank split: Area A 18% PA control (dark), Area B 22% shared (hatched), Area C 60% Israeli control (light grey). Borders & Jerusalem deferred.',
    },
  ];

  return `
  <section class="page verso info-page cme-atlas-page" data-page="${pageNo}" data-kind="cme-atlas">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; 4-Map Territorial Shift Atlas</div>
      <div class="mini-right">1947&ndash;1995 &middot; Natural Earth Base</div>
    </header>

    <div class="htu-head" style="margin-bottom:2.4mm;">
      <h1>How Borders &amp; Control Shifted Across 1947&ndash;1995</h1>
      <p>Use these four matched maps to anchor every Paper 2P answer in exact geography &mdash; never confuse <b>UN Res 181 (1947)</b>, the <b>1949 Green Line</b>, <b>June 1967 occupied territories</b>, and <b>Oslo II Areas A, B &amp; C (1995)</b>.</p>
    </div>

    <div class="cme-map-grid">
      ${maps
        .map(
          (m) => `
        <figure class="cme-map-card">
          <div class="cme-map-img"><img src="${m.uri}" alt="${esc(m.title)}"></div>
          <figcaption><b>${esc(m.title)}</b><span>${esc(m.cap)}</span></figcaption>
        </figure>`,
        )
        .join('')}
    </div>

    <div class="cme-atlas-foot">
      <b>EXAM GEOGRAPHY RULE:</b> Never write that the 1949 Green Line was a &ldquo;permanent peace border&rdquo;, never mix up <b>Sinai</b> (returned to Egypt in 1982) with the <b>Golan Heights</b> (Syrian land occupied in 1967), and remember <b>Oslo II did NOT create an independent Palestinian state</b>.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Original Hub Cartography (Natural Earth Public Domain Base) &middot; historystep.co.uk</span>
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
      qNum: 'Q1',
      sec: 'Two Consequences (2 × 4 marks)',
      marks: '8 marks · 12 mins',
      stem: 'Explain two consequences of…',
      steps: [
        'Write two SEPARATE short boxes or paragraphs — Consequence 1 (4m) and Consequence 2 (4m).',
        'Strictly focus on what happened AFTER and AS A RESULT of the event — zero causes from before it!',
        'Hit ~55–70 words each: name the consequence + explicit link (“This meant…” / “As a result…”) + 2 exact facts.',
      ],
    },
    {
      qNum: 'Q2',
      sec: 'Analytical Narrative Account',
      marks: '8 marks · 15 mins',
      stem: 'Write a narrative account analysing the key events of… (2 bullet points)',
      steps: [
        'Write 3–4 chronological phases from beginning to turning point to outcome (~210–275 words total).',
        'Include at least 3 distinct aspects of content (the 2 bullet hints + your own linking knowledge) to unlock Level 3.',
        'Link EVERY step causally (“This triggered…”, “Consequently…”, “The final straw was…”). Never write as a diary!',
      ],
    },
    {
      qNum: 'Q3',
      sec: 'Importance of Two Events (Pick 2 of 3)',
      marks: '16 marks (2 × 8m) · 25 mins',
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
      <div class="mini-right">1HI0/P5 &middot; 2026 Onwards</div>
    </header>

    <div class="ex-banner">
      <div>
        <h1>Paper 2 Period Study: Conflict in the Middle East, 1945&ndash;95</h1>
        <p>Aligned to Pearson Edexcel GCSE (9&ndash;1) History, Option P5 (2026+) &middot; <b>32 Marks &middot; ~52 Minutes</b> (inside 1 hr 45 mins Paper 2 total with British Depth Study) &middot; <b>20% of GCSE</b></p>
      </div>
    </div>

    <div class="ex-timing-strip">
      <div class="ex-tbox"><b>Q1 &middot; Two Consequences</b><span>2 separate 4m boxes<br><b>8 marks &middot; 12 mins</b></span></div>
      <div class="ex-tbox"><b>Q2 &middot; Narrative Account</b><span>3&ndash;4 linked stages in order<br><b>8 marks &middot; 15 mins</b></span></div>
      <div class="ex-tbox"><b>Q3 &middot; Two of Three Choices</b><span>2 &times; 8m &ldquo;importance for Y&rdquo;<br><b>16 marks &middot; 25 mins</b></span></div>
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
      <b>COMBINED PAPER 2 TIMING TRAP:</b> In the real exam you sit <b>both</b> Period Study (32m) and British Depth Study (32m) in <b>1 hr 45 mins</b>. Set a strict alarm mentally at <b>52 minutes</b> so you do not steal time from your British Depth Study 16-mark essay. Remember: there are <b>NO primary sources</b> and <b>NO +4 SPaG marks</b> on Option P5!
    </div>

    <div class="cme-ao-mini">
      <div class="sec-h">Paper 2P Question Formula At A Glance <span>Copy this plan onto your exam paper margin</span></div>
      <div class="cme-ao-grid">
        <div><b>Q1 Formula (4m &times; 2):</b><br>Consequence &rarr; Exact fact/date &rarr; <i>&ldquo;This meant that&hellip;&rdquo;</i></div>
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
    ['2. Two Versions of the Same Consequence', 'Saying “refugees lost homes” in Box 1 and “refugees lived in camps” in Box 2 risks overlap. Pick two distinct angles (e.g. land vs diplomacy).'],
    ['3. Listing Events Without Causal Links on Q2', '“Then… next… after that…” stalls at Level 2 (3–5/8). Use “this provoked”, “consequently”, and “as a result” to prove WHY each step triggered the next.'],
    ['4. Missing a 3rd Aspect of Content on Q2', 'Repeating only the two printed stimulus bullet points caps Q2 below top Level 3. Add a genuine 3rd event from your own knowledge inside the date window.'],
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
  <section class="page recto info-page caps-page" data-page="${pageNo}" data-kind="caps-glossary">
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
  <section class="page verso info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="models-q1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (1 of 4)</div>
      <div class="mini-right">Q1 &middot; Two Consequences (8m)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.4mm;">
      <h1>Worked Model Q1: Two Consequences (8 marks = 2 &times; 4m)</h1>
      <p>Notice how concise real 4/4 Year 11 answers are: roughly <b>55&ndash;70 words each</b>, strictly focused on what changed <i>after</i> the war, with balanced Israeli and Palestinian outcomes.</p>
    </div>

    <div class="md-stem md-stem-lg" style="margin-bottom:3mm;"><b>Question 1:</b> Explain two consequences of the <b>Arab-Israeli War of 1948&ndash;49</b>. <span>[8 marks &middot; 12 mins]</span></div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">CONSEQUENCE 1</span><span class="md-btitle">Territorial Expansion &amp; the 1949 Green Line</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One consequence of the 1948&ndash;49 war was that Israel secured far more land than the UN had proposed in 1947. Through the 1949 Rhodes Armistice Agreements, Israel controlled roughly 78 per cent of former Mandate Palestine instead of 56 per cent, while Jordan held the West Bank and East Jerusalem and Egypt administered Gaza. This meant no independent Palestinian state emerged and temporary ceasefire lines hardened into bitterly contested borders.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Clear post-1949 result + exact numbers:</b> 78% vs 56%, Rhodes Armistices, Jordan in West Bank, Egypt in Gaza, explicit &ldquo;This meant&hellip;&rdquo; link.</li>
        </ul>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">CONSEQUENCE 2</span><span class="md-btitle">The Palestinian Refugee Crisis (al-Nakba)</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>A second consequence was the mass displacement of Palestinian Arabs, known as al-Nakba or the catastrophe. Between 700,000 and 750,000 Palestinians fled or were expelled during the fighting, settling into crowded camps across Gaza, the West Bank, Jordan, Syria, and Lebanon. Because Israel barred them from returning and the UN set up UNRWA in 1949, this created a permanent refugee crisis that drove future conflict for decades.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Balanced human consequence:</b> Neutral phrasing &ldquo;fled or were expelled&rdquo;, exact 700,000&ndash;750,000 scale, UNRWA 1949, and lasting impact link.</li>
        </ul>
      </div>
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">QUICK DIAGNOSTIC: WHY A MID-TIER ANSWER DROPS TO 2/4</div>
      <table class="md-diag-tbl">
        <thead><tr><th style="width:46%;">Mid-Tier (2/4)</th><th style="width:54%;">Top-Tier (4/4)</th></tr></thead>
        <tbody>
          <tr><td>&ldquo;After 1948 lots of Palestinians left their homes and went to refugee camps. Israel also won more land because Arab armies were weak.&rdquo;</td><td>Adds <b>exact figures &amp; treaties</b> (78%, Rhodes, 700,000&ndash;750,000, UNRWA 1949), cuts causes (&ldquo;weak armies&rdquo;), and ends with a clear aftermath link.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Writing about <b>why</b> war broke out in May 1948 (like UN Res 181 rejection or the King David Hotel bombing) earns <b>0 marks</b> on Q1!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCmeModelsPage2({ meta, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="models-q2">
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
      <span class="ex-marks">8 / 8 marks &middot; 15 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2mm;">Write a narrative account analysing the key events of the <b>Suez Crisis, 1956&ndash;57</b>. <span>[8 marks]</span></div>
    <div class="md-stim md-stim-lg" style="margin-bottom:2.8mm;">You may use the following in your answer: &bull; Nasser&rsquo;s nationalisation of the Suez Canal &bull; The secret S&egrave;vres agreement &mdash; <i>You must also use information of your own.</i></div>

    <div class="md-answer md-answer-p67 cme-answer-tall">
      <p><span class="md-tag-inline">1 &middot; TRIGGER</span> The crisis began in July 1956 when Egyptian President Gamal Abdel Nasser nationalised the Suez Canal Company to fund the Aswan High Dam after the USA and Britain withdrew their loans. This bold step challenged British and French imperial control over a vital oil waterway and angered Israel, which already faced cross-border fedayeen raids from Gaza and blocked access to the Straits of Tiran.</p>
      <p><span class="md-tag-inline">2 &middot; TURNING POINT</span> As a result of Nasser&rsquo;s move, Britain, France, and Israel signed the secret S&egrave;vres Protocol in October 1956. Under this deal, Israeli troops invaded Sinai on 29 October to threaten the canal, giving Britain and France a pre-arranged excuse to demand a ceasefire and land paratroopers at Port Said in early November. This turned a regional dispute into a full international crisis.</p>
      <p><span class="md-tag-inline">3 &middot; OUTCOME</span> However, the invasion backfired immediately because both superpowers condemned it at the United Nations. US President Eisenhower threatened to block loans supporting the British pound, while the Soviet Union warned of military intervention. Forced to accept a ceasefire, Britain and France withdrew by December 1956, Israel pulled out of Sinai by March 1957 as UNEF peacekeepers arrived, and Anthony Eden resigned. Consequently, British imperial power collapsed while Nasser emerged as a hero of Arab nationalism, helping inspire Egypt and Syria to form the United Arab Republic in 1958.</p>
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
  <section class="page verso info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="models-q3a">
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
      <span class="ex-marks">8 / 8 marks &middot; 12&ndash;13 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2.8mm;">Explain the importance of <b>the oil crisis of 1973&ndash;74</b> for <b>superpower involvement in the Middle East</b>. <span>[8 marks]</span></div>

    <div class="md-answer md-answer-p67 cme-answer-tall">
      <p><span class="md-tag-inline">POINT 1 &middot; US SHIFT</span> The 1973&ndash;74 oil crisis was vital because it forced the United States to treat Middle East diplomacy as an urgent domestic priority. After OPEC Arab producers cut output and imposed an embargo on Western states backing Israel in the Yom Kippur War, oil prices quadrupled and petrol queues damaged American and European economies. Therefore, US Secretary of State Henry Kissinger could no longer leave the conflict frozen after the 1967 war. He launched relentless shuttle diplomacy between Jerusalem, Cairo, and Damascus in 1974 and 1975, brokering Sinai I and Sinai II to stabilise supplies and reassure allies. This meant US involvement shifted from mainly arming Israel to actively leading regional peace talks.</p>
      <p><span class="md-tag-inline">POINT 2 &middot; USSR DECLINE</span> The oil crisis also transformed superpower rivalry by helping Washington sideline the Soviet Union. Because Arab states needed economic stability and Israeli withdrawal while only the USA had influence over Israel, Egyptian President Anwar Sadat looked to Kissinger rather than Moscow for results after 1973. Although the USSR had rushed arms to Arab allies during the war and pushed a nuclear alert scare, it lacked diplomatic leverage over Jerusalem. Consequently, the crisis mattered deeply for superpower involvement because it established American diplomatic leadership and sharply weakened Soviet influence across Egypt and the wider region.</p>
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
  <section class="page recto info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="models-q3b">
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
      <span class="ex-marks">8 / 8 marks &middot; 12&ndash;13 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2.8mm;">Explain the importance of <b>Arafat&rsquo;s speech to the UN in December 1988</b> for <b>attempts to resolve the conflict</b>. <span>[8 marks]</span></div>

    <div class="md-answer md-answer-p67 cme-answer-tall">
      <p><span class="md-tag-inline">POINT 1 &middot; US TALKS UNLOCKED</span> Arafat&rsquo;s December 1988 speech in Geneva was crucial because it removed the main diplomatic barrier blocking formal US talks with Palestinian leaders. Following months of international sympathy stirred by the First Intifada, Arafat publicly recognised Israel&rsquo;s right to exist, accepted UN Security Council Resolutions 242 and 338, and stated his renunciation of terrorism. For over a decade, Washington had refused to speak directly to the PLO until these exact tests were met. Within hours, President Reagan authorised an official dialogue with the PLO through US diplomats in Tunis. This meant attempts to resolve the conflict could finally include the main representative of the Palestinian people rather than relying on neighbouring Arab states alone.</p>
      <p><span class="md-tag-inline">POINT 2 &middot; TWO-STATE PATH &amp; LIMITS</span> The speech also shifted diplomacy toward a two-state framework, even though real progress remained uneven. By moving beyond earlier rejection of Israel, Arafat built credibility with Western governments and strengthened pressure on Israeli leaders to consider eventual negotiations, helping prepare the path toward Madrid in 1991 and the secret Oslo channel in 1993. However, Israeli Prime Minister Yitzhak Shamir dismissed the speech as a tactic, while Hamas rejected compromise completely. Overall, the 1988 speech mattered greatly for attempts to resolve the conflict because it opened official diplomacy, despite fierce resistance delaying direct agreements for five years.</p>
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
        <span>52 mins</span>
        <span>2026+ Format</span>
      </div>
    </div>

    <div class="pr-sec-bar">
      <span>PERIOD STUDY &middot; Answer Q1, Q2, and TWO of the three options in Q3</span>
      <span>No Sources &middot; No SPaG</span>
    </div>

    <div class="pr-q-list" style="gap:3.2mm;margin-top:2.6mm;">
      <div class="pr-q-card pr-secB-card">
        <div class="pr-q-row">
          <span class="pr-qnum">1</span>
          <span class="pr-qtxt"><b>(a)</b> ${esc(q1a)}<br><b>(b)</b> ${esc(q1b)}</span>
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
        <div class="pr-q-total">(Total for Question 2 = 8 marks &middot; Recommended: 15 mins &mdash; 3&ndash;4 linked chronological phases)</div>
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
        <div class="pr-q-total">(Total for Question 3 = 16 marks &middot; 2 &times; 8m &middot; Recommended: 25 mins &mdash; link every paragraph back to Y)</div>
      </div>
    </div>

    <div class="pr-score-wrap" style="margin-top:auto;margin-bottom:2.8mm;">
      <div class="pr-score-h">TIMING &amp; SCORE RECORD <span>(Fill in after checking pp. ${modelsRange} &amp; self-marking on p. ${selfMarkP})</span></div>
      <table class="pr-score-tbl">
        <thead><tr><th>Item</th><th>Q1(a)</th><th>Q1(b)</th><th>Q2</th><th>Q3 Choice 1</th><th>Q3 Choice 2</th><th>TOTAL</th></tr></thead>
        <tbody>
          <tr><td><b>Minutes</b></td><td>6 mins</td><td>6 mins</td><td>15 mins</td><td>12.5 mins</td><td>12.5 mins</td><td><b>52 mins</b></td></tr>
          <tr><td><b>My Mark</b></td><td>&nbsp;/ 4</td><td>&nbsp;/ 4</td><td>&nbsp;/ 8</td><td>&nbsp;/ 8</td><td>&nbsp;/ 8</td><td><b>&nbsp;/ 32</b></td></tr>
        </tbody>
      </table>
    </div>

    <div class="pr-turn-note">
      <b>START &rarr;</b> Turn directly to <b>page ${nextP}</b> to begin writing your timed answers. Do not peek at page ${modelsRange.split('&ndash;')[0]} until your timer hits 52 minutes!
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

  // p (R): Q1(a) & Q1(b)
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
    <div class="exw-tip">Consequence strictly AFTER the event + exact fact + &ldquo;This meant&hellip;&rdquo; link (~55&ndash;70 words).</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(11)}</div>

    <div class="exw-qhead" style="margin-top:5.5mm;">
      <div><span class="exw-qnum">Q1 (b)</span><span class="exw-qtitle">${esc(q1b)}</span></div>
      <div class="exw-meta"><span>6 mins</span><b>___ / 4</b></div>
    </div>
    <div class="exw-tip">Pick a DIFFERENT angle from (a) &mdash; zero overlap!</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(11)}</div>

    <div class="exw-mini-bar"><b>Q1 CHECK:</b> <span class="chk-sq"></span> Zero causes from before the event &nbsp; <span class="chk-sq"></span> Two distinct outcomes &nbsp; <span class="chk-sq"></span> Clear &ldquo;this led to&rdquo; link</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Q2 Analytical Narrative on pp. ${p + 1}&ndash;${p + 2}</span>
      <span>Page ${p} of ${totalPages}</span>
    </footer>
  </section>`);

  // p+1 (L): Q2 Plan + Start
  pages.push(`
  <section class="page verso info-page exw-page" data-page="${p + 1}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (2 of 8)</div>
      <div class="mini-right">Q2 Plan &amp; Start &middot; Prompt p. ${promptPage}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q2</span><span class="exw-qtitle">${esc(q2Short)}</span></div>
      <div class="exw-meta"><span>15 mins</span><b>___ / 8</b></div>
    </div>
    <div class="exw-tip"><b>2-MIN PLAN BOX:</b> Jot 3&ndash;4 chronological events in order + the link word joining each step.</div>
    <div class="cme-plan-strip">
      <div><b>1. Start:</b></div>
      <div><b>2. Turning Point:</b></div>
      <div><b>3. Outcome:</b></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(21)}</div>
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
      <div class="exw-meta"><span>3+ aspects!</span></div>
    </div>
    <div class="exw-tip">Link every phase causally: <i>&ldquo;As a result&hellip;&rdquo; &bull; &ldquo;This triggered&hellip;&rdquo; &bull; &ldquo;Consequently&hellip;&rdquo;</i></div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>Q2 CHECK:</b> <span class="chk-sq"></span> In chronological order &nbsp; <span class="chk-sq"></span> 3+ aspects (not just the 2 bullets) &nbsp; <span class="chk-sq"></span> Zero diary / first-person style</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Q3 First Chosen Option on pp. ${p + 3}&ndash;${p + 4}</span>
      <span>Page ${p + 2} of ${totalPages}</span>
    </footer>
  </section>`);

  // p+3 (L) & p+4 (R): Q3 Choice 1
  pages.push(`
  <section class="page verso info-page exw-page" data-page="${p + 3}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (4 of 8)</div>
      <div class="mini-right">Q3 First Choice (1 of 2) &middot; p. ${promptPage}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3 #1</span><span class="exw-qtitle">Which option? __________________________________________</span></div>
      <div class="exw-meta"><span>12.5 mins</span><b>___ / 8</b></div>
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
      <div><span class="exw-qnum">Q3 #1</span><span class="exw-qtitle">First Chosen Option (continued)</span></div>
      <div class="exw-meta"><span>Link to Y!</span></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>CHECK:</b> <span class="chk-sq"></span> 2&ndash;3 distinct points &nbsp; <span class="chk-sq"></span> Exact dates &amp; actors &nbsp; <span class="chk-sq"></span> Every paragraph ends echoing Y</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Q3 Second Chosen Option on pp. ${p + 5}&ndash;${p + 6}</span>
      <span>Page ${p + 4} of ${totalPages}</span>
    </footer>
  </section>`);

  // p+5 (L) & p+6 (R): Q3 Choice 2
  pages.push(`
  <section class="page verso info-page exw-page" data-page="${p + 5}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (6 of 8)</div>
      <div class="mini-right">Q3 Second Choice (1 of 2) &middot; p. ${promptPage}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3 #2</span><span class="exw-qtitle">Which option? __________________________________________</span></div>
      <div class="exw-meta"><span>12.5 mins</span><b>___ / 8</b></div>
    </div>
    <div class="exw-tip">${esc(q3Hint)}</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>Q3 REMINDER:</b> Stay inside your 12.5-minute pace so you finish the whole paper comfortably.</div>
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
      <div><span class="exw-qnum">Q3 #2</span><span class="exw-qtitle">Second Chosen Option (continued)</span></div>
      <div class="exw-meta"><span>Link to Y!</span></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>CHECK:</b> <span class="chk-sq"></span> 2&ndash;3 distinct points &nbsp; <span class="chk-sq"></span> Exact dates &amp; actors &nbsp; <span class="chk-sq"></span> Every paragraph ends echoing Y</div>
    <footer class="footer">
      <span>HistoryStep &middot; Extra Space / Redraft page on p. ${p + 7} &middot; Answers on pp. ${modelsRange}</span>
      <span>Page ${p + 6} of ${totalPages}</span>
    </footer>
  </section>`);

  // p+7 (L): Extra Space / Green-Pen Upgrade Page
  pages.push(`
  <section class="page verso info-page exw-page" data-page="${p + 7}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(label)} Writing Booklet (8 of 8)</div>
      <div class="mini-right">Extra Space &amp; Green-Pen Redraft</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">EXTRA</span><span class="exw-qtitle">Additional Space or Green-Pen Paragraph Upgrade</span></div>
      <div class="exw-meta"><span>Q#: _____</span></div>
    </div>
    <div class="exw-tip">Use this page if a question ran long &mdash; or after self-marking, re-write your single weakest paragraph cleanly in green pen.</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <footer class="footer">
      <span>HistoryStep &middot; Ready? Turn right to p. ${p + 8} for complete Grade 9 Worked Answers!</span>
      <span>Page ${p + 7} of ${totalPages}</span>
    </footer>
  </section>`);

  return pages;
}

// =========================================================================
// UNSEEN PRACTICE PAPER 2A (pp. 62–75)
// =========================================================================

export function renderCmePracticeAPrompt({ pm, totalPages }) {
  return renderPaper2PPromptSheet({
    label: 'Unseen Practice Paper 2A',
    subTitle: 'Conflict in the Middle East, 1945–95',
    focusNote: 'Spans KT 1, KT 2, and KT 3 (Yom Kippur, Mandate exit, Munich, Sadat & Intifada).',
    q1a: 'Explain one consequence of the Yom Kippur War of 1973.',
    q1b: 'Explain one consequence of the Yom Kippur War of 1973 for superpower involvement in the Middle East.',
    q2Stem: 'Write a narrative account analysing the key events in the end of the British Mandate and the creation of Israel, 1945–48.',
    q2Stim1: 'The bombing of the King David Hotel (July 1946)',
    q2Stim2: 'UN Resolution 181 (November 1947)',
    q3Opts: [
      'Explain the importance of Black September and the Munich Olympics (1970–72) for international attitudes towards the Palestine issue.',
      'Explain the importance of President Sadat’s visit to Israel (1977) for attempts to reach peace between Egypt and Israel.',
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
    q1a: 'Explain one consequence of the Yom Kippur War of 1973.',
    q1b: 'Explain one consequence of the Yom Kippur War of 1973 for superpower involvement.',
    q2Short: 'End of the British Mandate & creation of Israel, 1945–48',
    q3Hint: 'Write 2–3 tight paragraphs explaining WHAT DIFFERENCE your chosen event made for the second half of the question.',
    totalPages,
  });
}

export function renderCmePracticeAModels1({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="practiceA-models-1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2A Grade 9 Answers (1 of 4)</div>
      <div class="mini-right">Q1(a) &amp; Q1(b) &middot; 8 marks</div>
    </header>
    <div class="md-intro" style="margin-bottom:2.4mm;">
      <h1>Unseen Paper 2A Answers: Q1 Two Consequences (8 marks)</h1>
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
        <div><span class="ex-qnum">Q1 (b)</span><span class="md-btitle">Superpower Involvement After October 1973</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>A second consequence was far deeper US diplomatic leadership at the expense of the Soviet Union. After the war triggered OPEC&rsquo;s oil embargo and quadrupled fuel prices, US Secretary of State Henry Kissinger launched shuttle diplomacy in 1974 and 1975 to arrange Sinai I and Sinai II pullbacks. Because Sadat believed only Washington could move Israel, Moscow lost influence over Cairo as the USA dominated peace mediation.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">FULL-MARK CHECKLIST</div>
        <ul><li>Names OPEC embargo, Kissinger shuttle diplomacy, Sinai I &amp; II, and direct US-vs-USSR balance shift.</li></ul>
      </div>
    </div>

    <div class="md-check-box">
      <b>TICK YOUR Q1 GREEN-PEN CHECK:</b>
      <div class="md-check-row">
        <span><span class="chk-sq"></span> Two distinct consequences</span>
        <span><span class="chk-sq"></span> Dated post-Oct 1973 facts</span>
        <span><span class="chk-sq"></span> &ldquo;This meant&rdquo; aftermath links</span>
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
  <section class="page verso info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="practiceA-models-2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2A Grade 9 Answers (2 of 4)</div>
      <div class="mini-right">Q2 &middot; Analytical Narrative (8m)</div>
    </header>
    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Unseen Paper 2A Answers: Q2 Narrative Account (8 marks)</h1>
      <p>Full 8/8 Level 3 answer (~255 words) to Q2 from page ${pm.practiceASec} &mdash; moving cleanly from 1945 DP camps through 1946&ndash;47 escalation to 14 May 1948.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q2</span><span class="md-btitle">End of the British Mandate &amp; Creation of Israel, 1945&ndash;48</span></div>
      <span class="ex-marks">8 / 8 marks</span>
    </div>

    <div class="md-answer md-answer-p67 cme-answer-tall">
      <p><span class="md-tag-inline">1 &middot; 1945&ndash;46 DEADLOCK</span> In 1945 Britain faced intense pressure over roughly 250,000 Holocaust survivors in European camps. President Truman urged Britain to admit 100,000 Jewish refugees, while Palestinian Arab leaders demanded a halt to immigration and majority rule. When Foreign Secretary Ernest Bevin kept strict immigration limits, Zionist frustration grew and Irgun bombed British Mandate headquarters at the King David Hotel in July 1946, killing 91 people. This alienated British public opinion and destroyed remaining cooperation with Jewish leaders.</p>
      <p><span class="md-tag-inline">2 &middot; 1947 TURNING POINT</span> Following this escalation, Britain struggled to keep order. The July 1947 Sergeants Affair and global anger over turning away the refugee ship SS Exodus exhausted Attlee&rsquo;s cash-strapped government. Consequently, Britain handed Palestine to the United Nations. On 29 November 1947, UN Resolution 181 voted to partition the land into Jewish and Arab states with an international zone for Jerusalem. While the Jewish Agency accepted partition, Palestinian and Arab leaders rejected losing over half the land to a one-third minority.</p>
      <p><span class="md-tag-inline">3 &middot; 1948 OUTCOME</span> As a result, brutal fighting broke out immediately between local Jewish and Arab militias across Mandate towns and roads. Determined not to become trapped between both sides, Britain announced it would withdraw completely on 14 May 1948. Hours before the Mandate expired at midnight, David Ben-Gurion proclaimed the State of Israel in Tel Aviv, triggering invasion by five neighbouring Arab armies the next dawn.</p>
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
        <div><span class="ex-qnum">Q3 OPT 1</span><span class="md-btitle">Black September &amp; Munich (1970&ndash;72) &rarr; International Attitudes</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>Black September and the 1972 Munich Olympics were major turning points because they forced the world to notice Palestinian grievances while simultaneously damaging sympathy for militant tactics. In September 1970, PFLP hijackings of Western airliners to Dawson&rsquo;s Field provoked King Hussein to crush the PLO inside Jordan and expel it to Lebanon. Televised images of burning jets shocked European and American viewers, making many governments see Palestinian factions as a threat to civil aviation rather than stateless refugees, while Jordan&rsquo;s bloody crackdown exposed deep divisions inside the Arab world itself.</p>
        <p>That negative shift deepened sharply in September 1972 when Black September gunmen seized and murdered eleven Israeli athletes during the Munich Olympics. Broadcast live to roughly 900 million people, the attack led Western leaders to back tougher counter-terrorism laws and Israeli military reprisals, hardening hostility toward Palestinian armed groups across North America and Europe. Yet paradoxically, the global spectacle also convinced some foreign observers that the Palestine issue could no longer be ignored diplomatically, helping set up Arafat&rsquo;s 1974 UN address. Therefore, 1970&ndash;72 mattered greatly for international attitudes because it combined widespread condemnation of terrorism with inescapable global awareness of Palestinian statelessness.</p>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3 OPT 2</span><span class="md-btitle">Sadat&rsquo;s Visit to Israel (1977) &rarr; Egypt&ndash;Israel Peace</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>Egyptian President Anwar Sadat&rsquo;s visit to Jerusalem in November 1977 was decisive because it broke a thirty-year taboo forbidding Arab leaders from recognising Israel directly. Addressing Israel&rsquo;s Knesset on live television, Sadat declared that he wanted peace and security for both peoples while insisting on full return of Sinai and fair treatment for Palestinians. This direct gesture bypassed slow UN conferences and proved to sceptical Israeli voters that Egypt&rsquo;s president was genuinely ready to negotiate rather than prepare another war, shifting Israeli public opinion sharply behind compromise.</p>
        <p>The visit also forced Israeli Prime Minister Menachem Begin and US President Jimmy Carter to respond boldly. Begin returned the visit by travelling to Ismailia in December 1977, and Carter later built on Sadat&rsquo;s gamble by hosting thirteen days of intense talks at Camp David in September 1978, leading to the March 1979 Treaty of Washington. Without Sadat flying to Jerusalem first, neither side would have trusted the other enough to trade Sinai for full diplomatic relations and an end to war. Consequently, the visit mattered profoundly for Egypt&ndash;Israel peace because it unlocked the first treaty between Israel and an Arab state.</p>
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
  <section class="page verso info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="practiceA-models-4">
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

    <div class="md-compare-card">
      <div class="md-compare-h">PAPER 2P BAND LADDER: HOW TO STEP UP ONE LEVEL</div>
      <table class="md-diag-tbl">
        <thead><tr><th>Level</th><th>Q1 (per 4m)</th><th>Q2 Narrative (8m)</th><th>Q3 Importance (per 8m)</th></tr></thead>
        <tbody>
          <tr><td><b>L1 (1–2m)</b></td><td>Simple guess or cause instead of result.</td><td>1&ndash;2 events retold with no links.</td><td>Describes X generally; ignores Y.</td></tr>
          <tr><td><b>L2 (3–5m)</b></td><td>Result named, thin detail or weak link.</td><td>Clear order, weak causal glue or only 2 bullets.</td><td>Good facts on X, drifts into storytelling away from Y.</td></tr>
          <tr><td><b>L3 (6–8m)</b></td><td><i>(3&ndash;4m)</i> Exact post-event fact + clear &ldquo;this meant&rdquo; link.</td><td>3&ndash;4 linked phases, 3+ aspects, clear cause &rarr; effect.</td><td>2&ndash;3 focused points proving what difference X made for Y.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="md-check-box">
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
    ['Q1(b)', '/ 4', 'Superpower shift (oil/Kissinger/US vs USSR) — distinct from (a).', 'KT 3.1 (pp. 30–31)'],
    ['Q2', '/ 8', '3–4 linked phases (1945–48), 3+ aspects, stops cleanly at May 1948.', 'KT 1.1–1.2a (pp. 8–11)'],
    ['Q3 #1', '/ 8', '2–3 points tied straight to Y (attitude / peace / resolution).', 'KT 2.4 / 3.1 / 3.3'],
    ['Q3 #2', '/ 8', '2–3 points tied straight to Y (zero flat Q2 storytelling).', 'KT 2.4 / 3.1 / 3.3'],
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
      <b>READY FOR PAPER 2B?</b> Leave <b>5&ndash;7 days</b>, re-blurt the spreads in Fix 1, then sit <b>Unseen Practice Paper 2B (p. ${pm.practiceBSec})</b> under strict 52-minute timing!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// UNSEEN PRACTICE PAPER 2B (pp. 76–89)
// =========================================================================

export function renderCmePracticeBPrompt({ pm, totalPages }) {
  return renderPaper2PPromptSheet({
    label: 'Unseen Practice Paper 2B',
    subTitle: 'Conflict in the Middle East, 1945–95',
    focusNote: 'Second full unseen mock (1982 Lebanon, 1988–95 peace talks, King David, Cairo/PLO & Res 242).',
    q1a: 'Explain one consequence of Israel’s invasion of Lebanon (1982) for the PLO.',
    q1b: 'Explain one consequence of Israel’s invasion of Lebanon (1982) for international attitudes towards Israel.',
    q2Stem: 'Write a narrative account analysing the key events in the peace process from 1988 to 1995.',
    q2Stim1: 'Arafat’s UN speech (December 1988)',
    q2Stim2: 'The Oslo Accords (September 1993)',
    q3Opts: [
      'Explain the importance of the bombing of the King David Hotel (1946) for the end of the British Mandate in Palestine.',
      'Explain the importance of the Cairo Conference (1964) and the growth of Fatah and the PLO for the escalation of conflict between 1964 and 1970.',
      'Explain the importance of UN Security Council Resolution 242 (1967) for attempts to negotiate peace in the Middle East.',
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
    q1a: 'Explain one consequence of Israel’s invasion of Lebanon (1982) for the PLO.',
    q1b: 'Explain one consequence of Israel’s invasion of Lebanon (1982) for international attitudes.',
    q2Short: 'The peace process from 1988 to 1995',
    q3Hint: 'Write 2–3 tight paragraphs explaining WHAT DIFFERENCE your chosen event made for the second half of the question.',
    totalPages,
  });
}

export function renderCmePracticeBModels1({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="practiceB-models-1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 2B Grade 9 Answers (1 of 4)</div>
      <div class="mini-right">Q1(a) &amp; Q1(b) &middot; 8 marks</div>
    </header>
    <div class="md-intro" style="margin-bottom:2.4mm;">
      <h1>Unseen Paper 2B Answers: Q1 Two Consequences (8 marks)</h1>
      <p>Full 4/4 + 4/4 answers to Q1 from page ${pm.practiceBSec}. Check that you stayed strictly on results <i>after</i> June 1982!</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (a)</span><span class="md-btitle">1982 Lebanon Invasion &mdash; PLO Expelled to Tunis</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One consequence for the PLO was losing its territorial base next to Israel. Following the siege of West Beirut in summer 1982, US-brokered deals forced roughly 14,000 PLO fighters and Yasser Arafat to evacuate by sea to Tunis, over a thousand miles away. Being cut off from northern borders weakened PLO military pressure and gradually nudged Arafat toward diplomatic strategies by 1988.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">FULL-MARK CHECKLIST</div>
        <ul><li>Beirut siege, ~14,000 evacuated to Tunis, loss of border base, and shift toward diplomacy.</li></ul>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1 (b)</span><span class="md-btitle">International Attitudes &amp; Domestic Division</span></div>
        <span class="ex-marks">4 / 4 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>A second consequence was severe damage to Israel&rsquo;s international image. Heavy bombing of civilian districts in West Beirut and the September 1982 Sabra and Shatila massacres, carried out by Phalangist militias inside Israeli-controlled zones, drew widespread condemnation at the UN and from the USA. Israel&rsquo;s own Kahan Commission found Defence Minister Ariel Sharon indirectly responsible in 1983, deepening protests inside Israel and sympathy for Palestinians abroad.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">FULL-MARK CHECKLIST</div>
        <ul><li>Accurate attribution (Phalangist militias + Kahan Commission 1983), UN/US criticism, and clear impact link.</li></ul>
      </div>
    </div>

    <div class="md-check-box">
      <b>TICK YOUR Q1 GREEN-PEN CHECK:</b>
      <div class="md-check-row">
        <span><span class="chk-sq"></span> PLO impact separate from world image</span>
        <span><span class="chk-sq"></span> Accurate Sabra &amp; Shatila attribution</span>
        <span><span class="chk-sq"></span> Post-1982 consequences only</span>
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
  <section class="page verso info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="practiceB-models-2">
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

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 8/8 (LEVEL 3)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. 4+ Aspects Across 1988&ndash;95:</b> 1988 UN speech, Gulf War/Madrid, secret Oslo I, Jordan 1994, Oslo II &amp; Nov 1995.</div>
        <div><b>2. Balanced Perspectives:</b> Includes Hanan Ashrawi, mutual recognition, Hamas attacks, Hebron 1994, and Yigal Amir.</div>
        <div><b>3. Tight Causal Glue:</b> &ldquo;prompting&rdquo;, &ldquo;Using unrivalled US leverage&rdquo;, &ldquo;When public talks stalled&rdquo;, &ldquo;With that taboo broken&rdquo;.</div>
        <div><b>4. Stops Cleanly at Nov 1995:</b> Zero anachronisms or post-1995 commentary.</div>
      </div>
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
        <div><span class="ex-qnum">Q3 OPT 2</span><span class="md-btitle">Cairo Conference (1964) &amp; Fatah/PLO &rarr; Escalation 1964&ndash;70</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>The 1964 Cairo Conference and growth of Fatah and the PLO mattered greatly because they shifted the conflict from state-to-state rivalry into cross-border guerrilla escalation. Arab leaders founded the PLO under Ahmad Shukeiri in 1964 to channel Palestinian nationalism, while Yasser Arafat&rsquo;s rival Fatah group launched armed raids into Israel from January 1965. Fatah aimed to provoke Israeli reprisals and drag reluctant Arab armies into war, contributing to rising border clashes including the November 1966 Israeli raid on Samu in Jordan and the April 1967 Syrian air battle that helped spark the Six-Day War.</p>
        <p>After regular Arab armies suffered rapid defeat in June 1967, independent Palestinian resistance surged further and broke free from Arab state control. Following the March 1968 Battle of Karameh, thousands of recruits joined Fatah, allowing Arafat to take over the PLO in 1969 as chairman. Armed operations and PFLP hijackings launched from Jordan then provoked Israeli cross-border strikes and King Hussein&rsquo;s September 1970 Black September crackdown. Consequently, these organisations mattered crucially for escalating conflict between 1964 and 1970 because they added a determined, autonomous actor beyond Arab governments&rsquo; direct control.</p>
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
  <section class="page verso info-page models-page cme-model-fill" data-page="${pageNo}" data-kind="practiceB-models-4">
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
        <div><span class="ex-qnum">Q3 OPT 3</span><span class="md-btitle">UN Resolution 242 (1967) &rarr; Peace Negotiations</span></div>
        <span class="ex-marks">8 / 8 marks</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>UN Security Council Resolution 242 of November 1967 was vital because it established the land-for-peace formula that guided almost every later peace effort. Passed unanimously after the Six-Day War, it urged Israeli withdrawal in exchange for secure, recognised boundaries and an end to states of war. Resolution 338 in 1973, Camp David in 1978, Arafat&rsquo;s 1988 UN acceptance, and the 1993 Oslo process all used Resolution 242 as their starting legal framework, showing how lasting its influence was across three decades of Middle East diplomacy.</p>
        <p>At the same time, its deliberate constructive ambiguity slowed real progress and caused fierce arguments. The English text drafted by British diplomat Lord Caradon asked for withdrawal from territories occupied rather than all the territories, whereas the French text read des territoires occup&eacute;s, letting Israeli and Arab governments claim opposite meanings for decades. Moreover, Resolution 242 mentioned only a refugee problem and ignored Palestinian political self-determination, leading the PLO to reject it until December 1988. Therefore, Resolution 242 mattered hugely for peace negotiations because it supplied the shared rulebook for talks even while leaving core territorial and refugee disputes unresolved.</p>
      </div>
    </div>

    <div class="md-block md-block-padded" style="margin-top:2.2mm;padding:2.6mm 3.2mm;gap:1.5mm;">
      <div class="md-bhead">
        <div><span class="ex-qnum">KEY TERMS</span><span class="md-btitle">15 High-Value Names &amp; Terms to Spell Accurately</span></div>
        <span class="ex-marks">Boost clarity &amp; confidence!</span>
      </div>
      <div class="md-why md-why-lg" style="margin-top:0.8mm;padding:2.2mm 2.4mm;">
        <div class="md-why-grid md-why-grid-lg" style="grid-template-columns:repeat(5, 1fr);gap:2mm 1.8mm;text-align:center;">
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
        <div><b>Q1 (Consequence):</b> Did I write ONLY what changed AFTER the event?</div>
        <div><b>Q2 (Narrative):</b> Did I join 3+ stages using &ldquo;as a result / consequently&rdquo;?</div>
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
    ['Q1(a)', '/ 4', 'PLO Tunis evacuation (~14k), lost border base, diplomatic shift.', 'KT 3.2 (pp. 32–33)'],
    ['Q1(b)', '/ 4', 'World reaction, Sabra/Shatila attribution, Kahan 1983, UN/US.', 'KT 3.2 (pp. 32–33)'],
    ['Q2', '/ 8', '1988 UN &rarr; Gulf War/Madrid &rarr; Oslo I &rarr; Jordan &rarr; Oslo II/1995.', 'KT 3.3–3.4 (pp. 34–37)'],
    ['Q3 #1', '/ 8', '2–3 points tied straight to Y (Mandate / escalation / peace).', 'KT 1.1 / 2.1 / 2.3'],
    ['Q3 #2', '/ 8', '2–3 points tied straight to Y (zero flat storytelling).', 'KT 1.1 / 2.1 / 2.3'],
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
// KDP UPLOAD LISTING SHEET (Conflict in the Middle East, 96p)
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
| **Subtitle** | \`Edexcel Paper 2 (1HI0/P5): 1945–95 — 16 Blurt Spreads, 4 Maps, 120 Quiz Qs & 2 Unseen Practice Papers\` |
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
  <li><b>Paper 2P Exam Technique Cheat Sheet</b> (32 marks, ~52 mins), Top 8 Mark Caps, 10-Term Glossary &amp; <b>4 Annotated Grade 9 Worked Model Answers</b> (Q1 2&times;4m, Q2 Narrative 8m, Q3a &amp; Q3b Importance 8m each).</li>
  <li><b>TWO Full Unseen Exam-Style Practice Papers (Option P5, 32 marks each!)</b>, each with <b>8 ruled timed writing pages</b>, complete Grade 9 worked answers for <b>all</b> Q3 choices, Self-Marking Guides, a Progress Comparison Tracker &amp; <b>free QR Mock Feedback Generators</b> (zero logins, 100% browser-private).</li>
  <li><b>Free QR Digital Companion:</b> Scan any spread QR for British Studio 1-Min Audio Recaps, interactive Hide &amp; Blurt mode, and extra mock papers at historystep.co.uk (zero logins).</li>
</ul>
<p><b>100% genuine archives &amp; original Natural Earth cartography — zero AI-generated artwork.</b> Independent publication by HistoryStep; not endorsed by or affiliated with Pearson Education Ltd or Edexcel.</p>
\`\`\`

---

## 2. Exact Paperback Content & Print Settings (Tab 2 in KDP)

| Setting | Exact Selection |
| :--- | :--- |
| **ISBN** | Free KDP ISBN (£0 to test pilot) **OR** your own Nielsen UK ISBN (shows \`HistoryStep\` as publisher) |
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
   - Check ink contrast on the 4-Map Territorial Atlas (p. 42 hatching), Left Page \`7.25pt\` sub-cards, and \`13mm\` QR codes (scan 2 QRs with your phone!).
   - Check that the \`14mm\` inside glue-binding gutter leaves plenty of room on the \`8.5mm\` blurt lines and timed writing pages.
   - Check front-cover 1978 Camp David Accords signing (NARA 181393) colour sharpness, printed spine centring, and back-cover barcode alignment.
3. Once happy, click **Publish** and film a 15-second flip-through clip for Facebook, Instagram & YouTube!
`;
}
