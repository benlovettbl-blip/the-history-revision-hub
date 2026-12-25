/**
 * scripts/lib/kdp_book_crime.mjs
 *
 * Unit-specific data, exact 98-page even map, 21 facing blurt spreads
 * (4 Thematic Eras + 5 Whitechapel lessons incl. KT 5.5 Archival Sources),
 * Whitechapel 1888 Precinct Schematic & Q2(b) Archival Source Matcher (pp. 52–53),
 * 1,000-Year Change vs Continuity Matrix & 6 Examiner Confusion Busters (pp. 54–55),
 * 120-question retrieval selector (pp. 56–67), 2025/2026+ Paper 1 (Option 10)
 * Exam Technique & Top 8 Mark Caps (pp. 68–69), 4 Annotated Grade 9 Worked Models
 * (pp. 70–73), ONE Full Unseen 52-Mark Practice Paper 1 (pp. 74–75) + 8 Ruled
 * Timed Writing Pages (pp. 76–83) + 5 Complete Grade 9 Answer Pages (pp. 84–88)
 * + Self-Marking Guide wired to 1-Click Mock Review Studio QR (p. 89),
 * 7-Day Exam-Week Countdown & Night-Before 18 Killer Facts Sheet (pp. 90–91),
 * 6-Page Quiz Answer Key (pp. 92–97), Back Inside (p. 98), and KDP Listing Sheet:
 *
 *   For Pearson Edexcel GCSE (9–1) History Paper 1 (Option 10, 1HI0/10):
 *   Crime and punishment in Britain, c1000–present & Whitechapel, c1870–c1900.
 *
 * Calibrated strictly to:
 *   - `public/data/specifications/paper1_10_crime_punishment.json`
 *   - `audits/deep_research/crime_punishment.md`
 *   - `audits/paper1_past_paper_depth_audit.md` (2018–2025 stress test)
 *   - `data/calibration/examiner_memory_bank.json`
 *   - `SKILL.md` §1–§4 (c1000 start — zero OCR c1250 bleed; English witches
 *     hanged NOT burned; zero parentheses & zero AI sheen in >=8m essays;
 *     nominative "for Edexcel" phrasing; Free KDP ISBN Phase 1).
 */

import fs from 'node:fs';
import path from 'node:path';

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
// BOOK METADATA (EXACT 98-PAGE EVEN LAYOUT · SPINE 5.603 mm · £2.15 UK TIER)
// =========================================================================

export const CRIME_META = {
  unitId: 'crime_punishment',
  slug: 'gcse-crime-punishment-c1000-present',
  firstSpreadLabel: 'KT 1.1',
  promoMockBadgeBig: 'Unseen Paper 1',
  promoMockBadgeSub: '+ Whitechapel Map',
  mockReviewUrl:
    'https://historystep.co.uk/?view=mock-review&unit=crime_punishment&papers=p1&p1=10&mp_p1=kdp_book_unseen_1',
  fileBase: 'HistoryStep-GCSE-Crime-and-Punishment-KDP',
  shortTitle: 'Crime and Punishment',
  displayTitle: 'Crime & Punishment in Britain',
  subtitle: 'c1000–present & Whitechapel, c1870–c1900',
  coverSubline: 'c1000–present & Whitechapel, c1870–c1900',
  coverTitleFontPt: 27.5,
  coverSubFontPt: 11.4,
  coverSubFontWeight: 700,
  coverSubLetterSpacing: '0.06em',
  coverImgContain: false,
  coverPaperPill: 'FOR EDEXCEL · PAPER 1',
  coverTag: 'FOR EDEXCEL GCSE (9–1) HISTORY · 2026 ONWARDS',
  bookStrap: 'THE 1-MIN KNOWLEDGE & BLURT REVISION BOOK',
  kdpSubtitle:
    'For Edexcel GCSE Paper 1 (1HI0/10): c1000–present & Whitechapel — 21 Blurt Spreads, 120 Qs & Unseen Mock',
  specCode: 'Option 10 (1HI0/10)',
  spineCode: 'P1 · 10',
  archiveStampRef: 'CATALOGUE REF: HS-P10-1000',
  archiveStampNote: 'STRICTLY c1000–PRESENT · ZERO OCR c1250 BLEED.',
  ownerLostLine:
    'If found, raise the Hue and Cry across the nearest tithing (or return to the owner above — no Wergild required).',
  retestCuratorNote:
    'Curator’s note: Even sharp Year 11s mix up the Tolpuddle Martyrs with WW1 Conscientious Objectors or claim English witches were burned. Park your tricky facts here.',
  examinerWarning:
    'May cause sudden urges to point out that English witches were hanged, not burned — and to ban "the internet" from Q2(b) forever.',
  examPaper: 'Paper 1: Thematic Study & Historic Environment',
  paperShort: 'Paper 1',
  optionShort: 'Option 10',
  examDuration: '1 hr 20 mins',
  examDurationLong: '1 Hour 20 Minutes (Paper 1 Thematic + Whitechapel)',
  ktCountLabel: '5',
  ktSpanLabel: 'KT 1–KT 5',
  eraLabel: 'c1000–present',
  titleStat3Big: '1 Mock',
  titleStat3Lbl: '+ Map, Lab & Key',
  roadmapTitle: '1,000-Year Big Picture & Paper 1 Map',
  roadmapSub:
    'Keep this roadmap open as you revise — Paper 1 rewards tracking shifts in crime, policing, and punishment strictly from c1000 to the present, alongside sharp archival skills on Whitechapel (c1870–c1900).',
  bigPictureTitle: 'Connecting the 5 Key Topics',
  bigPictureSub:
    'Use this page after finishing all 21 spreads to link Anglo-Saxon tithings, Tudor heresy, Peel’s Met, modern DNA policing, and late-Victorian Whitechapel into one clear 1,000-year story.',
  bigPictureThreadLabel: 'Big Thread Across c1000–present',
  bigPictureThreadPrompt:
    'How did Britain shift from local community justice and harsh public deterrence to professional science-led policing and non-custodial punishment?',
  whosWhoSub1: 'Medieval to 1834 Tolpuddle',
  whosWhoSub2: 'Policing, Reform & Whitechapel',
  whosWhoTitle1: 'Who’s Who: Medieval to Early Industrial (c1000–1834)',
  whosWhoTitle2: 'Key Figures: Policing, Reform, Modern & Whitechapel',
  whosWhoLead1:
    'Top-band Paper 1 essays pair named monarchs, church leaders, reformers, and case studies with exact dates. Cover the details beneath each name to test yourself.',
  whosWhoLead2:
    'Essential policing, prison-reform, modern, and Whitechapel figures for KT 3–KT 5 essays — plus the 15 anchor dates you should recall instantly.',
  anchorDatesHeading: '15 MUST-KNOW ANCHOR DATES · c1000–PRESENT',
  modelsCountLabel: '4',
  modelsTocLabel: '4 Grade 9 Worked Model Answers',
  modelsCoverLabel: '4 Annotated Models',
  practiceTitle: 'Unseen Paper 1 Mock (52m)',
  practiceShortTitle: 'Unseen Paper 1 + Whitechapel Map',
  practiceFullBlurb:
    'Whitechapel Map, Q2(b) Archive Matcher, 1,000-Year Matrix, 4 Models, Unseen 52m Paper 1 + 8 Writing Pages & QR.',
  backCoverLead:
    'Everything you need <b>for Edexcel Paper 1 (Option 10)</b> in one calm 98-page workbook &mdash; 21 blurt spreads, Whitechapel map, 120 quiz questions, unseen mock &amp; free audio.',
  backCoverDisclaimer:
    'Independent guide aligned to Pearson Edexcel GCSE (9&ndash;1) History Paper 1 (Option 10, 2026+); not endorsed by Pearson/Edexcel. Cover: Bow Street Office, Rowlandson &amp; Pugin (1808, Public Domain).',
  backCoverKts: [
    { id: 'KT 1', sub: 'Medieval<br>c1000–1500' },
    { id: 'KT 2', sub: 'Early Modern<br>c1500–1700' },
    { id: 'KT 3', sub: 'Industrial<br>c1700–1900' },
    { id: 'KT 4', sub: 'Modern<br>c1900–present' },
    { id: 'KT 5', sub: 'Whitechapel<br>c1870–1900' },
  ],
  coverUspBullet3: 'Unseen Paper 1 Mock, Whitechapel Map & Grade 9 Answers',
  howToUseTip3Prefix: 'Check Who’s Who, Whitechapel Map, Q2(b) Matcher, Quizzes & Unseen Mock:',
  howToUseMixTitle: 'Mix Across Eras',
  howToUseExamText:
    'a <b>Whitechapel Precinct Map</b>, <b>Q2(b) Archive Source Matcher</b>, 1,000-Year Change vs Continuity Matrix, Paper 1 exam technique, 4 Grade 9 worked models, a <b>full Unseen Practice Paper 1 (52 marks)</b> with 8 ruled writing pages, and a Night-Before 18-Fact Sheet.',
  howToUseLadderPreExam:
    'Jump between KT 1–KT 5 randomly to practise comparisons, causation, utility, and 16+4 SPaG essays.',
  backCoverQuizBlurb:
    'Tiered recall questions across KT 1–KT 5 plus a 20-question Mixed-Era Synoptic Challenge with a complete Answer Key at the back — ideal for solo checking or family quizzes.',
  copyrightProvenanceHtml:
    '<p><b>Specification Accuracy Notice:</b> Written strictly from Pearson Edexcel&rsquo;s <b>c1000</b> starting point (including Anglo-Saxon tithings, hue and cry, Wergild, and the 1066 Norman Conquest &mdash; zero OCR c1250 drift). English witchcraft sentences under the 1542, 1563, and 1604 Acts are accurately stated as <b>hanging</b>, never burning. Aligned to the June 2024+ mark scheme (3-aspect rule for Level 4; 4 SPaG marks on Q5/Q6 only).</p><p><b>Archival &amp; Cartographic Provenance:</b> Cover plate (<i>Bow Street Office</i>, 1808), Worked Models Source A (Gustave Dor&eacute;, <i>Wentworth Street</i>, 1872), Unseen Source A (<i>Punch</i>, 22 Sep 1888), and Unseen Source B (Metropolitan Police Notice, 30 Sep 1888, TNA MEPO 3/140) are 100% genuine Public Domain / expired Crown Copyright archives. The Whitechapel precinct schematic on page 52 is original HistoryStep IP (zero AI artwork).</p>',
  backInsideMockBullet:
    '<b>Full Printable Mock Papers &amp; Mark Schemes</b> &mdash; practise Paper 1 Option 10 under authentic 1 hr 20 min timing.',
  contentsBackmatterHtml: `
    <div><b>p. 48</b> &mdash; Connecting the 5 Key Topics</div>
    <div><b>p. 49</b> &mdash; My Re-Test List (25 Rows)</div>
    <div><b>pp. 50&ndash;51</b> &mdash; Who&rsquo;s Who &amp; 15 Anchor Dates</div>
    <div><b>pp. 52&ndash;53</b> &mdash; Whitechapel Map &amp; Q2(b) Matcher</div>
    <div><b>pp. 54&ndash;55</b> &mdash; 1,000-Year Matrix &amp; Trap Busters</div>
    <div><b>pp. 56&ndash;67</b> &mdash; 120 Quick-Fire Quiz Questions</div>
    <div><b>pp. 68&ndash;69</b> &mdash; Technique, Caps &amp; Glossary</div>
    <div><b>pp. 70&ndash;73</b> &mdash; 4 Grade 9 Worked Model Answers</div>
    <div><b>pp. 74&ndash;83</b> &mdash; Unseen Paper 1 + 8 Writing Pages</div>
    <div><b>pp. 84&ndash;89</b> &mdash; Paper 1 Answers &amp; Feedback QR</div>
    <div><b>pp. 90&ndash;91</b> &mdash; Countdown &amp; 18 Killer Facts Sheet</div>
    <div><b>pp. 92&ndash;98</b> &mdash; Quiz Answer Key &amp; Audio Hub</div>`,
  accentNavy: '#0f243e',
  accentGold: '#d9a441',
  accentCream: '#faf7f0',
  coverImage: '/images/crime_punishment/kt3_bow_street_public_office.jpg',
  coverCaption:
    'Bow Street Office, aquatint by T. Rowlandson & A. Pugin, Ackermann’s Microcosm of London (1808, Public Domain)',
  coverCreditFull:
    'Front cover plate: Hand-coloured aquatint "Bow Street Office" showing magistrates examining suspects at No. 4 Bow Street, from Ackermann’s Microcosm of London, Plate 11 (1808). Thomas Rowlandson (1756–1827) & Augustus Charles Pugin (1762–1832). British Library / Wikimedia Commons (Public Domain worldwide).',
  sourceAImage: '/images/crime_punishment/kt5_wentworth_street_whitechapel_dore.jpg',
  practiceSourceAImage: '/images/crime_punishment/kt5_punch_blind_mans_buff_1888.jpg',
  ktSummaries: [
    {
      id: 'KT 1',
      name: 'Medieval England, c1000–c1500',
      turningPoint:
        'Norman Conquest (1066) brought Forest Laws and Murdrum fines; Henry II centralised royal courts and assizes; Pope Innocent III ended Trial by Ordeal in 1215, driving jury trials.',
      continuity:
        'Community-led policing (tithings, hue and cry, unpaid parish constables) and heavy deterrence/retribution persisted alongside Church privileges such as Sanctuary and Benefit of Clergy.',
    },
    {
      id: 'KT 2',
      name: 'Early Modern England, c1500–c1700',
      turningPoint:
        'Tudor religious changes drove heresy and treason trials; Vagrancy & Witchcraft Acts (1542/1563/1604); Gunpowder Plot (1605); Matthew Hopkins (1645–47); transportation & early Bloody Code.',
      continuity:
        'Unpaid local law enforcement (town watchmen, constables), harsh public corporal/capital deterrence (witches hanged, not burned), and fear of wandering poor endured across 1500–1700.',
    },
    {
      id: 'KT 3',
      name: '18th & 19th Century, c1700–c1900',
      turningPoint:
        'Witchcraft decriminalised (1736); Bow Street Runners (1749); Peel’s Met Police (1829) & CID (1878); Tolpuddle Martyrs (1834); Pentonville (1842); end of Bloody Code, public hangings & transportation (1868).',
      continuity:
        'Property crime anxieties (poaching, smuggling, highway robbery), class bias in sentencing, and debates over whether prisons should punish or reform persisted throughout the era.',
    },
    {
      id: 'KT 4',
      name: 'Modern Britain, c1900–present',
      turningPoint:
        'New crimes (motor, drug, race, cyber, terrorism); radio cars, 999, computers & DNA profiling (1984); Neighbourhood Watch; Conscientious Objectors (WWI/II); Derek Bentley (1953) & 1965 abolition.',
      continuity:
        'Core crimes (theft, assault, smuggling) continued in updated forms, while public debates over prison overcrowding, deterrence, and rehabilitation stayed fiercely alive.',
    },
    {
      id: 'KT 5',
      name: 'Whitechapel, c1870–c1900',
      turningPoint:
        '1875 Artisans’ Dwellings Act & 1881 Peabody Estate; 1880s Irish & Jewish migration; H Division beat policing & CID detective work in 1888; Vigilance Committee; press frenzy & archival sources.',
      continuity:
        'Extreme overcrowding, rookeries, common lodging houses (233+), poverty, alcohol-fuelled disorder, and distrust of police persisted throughout late-Victorian Whitechapel.',
    },
  ],
  seriesOthers: [
    { title: 'Medicine Through Time, c1250–present', meta: 'Paper 1 · Option 11' },
    { title: 'Weimar & Nazi Germany, 1918–39', meta: 'Paper 3 · Option 31' },
    { title: 'Early Elizabethan England, 1558–88', meta: 'Paper 2 · Option B4' },
    { title: 'Superpower Relations & the Cold War, 1941–91', meta: 'Paper 2 · Option P4' },
    { title: 'Conflict in the Middle East, 1945–95', meta: 'Paper 2 · Option P5' },
    { title: 'The American West, c1835–c1895', meta: 'Paper 2 · Option P3' },
    { title: 'Anglo-Saxon & Norman England, c1060–88', meta: 'Paper 2 · Option B1' },
    { title: 'Migrants in Britain, c800–present', meta: 'Paper 1 · Option 13' },
  ],
  kdpKeywords: [
    'edexcel gcse history crime and punishment workbook',
    'gcse history whitechapel 1870 1900 revision book',
    'edexcel 1hi0 paper 1 option 10 blurt book',
    'crime and punishment c1000 present active recall',
    'gcse history grade 9 model answers spag essay',
    'year 10 year 11 edexcel history practice paper',
    'gcse crime and punishment quiz book 2026 2027',
  ],
};

// =========================================================================
// EXACT 98-PAGE EVEN MAP (STRICT L/R PARITY THROUGHOUT)
// =========================================================================

export function buildCrimePageMap(lessonCount) {
  // Expected lessonCount = 21 -> totalPages = 98
  const spreadStart = 6;
  const spreadEnd = 5 + lessonCount * 2; // 47 (R)
  const bigPicture = spreadEnd + 1; // 48 (L)
  const retest = spreadEnd + 2; // 49 (R)
  const whosWho1 = spreadEnd + 3; // 50 (L)
  const whosWho2 = spreadEnd + 4; // 51 (R)
  // 2 Bespoke Feature Spreads (4p: 52–55)
  const whitechapelMapPage = spreadEnd + 5; // 52 (L)
  const archiveMatcherPage = spreadEnd + 6; // 53 (R)
  const changeMatrixPage = spreadEnd + 7; // 54 (L)
  const trapBusterPage = spreadEnd + 8; // 55 (R)
  // 120 Quick-Fire Quiz Questions (12p: 56–67)
  const quizStart = spreadEnd + 9; // 56 (L)
  const quizEnd = quizStart + 11; // 67 (R)
  // Exam Tech + Caps/Glossary (2p: 68–69)
  const examTech = quizEnd + 1; // 68 (L)
  const capsGloss = quizEnd + 2; // 69 (R)
  // 4 Grade 9 Worked Models (4p: 70–73)
  const modelsStart = quizEnd + 3; // 70 (L)
  const modelsEnd = modelsStart + 3; // 73 (R)
  // Unseen Practice Paper 1 (facing spread 74–75)
  const practiceSecA = modelsEnd + 1; // 74 (L)
  const practiceSecB = modelsEnd + 2; // 75 (R)
  // 8 Ruled Timed Exam Writing Pages (52m Paper 1 rule: 76–83)
  const examWriteStart = practiceSecB + 1; // 76 (L)
  const examWriteEnd = examWriteStart + 7; // 83 (R)
  // 5 Unseen Grade 9 Answers (84–88) + Self-Mark QR (89)
  const practiceModelsStart = examWriteEnd + 1; // 84 (L)
  const practiceModelsEnd = practiceModelsStart + 4; // 88 (L)
  const selfMark = practiceModelsEnd + 1; // 89 (R)
  // 7-Day Exam Countdown & Night-Before 18 Killer Facts Sheet (90–91)
  const countdownPage = selfMark + 1; // 90 (L)
  const evidenceSheetPage = countdownPage + 1; // 91 (R)
  // Answer Key (6p: 92–97) + Back Inside (98)
  const quizAnsStart = evidenceSheetPage + 1; // 92 (L)
  const quizAnsEnd = quizAnsStart + 5; // 97 (R)
  const backInside = quizAnsEnd + 1; // 98 (L)

  return {
    lessonCount,
    spreadStart,
    spreadEnd,
    bigPicture,
    retest,
    whosWho1,
    whosWho2,
    whitechapelMapPage,
    archiveMatcherPage,
    changeMatrixPage,
    trapBusterPage,
    quizStart,
    quizEnd,
    examTech,
    capsGloss,
    modelsStart,
    modelsEnd,
    practiceSecA,
    practiceSecB,
    examWriteStart,
    examWriteEnd,
    practiceModelsStart,
    practiceModelsEnd,
    selfMark,
    countdownPage,
    evidenceSheetPage,
    quizAnsStart,
    quizAnsEnd,
    backInside,
    totalPages: backInside,
  };
}

// =========================================================================
// 120-QUESTION RETRIEVAL SELECTOR (6 × 20 = 120 UNIQUE QUESTIONS)
// =========================================================================

export function buildCrimeQuizSections(ROOT, selectLessonRetrievalQuestions, getQuizPip) {
  const unitData = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'data', 'crime_punishment.json'), 'utf8'),
  );
  const byId = new Map(unitData.lessons.map((l) => [l.id, l]));
  const usedQuestions = new Set();

  function pickFresh(lessonId, count, ktTag) {
    const lesson = byId.get(lessonId);
    if (!lesson) throw new Error(`Missing crime_punishment lesson: ${lessonId}`);
    const rawPool = Array.isArray(lesson.quiz) ? lesson.quiz : [];
    const clean = rawPool
      .map((x) => {
        const qt = String(x.question || x.q || '').trim();
        const at = Array.isArray(x.options) && typeof x.correct === 'number'
          ? String(x.options[x.correct] || '').trim()
          : String(x.answer || x.correctAnswer || x.a || '').trim();
        return { ...x, question: qt, answer: at };
      })
      .filter((x) => x.question && x.answer && !usedQuestions.has(x.question.toLowerCase()));

    const selected = selectLessonRetrievalQuestions(clean, Math.min(count, clean.length));
    const picked = [];
    for (const item of [...selected, ...clean]) {
      const key = item.question.toLowerCase();
      if (usedQuestions.has(key)) continue;
      usedQuestions.add(key);
      const q = item.question;
      const a = item.answer;
      const { pips, level } = getQuizPip(item, a);
      picked.push({ lessonId, ktTag, q, a, pips, level });
      if (picked.length >= count) break;
    }
    if (picked.length < count) {
      throw new Error(`Insufficient unique quiz Qs for ${lessonId}: got ${picked.length}/${count}`);
    }
    return picked;
  }

  let nextNum = 1;
  const groups = [
    { key: 'kt1', badge: 'KT 1', title: 'Medieval England, c1000–c1500', subtitle: 'Anglo-Saxon justice, Forest Laws, Henry II, Sanctuary & 1215 Ordeal', ids: ['lesson_1_1', 'lesson_1_2', 'lesson_1_3', 'lesson_1_4'] },
    { key: 'kt2', badge: 'KT 2', title: 'Early Modern England, c1500–c1700', subtitle: 'Heresy, treason, vagabondage, 1605 Plot & Matthew Hopkins (1645–47)', ids: ['lesson_2_1', 'lesson_2_2', 'lesson_2_3', 'lesson_2_4'] },
    { key: 'kt3', badge: 'KT 3', title: '18th & 19th Century, c1700–c1900', subtitle: 'Highwaymen, 1736 Act, Tolpuddle, Peel’s Met (1829) & Pentonville (1842)', ids: ['lesson_3_1', 'lesson_3_2', 'lesson_3_3', 'lesson_3_4'] },
    { key: 'kt4', badge: 'KT 4', title: 'Modern Britain, c1900–present', subtitle: 'New crimes, DNA (1984), COs, Derek Bentley (1953) & 1965 abolition', ids: ['lesson_4_1', 'lesson_4_2', 'lesson_4_3', 'lesson_4_4'] },
    { key: 'kt5', badge: 'KT 5', title: 'Whitechapel, c1870–c1900', subtitle: 'Rookeries, Peabody, workhouse, migration, H Division & 1888 sources', ids: ['lesson_5_1', 'lesson_5_2', 'lesson_5_3', 'lesson_5_4'] },
  ];

  const sections = groups.map((g, sIdx) => {
    const qs = g.ids.flatMap((id) => pickFresh(id, 5, g.badge.replace(/\s+/g, '')));
    const numbered = qs.map((item) => ({ ...item, num: nextNum++ }));
    return {
      key: g.key,
      badge: g.badge,
      title: g.title,
      subtitle: g.subtitle,
      sectionIndex: sIdx,
      questions: numbered,
      startNum: numbered[0].num,
      endNum: numbered[numbered.length - 1].num,
    };
  });

  // Section 6: Mixed-Era Synoptic Challenge (1 fresh unused Q from each of the 20 lessons)
  const synQs = groups.flatMap((g) =>
    g.ids.map((id) => pickFresh(id, 1, g.badge.replace(/\s+/g, ''))[0]),
  );
  const synNumbered = synQs.map((item) => ({ ...item, num: nextNum++ }));
  sections.push({
    key: 'synoptic',
    badge: 'SYNOPTIC',
    title: 'Mixed-Era Synoptic Challenge (KT 1–KT 5)',
    subtitle: 'All 4 Eras + Whitechapel scrambled together for exam readiness',
    sectionIndex: sections.length,
    questions: synNumbered,
    startNum: synNumbered[0].num,
    endNum: synNumbered[synNumbered.length - 1].num,
  });

  return sections;
}

// =========================================================================
// WHO'S WHO DOSSIER (18 CARDS) & 15 ANCHOR DATES (c1000–PRESENT)
// =========================================================================

export const CRIME_WHOS_WHO_P1 = [
  { name: 'King William I', role: 'Norman Monarch & Lawmaker', era: 'KT 1', dates: '1066–1087', detail: 'Imposed Forest Laws turning peasant hunting into royal crime, introduced the Murdrum fine on entire communities, and replaced Wergild compensation with royal fines.', examLink: 'Proves the Norman Conquest shifted justice from community peace to royal deterrence.' },
  { name: 'King Henry II', role: 'Founder of Royal Justice', era: 'KT 1', dates: '1154–1189', detail: 'Issued the Assize of Clarendon (1166), created travelling royal judges, standardised Common Law across England, and clashed with Thomas Becket over Church courts.', examLink: 'Key turning point in centralising law enforcement away from local feudal courts.' },
  { name: 'Pope Innocent III', role: 'Head of the Catholic Church', era: 'KT 1', dates: '1215', detail: 'At the Fourth Lateran Council (1215), banned Catholic priests from participating in Trial by Ordeal, destroying its claim to reveal God’s judgement.', examLink: 'Direct trigger for English courts expanding Trial by Jury in the 13th century.' },
  { name: 'Anne Askew', role: 'Protestant Reformer', era: 'KT 2', dates: 'c.1521–1546', detail: 'Arrested for heresy under Henry VIII’s religious shifts, racked in the Tower of London to implicate courtiers, and burned at Smithfield in July 1546.', examLink: 'Vivid Tudor proof of heresy as a mortal threat to monarch and Church unity.' },
  { name: 'Catesby & Guy Fawkes', role: 'Gunpowder Plotters', era: 'KT 2', dates: '1605–1606', detail: 'Led Catholic conspirators planting 36 barrels of gunpowder beneath Parliament to kill King James I; captured, tortured on the rack, and hanged, drawn, and quartered.', examLink: 'Prime case study of high treason and brutal public deterrence under the Stuarts.' },
  { name: 'King James I', role: 'Stuart Monarch & Author', era: 'KT 2', dates: '1603–1625', detail: 'Wrote Daemonologie (1597), passed the stricter 1604 Witchcraft Act making covenants with evil spirits capital felonies, and survived the 1605 Gunpowder Plot.', examLink: 'Links royal religious fear directly to rising treason and witchcraft prosecutions.' },
  { name: 'Matthew Hopkins', role: 'Self-Styled Witchfinder General', era: 'KT 2', dates: '1645–1647', detail: 'Exploited Civil War disruption in East Anglia, charging towns steep fees and using sleep deprivation, pricking, and swimming tests leading to around 100 hangings.', examLink: 'Always state English convicted witches were hanged — NEVER burned at the stake.' },
  { name: 'Elizabeth Clarke', role: 'First Accused by Hopkins', era: 'KT 2', dates: '1645', detail: 'Elderly, impoverished, one-legged Manningtree widow interrogated without sleep in March 1645 until she named neighbours and familiars; hanged at Chelmsford.', examLink: 'Shows how gender, poverty, and wartime superstition drove peak witch-hunts.' },
  { name: 'Dick Turpin', role: 'Poacher & Highwayman', era: 'KT 3', dates: '1705–1739', detail: 'Started as an Essex poacher and Gregory Gang burglar before robbing stagecoaches on turnpike roads; captured over horse theft in York and hanged in 1739.', examLink: 'Illustrates why highway robbery surged in the 1700s before turnpike patrols curbed it.' },
  { name: 'Tolpuddle Martyrs', role: 'Dorset Farm Labourers', era: 'KT 3', dates: '1834–1836', detail: 'George Loveless and five labourers formed a friendly society over wage cuts, prosecuted under a 1797 secret-oaths act, transported to Australia, then pardoned after mass protests.', examLink: 'Never confuse with WW1 Conscientious Objectors — Tolpuddle = trade union rights!' },
];

export const CRIME_WHOS_WHO_P2 = [
  { name: 'Henry & Sir John Fielding', role: 'Bow Street Magistrates', era: 'KT 3', dates: '1749–1780', detail: 'Turned No. 4 Bow Street into Britain’s first detective hub: recruited thief-takers (Bow Street Runners), published the Hue and Cry newspaper, and added Horse Patrols.', examLink: 'Vital bridge from unpaid parish constables to Peel’s 1829 Metropolitan Police.' },
  { name: 'John Howard', role: 'Prison Reformer', era: 'KT 3', dates: '1773–1790', detail: 'Bedfordshire High Sheriff who inspected filthy, fee-charging gaols and published The State of the Prisons (1777), influencing the 1774 Gaol Act.', examLink: 'Proves individual campaigning began challenging prison neglect before the 1840s.' },
  { name: 'Elizabeth Fry', role: 'Quaker Prison Reformer', era: 'KT 3', dates: '1813–1845', detail: 'Visited brutal women’s wards at Newgate, founded sewing/reading classes and trained female warders, and advised Parliament for the 1823 Gaols Act.', examLink: 'Core rehabilitation evidence in 19th-century prison-reform 16-mark essays.' },
  { name: 'Sir Robert Peel', role: 'Home Secretary', era: 'KT 3', dates: '1822–1829', detail: 'Slashed over 100 Bloody Code capital crimes, passed the 1823 Gaols Act, and founded the unarmed uniformed Metropolitan Police Force in September 1829.', examLink: 'Flagship case study for penal reform AND preventative policing (stop at 1850!).' },
  { name: 'Conscientious Objectors', role: 'Wartime Pacifist Dissenters', era: 'KT 4', dates: '1916–1945', detail: 'Faced military tribunals under conscription: WWI absolutists endured harsh prison/hard labour and white-feather hostility; WWII saw wider alternative service roles.', examLink: 'Shows changing government and public attitudes to individual conscience in wartime.' },
  { name: 'Derek Bentley', role: 'Controversial 1953 Execution', era: 'KT 4', dates: '1952–1953', detail: '19-year-old with learning difficulties hanged for PC Sidney Miles’s murder under joint enterprise though Christopher Craig fired the shot; pardoned in 1998.', examLink: 'Alongside Evans (1950) & Ellis (1955), undermined public support before 1965 abolition.' },
  { name: 'Sir Alec Jeffreys', role: 'Forensic Geneticist', era: 'KT 4', dates: '1984', detail: 'Discovered forensic DNA fingerprinting at Leicester University in 1984, first convicting Colin Pitchfork (1988) and exonerating an innocent suspect.', examLink: 'Killer named evidence for modern policing science and technology essays.' },
  { name: 'Warren & Abberline', role: 'Met Commissioner vs Detective', era: 'KT 5', dates: '1888', detail: 'Sir Charles Warren oversaw London’s Met and controversially wiped the Goulston St graffiti; Inspector Frederick Abberline led H Division’s house-to-house Ripper enquiry.', examLink: 'Anchors Whitechapel leadership tensions, Met–City rivalry, and detective limits.' },
];

export const CRIME_ANCHOR_DATES = [
  ['1066', 'Norman Conquest & Forest Laws'],
  ['1166', 'Henry II Assize of Clarendon'],
  ['1215', 'Trial by Ordeal ended'],
  ['1547', 'Harsh Vagrancy Act'],
  ['1605', 'Gunpowder Plot & treason'],
  ['1645–47', 'Hopkins East Anglia hunts'],
  ['1736', 'Witchcraft decriminalised'],
  ['1749', 'Bow Street Runners founded'],
  ['1829', 'Peel’s Metropolitan Police'],
  ['1834', 'Tolpuddle Martyrs transported'],
  ['1842', 'Pentonville Separate System'],
  ['1868', 'Transportation & public hangings end'],
  ['1878', 'Scotland Yard CID founded'],
  ['1953 / 65', 'Bentley hanged / Death penalty abolished'],
  ['1984', 'Jeffreys discovers DNA profiling'],
];

// =========================================================================
// ROADMAP (p. 5) & BIG PICTURE (p. 48)
// =========================================================================

export function renderCrimeRoadmapPage({ meta, totalPages }) {
  const eras = [
    ['KT 1 · MEDIEVAL (c1000–c1500)', 'pp. 6–13', 'Anglo-Saxon tithings, hue & cry & Wergild → Norman Forest Laws & Murdrum → Henry II’s royal judges → Church Sanctuary, Benefit of Clergy & end of Ordeal (1215).'],
    ['KT 2 · EARLY MODERN (c1500–c1700)', 'pp. 14–21', 'Heresy & treason spikes → vagabondage & Bridewells → Gunpowder Plot (1605), transportation & early Bloody Code → Matthew Hopkins (1645–47, hanged!).'],
    ['KT 3 · 18TH & 19TH C. (c1700–c1900)', 'pp. 22–29', 'Highway robbery, smuggling & poaching → 1736 Witchcraft Act & Tolpuddle (1834) → Fieldings, Peel’s Met (1829) & CID (1878) → Fry, Howard & Pentonville (1842).'],
    ['KT 4 · MODERN (c1900–present)', 'pp. 30–37', 'Motor, drug, race & cybercrime → radio cars, 999, Neighbourhood Watch & DNA (1984) → Conscientious Objectors, open prisons & Derek Bentley → 1965 abolition.'],
    ['KT 5 · WHITECHAPEL (c1870–c1900)', 'pp. 38–47', 'Rookeries, Peabody Estate & workhouse → Irish/Jewish migration & lodging houses → H Division beats & Warren → 1888 detective limits & archival Q2(b) sources.'],
  ];

  return `
  <section class="page recto info-page cp-roadmap" data-page="5" data-kind="roadmap">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; ${esc(meta.roadmapTitle)}</div>
      <div class="mini-right">${esc(meta.optionShort)} &middot; ${esc(meta.specCode)}</div>
    </header>
    <div class="htu-head" style="margin-bottom:2.2mm;">
      <h1>${esc(meta.roadmapTitle)}</h1>
      <p>${esc(meta.roadmapSub)}</p>
    </div>

    <div class="rm-list">
      ${eras
        .map(
          ([lbl, pgs, body]) => `
        <div class="rm-row">
          <div class="rm-row-top"><b>${esc(lbl)}</b><span>${esc(pgs)}</span></div>
          <p>${esc(body)}</p>
        </div>`,
        )
        .join('')}
    </div>

    <div class="rm-two-col">
      <div class="rm-box">
        <div class="rm-bh">PAPER 1 AT A GLANCE (1 HR 20 MINS &middot; 52M)</div>
        <div class="rm-item"><b>Sec A (16m &middot; 25m):</b> Whitechapel &mdash; Q1(a) [2] + Q1(b) [2] + Q2(a) Utility [8] + Q2(b) Follow-Up [4].</div>
        <div class="rm-item"><b>Sec B (36m &middot; 55m):</b> Thematic &mdash; Q3 Comp [4] + Q4 Why [12] + Q5 <i>or</i> Q6 [16+4 SPaG].</div>
      </div>
      <div class="rm-box">
        <div class="rm-bh">THE 4 BIG THEMATIC THREADS TO TRACK</div>
        <div class="rm-item"><b>1. Crime:</b> Person, property &amp; authority (incl. &ldquo;social&rdquo; crimes).</div>
        <div class="rm-item"><b>2. Law Enforcement:</b> Community &rarr; professional &rarr; science-led.</div>
        <div class="rm-item"><b>3. Punishment:</b> Deterrence &amp; retribution &rarr; reform &amp; non-custodial.</div>
        <div class="rm-item"><b>4. Drivers:</b> Church, rulers, wealth, attitudes &amp; technology.</div>
      </div>
    </div>

    <div class="ex-check-strip" style="margin-top:auto;">
      <b>ZERO BOARD BLEED:</b> Edexcel starts at <b>c1000</b> (Anglo-Saxons &amp; Normans included — <i>not</i> OCR’s c1250!). Keep Whitechapel facts inside <b>Section A</b> unless explicitly asked for a local Victorian example.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; First Blurt Spread starts over the page on p. 6</span>
      <span>Page 5 of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCrimeBigPicturePage({ meta, pageNo, totalPages }) {
  return `
  <section class="page verso info-page bp-page" data-page="${pageNo}" data-kind="big-picture">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Synoptic Big Picture</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>
    <div class="htu-head" style="margin-bottom:2.8mm;">
      <h1>${esc(meta.bigPictureTitle)}</h1>
      <p>${esc(meta.bigPictureSub)}</p>
    </div>

    <div class="bp-thread-box">
      <div class="bp-tb-lbl">${esc(meta.bigPictureThreadLabel)}</div>
      <p>${esc(meta.bigPictureThreadPrompt)}</p>
    </div>

    <div class="bp-kt-stack">
      ${meta.ktSummaries
        .map(
          (k) => `
        <div class="bp-kt-card">
          <div class="bp-kt-h"><b>${esc(k.id)}</b><span>${esc(k.name)}</span></div>
          <div class="bp-kt-grid">
            <div><span class="bp-tag">KEY TURNING POINTS</span><p>${esc(k.turningPoint)}</p></div>
            <div><span class="bp-tag">CONTINUITY ACROSS ERA</span><p>${esc(k.continuity)}</p></div>
          </div>
        </div>`,
        )
        .join('')}
    </div>

    <div class="ex-check-strip" style="margin-top:auto;">
      <b>QUICK SYNOPTIC TEST:</b> Name <b>one turning point</b> and <b>one continuity</b> for <i>Law Enforcement</i> between 1066 and 1984 before flipping to the Whitechapel Map on p. 52!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Next: My Re-Test List on p. ${pageNo + 1} &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// FEATURE SPREAD 1 (pp. 52–53): WHITECHAPEL MAP & Q2(b) ARCHIVE MATCHER
// =========================================================================

export function renderCrimeWhitechapelMapPage({ meta, pageNo, totalPages }) {
  const stats = [
    ['30,000+', 'Population crammed inside Whitechapel by 1881 — extreme overcrowding and rookery courts.'],
    ['233 houses', 'Common lodging houses (~8,500 beds) charging 4d/night for transient tenants on false names.'],
    ['1875 & 1881', 'Artisans’ Dwellings Act cleared slums; Peabody Estate (1881) opened 286 flats at 3s–6s rent.'],
    ['575 officers', 'Met Police H Division (Leman St) — only ~18–20 constables patrolling all streets per shift.'],
    ['62 brothels', '~1,200 sex workers, heavy gin/pub culture, protection rackets & rival gangs like Bessarabian Tigers.'],
    ['1888 Press', 'Sensational reporting (Star, Illustrated Police News) & Vigilance Committee (Lusk) added chaos.'],
  ];

  return `
  <section class="page verso info-page cp-feat-page" data-page="${pageNo}" data-kind="whitechapel-map">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Whitechapel Historic Environment Map</div>
      <div class="mini-right">c1870&ndash;c1900 &middot; Section A Visual Anchor</div>
    </header>
    <div class="htu-head" style="margin-bottom:2mm;">
      <h1>Whitechapel Precinct Schematic (c1888)</h1>
      <p>Learn the layout behind H Division’s policing nightmare: dark courts, transient lodging houses, immigrant streets, and the jurisdictional border with the City of London Police.</p>
    </div>

    <div class="cp-map-frame">
      <svg viewBox="0 0 680 390" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic map of Whitechapel c1888">
        <rect x="0" y="0" width="680" height="390" fill="#faf9f6"/>
        <!-- City of London jurisdiction strip (West) -->
        <g opacity="1">
          <rect x="0" y="0" width="142" height="390" fill="#e8e5de"/>
          <line x1="142" y1="0" x2="142" y2="390" stroke="#0f243e" stroke-width="2.6" stroke-dasharray="7,5"/>
          <text x="70" y="34" font-size="11" font-weight="800" fill="#0f243e" text-anchor="middle">CITY OF</text>
          <text x="70" y="48" font-size="11" font-weight="800" fill="#0f243e" text-anchor="middle">LONDON</text>
          <text x="70" y="64" font-size="8.5" fill="#444" text-anchor="middle">(Separate Police Force)</text>
        </g>

        <!-- Rookeries shaded zone -->
        <g opacity="1">
          <rect x="215" y="102" width="155" height="92" fill="#d9d5cc" stroke="#111" stroke-width="1.2" stroke-dasharray="3,2"/>
          <text x="292" y="138" font-size="9.5" font-weight="800" fill="#111" text-anchor="middle">ROOKERIES</text>
          <text x="292" y="152" font-size="8.2" fill="#222" text-anchor="middle">Flower &amp; Dean St</text>
          <text x="292" y="164" font-size="8.2" fill="#222" text-anchor="middle">Dorset St &middot; Thrawl St</text>
          <text x="292" y="177" font-size="7.4" font-style="italic" fill="#333" text-anchor="middle">(233+ lodging houses nearby)</text>
        </g>

        <!-- Main Roads -->
        <g opacity="1" stroke="#111" fill="none">
          <!-- Whitechapel Rd / High St -->
          <line x1="142" y1="226" x2="680" y2="178" stroke-width="7" stroke="#c8c4bc"/>
          <line x1="142" y1="226" x2="680" y2="178" stroke-width="1.1"/>
          <!-- Commercial Street N-S -->
          <line x1="210" y1="0" x2="195" y2="295" stroke-width="5.5" stroke="#c8c4bc"/>
          <line x1="210" y1="0" x2="195" y2="295" stroke-width="1"/>
          <!-- Brick Lane N-S -->
          <line x1="382" y1="0" x2="375" y2="205" stroke-width="4.5" stroke="#d0ccc4"/>
          <line x1="382" y1="0" x2="375" y2="205" stroke-width="0.9"/>
          <!-- Commercial Road SE -->
          <line x1="195" y1="222" x2="680" y2="318" stroke-width="5.5" stroke="#c8c4bc"/>
          <line x1="195" y1="222" x2="680" y2="318" stroke-width="1"/>
          <!-- Leman St S -->
          <line x1="242" y1="220" x2="225" y2="390" stroke-width="4" stroke="#d4d0c8"/>
        </g>

        <!-- Road Labels -->
        <g opacity="1" font-family="sans-serif" font-weight="700" fill="#111" font-size="8.2">
          <text x="505" y="186" transform="rotate(-5 505 186)" text-anchor="middle">WHITECHAPEL ROAD</text>
          <text x="184" y="96" transform="rotate(-87 184 96)" text-anchor="middle">COMMERCIAL ST</text>
          <text x="394" y="94" transform="rotate(-88 394 94)" text-anchor="middle">BRICK LANE (Jewish tailors)</text>
          <text x="488" y="302" transform="rotate(11 488 302)" text-anchor="middle">COMMERCIAL ROAD</text>
        </g>

        <!-- Landmark Pins (zero overlap!) -->
        <g opacity="1" font-family="sans-serif">
          <!-- Mitre Square (City side!) -->
          <circle cx="116" cy="238" r="7" fill="#0f243e"/>
          <text x="116" y="241" font-size="8" font-weight="800" fill="#fff" text-anchor="middle">M</text>
          <rect x="12" y="250" width="122" height="32" rx="3" fill="#fff" stroke="#0f243e" stroke-width="1"/>
          <text x="73" y="263" font-size="8" font-weight="800" fill="#0f243e" text-anchor="middle">Mitre Square (30 Sep)</text>
          <text x="73" y="275" font-size="7.2" fill="#333" text-anchor="middle">City Force — border clash!</text>

          <!-- Peabody Estate -->
          <rect x="262" y="232" width="142" height="34" rx="3" fill="#fff" stroke="#111" stroke-width="1.2"/>
          <text x="333" y="245" font-size="8.2" font-weight="800" fill="#111" text-anchor="middle">1. Peabody Estate (1881)</text>
          <text x="333" y="257" font-size="7.2" fill="#333" text-anchor="middle">286 model flats · 3s–6s rent</text>

          <!-- Whitechapel Workhouse -->
          <rect x="498" y="96" width="164" height="38" rx="3" fill="#fff" stroke="#111" stroke-width="1.2"/>
          <text x="580" y="110" font-size="8.2" font-weight="800" fill="#111" text-anchor="middle">2. Whitechapel Workhouse</text>
          <text x="580" y="122" font-size="7.2" fill="#333" text-anchor="middle">Baker’s Row / South Grove</text>
          <text x="580" y="131" font-size="6.9" fill="#444" text-anchor="middle">Casual Ward · harsh deterrent</text>

          <!-- H Division HQ Leman St -->
          <rect x="242" y="302" width="150" height="38" rx="3" fill="#0f243e"/>
          <text x="317" y="317" font-size="8.3" font-weight="800" fill="#fff" text-anchor="middle">3. H Division HQ (Leman St)</text>
          <text x="317" y="330" font-size="7.2" fill="#f5e6c8" text-anchor="middle">575 officers · Abberline’s base</text>

          <!-- Berner Street / Socialist & Jewish Clubs -->
          <rect x="462" y="318" width="186" height="34" rx="3" fill="#fff" stroke="#111" stroke-width="1.2"/>
          <text x="555" y="331" font-size="8" font-weight="800" fill="#111" text-anchor="middle">4. Berner St &amp; Docks Zone</text>
          <text x="555" y="343" font-size="7.2" fill="#333" text-anchor="middle">Radical clubs · Irish dockers</text>

          <!-- Spitalfields Market / Tenements -->
          <rect x="228" y="24" width="138" height="32" rx="3" fill="#fff" stroke="#111" stroke-width="1.1"/>
          <text x="297" y="37" font-size="8" font-weight="800" fill="#111" text-anchor="middle">5. Spitalfields &amp; Alley Maze</text>
          <text x="297" y="49" font-size="7.1" fill="#333" text-anchor="middle">Dim gas lamps · narrow escapes</text>

          <!-- Goulston St / Graffiti -->
          <rect x="148" y="276" width="84" height="30" rx="2" fill="#f2efe8" stroke="#111" stroke-width="0.9"/>
          <text x="190" y="289" font-size="7.2" font-weight="800" fill="#111" text-anchor="middle">Goulston St</text>
          <text x="190" y="300" font-size="6.7" fill="#333" text-anchor="middle">Warren wiped chalk</text>
        </g>

        <!-- Compass & Legend -->
        <g opacity="1" font-family="sans-serif">
          <text x="646" y="28" font-size="10" font-weight="800" fill="#0f243e" text-anchor="middle">N</text>
          <polygon points="646,32 641,46 646,43 651,46" fill="#0f243e"/>
          <rect x="12" y="340" width="194" height="38" rx="2" fill="#fff" stroke="#111" stroke-width="0.9"/>
          <text x="20" y="354" font-size="7.4" font-weight="800" fill="#111">KEY (NOT TO SCALE — SCHEMATIC)</text>
          <line x1="20" y1="366" x2="42" y2="366" stroke="#0f243e" stroke-width="2.2" stroke-dasharray="5,3"/>
          <text x="48" y="369" font-size="7.2" fill="#222">Met Police / City Police boundary</text>
        </g>
      </svg>
    </div>

    <div class="cp-stats-grid">
      ${stats
        .map(
          ([k, v]) => `
        <div class="cp-stat-card"><b>${esc(k)}</b><span>${esc(v)}</span></div>`,
        )
        .join('')}
    </div>

    <div class="rm-box cp-q1-hooks">
      <div class="rm-bh">4 HIGH-YIELD SECTION A FACT CLUSTERS (KEEP THESE STRAIGHT FOR Q1 &amp; Q2)</div>
      <div class="cp-hooks-grid">
        <div><b>1. Environment &amp; Housing:</b> Flower &amp; Dean St and Dorset St rookeries; 1875 Artisans&rsquo; Dwellings Act cleared slums; 1881 Peabody Estate (286 flats, 3s&ndash;6s rent excluded poorest); Whitechapel Workhouse (casual ward, oakum, family separation).</div>
        <div><b>2. People &amp; Migration:</b> Irish dockers (Fenian fears); 1880s Eastern European Jewish refugees fleeing pogroms (tailoring workshops off Brick Lane, Yiddish press, antisemitic scapegoating); socialist clubs (Berner Street, <i>Arbeter Fraint</i>).</div>
        <div><b>3. H Division &amp; Beat Limits:</b> Leman Street HQ (575 officers, barely 20 on duty per shift); dim gas lamps &amp; alley maze; beat constables distrusted by locals; City of London border clash at Mitre Square (30 September 1888).</div>
        <div><b>4. 1888 Detective Methods &amp; Press:</b> Inspector Abberline&rsquo;s house-to-house checks, witness interviews &amp; handbills; bloodhounds &amp; early post-mortems; Vigilance Committee (George Lusk); press panic (<i>Star</i>, <i>Illustrated Police News</i>, hoax letters).</div>
      </div>
    </div>

    <div class="ex-check-strip" style="margin-top:auto;">
      <b>Q1 EXAM PAYOFF:</b> Mentioning <b>named streets or records</b> (<i>Flower &amp; Dean St, Leman St, Peabody 1881, Mitre Square border</i>) turns vague Victorian answers into instant <b>2/2</b> marks.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Original Schematic Cartography &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCrimeArchiveMatcherPage({ meta, pageNo, totalPages }) {
  const rows = [
    ['Slum housing, rent & overcrowding', '1881 / 1891 Census returns & Peabody Trust Estate records', 'Exact numbers of people per room, occupations, rents & model-flat eligibility.'],
    ['Poverty levels street by street', 'Charles Booth’s Descriptive Map & survey notebooks (1886–89)', 'Colour-coded class bands (35.7% in poverty) & interviews with School Board visitors.'],
    ['Workhouse & casual-ward life', 'Whitechapel Union Workhouse admission & discharge registers', 'Daily inmate numbers, ages, family separations & harsh diet/workhouse rules.'],
    ['Transient tenants & lodging houses', 'Met Police Common Lodging House inspection registers', 'Licensed bed counts, overcrowding breaches & nightly turn-over on 4d beds.'],
    ['1888 Ripper enquiries & beats', 'H Division police occurrence books / TNA MEPO 3 files', 'Nightly constable patrols, witness interviews, handbills & investigative orders.'],
    ['Victims, injuries & causes of death', 'Coroners’ inquest reports (e.g. Wynne Baxter, 1888)', 'Sworn witness testimony, post-mortem medical details & police procedure checks.'],
    ['Everyday crime & court sentencing', 'Old Bailey Proceedings & Quarter Sessions trial records', 'Exact charges (theft, violence, fraud), witness statements & actual verdicts.'],
    ['Local tension & public fear', 'East London Observer & The Jewish Chronicle (1888)', 'Contemporary press reactions, antisemitic rumours & Vigilance Committee letters.'],
  ];

  return `
  <section class="page recto info-page cp-feat-page" data-page="${pageNo}" data-kind="archive-matcher">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Q2(b) Official Archival Source Matcher</div>
      <div class="mini-right">Whitechapel Enquiry Toolkit (4 Marks)</div>
    </header>
    <div class="htu-head" style="margin-bottom:2.2mm;">
      <h1>Official Whitechapel Q2(b) Source Matcher</h1>
      <p>Edexcel’s <b>4-mark follow-up question</b> awards <b>zero marks</b> for vague guesses like &ldquo;a diary&rdquo;, &ldquo;police records&rdquo;, or &ldquo;the internet&rdquo;. Memorise the exact local and national archives below.</p>
    </div>

    <table class="cme-ref-tbl cp-arch-tbl">
      <thead>
        <tr>
          <th style="width:28%;">If the Enquiry Asks About&hellip;</th>
          <th style="width:34%;">Name THIS Exact Archive (Row 3)</th>
          <th style="width:38%;">How It Helps Answer Row 2 (Row 4)</th>
        </tr>
      </thead>
      <tbody>
        ${rows
          .map(
            ([q, arch, how]) =>
              `<tr><td><b>${esc(q)}</b></td><td><b>${esc(arch)}</b></td><td>${esc(how)}</td></tr>`,
          )
          .join('')}
      </tbody>
    </table>

    <div class="cp-ban-strip">
      <div class="cp-ban-h">ZERO-MARK BANNED ANSWERS ON Q2(b) ROW 3 &mdash; NEVER WRITE THESE!</div>
      <p><s>&ldquo;The internet / Google&rdquo;</s> &middot; <s>&ldquo;A history textbook&rdquo;</s> &middot; <s>&ldquo;A Wikipedia page&rdquo;</s> &middot; <s>&ldquo;A diary from 1888&rdquo;</s> &middot; <s>&ldquo;Old newspapers&rdquo;</s> <i>(always name the paper, e.g. East London Observer!)</i> &middot; <s>&ldquo;Police records&rdquo;</s> <i>(write H Division occurrence books / MEPO 3!)</i></p>
    </div>

    <div class="rm-box" style="margin-top:3mm;">
      <div class="rm-bh">THE 4-ROW CHAIN RULE (CHECK EVERY ROW MATCHES THE NEXT)</div>
      <div class="cp-chain-grid">
        <div><b>1. Detail</b><br>Short exact quote from inside Source B (never the caption!).</div>
        <div><b>2. Question</b><br>One sharp question about the <i>prompt topic</i> — no yes/no!</div>
        <div><b>3. Source</b><br>One named contemporary record from the table above.</div>
        <div><b>4. How it helps</b><br>Explain <i>what exact facts</i> inside that record answer Row 2.</div>
      </div>
    </div>

    <div class="ex-check-strip" style="margin-top:auto;">
      <b>NATIONAL VS LOCAL:</b> Use <b>Census / Booth / Workhouse / Lodging registers</b> for living conditions; <b>H Division / MEPO 3 / Coroners / Old Bailey</b> for crime, trials &amp; 1888 policing!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Whitechapel Q2(b) Archive Toolkit &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// FEATURE SPREAD 2 (pp. 54–55): 1,000-YEAR MATRIX & 6 TRAP BUSTERS
// =========================================================================

export function renderCrimeChangeMatrixPage({ meta, pageNo, totalPages }) {
  const eras = [
    [
      'Medieval\nc1000–c1500',
      'Petty theft, assault; poaching after 1066 Forest Laws (“social” crime); treason against king.',
      'Tithings, hue & cry, unpaid parish constables, Trial by Ordeal (ended 1215) → jury trials; Henry II royal courts.',
      'Wergild (replaced by Murdrum fine 1066), stocks, mutilation, hanging; Church Sanctuary & Benefit of Clergy.',
      'Norman royal control & Church power — community responsibility persisted all era.',
    ],
    [
      'Early Modern\nc1500–c1700',
      'Heresy & treason surged (Reformation, 1605 Plot); new crimes: vagabondage & witchcraft (1542/63/1604).',
      'Town watchmen & constables continued; Matthew Hopkins witch-hunts (1645–47); end of Sanctuary.',
      'Burning for heresy, hanging for witchcraft (NOT burning!), early Bloody Code & first transportation to America.',
      'Religious turmoil, population boom & Civil War fear — unpaid locals still enforced law.',
    ],
    [
      'Industrial\nc1700–c1900',
      'Highway robbery, smuggling & poaching peaked; witchcraft ended (1736); Tolpuddle Martyrs (1834).',
      'Bow Street Runners (1749) → Peel’s Met Police (1829) → 1856 compulsory forces → Scotland Yard CID (1878).',
      'Transportation to Australia (ended 1868); Bloody Code & public hangings ended (1868); Fry/Howard; Pentonville (1842).',
      'Industrial cities, enlightenment & reform ideas — big shift from deterrence to reform/prevention.',
    ],
    [
      'Modern\nc1900–present',
      'New tech crimes: motor offences, cybercrime, drug smuggling, race crimes & terrorism; older thefts evolved.',
      'Specialised squads, radio cars, 999 (1937), CCTV, computers, DNA profiling (1984) & Neighbourhood Watch.',
      'Conscientious Objectors (WWI/II); Derek Bentley (1953) → 1965 abolition; open prisons, borstals & tagging.',
      'Science, human rights & changing attitudes — prison overcrowding drives non-custodial options.',
    ],
  ];

  return `
  <section class="page verso info-page cp-feat-page" data-page="${pageNo}" data-kind="change-matrix">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; 1,000-Year Change vs Continuity Matrix</div>
      <div class="mini-right">c1000&ndash;present &middot; Section B Essay Planner</div>
    </header>
    <div class="htu-head" style="margin-bottom:2.2mm;">
      <h1>1,000-Year Crime, Policing &amp; Punishment Matrix</h1>
      <p>Use this single view to answer <b>Q3 (4m similarity/difference)</b>, <b>Q4 (12m causation)</b>, and <b>Q5/Q6 (16+4 SPaG)</b> without mixing up centuries or eras.</p>
    </div>

    <table class="cme-ref-tbl cp-matrix-tbl">
      <thead>
        <tr>
          <th style="width:14%;">Era</th>
          <th style="width:21%;">Crimes &amp; Definitions</th>
          <th style="width:23%;">Law Enforcement</th>
          <th style="width:23%;">Punishments</th>
          <th style="width:19%;">Key Driver &amp; Continuity</th>
        </tr>
      </thead>
      <tbody>
        ${eras
          .map(
            ([era, cr, le, pu, dr]) =>
              `<tr><td><b>${esc(era).replace('\n', '<br>')}</b></td><td>${esc(cr)}</td><td>${esc(le)}</td><td>${esc(pu)}</td><td>${esc(dr)}</td></tr>`,
          )
          .join('')}
      </tbody>
    </table>

    <div class="rm-two-col" style="margin-top:3.5mm;">
      <div class="rm-box">
        <div class="rm-bh">4 READY-MADE Q3 SIMILARITIES &amp; DIFFERENCES</div>
        <div class="rm-item"><b>Similarity:</b> Poaching in Medieval (1066 Forest Laws) vs Industrial (1723 Black Act) &mdash; both &ldquo;social crimes&rdquo;.</div>
        <div class="rm-item"><b>Similarity:</b> Local watch (Medieval hue &amp; cry) vs Modern (Neighbourhood Watch, 1982).</div>
        <div class="rm-item"><b>Difference:</b> Medieval punishments (public hanging/retribution) vs Modern (non-custodial/reform, 1965 abolition).</div>
        <div class="rm-item"><b>Difference:</b> Early Modern law enforcement (unpaid watchmen) vs Modern (salaried, DNA-equipped CID).</div>
      </div>
      <div class="rm-box">
        <div class="rm-bh">HOW TO USE &ldquo;KEY DRIVERS&rdquo; IN Q5 / Q6 ESSAYS</div>
        <div class="rm-item"><b>Attitudes in society:</b> Ended witchcraft (1736), ended public hangings (1868), abolished death penalty (1965).</div>
        <div class="rm-item"><b>Role of Government:</b> Forest Laws, Reformation Acts, 1829 Met Police, 1856 Police Act, 1865 Prisons Act.</div>
        <div class="rm-item"><b>Individuals:</b> Henry II, Hopkins, Fieldings, Howard, Fry, Peel, Sir Alec Jeffreys (1984).</div>
        <div class="rm-item"><b>Science &amp; Tech:</b> Printing press, railways, telegraph (1878), radio/999, CCTV, DNA &amp; computers.</div>
      </div>
    </div>

    <div class="ex-check-strip" style="margin-top:auto;">
      <b>CENTURY CHECK:</b> 16th C = <b>1500–1599</b> &middot; 17th C = <b>1600–1699</b> &middot; 18th C = <b>1700–1799</b> &middot; 19th C = <b>1800–1899</b> &middot; 20th C = <b>1900–1999</b>. Never lose an AO1 mark to a century slip!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Section B Thematic Reference &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCrimeTrapBusterPage({ meta, pageNo, totalPages }) {
  const busters = [
    ['1. Tolpuddle Martyrs (1834) vs Conscientious Objectors', 'Tolpuddle = Dorset farm labourers punished under a secret-oaths law for forming an early trade union (transported to Australia, pardoned 1836). COs = pacifists refusing military conscription in WWI & WWII (tribunals/prison — NEVER transported!).'],
    ['2. Separate System (1842) vs Silent System (1865)', 'Pentonville’s Separate System isolated inmates 23 hrs/day in solo cells for religious reflection & moral reform (causing mental breakdown). The 1865 Silent System forced hard, pointless labour (treadwheel, crank) and silence purely to deter!'],
    ['3. English Witches: HANGED, Never Burned!', 'Under English common law (1542, 1563 & 1604 Witchcraft Acts), witchcraft was a secular felony punished by HANGING (e.g. Matthew Hopkins’s victims). Burning at the stake was reserved for heresy & petty treason (and Scotland, NOT England!).'],
    ['4. Edexcel c1000 Start vs OCR c1250 Bleed', 'Edexcel Paper 1 Option 10 starts at c1000 — you MUST know Anglo-Saxon tithings, hue & cry, Wergild, and the 1066 Norman Forest Laws & Murdrum fine. Never skip pre-1250 medieval justice!'],
    ['5. Early 1800s Peel (1829) vs Late 1800s CID (1878)', 'If a question stops at c1850, Peel’s 1829 Met Police and 1823 Gaols Act earn full marks — citing 1878 CID, fingerprinting, or 1888 Whitechapel falls OUTSIDE the date window and earns 0 AO1 credit!'],
    ['6. Section A Whitechapel vs Section B Thematic', 'Do not flood a broad national Section B essay on 19th-century crime with tiny Whitechapel-only facts (like Peabody rent or lodging-house beds). Keep granular Whitechapel details inside Section A (Q1 & Q2).'],
  ];

  return `
  <section class="page recto info-page cp-feat-page" data-page="${pageNo}" data-kind="trap-buster">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; 6 Examiner Confusion Busters</div>
      <div class="mini-right">Protect Grades 7&ndash;9 &middot; Option 10</div>
    </header>
    <div class="htu-head" style="margin-bottom:2.4mm;">
      <h1>6 Classic Mistakes That Cost Easy Marks</h1>
      <p>Every examiner report flags the same six mix-ups year after year. Lock these pairs apart cleanly and you instantly leap ahead of average answers.</p>
    </div>

    <div class="cp-buster-grid">
      ${busters
        .map(
          ([h, b]) => `
        <div class="cp-buster-card">
          <div class="cp-buster-h">${esc(h)}</div>
          <p>${esc(b)}</p>
        </div>`,
        )
        .join('')}
    </div>

    <div class="md-compare-card" style="margin-top:3.6mm;">
      <div class="md-compare-h">FAST SPELLING BANK FOR +4 SPaG MARKS (Q5 OR Q6 ONLY)</div>
      <table class="md-diag-tbl">
        <tbody>
          <tr>
            <td><b>Deterrence</b></td><td><b>Retribution</b></td><td><b>Rehabilitation</b></td><td><b>Vagabondage</b></td>
          </tr>
          <tr>
            <td><b>Sanctuary</b></td><td><b>Wergild</b></td><td><b>Transportation</b></td><td><b>Parliament</b></td>
          </tr>
          <tr>
            <td><b>Constable</b></td><td><b>Heresy</b></td><td><b>Pentonville</b></td><td><b>Surveillance</b></td>
          </tr>
          <tr>
            <td><b>Conscientious</b></td><td><b>Abolition</b></td><td><b>Separate System</b></td><td><b>Whitechapel</b></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="ex-check-strip" style="margin-top:auto;">
      <b>RIPPEROLOGY WARNING:</b> Never waste exam time listing Jack the Ripper suspect conspiracy theories (Royal doctors, painters, Freemasons). Edexcel awards <b>0 marks</b> for suspects — stick to <b>environment, H Division, detective tools &amp; press!</b>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Next: 120 Quick-Fire Quiz Questions start on p. 56</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// EXAM TECHNIQUE (p. 68) & TOP 8 MARK CAPS / GLOSSARY (p. 69)
// =========================================================================

export function renderCrimeExamTechniquePage({ meta, pageNo, totalPages }) {
  const cards = [
    {
      qNum: 'Q1 (a) & (b)',
      sec: 'Sec A · Whitechapel',
      marks: '4m (2+2) · 5 mins',
      stem: 'Describe one feature of X. / Describe one feature of Y.',
      steps: [
        'Two separate short answers — one crisp sentence each (~25 words).',
        'Name one valid Whitechapel feature [1m] + one exact supporting detail [1m] (fact, comma, detail).',
      ],
    },
    {
      qNum: 'Q2 (a)',
      sec: 'Sec A · Source Utility',
      marks: '8m · 14 mins',
      stem: 'How useful are Sources A and B for an enquiry into…?',
      steps: [
        'Evaluate Source A and Source B SEPARATELY — zero marks for comparing them!',
        'Blend content quote + own knowledge + Nature/Origin/Purpose (NOP) into each paragraph.',
      ],
    },
    {
      qNum: 'Q2 (b)',
      sec: 'Sec A · Follow-Up',
      marks: '4m · 6 mins',
      stem: 'How could you follow up Source B to find out more about…?',
      steps: [
        'Quote from inside the source → sharp topic question → exact named archive (p. 53!) → how it helps.',
        'Ban “the internet”, “a diary”, or generic “police records”.',
      ],
    },
    {
      qNum: 'Q3',
      sec: 'Sec B · Comparison',
      marks: '4m · 6 mins',
      stem: 'Explain one way in which X (Era 1) was similar/different to Y (Era 2).',
      steps: [
        'State ONE clear conceptual similarity or difference immediately.',
        'Back BOTH eras with exact named facts or dates — missing one era caps you at 1–2/4.',
      ],
    },
    {
      qNum: 'Q4',
      sec: 'Sec B · Causation',
      marks: '12m · 18 mins',
      stem: 'Explain why there were changes in…',
      steps: [
        '3 developed PEEL paragraphs covering 3 DISTINCT aspects (the 2 bullets + 1 own knowledge).',
        'Pure causation — zero separate conclusion or ranking of causes!',
      ],
    },
    {
      qNum: 'Q5 OR Q6',
      sec: 'Sec B · Essay + SPaG',
      marks: '16+4 SPaG · 30 mins',
      stem: '“[Statement].” How far do you agree? Explain your answer.',
      steps: [
        'Pick ONE essay only. Thesis intro + 3 cleanly separated aspects (beats 11/16 cap!) + criteria verdict.',
        'Leave 3 mins for capital letters, full stops & specialist spellings (+4 SPaG marks!).',
      ],
    },
  ];

  return `
  <section class="page verso info-page ex-page" data-page="${pageNo}" data-kind="exam-technique">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 1 Exam Technique Cheat Sheet</div>
      <div class="mini-right">1 hr 20 mins (80 mins) &middot; 52 Marks (+4 SPaG)</div>
    </header>
    <div class="htu-head" style="margin-bottom:2.4mm;">
      <h1>Edexcel Paper 1 (Option 10) Blueprint &mdash; 2026+</h1>
      <p><b>Total paper: 1 hr 20 mins (80 mins) &middot; 52 marks</b> (Section A Whitechapel 16m in 25 mins + Section B Thematic 36m incl. 4 SPaG in 55 mins). Updated for the June 2024+ 3-Aspect rule.</p>
    </div>

    <div class="ex-cards">
      ${cards
        .map(
          (c) => `
        <div class="ex-card">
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

    <div class="ex-check-strip">
      <b>EXAM-ROOM GOLDEN RULE:</b> Watch the clock at <b>25 minutes</b> — finish Section A (Whitechapel) and move immediately into Section B so you protect all <b>20 marks on Q5/Q6!</b>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCrimeCapsGlossaryPage({ meta, pageNo, totalPages }) {
  const traps = [
    ['1. “The Internet” or “A Diary” on Q2(b)', 'Generic sources score 0 on Row 3. Always name an authentic Whitechapel record (e.g. Census, Booth map, H Division occurrence book, MEPO 3, Old Bailey Proceedings).'],
    ['2. Comparing Sources A & B on Q2(a)', 'Zero marks exist for saying one source is “more useful” than the other. Evaluate Source A and Source B independently in two balanced paragraphs.'],
    ['3. “Biased = Useless” Stock Statements', 'Explain HOW a source’s Nature, Origin, or Purpose shapes its usefulness for that exact enquiry — never dismiss a source simply as biased or one-sided.'],
    ['4. Missing One Era on Q3 (4 Marks)', 'Naming exact evidence from only Medieval OR only Modern caps Q3 at 1–2/4. Both eras need concrete dated facts tied to the same criterion.'],
    ['5. Fewer Than 3 Aspects on Q4 or Q5/Q6', 'Using only the 2 stimulus bullets caps Q4 at 8/12 and Q5/Q6 at max 11/16 (Level 3 ceiling). Always add a 3rd own-knowledge aspect!'],
    ['6. Writing a Judgement Conclusion on Q4', 'Q4 rewards pure causation across 3 aspects. Save criteria weighing and conclusions strictly for Q5 or Q6.'],
    ['7. English Witches “Burned” / Ripper Suspects', 'English witches were HANGED under the 1542–1604 Acts. Listing Ripper suspects scores 0 AO1 marks — focus on policing, press & environment.'],
    ['8. Century & Date-Window Slippage', 'Check question start/end dates carefully: never cite 1878 CID inside a c1700–1850 question, and remember 19th century = 1800–1899.'],
  ];

  const glossary = [
    ['Deterrence', 'Punishment designed to frighten the offender and the public from committing crimes again (e.g. public hanging, stocks).'],
    ['Retribution', 'Punishment designed to make the criminal suffer in proportion to the harm done (“an eye for an eye”).'],
    ['Rehabilitation', 'Punishment aimed at reforming the criminal’s character so they return to society law-abiding (e.g. Fry’s classes, open prisons).'],
    ['Social Crime', 'An act outlawed by authorities that ordinary communities saw as fair survival or harmless (e.g. poaching, smuggling).'],
    ['Hue and Cry', 'Anglo-Saxon law forcing every villager within earshot to chase a fleeing suspect immediately or face a fine.'],
    ['Wergild', 'Anglo-Saxon “man price” paid directly to a victim’s family to settle violence peacefully and stop blood feuds.'],
    ['Bloody Code', 'Nickname for the rising wave of 18th-century laws making over 200 mostly petty property crimes punishable by death.'],
    ['Separate System', 'Pentonville’s 1842 solitary-cell regime aiming for reflection and moral reform (often causing mental illness).'],
    ['Silent System', 'Harsh 1865 Prisons Act regime demanding total silence and hard, monotonous labour (treadwheel, oakum) to deter.'],
    ['Joint Enterprise', 'Legal doctrine under which an accomplice (such as Derek Bentley in 1952) can be convicted of murder alongside the killer.'],
  ];

  return `
  <section class="page recto info-page caps-page" data-page="${pageNo}" data-kind="caps-glossary">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mark Caps &amp; Command-Word Glossary</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="cg-sec">
      <div class="sec-h">Top 8 Option 10 Examiner Traps That Cap Marks <span>Avoid these to protect Grades 7–9</span></div>
      <div class="cg-traps">
        ${traps.map(([h, b]) => `<div class="cg-trap"><div class="cg-trap-h">${esc(h)}</div><p>${esc(b)}</p></div>`).join('')}
      </div>
    </div>

    <div class="cg-sec" style="margin-top:4mm;">
      <div class="sec-h">10-Term Crime &amp; Exam Glossary <span>Plain-English meanings for exam day</span></div>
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
// 4-PAGE WORKED MODEL ANSWERS (pp. 70–73) — ZERO PARENS, ZERO AI SHEEN
// =========================================================================

export function renderCrimeModelsPage1({ meta, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cp-model-fill" data-page="${pageNo}" data-kind="models-secA-q1-q2b">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (1 of 4)</div>
      <div class="mini-right">Section A &middot; Q1 &amp; Q2(b)</div>
    </header>

    <div class="md-intro">
      <h1>Paper 1 Section A: Q1(a)&ndash;(b) &amp; Q2(b) Follow-Up</h1>
      <p>Notice how short genuine full-mark Year 11 answers are: crisp, specific, and locked strictly onto Whitechapel’s named streets and archives.</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1(a) &amp; Q1(b)</span><span class="md-btitle">Describe One Feature (Points-Based)</span></div>
        <span class="ex-marks">4 marks (2 + 2m) &middot; 5 mins</span>
      </div>
      <div class="md-stem md-stem-lg">
        <b>1(a)</b> Describe one feature of the Peabody Estate in Whitechapel. <span>[2 marks]</span><br>
        <b>1(b)</b> Describe one feature of the Whitechapel Vigilance Committee. <span>[2 marks]</span>
      </div>
      <div class="md-answer md-answer-p64">
        <p><b>1(a) [2/2]:</b> One feature of the Peabody Estate was that it replaced slum rookeries in <b>1881 with 286 model flats</b>, charging 3s to 6s weekly rent that the poorest casual labourers could rarely afford.</p>
        <p><b>1(b) [2/2]:</b> One feature of the Whitechapel Vigilance Committee was that it was formed by local tradesmen under <b>George Lusk in September 1888</b> to run night patrols and offer private rewards.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Fact, comma, linked detail (~28 words each):</b> One valid feature [1m] backed by exact Whitechapel proof [1m].</li>
          <li><b>Zero generic fluff:</b> Names 1881, 286 flats, 3s–6s rent, George Lusk, and September 1888 instead of &ldquo;houses were improved&rdquo;.</li>
        </ul>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Calling the Peabody Estate &ldquo;free council housing&rdquo; or claiming the Vigilance Committee was part of the Met Police loses the detail mark.
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q2(b)</span><span class="md-btitle">Source Follow-Up Enquiry (Source A, p. ${pageNo + 1})</span></div>
        <span class="ex-marks">4 marks &middot; 6 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Study Source A (Gustave Dor&eacute;, 1872, overleaf). How could you follow up Source A to find out more about <b>housing and overcrowding in Whitechapel</b>? <span>[4 marks]</span></div>
      <table class="md-fu-table md-fu-lg">
        <tbody>
          <tr><td class="md-fu-lbl">1. Detail in Source A I would follow up</td><td class="md-fu-val">Whole families crowded onto the doorway steps outside narrow brick tenements.</td></tr>
          <tr><td class="md-fu-lbl">2. Question I would ask</td><td class="md-fu-val">How many people typically shared a single room in Wentworth Street during the 1870s and 1880s?</td></tr>
          <tr><td class="md-fu-lbl">3. Type of source I could use</td><td class="md-fu-val">1881 Census returns for Wentworth Street, Whitechapel.</td></tr>
          <tr><td class="md-fu-lbl">4. How this might help answer my question</td><td class="md-fu-val">The Census lists the exact names, ages, and numbers of residents living at each address, confirming whether severe overcrowding was typical.</td></tr>
        </tbody>
      </table>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>All 4 rows link seamlessly:</b> Visual detail in Dor&eacute; &rarr; overcrowding question &rarr; exact 1881 Census record &rarr; how Census entries answer Row 2.</li>
        </ul>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCrimeModelsPage2({ meta, sourceAUri, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cp-model-fill" data-page="${pageNo}" data-kind="models-secA-q2a">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (2 of 4)</div>
      <div class="mini-right">Section A &middot; Source Utility</div>
    </header>

    <div class="md-intro" style="margin-bottom:2mm;">
      <h1>Paper 1 Section A: Q2(a) Source Utility</h1>
      <p>Judge Source A and Source B independently &mdash; pairing content details, specific Whitechapel knowledge, and purposeful provenance.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q2(a)</span><span class="md-btitle">Evaluating Source Utility (Sources A &amp; B Independently)</span></div>
      <span class="ex-marks">8 marks &middot; 14 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2.6mm;">Study Sources A and B. How useful are Sources A and B for an enquiry into <b>the links between the environment and crime in Whitechapel</b>? Explain your answer, using Sources A and B and your knowledge of the historical context. <span>[8 marks]</span></div>

    <div class="md-sources-pair md-sources-balanced">
      <div class="md-source-box md-src-photo">
        <div class="md-src-prov"><b>Source A:</b> Wood engraving <i>Wentworth Street, Whitechapel</i> by French artist Gustave Dor&eacute;, published in <i>London: A Pilgrimage</i>, 1872.</div>
        <img src="${sourceAUri}" alt="Wentworth Street Whitechapel engraving by Gustave Doré, 1872">
      </div>
      <div class="md-source-box md-src-text-balanced">
        <div class="md-src-prov"><b>Source B:</b> Extract from an official sanitary inspection report to the Whitechapel District Board of Works by Medical Officer of Health Dr John Liddle, 1881.</div>
        <p>&ldquo;In many courts off Flower and Dean Street and Dorset Street, the houses are dark, damp, and dilapidated beyond repair. Families of seven or eight persons eat, work, and sleep in a single room measuring ten feet square, the walls streaming with moisture. A solitary stand-pipe supplies water for twenty minutes daily to an entire court, whilst overflowing privies poison the air; respectable artisans will not dwell here, leaving the tenements to casual hawkers, tramps, and thieves.&rdquo;</p>
      </div>
    </div>

    <div class="md-answer md-answer-p65">
      <p><b>Source A</b> is very useful for showing the cramped, destitute street conditions that bred crime in Whitechapel. Dor&eacute;&rsquo;s 1872 engraving depicts narrow brick tenements draped in ragged washing, shoeless children sitting on kerbs, and dense crowds spilling outside dark doorways. From my own knowledge, streets off Wentworth Street contained part of Whitechapel&rsquo;s 233 common lodging houses where casual labourers struggled for 4d nightly beds, creating an unstable population that frustrated beat constables. Published in <i>London: A Pilgrimage</i> to shock middle-class readers about East End poverty, Dor&eacute; may have heightened dramatic gloom, yet contemporary sketches broadly match real rookery overcrowding before the 1875 Artisans&rsquo; Dwellings Act.</p>
      <p><b>Source B</b> is highly useful for proving how squalor directly concentrated theft and disorder in specific courts. Dr John Liddle records seven or eight people crammed inside ten-foot damp rooms with one twenty-minute standpipe and overflowing privies, explaining why steady workers left and casual hawkers, tramps, and thieves took over. This matches my knowledge that Whitechapel housed over 30,000 impoverished residents in rookeries like Flower and Dean Street and Dorset Street, where dark alleys made policing near impossible. Because Liddle wrote an official 1881 sanitary report to urge the Board of Works to condemn slums, he had expert access and precise measurements, although he focused deliberately on the worst streets rather than improved estates like Peabody.</p>
    </div>

    <div class="md-why md-why-p65">
      <div class="md-why-h">WHY THIS SCORES 8/8 (LEVEL 3 &middot; ALL 3 AO3 STRANDS)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Independent paragraphs:</b> Judges A and B separately with zero wasted comparison.</div>
        <div><b>2. Content + context:</b> Ties Dor&eacute; and Liddle straight to 233 lodging houses, 4d beds, 1875 Act, and 30,000+ residents.</div>
        <div><b>3. Purposeful NOP:</b> Explains <i>how</i> dramatic middle-class art and slum-demolition lobbying affect usefulness.</div>
        <div><b>4. Zero omissions-bashing:</b> Values what <i>is</i> inside each source instead of complaining what it left out.</div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCrimeModelsPage3({ meta, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cp-model-fill cp-p72" data-page="${pageNo}" data-kind="models-secB-q3-q4">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (3 of 4)</div>
      <div class="mini-right">Section B &middot; Q3 &amp; Q4</div>
    </header>

    <div class="md-intro" style="margin-bottom:2mm;">
      <h1>Paper 1 Section B: Q3 Similarity &amp; Q4 Explain Why</h1>
      <p>Q3 finishes sharply in one paragraph comparing both eras; Q4 runs 3 distinct causal paragraphs with zero wasted conclusion.</p>
    </div>

    <div class="md-block md-block-padded md-block-p66">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3</span><span class="md-btitle">Explain One Similarity or Difference</span></div>
        <span class="ex-marks">4 marks &middot; 6 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Explain one way in which law enforcement in <b>medieval England, c1000&ndash;c1500</b>, was <b>similar</b> to law enforcement in <b>early modern England, c1500&ndash;c1700</b>. <span>[4 marks]</span></div>
      <div class="md-answer md-answer-p66">
        <p>One way law enforcement remained similar was its heavy reliance on <b>unpaid local citizens rather than a professional police force</b>. In medieval England, communities used tithings, the hue and cry, and unpaid parish constables to catch suspects and keep the peace. Similarly, in early modern England, towns still depended on unpaid part-time watchmen carrying lanterns and parish constables alongside the hue and cry to patrol streets after dark. Therefore, across both eras, ordinary residents remained the backbone of everyday policing.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul><li>Names unpaid community policing immediately and supports <i>both</i> c1000–1500 and c1500–1700 with named duties.</li></ul>
      </div>
    </div>

    <div class="md-block md-block-padded md-block-p66">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q4</span><span class="md-btitle">Explain Why&hellip; (Causation Only &middot; 3 Aspects)</span></div>
        <span class="ex-marks">12 marks &middot; 18 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Explain why there were changes in the use of <b>transportation as a punishment</b> in the period <b>c1700&ndash;c1900</b>. <span>[12 marks]</span></div>
      <div class="md-stim md-stim-lg">You may use the following in your answer: &bull; Growth of prisons &bull; Costs and objections in Australia &mdash; <i>You must also use information of your own.</i></div>
      <div class="md-answer md-answer-p66">
        <p>One major reason transportation changed in the period c1700&ndash;c1900 was the <b>loss of the American colonies after 1776, forcing Britain to switch destinations to Australia</b>. Earlier Stuart and Georgian governments had shipped tens of thousands of convicts across the Atlantic to work plantations, easing crowded domestic gaols. When American independence closed those ports, criminals piled up inside rotting river prison hulks along the Thames until Captain Cook&rsquo;s 1770 voyage prompted the First Fleet to sail for New South Wales in 1787. Therefore, war and imperial change redirected transportation from America to Australia.</p>
        <p>Furthermore, transportation declined sharply because of <b>rising costs and fierce objections inside Australia itself</b>. Transporting each convict halfway around the globe cost around half a million pounds a year by the 1830s, which looked unsustainable as Britain built industrial budgets. Following the 1851 Australian gold rushes, free settlers demanded an end to Britain dumping felons on their doorstep, arguing that convict labour lowered wages and attracted crime. Consequently, Colonial resistance and Treasury costs helped dismantle transportation as a practical punishment.</p>
        <p>Finally, transportation ended completely in 1868 because of the <b>rapid growth of reformed domestic prisons such as Pentonville</b>. Reformers including John Howard and Elizabeth Fry convinced ministers that locking offenders in controlled brick cells at home was cheaper, fairer, and more deterrent than exile across oceans. After Pentonville opened in 1842 and over ninety new separate-system prisons followed across Britain, Parliament passed the Penal Servitude Acts of 1853 and 1857, steadily replacing exile until the final ship sailed in 1868. As a result, home-grown prisons made transportation unnecessary by the late 1860s.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 12/12 (LEVEL 4)</div>
        <ul>
          <li><b>3 distinct aspects:</b> American loss 1776 own knowledge + Australian costs/gold rush + Pentonville/prisons growth.</li>
          <li><b>Zero wasted conclusion &amp; zero parens:</b> Pure causation with exact dates (1776, 1787, 1842, 1851, 1853, 1868).</li>
        </ul>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCrimeModelsPage4({ meta, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cp-model-fill" data-page="${pageNo}" data-kind="models-secB-q5-q6">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (4 of 4)</div>
      <div class="mini-right">Section B &middot; Q5 Essay (+4 SPaG)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2mm;">
      <h1>Paper 1 Section B: Q5 Judgement Essay (16 + 4 SPaG)</h1>
      <p>Full 16/16 + 4/4 SPaG exemplar: crisp thesis, <b>3 cleanly separated aspects</b> (beats 11/16 cap!), and weighed criteria verdict.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q5</span><span class="md-btitle">Church Influence on Medieval Justice, c1000&ndash;c1500</span></div>
      <span class="ex-marks">16/16 + 4 SPaG</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:1.8mm;">&lsquo;The role of the Church was the most important factor influencing crime and punishment in medieval England, c1000&ndash;c1500.&rsquo; How far do you agree? Explain your answer. <span>[16+4]</span></div>
    <div class="md-stim md-stim-lg" style="margin-bottom:2.4mm;">You may use the following in your answer: &bull; Benefit of Clergy &bull; Trial by Ordeal &mdash; <i>You must also use information of your own.</i></div>

    <div class="md-answer md-answer-p67">
      <p>I partially agree with this statement because the Catholic Church deeply shaped moral beliefs, trials, and escapes from execution throughout medieval England, although royal power under Norman and Plantagenet kings proved even more decisive over long-term lawmaking and punishment.</p>
      <p><b>On the one hand, Church courts and privileges directly decided how thousands of accused criminals were tried and spared.</b> Under Benefit of Clergy, anyone able to read the Latin neck verse from Psalm 51 could claim clerical status and face lenient Church courts, which focused on penance rather than execution. Likewise, Sanctuary allowed accused felons to flee into sacred churches for forty days before choosing exile over hanging. These privileges proved that Church authority could literally overrule secular gallows in medieval towns.</p>
      <p><b>Furthermore, Trial by Ordeal showed the Church&rsquo;s unmatched grip over ideas of guilt and innocence before 1215.</b> When local juries could not decide guilt, priests blessed boiling water, red-hot irons, or cold water ponds so God could reveal the truth through miraculous healing or sinking. When Pope Innocent III barred priests from officiating in 1215, England&rsquo;s entire trial system collapsed overnight, forcing royal courts to expand Trial by Jury instead. That immediate turning point underlines how deeply spiritual beliefs dictated courtroom procedure.</p>
      <p><b>However, secular monarchs exercised stronger lasting control over what counted as crime and how communities enforced law.</b> William I&rsquo;s 1066 Forest Laws criminalised peasant hunting overnight to protect Norman deer parks, while his Murdrum fine shifted compensation away from Anglo-Saxon Wergild into royal coffers. Later, Henry II&rsquo;s 1166 Assize of Clarendon imposed travelling royal judges and Common Law across every shire, shrinking Church court power while keeping unpaid tithings and hue and cry working beneath the Crown.</p>
      <p><b>In conclusion, by judging lasting structural impact across all five centuries, royal authority was slightly more important than the Church.</b> The Church decisively shaped trials until 1215 and saved lives through Sanctuary and Benefit of Clergy, yet kings alone created major new crimes, levied national fines, and built the Common Law courts that outlived medieval religious privileges.</p>
    </div>

    <div class="md-why md-why-lg" style="margin-top:2.4mm;">
      <div class="md-why-h">WHY THIS SCORES 16/16 + 4/4 SPaG</div>
      <ul>
        <li><b>3 cleanly separated aspects:</b> Benefit of Clergy/Sanctuary + Trial by Ordeal (1215) + Royal Power (William I &amp; Henry II own knowledge).</li>
        <li><b>Sustained criteria:</b> Judges &ldquo;lasting structural impact across all five centuries&rdquo; instead of hollow &ldquo;both mattered&rdquo;.</li>
        <li><b>+4 SPaG precision:</b> Accurate spelling &amp; terms (<i>Benefit of Clergy, Sanctuary, Wergild, Murdrum, Assize of Clarendon, Common Law</i>).</li>
      </ul>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Next: Unseen Practice Paper 1 starts overleaf on pp. 74&ndash;75!</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// UNSEEN PRACTICE PAPER 1 (FACING SPREAD: pp. 74–75)
// 100% Verbatim Approved Step-0 Stems (Zero June 2024/2025 Repeats!)
// =========================================================================

export function renderCrimePracticePaperSecA({ meta, pm, practiceSourceAUri, pageNo, totalPages }) {
  return `
  <section class="page verso info-page practice-page cp-secA" data-page="${pageNo}" data-kind="practice-secA">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Unseen Exam-Style Practice Paper 1</div>
      <div class="mini-right">1HI0/10-Style &middot; Section A</div>
    </header>

    <div class="pr-head">
      <div>
        <div class="pr-kicker">UNSEEN PRACTICE PAPER &middot; TOTAL 52 MARKS (+4 SPaG) &middot; 1 HR 20 MINS</div>
        <h1>Crime &amp; Punishment in Britain &amp; Whitechapel</h1>
      </div>
      <div class="pr-marks-box"><b>52 Marks</b><span>80 mins</span></div>
    </div>

    <div class="pr-sec-bar">
      <span>SECTION A: Whitechapel, c1870&ndash;c1900</span>
      <span>16 marks &middot; Recommended time: 25 mins</span>
    </div>

    <div class="pr-sources-grid">
      <div class="pr-src-card pr-src-photo">
        <div class="pr-src-prov"><b>Source A:</b> Satirical cartoon <i>Blind-Man&rsquo;s Buff (As played by the Police)</i> by Sir John Tenniel, published in <i>Punch</i>, 22 September 1888. Caption: &ldquo;Turn round three times, and catch whom you may!&rdquo;</div>
        <img src="${practiceSourceAUri}" alt="Punch cartoon Blind-Man's Buff satirising Metropolitan Police in 1888">
      </div>
      <div class="pr-src-card pr-src-text">
        <div class="pr-src-prov"><b>Source B:</b> Printed handbill issued by the Metropolitan Police Office and distributed house-to-house across Whitechapel, 30 September 1888 (TNA MEPO 3/140).</div>
        <p style="font-weight:700;text-align:center;margin-bottom:1.5mm;">POLICE NOTICE. &mdash; TO THE OCCUPIER.</p>
        <p>&ldquo;On the mornings of Friday, 31st August, Saturday 8th, and Sunday, 30th September, 1888, Women were murdered in or near Whitechapel, supposed by some one residing in the immediate neighbourhood. Should you know of any person to whom suspicion is attached, you are earnestly requested to communicate at once with the nearest Police Station. &mdash; Metropolitan Police Office, 30th September, 1888.&rdquo;</p>
      </div>
    </div>

    <div class="pr-q-stack">
      <div class="pr-q-card">
        <div class="pr-q-row">
          <span class="pr-qnum">1 (a)</span>
          <span class="pr-qtxt">Describe one feature of the work of <b>H Division</b> in Whitechapel.</span>
          <span class="pr-qmk">[2]</span>
        </div>
        <div class="pr-q-row pr-q-sub">
          <span class="pr-qnum">1 (b)</span>
          <span class="pr-qtxt">Describe one feature of <b>the slum area of Whitechapel (the rookeries, alleys and courts)</b>.</span>
          <span class="pr-qmk">[2]</span>
        </div>
        <div class="pr-q-total">(Total for Question 1 = 4 marks &middot; Recommended: 5 mins)</div>
      </div>

      <div class="pr-q-card">
        <div class="pr-q-row">
          <span class="pr-qnum">2 (a)</span>
          <span class="pr-qtxt">Study Sources A and B. How useful are Sources A and B for an enquiry into <b>investigative policing in Whitechapel during the &lsquo;Ripper&rsquo; murders of 1888</b>?<br><i>Explain your answer, using Sources A and B and your knowledge of the historical context.</i></span>
          <span class="pr-qmk">[8]</span>
        </div>
        <div class="pr-q-total">(Recommended: 14 mins &mdash; evaluate Source A and Source B separately)</div>
      </div>

      <div class="pr-q-card">
        <div class="pr-q-row">
          <span class="pr-qnum">2 (b)</span>
          <span class="pr-qtxt">Study Source B. How could you follow up Source B to find out more about <b>investigative policing in Whitechapel in 1888</b>?<br><i>Complete the 4 rows in your Writing Booklet on page ${pm.examWriteStart}:</i></span>
          <span class="pr-qmk">[4]</span>
        </div>
        <table class="pr-fu-mini">
          <tr><td><b>1.</b> Detail in Source B that I would follow up</td><td><b>2.</b> Question I would ask</td></tr>
          <tr><td><b>3.</b> What type of source I could use</td><td><b>4.</b> How this might help answer my question</td></tr>
        </table>
        <div class="pr-q-total">(Total for Question 2 = 12 marks &middot; Recommended for 2b: 6 mins)</div>
      </div>
    </div>

    <div class="pr-turn-note">
      <b>NEXT &rarr;</b> Continue directly to <b>Section B (Question 3, Question 4, and EITHER Question 5 OR Question 6)</b> on page ${pm.practiceSecB}.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Practice Paper &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCrimePracticePaperSecB({ meta, pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page practice-page cp-secB" data-page="${pageNo}" data-kind="practice-secB">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Unseen Exam-Style Practice Paper 1</div>
      <div class="mini-right">1HI0/10-Style &middot; Section B</div>
    </header>

    <div class="pr-sec-bar" style="margin-top:0.5mm;">
      <span>SECTION B: Crime and Punishment in Britain, c1000&ndash;present</span>
      <span>36 marks (incl. 4 SPaG) &middot; Recommended time: 55 mins</span>
    </div>

    <div class="pr-q-card pr-secB-card">
      <div class="pr-q-row">
        <span class="pr-qnum">3</span>
        <span class="pr-qtxt">Explain one way in which <b>punishments in the medieval period (c1000&ndash;c1500)</b> were <b>different</b> from <b>punishments in the modern period (c1900&ndash;present)</b>.</span>
        <span class="pr-qmk">[4]</span>
      </div>
      <div class="pr-q-total">(Recommended: 6 mins &mdash; one explained difference backed by dated facts from both eras)</div>
    </div>

    <div class="pr-q-card pr-secB-card">
      <div class="pr-q-row">
        <span class="pr-qnum">4</span>
        <span class="pr-qtxt">Explain why there were <b>changes in policing in Britain</b> in the period <b>c1700&ndash;c1900</b>.</span>
        <span class="pr-qmk">[12]</span>
      </div>
      <div class="pr-stim-box">
        <div class="pr-stim-h">You may use the following in your answer:</div>
        <ul>
          <li>The Fielding brothers</li>
          <li>Robert Peel&rsquo;s Metropolitan Police (1829)</li>
        </ul>
        <div class="pr-stim-f">You <b>must</b> also use information of your own.</div>
      </div>
      <div class="pr-q-total">(Recommended: 18 mins &mdash; 3 separate causation paragraphs; no conclusion needed)</div>
    </div>

    <div class="pr-choice-head">
      <b>Answer EITHER Question 5 OR Question 6.</b><br>
      <span>Spelling, punctuation, grammar and use of specialist terminology (SPaG) will be assessed in this question (4 marks).</span>
    </div>

    <div class="pr-q-card pr-secB-card">
      <div class="pr-either-lbl">EITHER</div>
      <div class="pr-q-row">
        <span class="pr-qnum">5</span>
        <span class="pr-qtxt">&lsquo;The use of <b>science and technology</b> was the main reason why policing changed in the period <b>c1900&ndash;present</b>.&rsquo;<br>How far do you agree? Explain your answer.</span>
        <span class="pr-qmk">[16]</span>
      </div>
      <div class="pr-stim-box">
        <div class="pr-stim-h">You may use the following in your answer:</div>
        <ul>
          <li>DNA profiling</li>
          <li>Neighbourhood Watch</li>
        </ul>
        <div class="pr-stim-f">You <b>must</b> also use information of your own.</div>
      </div>
      <div class="pr-q-total">(Total for Question 5 = 16 marks + 4 SPaG = 20 marks &middot; Recommended: 30 mins)</div>
    </div>

    <div class="pr-or-divider"><span>OR</span></div>

    <div class="pr-q-card pr-secB-card">
      <div class="pr-qnum-wrap" style="display:contents;">
        <div class="pr-q-row">
          <span class="pr-qnum">6</span>
          <span class="pr-qtxt">&lsquo;<b>Prison reform</b> in the nineteenth century was mainly designed to rehabilitate prisoners rather than punish them.&rsquo;<br>How far do you agree? Explain your answer.</span>
          <span class="pr-qmk">[16]</span>
        </div>
      </div>
      <div class="pr-stim-box">
        <div class="pr-stim-h">You may use the following in your answer:</div>
        <ul>
          <li>Elizabeth Fry</li>
          <li>Pentonville Prison (1842)</li>
        </ul>
        <div class="pr-stim-f">You <b>must</b> also use information of your own.</div>
      </div>
      <div class="pr-q-total">(Total for Question 6 = 16 marks + 4 SPaG = 20 marks &middot; Recommended: 30 mins)</div>
    </div>

    <div class="pr-score-wrap">
      <div class="pr-score-h">MY TIMED PAPER 1 SCORE RECORD <span>(Fill in after checking pages ${pm.practiceModelsStart}&ndash;${pm.selfMark})</span></div>
      <table class="pr-score-tbl">
        <thead>
          <tr><th>Q1(a)</th><th>Q1(b)</th><th>Q2(a)</th><th>Q2(b)</th><th>Q3</th><th>Q4</th><th>Q5 / Q6</th><th>SPaG</th><th>TOTAL</th></tr>
        </thead>
        <tbody>
          <tr><td>&nbsp;&nbsp;/ 2</td><td>&nbsp;&nbsp;/ 2</td><td>&nbsp;&nbsp;/ 8</td><td>&nbsp;&nbsp;/ 4</td><td>&nbsp;&nbsp;/ 4</td><td>&nbsp;&nbsp;/ 12</td><td>&nbsp;&nbsp;/ 16</td><td>&nbsp;&nbsp;/ 4</td><td><b>&nbsp;&nbsp;/ 52</b></td></tr>
        </tbody>
      </table>
      <div class="pr-stop-line">
        <span><b>Time taken:</b> ______ mins</span>
        <span><b>Chosen essay:</b> <span class="chk-sq"></span> Q5 &nbsp; <span class="chk-sq"></span> Q6</span>
        <span><b>STOP &mdash; write on pp. ${pm.examWriteStart}&ndash;${pm.examWriteEnd} before turning to p. ${pm.practiceModelsStart}!</b></span>
      </div>
    </div>

    <div class="pr-planning-note">
      <b>Quick 3-Minute Check:</b> Check spellings for +4 SPaG (<i>deterrence, retribution, rehabilitation, Pentonville, surveillance, separate system</i>), confirm 3 separate aspects on Q4 &amp; Q5/Q6, and remember zero Ripper suspects in Section A!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Practice Paper (${esc(meta.shortTitle)}) &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// 8-PAGE TIMED EXAM WRITING BOOKLET (pp. 76–83 — FULL 52M PAPER 1 RULE)
// =========================================================================

export function renderCrimeExamWritingPages({ meta, pm, totalPages }) {
  const s = pm.examWriteStart;
  const pages = [];

  // p. 76 (L): Q1(a), Q1(b) + Q2(b) 4-row Follow-Up Table
  pages.push(`
  <section class="page verso info-page exw-page" data-page="${s}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 1 Writing Booklet (1 of 8)</div>
      <div class="mini-right">Section A &middot; Q1(a), Q1(b) &amp; Q2(b)</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q1 (a)</span><span class="exw-qtitle">One feature of H Division in Whitechapel</span></div>
      <div class="exw-meta"><span>2.5 mins</span><b>___ / 2</b></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(7)}</div>

    <div class="exw-qhead" style="margin-top:4mm;">
      <div><span class="exw-qnum">Q1 (b)</span><span class="exw-qtitle">One feature of the slum area of Whitechapel (rookeries, alleys &amp; courts)</span></div>
      <div class="exw-meta"><span>2.5 mins</span><b>___ / 2</b></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(7)}</div>

    <div class="exw-qhead" style="margin-top:4.5mm;">
      <div><span class="exw-qnum">Q2 (b)</span><span class="exw-qtitle">Follow-Up Enquiry (Source B, p. ${pm.practiceSecA})</span></div>
      <div class="exw-meta"><span>6 mins</span><b>___ / 4</b></div>
    </div>
    <table class="md-fu-table exw-fu-tbl">
      <tbody>
        <tr><td class="md-fu-lbl">1. Detail in Source B that I would follow up</td><td class="exw-fu-box"></td></tr>
        <tr><td class="md-fu-lbl">2. Question I would ask</td><td class="exw-fu-box"></td></tr>
        <tr><td class="md-fu-lbl">3. Type of source I could use <i>(exact archive!)</i></td><td class="exw-fu-box"></td></tr>
        <tr><td class="md-fu-lbl">4. How this might help answer my question</td><td class="exw-fu-box"></td></tr>
      </tbody>
    </table>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Q2(a) Source Utility on p. ${s + 1}</span>
      <span>Page ${s} of ${totalPages}</span>
    </footer>
  </section>`);

  // p. 77 (R): Q2(a) Source Utility
  pages.push(`
  <section class="page recto info-page exw-page" data-page="${s + 1}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 1 Writing Booklet (2 of 8)</div>
      <div class="mini-right">Section A &middot; Q2(a) Source Utility</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q2 (a)</span><span class="exw-qtitle">How useful are Sources A &amp; B for investigative policing in 1888?</span></div>
      <div class="exw-meta"><span>14 mins</span><b>___ / 8</b></div>
    </div>
    <div class="exw-tip">Two separate paragraphs (Source A, then Source B) — content quote + own knowledge + Nature/Origin/Purpose!</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(27)}</div>
    <div class="exw-mini-bar"><b>Q2(a) CHECK:</b> <span class="chk-sq"></span> Evaluated separately &nbsp; <span class="chk-sq"></span> Own knowledge added &nbsp; <span class="chk-sq"></span> NOP explained (not &ldquo;biased = useless&rdquo;)</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Section B Q3 &amp; Q4 Start on p. ${s + 2}</span>
      <span>Page ${s + 1} of ${totalPages}</span>
    </footer>
  </section>`);

  // p. 78 (L): Q3 Difference + Q4 Plan
  pages.push(`
  <section class="page verso info-page exw-page" data-page="${s + 2}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 1 Writing Booklet (3 of 8)</div>
      <div class="mini-right">Section B &middot; Q3 &amp; Q4 Plan</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3</span><span class="exw-qtitle">Punishments: medieval (c1000&ndash;c1500) different from modern (c1900&ndash;present)</span></div>
      <div class="exw-meta"><span>6 mins</span><b>___ / 4</b></div>
    </div>
    <div class="exw-tip">State ONE clear difference + dated evidence from BOTH c1000&ndash;1500 and c1900&ndash;present.</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(15)}</div>

    <div class="exw-qhead" style="margin-top:5mm;">
      <div><span class="exw-qnum">Q4 PLAN</span><span class="exw-qtitle">2-Min Plan: Changes in policing, c1700&ndash;c1900 (3 Aspects!)</span></div>
      <div class="exw-meta"><span>18 mins</span><b>___ / 12</b></div>
    </div>
    <div class="cme-plan-strip eee-plan-tall" style="margin-top:1.5mm;">
      <div><b>Aspect 1 (PEEL 1):</b></div>
      <div><b>Aspect 2 (PEEL 2):</b></div>
      <div><b>Aspect 3 (Own Knowledge):</b></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(8)}</div>
    <footer class="footer">
      <span>HistoryStep &middot; Q4 continues on pp. ${s + 3}&ndash;${s + 4}</span>
      <span>Page ${s + 2} of ${totalPages}</span>
    </footer>
  </section>`);

  // p. 79 (R): Q4 Continued
  pages.push(`
  <section class="page recto info-page exw-page" data-page="${s + 3}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 1 Writing Booklet (4 of 8)</div>
      <div class="mini-right">Section B &middot; Q4 (continued)</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q4 (cont.)</span><span class="exw-qtitle">Explain why policing changed, c1700&ndash;c1900</span></div>
      <div class="exw-meta"><span>3 aspects!</span></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>Q4 CHECK:</b> <span class="chk-sq"></span> 3 distinct causes &nbsp; <span class="chk-sq"></span> Exact dates (1749, 1829, 1856/78) &nbsp; <span class="chk-sq"></span> Pure causation (no judgement!)</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Q5 or Q6 16+4 SPaG Essay on pp. ${s + 4}&ndash;${s + 6}</span>
      <span>Page ${s + 3} of ${totalPages}</span>
    </footer>
  </section>`);

  // p. 80 (L): Q5/Q6 Plan & Start
  pages.push(`
  <section class="page verso info-page exw-page" data-page="${s + 4}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 1 Writing Booklet (5 of 8)</div>
      <div class="mini-right">Section B &middot; Q5 or Q6 Plan &amp; Start</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q5 / Q6</span><span class="exw-qtitle">Circle ONE: &nbsp; Q5 &nbsp;/&nbsp; Q6 &nbsp;(16 marks + 4 SPaG)</span></div>
      <div class="exw-meta"><span>30 mins</span><b>___ / 20</b></div>
    </div>
    <div class="exw-tip"><b>3-MIN PLAN BOX:</b> Plan 3 separate aspects + your sustained criteria before writing a single word!</div>
    <div class="exw-plan-grid" style="margin-bottom:2.2mm;">
      <div class="exw-plan-box" style="height:26mm;"><b>Thesis &amp; Criteria Verdict:</b><span>(e.g. scale / speed / lasting change)</span></div>
      <div class="exw-plan-box" style="height:26mm;"><b>3 Cleanly Separated Aspects:</b><span>1. &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 2. &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 3. (Own!)</span></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(25)}</div>
    <footer class="footer">
      <span>HistoryStep &middot; Essay continues on pp. ${s + 5}&ndash;${s + 6}</span>
      <span>Page ${s + 4} of ${totalPages}</span>
    </footer>
  </section>`);

  // p. 81 (R) & p. 82 (L): Q5/Q6 Continuation
  for (let i = 0; i < 2; i++) {
    const curP = s + 5 + i;
    const side = curP % 2 === 0 ? 'verso' : 'recto';
    const isLast = i === 1;
    pages.push(`
  <section class="page ${side} info-page exw-page" data-page="${curP}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 1 Writing Booklet (${6 + i} of 8)</div>
      <div class="mini-right">Q5 / Q6 Essay (continued)</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q5/Q6 (cont.)</span><span class="exw-qtitle">${isLast ? 'Final Aspect + Sustained Criteria Conclusion' : 'Keep each of your 3 aspects in its own PEEL paragraph'}</span></div>
      <div class="exw-meta"><span>+4 SPaG!</span></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(isLast ? 27 : 29)}</div>
    ${isLast ? `<div class="exw-mini-bar"><b>ESSAY CHECK:</b> <span class="chk-sq"></span> 3+ distinct aspects (beats 11/16 cap!) &nbsp; <span class="chk-sq"></span> Sustained criteria &nbsp; <span class="chk-sq"></span> Checked spellings for SPaG</div>` : ''}
    <footer class="footer">
      <span>HistoryStep &middot; ${isLast ? `Extra Space / Green-Pen Upgrade on p. ${s + 7}` : `Continues on p. ${curP + 1}`}</span>
      <span>Page ${curP} of ${totalPages}</span>
    </footer>
  </section>`);
  }

  // p. 83 (R): Extra Space / Green-Pen Upgrade
  pages.push(`
  <section class="page recto info-page exw-page" data-page="${s + 7}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 1 Writing Booklet (8 of 8)</div>
      <div class="mini-right">Extra Space &amp; Green-Pen Redraft</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">EXTRA</span><span class="exw-qtitle">Continuation Lines OR Green-Pen Paragraph Upgrade</span></div>
      <div class="exw-meta"><span>Answers: pp. ${pm.practiceModelsStart}&ndash;${pm.practiceModelsEnd}</span></div>
    </div>
    <div class="exw-tip">Use this page if a question ran long &mdash; or after self-marking, rewrite your weakest paragraph cleanly in green pen.</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(27)}</div>
    <div class="exw-mini-bar"><b>STOP!</b> Check your 80-minute clock before turning over to <b>pp. ${pm.practiceModelsStart}&ndash;${pm.practiceModelsEnd}</b> for Grade 9 Answers!</div>
    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Answers begin on p. ${pm.practiceModelsStart}</span>
      <span>Page ${s + 7} of ${totalPages}</span>
    </footer>
  </section>`);

  return pages;
}

// =========================================================================
// 5-PAGE UNSEEN PRACTICE PAPER 1 GRADE 9 ANSWERS (pp. 84–88)
// ZERO PARENTHESES & ZERO AI SHEEN IN ALL >=8m .md-answer ESSAYS!
// =========================================================================

export function renderCrimePracticeModels1({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page models-p70 cp-model-fill" data-page="${pageNo}" data-kind="practice-models-1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Practice Paper Grade 9 Answers (1 of 5)</div>
      <div class="mini-right">Section A &middot; Q1 &amp; Q2(b)</div>
    </header>
    <div class="md-intro">
      <h1>Unseen Paper 1 Answers: Q1(a)&ndash;(b) &amp; Q2(b) Follow-Up</h1>
      <p>Full-mark realistic Year 11 answers to Section A of your unseen paper on page ${pm.practiceSecA}.</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1(a) &amp; Q1(b)</span><span class="md-btitle">Describe One Feature (Points-Based)</span></div>
        <span class="ex-marks">4 marks (2 + 2m) &middot; 5 mins</span>
      </div>
      <div class="md-stem md-stem-lg">
        <b>1(a)</b> Describe one feature of the work of H Division in Whitechapel. <span>[2 marks]</span><br>
        <b>1(b)</b> Describe one feature of the slum area of Whitechapel (the rookeries, alleys and courts). <span>[2 marks]</span>
      </div>
      <div class="md-answer md-answer-p64">
        <p><b>1(a) [2/2]:</b> One feature of H Division was that its <b>575 officers operated from Leman Street</b>, walking fixed beats with lanterns and whistles though barely twenty constables policed each shift.</p>
        <p><b>1(b) [2/2]:</b> One feature of Whitechapel&rsquo;s rookeries was their <b>maze of narrow, unlit courts</b> around Flower and Dean Street and Dorset Street, letting thieves vanish rapidly before constables arrived.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul><li>One crisp feature + one exact Whitechapel detail per part &mdash; Leman St / 575 officers and Flower &amp; Dean St / Dorset St.</li></ul>
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q2(b)</span><span class="md-btitle">Source Follow-Up Enquiry (Source B, p. ${pm.practiceSecA})</span></div>
        <span class="ex-marks">4 marks &middot; 6 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Study Source B. How could you follow up Source B to find out more about <b>investigative policing in Whitechapel in 1888</b>? <span>[4 marks]</span></div>
      <table class="md-fu-table md-fu-lg">
        <tbody>
          <tr><td class="md-fu-lbl">1. Detail in Source B I would follow up</td><td class="md-fu-val">&ldquo;you are earnestly requested to communicate at once with the nearest Police Station.&rdquo;</td></tr>
          <tr><td class="md-fu-lbl">2. Question I would ask</td><td class="md-fu-val">How many witness tip-offs did H Division receive after the 30 September 1888 notice, and how did detectives check them?</td></tr>
          <tr><td class="md-fu-lbl">3. Type of source I could use</td><td class="md-fu-val">Metropolitan Police H Division occurrence books and TNA MEPO 3 investigation files from autumn 1888.</td></tr>
          <tr><td class="md-fu-lbl">4. How this might help answer my question</td><td class="md-fu-val">They record daily tip-offs, witness interviews, and house-to-house checks made by detectives following the handbill appeal.</td></tr>
        </tbody>
      </table>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Writing vague &ldquo;police records&rdquo; instead of <b>H Division occurrence books / MEPO 3</b> drops Row 3!
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Practice Paper Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCrimePracticeModels2({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cp-model-fill" data-page="${pageNo}" data-kind="practice-models-2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Practice Paper Grade 9 Answers (2 of 5)</div>
      <div class="mini-right">Section A &middot; Q2(a) Source Utility</div>
    </header>
    <div class="md-intro">
      <h1>Unseen Paper 1 Answer: Q2(a) Source Utility (8/8)</h1>
      <p>Model response evaluating <i>Punch</i>&rsquo;s 22 September 1888 cartoon and the 30 September 1888 Police Notice independently.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q2(a)</span><span class="md-btitle">Investigative Policing in Whitechapel, 1888</span></div>
      <span class="ex-marks">8 / 8 marks &middot; 14 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:3mm;">How useful are Sources A and B for an enquiry into <b>investigative policing in Whitechapel during the &lsquo;Ripper&rsquo; murders of 1888</b>? <span>[8 marks]</span></div>

    <div class="md-answer md-answer-p66" style="font-size:9.3pt;line-height:1.6;">
      <p><b>Source A</b> is very useful for showing intense public frustration with police detective methods by late September 1888. Sir John Tenniel depicts a blindfolded constable groping helplessly while East Enders mock him beside a murder poster, suggesting the police had no clear lead. From my own knowledge, CID lacked modern forensic tools like fingerprinting or DNA, relied on unreliable witness statements, and suffered clashes between Metropolitan Police Commissioner Sir Charles Warren and the separate City of London Police after the Mitre Square murder. Published in <i>Punch</i>, a national satirical magazine for middle-class readers, Tenniel deliberately exaggerated police incompetence for comic impact rather than praising careful enquiries, yet it remains strong evidence of collapsing public confidence in Scotland Yard during the hunt.</p>
      <p><b>Source B</b> is equally useful for proving the practical investigative steps H Division actually took. The 30 September 1888 handbill directly appeals to Whitechapel residents to report anyone under suspicion after murders on 31 August, 8 September, and 30 September, showing detectives suspected a local killer familiar with the courts. This matches my knowledge that Inspector Frederick Abberline coordinated massive house-to-house enquiries, issued thousands of notices, and interviewed local lodging-house keepers, while facing fear, language barriers among migrant tenants, and press rumours that swamped stations with false leads. Because Source B is an official Metropolitan Police notice printed for immediate house-to-house distribution on the night of the double event, its purpose was genuine cooperation rather than commentary, though it naturally omits internal police rivalries and failed methods.</p>
    </div>

    <div class="md-why md-why-lg" style="margin-top:3mm;">
      <div class="md-why-h">WHY THIS SCORES 8/8 (CHECKLIST)</div>
      <ul>
        <li><b>Zero comparison:</b> Evaluates Source A and Source B independently in two balanced paragraphs.</li>
        <li><b>Rich 1888 context:</b> Mitre Square border, Warren vs City Police, Abberline house-to-house checks, language barriers &amp; no DNA.</li>
        <li><b>Sharp NOP analysis:</b> Satirical <i>Punch</i> exaggeration vs urgent official house-to-house appeal on 30 September 1888.</li>
      </ul>
    </div>

    <div class="md-cap-strip md-cap-standalone">
      <b>SELF-CHECK:</b> Award <b>7–8/8</b> only if you used content details, own knowledge, AND provenance for <i>both</i> sources without writing &ldquo;biased = useless&rdquo;.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Practice Paper Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCrimePracticeModels3({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cp-model-fill" data-page="${pageNo}" data-kind="practice-models-3">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Practice Paper Grade 9 Answers (3 of 5)</div>
      <div class="mini-right">Section B &middot; Q3 &amp; Q4</div>
    </header>
    <div class="md-intro">
      <h1>Unseen Paper 1 Answers: Q3 Difference &amp; Q4 Explain Why</h1>
      <p>Check your Q3 names exact punishments from <i>both</i> eras, and your Q4 delivers 3 separate causal paragraphs (stopping at 1900).</p>
    </div>

    <div class="md-block md-block-padded md-block-p66">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3</span><span class="md-btitle">Punishments: Medieval vs Modern (Difference)</span></div>
        <span class="ex-marks">4 / 4 marks &middot; 6 mins</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One major difference was the shift away from <b>public corporal and capital punishment toward abolition and non-custodial sentences</b>. In the medieval period, serious felons faced public hanging and petty offenders endured stocks, pillories, or mutilation to deter neighbours through fear. In contrast, modern Britain abolished the death penalty for murder in 1965 and relies heavily on probation, community service orders, fines, and electronic tagging. Therefore, punishment shifted from public physical retribution toward reform and managed sentences.</p>
      </div>
    </div>

    <div class="md-block md-block-padded md-block-p66">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q4</span><span class="md-btitle">Changes in Policing, c1700&ndash;c1900 (3 Aspects)</span></div>
        <span class="ex-marks">12 / 12 marks &middot; 18 mins</span>
      </div>
      <div class="md-answer md-answer-p66">
        <p>One important reason policing changed in the period c1700&ndash;c1900 was the <b>pioneering work of the Fielding brothers at Bow Street</b>. In 1749, Henry and later Sir John Fielding realised unpaid parish constables could not handle London&rsquo;s rising highway robbery and theft. They trained paid Bow Street Runners to pursue criminals, published the <i>Hue and Cry</i> newspaper to spread descriptions nationwide, and launched Horse Patrols guarding main roads. Therefore, policing changed because the Fieldings proved organised, salaried detectives were far more effective than amateurs.</p>
        <p>Furthermore, policing changed dramatically when <b>Home Secretary Robert Peel founded the Metropolitan Police Force in 1829</b>. Rapid industrialisation swelled London&rsquo;s population past a million, leaving old night watchmen overwhelmed and sparking fear of riot and theft. Peel secured the 1829 Metropolitan Police Act placing three thousand uniformed, unarmed constables in blue coats on regular beats to deter crime visibly without looking like a repressive army. Consequently, Peel shifted policing onto a permanent, professional footing funded by taxes.</p>
        <p>Finally, policing expanded nationwide after the <b>1856 County and Borough Police Act and the creation of the CID in 1878</b>. Once railways linked towns and mobile gangs spread beyond London, Parliament compelled every council in 1856 to establish paid local police forces inspected by central government. Later, Scotland Yard founded the Criminal Investigation Department in 1878 using plain-clothes detectives, electric telegraphs, and case records to solve complex frauds and murders. As a result, policing changed from patchy parish patrols into a modern national service by 1900.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 12/12</div>
        <ul><li><b>3 cleanly distinct aspects:</b> Bow Street (1749) + Peel&rsquo;s Met (1829) + 1856 Act &amp; 1878 CID own knowledge.</li></ul>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Practice Paper Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCrimePracticeModels4({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page cp-model-fill" data-page="${pageNo}" data-kind="practice-models-4">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Practice Paper Grade 9 Answers (4 of 5)</div>
      <div class="mini-right">Section B &middot; Q5 (16 + 4 SPaG)</div>
    </header>
    <div class="md-intro">
      <h1>Unseen Paper 1 Answer: Q5 Full Essay (Modern Policing)</h1>
      <p><b>&ldquo;Science and technology was the main reason why policing changed, c1900&ndash;present.&rdquo;</b> &mdash; Model 16/16 + 4 SPaG.</p>
    </div>

    <div class="md-answer md-answer-p67" style="font-size:9.1pt;line-height:1.58;">
      <p>I strongly agree with this statement because breakthroughs in forensic science and digital technology transformed how crimes were detected, solved, and prevented from 1900 onwards, although specialisation inside forces and community initiatives like Neighbourhood Watch also reshaped modern policing.</p>
      <p><b>First, forensic science revolutionised detective proof and solved previously impossible cases.</b> Fingerprint databases replaced unreliable eyewitness memory early in the twentieth century, giving officers unique physical proof linking suspects directly to crime scenes. Even more dramatically, Sir Alec Jeffreys discovered forensic DNA profiling in 1984, first convicting Colin Pitchfork in 1988 while clearing an innocent man who had wrongly confessed. The later launch of the National DNA Database allowed detectives to crack decades-old cold cases within hours, fundamentally changing modern investigation.</p>
      <p><b>Second, transport, communications, and surveillance transformed everyday beat policing and prevention.</b> Patrol cars, two-way radios, and the 1937 999 emergency number ended officers&rsquo; isolation on foot beats and slashed response times across sprawling suburbs and motorways. By the late twentieth century, millions of CCTV cameras, Automatic Number Plate Recognition, Police National Computer records, and cybercrime tools shifted policing from reacting after offences occurred toward mass monitoring and rapid tracking. Technology therefore changed both the speed and the daily methods of ordinary constables.</p>
      <p><b>However, non-technological factors including specialisation and community partnerships also drove major change.</b> As crimes grew more complex, forces formed dedicated teams such as the Fraud Squad, dog handlers, and armed response units, moving far beyond Peel&rsquo;s single uniformed generalist. Meanwhile, rising burglary fears in 1982 prompted Neighbourhood Watch, reviving medieval-style community vigilance where residents report suspicious behaviour alongside local Police Community Support Officers. These structural shifts prove technology never operated in isolation.</p>
      <p><b>In conclusion, judging scale of operational transformation across the century, science and technology was clearly the main driver.</b> Specialised squads and Neighbourhood Watch improved cooperation and trust, yet DNA profiling, computers, radios, and CCTV completely redefined what officers could catch, prove in court, and monitor every single day.</p>
    </div>

    <div class="md-why md-why-lg" style="margin-top:2.8mm;">
      <div class="md-why-h">WHY THIS SCORES 16/16 + 4/4 SPaG</div>
      <ul>
        <li><b>3+ distinct aspects:</b> DNA &amp; fingerprints + cars/999/CCTV/computers + Specialisation &amp; Neighbourhood Watch own knowledge.</li>
        <li><b>Sharp sustained criteria:</b> Weighs &ldquo;scale of operational transformation across the century&rdquo;.</li>
      </ul>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Practice Paper Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCrimePracticeModels5({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page cp-model-fill" data-page="${pageNo}" data-kind="practice-models-5">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Practice Paper Grade 9 Answers (5 of 5)</div>
      <div class="mini-right">Section B &middot; Q6 (16 + 4 SPaG)</div>
    </header>
    <div class="md-intro">
      <h1>Unseen Paper 1 Answer: Q6 Full Essay (Prison Reform)</h1>
      <p><b>&ldquo;Prison reform in the 19th century was mainly designed to rehabilitate prisoners rather than punish them.&rdquo;</b> &mdash; Model 16/16 + 4 SPaG.</p>
    </div>

    <div class="md-answer md-answer-p67" style="font-size:9.1pt;line-height:1.58;">
      <p>I partially agree that early nineteenth-century reformers genuinely pursued moral rehabilitation, yet across the century as a whole, harsh deterrence and punishment outweighed reform, especially after the 1865 Prisons Act hardened conditions nationwide.</p>
      <p><b>On the one hand, campaigning reformers like John Howard and Elizabeth Fry clearly prioritised humane reform over cruelty.</b> Shocked by filthy gaols where warders charged fees for beds and clean water, Howard urged Parliament toward clean cells, paid staff, and separated offenders, helping inspire the 1774 Gaol Act. From 1813, Quaker reformer Elizabeth Fry transformed women&rsquo;s wards at Newgate by introducing sewing classes, Bible reading, trained female matrons, and decent food so released prisoners could earn honest livings. Their work influenced Robert Peel&rsquo;s 1823 Gaols Act, proving rehabilitation motivated key early legislation.</p>
      <p><b>Even Pentonville Prison, opened in 1842, blended rehabilitation with strict psychological isolation.</b> Under the Separate System, inmates spent twenty-three hours a day alone in single cells wearing masks during chapel and exercise so bad influences could not corrupt them while chaplains preached reflection and repentance. Supporters genuinely hoped solitude would turn thieves into honest Christians before release. However, extreme isolation caused widespread mental breakdown, suicide, and psychosis, showing that well-intentioned reform still inflicted severe suffering in practice.</p>
      <p><b>Crucially, by the 1860s Parliament pivoted decisively away from reform toward tough retributive deterrence.</b> Rising public panic over violent street crime, known as garrotting, plus the end of transportation by 1868 convinced ministers prisons had grown too soft. The 1865 Prisons Act enforced the Silent System across local gaols: hard, pointless labour such as the treadwheel, crank, and oakum-picking, bare plank beds, bland diets, and total silence punished bodies rather than educating minds. Reform had clearly lost ground to fear and economy.</p>
      <p><b>In conclusion, while Howard, Fry, and early Pentonville architects aimed to rehabilitate inmates, nineteenth-century prison reform ended dominated by deterrence and punishment.</b> Measured by actual daily prison regimes and national law across the whole century, the brutal 1865 Silent System proves punishment remained the overriding priority.</p>
    </div>

    <div class="md-why md-why-lg" style="margin-top:2.8mm;">
      <div class="md-why-h">WHY THIS SCORES 16/16 + 4/4 SPaG</div>
      <ul>
        <li><b>3 cleanly separated aspects:</b> Howard &amp; Fry + Pentonville 1842 Separate System + 1865 Silent System own knowledge!</li>
        <li><b>Zero conflation:</b> Distinguishes 1842 Separate System from 1865 Silent System with crystal clarity.</li>
      </ul>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Ready to self-mark? Turn right to p. ${pm.selfMark}!</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// SELF-MARK & LIVE 1-CLICK MOCK REVIEW QR (p. 89)
// =========================================================================

export function renderCrimePracticeSelfMarkPage({ meta, pm, qrSvg, pageNo, totalPages }) {
  const rows = [
    ['Q1(a)', '/ 2', 'H Division: Leman St / 575 officers / ~20 per shift + linked detail.', 'KT 5.3 (pp. 42–43)'],
    ['Q1(b)', '/ 2', 'Rookeries: dark alleys &amp; courts (Flower &amp; Dean / Dorset St) + policing impact.', 'KT 5.1 (pp. 38–39)'],
    ['Q2(a)', '/ 8', 'Sources A &amp; B evaluated separately: content + 1888 context + NOP.', 'KT 5.4 (pp. 44–45)'],
    ['Q2(b)', '/ 4', 'Quote inside Source B &rarr; linked Q &rarr; H Div books / MEPO 3 &rarr; how it helps.', 'p. 53 Matcher'],
    ['Q3', '/ 4', 'One clear difference backed by dated facts from BOTH Medieval &amp; Modern.', 'p. 54 Matrix'],
    ['Q4', '/ 12', '3 separate causes (Fieldings, Peel 1829, 1856/1878 CID) — zero conclusion!', 'KT 3.3 (pp. 26–27)'],
    ['Q5 / Q6', '/ 16', '3+ distinct aspects (beats 11/16 cap!) + sustained criteria verdict.', 'KT 3.4 / KT 4.2'],
    ['SPaG', '/ 4', 'Capitals, punctuation, paragraphing &amp; specialist spellings accurate.', 'p. 55 Bank'],
  ];

  return `
  <section class="page recto info-page selfmark-page" data-page="${pageNo}" data-kind="practice-selfmark">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Unseen Paper 1 Self-Marking Guide</div>
      <div class="mini-right">Option 10 &middot; Target Weak Spreads</div>
    </header>
    <div class="htu-head" style="margin-bottom:2.2mm;">
      <h1>Self-Mark Practice Paper 1 &amp; Lock Your Fixes</h1>
      <p>Mark honestly in green pen against pages ${pm.practiceModelsStart}&ndash;${pm.practiceModelsEnd}, record each mark below, and scan the QR for personalised feedback.</p>
    </div>

    <table class="sm-table">
      <thead>
        <tr><th style="width:12%;">Q</th><th style="width:12%;">Mark</th><th>Full-Mark Check (Tick if Hit!)</th><th style="width:22%;">Spread to Re-Blurt</th></tr>
      </thead>
      <tbody>
        ${rows
          .map(
            ([q, mk, crit, go]) =>
              `<tr><td class="sm-q"><b>${esc(q)}</b></td><td class="sm-mk">___ ${esc(mk)}</td><td class="sm-crit"><span class="chk-sq" style="margin-right:1.5mm;"></span>${crit}</td><td class="sm-go">${esc(go)}</td></tr>`,
          )
          .join('')}
        <tr class="sm-total-row">
          <td class="sm-q"><b>TOTAL</b></td>
          <td class="sm-mk"><b>___ / 52</b></td>
          <td colspan="2" class="sm-crit"><b>Use the individual question marks above &mdash; not your total alone &mdash; to pick your Top 3 Action Fixes.</b></td>
        </tr>
      </tbody>
    </table>

    <div class="sm-bench-strip">
      <b>Illustrative Benchmark Guide:</b> Pearson Edexcel Paper 1 Option 10 boundaries shift slightly each summer (for reference vs overall 168-mark scale, roughly <b>Grade 4: ~30&ndash;33/52 &middot; Grade 7: ~40&ndash;42/52 &middot; Grade 9: ~44&ndash;46/52</b> — indicative only).
    </div>

    <div class="sm-feedback-qr">
      <div class="sm-qr-box">${qrSvg(meta.mockReviewUrl)}</div>
      <div class="sm-qr-txt">
        <div class="cp-qr-kicker">FREE DIGITAL TOOL &middot; ZERO LOGINS &middot; 100% PRIVATE IN YOUR BROWSER</div>
        <h3>Get Tailored Question Feedback &amp; a Personalised Revision Plan</h3>
        <p>Scan this QR code to open HistoryStep&rsquo;s free <b>Mock Review Studio</b> with <b>all 7 questions from pages ${pm.practiceSecA}&ndash;${pm.practiceSecB} pre-loaded</b>. Enter your marks (picking Q5 or Q6) for instant targeted advice &mdash; zero sign-up or data upload.</p>
      </div>
    </div>

    <div class="sm-targets-wrap">
      <div class="sec-h">My Top 3 Exam-Day Fixes <span>Write concrete actions, not &ldquo;revise more&rdquo;</span></div>
      <div class="sm-target-box"><div class="sm-t-lbl">FIX 1 &mdash; Biggest mark-drop topic or question type (plus page number to re-blurt):</div><div class="line"></div><div class="line"></div></div>
      <div class="sm-target-box"><div class="sm-t-lbl">FIX 2 &mdash; One technique habit to fix next time (e.g. NOP, Q2b archive, 3rd aspect):</div><div class="line"></div><div class="line"></div></div>
      <div class="sm-target-box"><div class="sm-t-lbl">FIX 3 &mdash; Three exact dates, laws, or spellings to copy onto page ${pm.retest}:</div><div class="line"></div><div class="line"></div></div>
    </div>

    <div class="sm-retest-strip">
      <b>EXAM-WEEK NEXT STEP:</b> Turn over to pages <b>${pm.countdownPage}&ndash;${pm.evidenceSheetPage}</b> for your Calm 7-Day Exam Countdown and Night-Before 18 Killer Facts Sheet!
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// 7-DAY EXAM COUNTDOWN (p. 90) & 18 KILLER FACTS SHEET (p. 91)
// =========================================================================

export function renderCrimeCountdownPage({ meta, pm, pageNo, totalPages }) {
  const days = [
    ['DAY 7 (KT 1)', 'Re-blurt Medieval spreads KT 1.1–1.4 (pp. 6–13) + test Q1–Q10 (p. 56). Check Forest Laws, Wergild & 1215 Ordeal.'],
    ['DAY 6 (KT 2)', 'Re-blurt Early Modern KT 2.1–2.4 (pp. 14–21) + test Q21–Q30 (p. 58). Remember: English witches HANGED, not burned!'],
    ['DAY 5 (KT 3)', 'Re-blurt Industrial KT 3.1–3.4 (pp. 22–29) + test Q41–Q50 (p. 60). Separate 1842 Separate vs 1865 Silent System.'],
    ['DAY 4 (KT 4)', 'Re-blurt Modern KT 4.1–4.4 (pp. 30–37) + test Q61–Q70 (p. 62). Contrast COs vs Tolpuddle & check Derek Bentley (1953).'],
    ['DAY 3 (KT 5)', 'Re-blurt Whitechapel KT 5.1–5.5 (pp. 38–47) + study Map (p. 52) & Official Q2(b) Archive Matcher (p. 53).'],
    ['DAY 2 (MIX)', 'Test Synoptic Quiz (pp. 66–67) + read the 6 Confusion Busters & SPaG Spelling Bank (p. 55).'],
    ['NIGHT BEFORE', `NO CRAMMING! Spend 15 mins scanning Who’s Who (pp. 50–51), 15 Anchor Dates & Killer Evidence Sheet (p. ${pm.evidenceSheetPage}). Sleep early!`],
  ];

  const topics = [
    ['KT 1', 'Medieval (c1000–1500): Wergild, Forests, Church & Ordeal'],
    ['KT 2', 'Early Modern (c1500–1700): Heresy, 1605 Plot & Hopkins'],
    ['KT 3a', 'Industrial Crime: Highwaymen, Smugglers, 1736 & Tolpuddle'],
    ['KT 3b', 'Industrial Reform: Fieldings, Peel 1829, Fry & Pentonville'],
    ['KT 4a', 'Modern Crime & Policing: Tech, 999, Watch & DNA (1984)'],
    ['KT 4b', 'Modern Punishment: COs, Open Prisons, Bentley & 1965'],
    ['KT 5a', 'Whitechapel Life: Rookeries, Peabody, Workhouse & Migration'],
    ['KT 5b', 'Whitechapel Policing: H Div, Warren, 1888 & Q2(b) Archives'],
  ];

  return `
  <section class="page verso info-page eee-cd-page cp-cd-page" data-page="${pageNo}" data-kind="crime-countdown">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; 7-Day Exam-Week Revision Countdown</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>
    <div class="htu-head" style="margin-bottom:2.4mm;">
      <h1>Your Calm 7-Day Countdown to Paper 1</h1>
      <p>Tick off one short 20-minute block each evening during exam week &mdash; paired with your final confidence check across all 5 Key Topics.</p>
    </div>

    <div class="eee-cd-list">
      ${days
        .map(
          ([d, task]) =>
            `<div class="eee-cd-row"><div class="eee-cd-day"><span class="chk-sq"></span> <b>${esc(d)}</b></div><p>${esc(task)}</p></div>`,
        )
        .join('')}
    </div>

    <div class="cg-sec" style="margin-top:3.8mm;">
      <div class="sec-h">Final 8-Block Confidence Check <span>Tick Red, Amber, or Green &mdash; revisit any Red block first!</span></div>
      <table class="eee-rag-tbl">
        <thead><tr><th style="width:12%;">Block</th><th>Focus Summary</th><th style="width:10%;text-align:center;">Red</th><th style="width:12%;text-align:center;">Amber</th><th style="width:11%;text-align:center;">Green</th></tr></thead>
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

    <div class="eee-exam-ready-box" style="margin-top:3.8mm;">
      <div class="sec-h">Paper 1 Exam-Day Readiness Log <span>Fill this in on Day 1 so your morning feels calm</span></div>
      <div class="eee-ready-grid">
        <div><b>Paper 1 Exam Date &amp; Time:</b><div class="line"></div></div>
        <div><b>My Target Grade &amp; Score (/52):</b><div class="line"></div></div>
        <div><b>Last 2 Red/Amber Blocks to Re-Blurt:</b><div class="line"></div></div>
        <div><b>My 3 Must-Check Dates / Archives:</b><div class="line"></div></div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Exam-Week Countdown &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderCrimeEvidenceSheetPage({ meta, pm, pageNo, totalPages }) {
  const killerStats = [
    ['1066 Forest Laws', 'William I turned peasant hunting into royal crime; Murdrum fine replaced Anglo-Saxon Wergild.'],
    ['1166 Clarendon', 'Henry II sent travelling royal judges across England, building Common Law & shrinking Church courts.'],
    ['1215 Ordeal Ban', 'Pope Innocent III barred priests from Trial by Ordeal, forcing English courts onto Trial by Jury.'],
    ['1547 Vagrancy', 'Severe Tudor Act branding & temporarily enslaving sturdy beggars; 1576 added Houses of Correction.'],
    ['1605 Plot', '36 gunpowder barrels under Parliament; Catesby & Fawkes tortured and hanged, drawn & quartered.'],
    ['1645–47 Hopkins', 'East Anglian witch-hunts (~100 executed). English witches were HANGED, NEVER burned!'],
    ['1736 Act', 'Witchcraft decriminalised — claiming magical powers became fraud instead of a capital felony.'],
    ['1749 Bow Street', 'Fielding brothers formed paid Bow Street Runners, Hue and Cry paper & later Horse Patrols.'],
    ['1829 Met Police', 'Robert Peel put 3,000 unarmed, uniformed constables on London beats (after 1823 Gaols Act).'],
    ['1834 Tolpuddle', 'Six Dorset labourers transported for secret trade-union oath; pardoned in 1836 after mass protests.'],
    ['1842 Pentonville', 'Separate System: 23 hrs/day solitary cells for reflection — NOT the 1865 Silent System hard labour!'],
    ['1868 Turning Pt', 'Last public execution (Michael Barrett) & final convict ship to Australia ended both deterrence mainstays.'],
    ['1878 CID', 'Scotland Yard plain-clothes detective branch launched (after 1856 compulsory county police forces).'],
    ['1953 / 1965', 'Derek Bentley hanged under joint enterprise (pardoned 1998) — fuelled 1965 death penalty abolition.'],
    ['1984 DNA', 'Sir Alec Jeffreys discovered DNA profiling (Leicester); first convicted Colin Pitchfork in 1988.'],
    ['30,000 / 233', '1881 Whitechapel extreme-poverty residents & 233 common lodging houses (~8,500 beds at 4d/night).'],
    ['575 Officers', 'Met Police H Division (Leman St) — ~20 constables per shift vs City border at Mitre Square.'],
    ['1875 / 1881', 'Artisans’ Dwellings Act cleared slums; Peabody Estate (286 flats, 3s–6s rent) excluded poorest casuals.'],
  ];

  return `
  <section class="page recto info-page eee-ev-page" data-page="${pageNo}" data-kind="crime-evidence">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Night-Before Killer Evidence Sheet</div>
      <div class="mini-right">18 Grade-9 Facts &middot; Paper 1 Pacing</div>
    </header>
    <div class="htu-head" style="margin-bottom:2.2mm;">
      <h1>Night-Before Sheet: 18 Killer Facts, Stats &amp; Phrases</h1>
      <p>Read this single page the night before Paper 1 &mdash; every stat below drops straight into Q1&ndash;Q6 to lock in Grade 8&ndash;9 accuracy.</p>
    </div>

    <div class="eee-ev-grid">
      ${killerStats
        .map(([stat, desc]) => `<div class="eee-ev-card"><b>${esc(stat)}</b><span>${esc(desc)}</span></div>`)
        .join('')}
    </div>

    <div class="md-compare-card" style="margin-top:auto;margin-bottom:2.2mm;">
      <div class="md-compare-h">PAPER 1 EXAM-ROOM CLOCK (2025/2026+ · 1 HR 20 MINS TOTAL = 80 MINS)</div>
      <table class="md-diag-tbl">
        <thead><tr><th>Section</th><th>Marks</th><th>Time Budget</th><th>Hard Stop Rule</th></tr></thead>
        <tbody>
          <tr><td><b>Sec A: Whitechapel</b></td><td>16 marks</td><td><b>25 mins</b></td><td>Q1a/b (5m) &rarr; Q2a (14m, separate!) &rarr; Q2b (6m, exact archive!). Move on at 25m!</td></tr>
          <tr><td><b>Sec B: Thematic</b></td><td>36 marks (+4 SPaG)</td><td><b>55 mins</b></td><td>Q3 (6m) &rarr; Q4 (18m, 3 causes) &rarr; Q5/6 (28m, 3+ aspects) &rarr; SPaG check (3m).</td></tr>
        </tbody>
      </table>
    </div>

    <div class="ex-check-strip">
      <b>FINAL 3-SECOND MANTRA:</b> <b>3+ Aspects</b> on Q4 &amp; Q5/Q6 &middot; <b>Zero &ldquo;internet&rdquo;</b> on Q2(b) &middot; <b>Witches HANGED</b> &middot; <b>Strictly c1000&ndash;present!</b>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Complete Q1&ndash;Q120 Quiz Answer Key starts on p. ${pm.quizAnsStart} &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// KDP UPLOAD LISTING SHEET (Crime and Punishment, 98p)
// =========================================================================

export function buildCrimeListingSheetMd({ meta, data, dims, interiorFile, coverFile }) {
  return `# Amazon KDP Upload Listing Sheet — ${meta.displayTitle}

> **Generated:** ${new Date().toISOString().slice(0, 10)} · **Files in this folder:** \`${interiorFile}\` & \`${coverFile}\`

---

## 1. Exact Paperback Details (Tab 1 in KDP)

| Field | Value to Paste |
| :--- | :--- |
| **Language** | English |
| **Book Title** | \`Crime and Punishment in Britain: The 1-Min Knowledge & Blurt Revision Book\` |
| **Subtitle** | \`${meta.kdpSubtitle}\` |
| **Series** | \`HistoryStep GCSE 1-Min Knowledge & Blurt Revision Series\` |
| **Edition Number** | \`1\` |
| **Author** | First Name: *(your chosen public first name / pen name)* · Last Name: *(your chosen surname / pen name)* |
| **Publishing Rights** | Select **I own the copyright and I hold necessary publishing rights.** |
| **Primary Marketplace** | **Amazon.co.uk** |
| **Categories (UK — NOT Teacher Training!)** | 1. \`Young Adult > Education & Reference > History\`<br>2. \`Young Adult > Education & Reference > Study Guides > GCSE\` |
| **Reading Age** | Min: \`14\` · Max: \`17\` |

### 7 Backend Keywords (Paste One Per Box)
${meta.kdpKeywords.map((k, i) => `${i + 1}. \`${k}\``).join('\n')}

### Ready-to-Paste Amazon Book Description (HTML Supported by KDP)
\`\`\`html
<p><b>Most GCSE History students know they should revise — fewer know how to keep 1,000 years of laws, policing, prisons, and Whitechapel archives straight on exam day.</b></p>
<p>The <b>HistoryStep 1-Min Knowledge &amp; Blurt Revision Book</b> pairs explained revision notes AND spacious active-recall blurt sheets inside one calm 98-page A4 paperback:</p>
<ul>
  <li><b>Left Page (Knowledge Sheet):</b> 3 core pillars, 9 explained specifics with bolded dates and names, causal <b>&rarr;</b> links, Verdict, <i>Or argue</i> counter-point, and offline Going Deeper clues.</li>
  <li><b>Right Page (Recall Blurt Sheet):</b> Cover the left page, blurt from memory on 8.5&nbsp;mm ruled lines, uncover straight away, and fix every gap in green pen — zero phone needed.</li>
</ul>
<p><b>Inside this ${dims.totalPages}-page A4 book (aligned to Pearson Edexcel GCSE 9–1 Paper 1, Option 10, 2026 onwards):</b></p>
<ul>
  <li>All <b>5 Key Topics strictly from c1000</b> (Medieval Anglo-Saxons &amp; Normans through Modern DNA policing + Whitechapel c1870–c1900, incl. Archival Sources).</li>
  <li><b>${data.lessons.length} facing blurt spreads</b> (${data.lessons.length * 9} explained facts + causal links), <b>Who&rsquo;s Who Dossier (18 figures) + 15 Anchor Dates</b> &amp; <b>25-row Re-Test List</b>.</li>
  <li><b>Whitechapel Precinct Map &amp; Q2(b) Archive Source Matcher</b> (stops students losing marks to vague &ldquo;police records&rdquo; answers!).</li>
  <li><b>1,000-Year Change vs Continuity Matrix</b> + <b>6 Examiner Confusion Busters</b> (Tolpuddle vs COs, Separate vs Silent, English witches hanged not burned, c1000 vs OCR c1250) + <b>+4 SPaG Spelling Bank</b>.</li>
  <li><b>120 Quick-Fire Retrieval Quiz Questions</b> (KT 1–KT 5 + 20-question Mixed-Era Synoptic Challenge) with a <b>complete 6-page Answer Key</b>.</li>
  <li><b>Full Unseen 52-Mark Practice Paper 1</b> + <b>8 ruled timed writing pages</b> + complete Grade 9 worked answers (covering Q1–Q4 AND BOTH Q5 &amp; Q6 + SPaG) + <b>free QR Mock Review Studio</b>.</li>
  <li><b>7-Day Exam Countdown &amp; Night-Before 18 Killer Facts Sheet</b> + Paper 1 1h 20m Exam-Room Clock.</li>
  <li><b>Free QR Digital Companion:</b> British Studio 1-Min Audio Recaps &amp; Hide &amp; Blurt mode at historystep.co.uk (zero logins, zero ads).</li>
</ul>
<p><b>100% genuine Public Domain museum archives — zero AI-generated artwork.</b> Independent publication by HistoryStep; not endorsed by or affiliated with Pearson Education Ltd or Edexcel.</p>
\`\`\`

---

## 2. Exact Paperback Content & Print Settings (Tab 2 in KDP)

| Setting | Exact Selection |
| :--- | :--- |
| **ISBN** | **Free KDP ISBN (£0 — Phase 1 locked)** *(leave Expanded Distribution **OFF**)* |
| **Low-Content Book?** | **LEAVE UNTICKED!** *(Full educational revision book with 50%+ explained content.)* |
| **Large-Print Book?** | Leave unticked |
| **AI-Generated Content Disclosure** | **Yes** — Texts: \`Some sections, with extensive editing\`; Images: \`None\`; Translations: \`None\` |
| **Ink and Paper Type** | **Black & white interior with white paper** |
| **Trim Size** | **8.27 x 11.69 in (A4)** |
| **Bleed Settings** | **No Bleed** |
| **Paperback Cover Finish** | **Matte** |
| **Manuscript Upload** | \`${interiorFile}\` (**${dims.totalPages} pages**, 595.28 × 841.89 pt) |
| **Cover Upload** | Upload print-ready PDF → \`${coverFile}\` (**${dims.coverWIn} × ${dims.coverHIn} in** · spine **${dims.spineIn} in / ${dims.spineMm} mm** · **${dims.coverWPt} × ${dims.coverHPt} pt**) |
| **Barcode Checkbox** | **LEAVE UNTICKED** *(Pure solid white 56 × 34 mm barcode reserve.)* |

---

## 3. UK Pricing & Profit Breakdown (Tab 3 in KDP)

- **Printing Cost (Amazon.co.uk, Large Trim A4, B&W, 24–110p flat tier):** **£2.15** per copy
- **Royalty Rate:** **60%** at £7.99+

| UK List Price | Printing Cost | Net Royalty Per Copy Sold |
| :---: | :---: | :---: |
| **£7.99** *(Recommended — series standard!)* | £2.15 | **£2.64** |
| **£8.99** | £2.15 | **£3.24** |
| **£9.99** | £2.15 | **£3.84** |
`;
}

// =========================================================================
// SCOPED CSS FOR CRIME & PUNISHMENT (ZERO IMPACT ON OTHER BOOKS)
// =========================================================================

export const CRIME_EXTRA_CSS = `
  /* 21-row Contents page balanced fill (0px overflow, <=14mm gap) */
  .cp-ct-21 .ct-table td { padding: 2.35mm 2mm; font-size: 7.9pt; }
  .cp-ct-21 .ct-table th { padding: 1.9mm 2mm; font-size: 6.8pt; }
  .cp-ct-21 .ct-backmatter { margin-top: auto; padding: 4.5mm 4.5mm; margin-bottom: 1.5mm; }
  .cp-ct-21 .ct-bm-title { font-size: 7.6pt; margin-bottom: 2.2mm; }
  .cp-ct-21 .ct-bm-grid { gap: 2.3mm 4mm; font-size: 7.9pt; }

  /* Roadmap p. 5 (0px overflow) & Big Picture p. 48 (balanced vertical fill) */
  .cp-roadmap .htu-head { margin-bottom: 1.4mm; }
  .cp-roadmap .rm-list { gap: 1.4mm; margin-bottom: 1.8mm; }
  .cp-roadmap .rm-row { padding: 1.85mm 2.8mm; }
  .cp-roadmap .rm-row p { font-size: 7.35pt; line-height: 1.28; }
  .cp-roadmap .rm-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 2.4mm; margin-top: 1mm; }
  .cp-roadmap .rm-box { padding: 1.9mm 2.6mm; }
  .cp-roadmap .rm-item { padding: 0.9mm 0; font-size: 7.15pt; line-height: 1.28; }
  .bp-kt-stack { display: flex; flex-direction: column; gap: 3.1mm; margin-top: 2.2mm; flex: 1; justify-content: space-between; margin-bottom: 2.4mm; }
  .bp-kt-card { border: 0.9pt solid #111; border-radius: 2mm; padding: 3mm 3.4mm; background: #fff; flex: 1; display: flex; flex-direction: column; justify-content: center; }
  .bp-kt-h { display: flex; gap: 2.5mm; align-items: baseline; border-bottom: 0.6pt solid #ddd; padding-bottom: 1.2mm; margin-bottom: 1.4mm; font-size: 8.7pt; }
  .bp-kt-h b { background: #0f243e; color: #fff; padding: 0.4mm 1.8mm; border-radius: 1mm; font-size: 7.2pt; }
  .bp-kt-grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 3.2mm; }
  .bp-kt-grid p { font-size: 7.65pt; line-height: 1.4; margin-top: 0.6mm; }
  .bp-tag { font-size: 6.45pt; font-weight: 800; letter-spacing: 0.06em; color: #555; }

  /* Feature Spreads (pp. 52–55) */
  .cp-map-frame { border: 1.1pt solid #111; border-radius: 2mm; overflow: hidden; margin: 1.2mm 0 2.6mm; background: #faf9f6; }
  .cp-map-frame svg { width: 100%; height: auto; display: block; }
  .cp-stats-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2.4mm; margin-bottom: 2.8mm; }
  .cp-stat-card { border: 0.85pt solid #111; border-radius: 1.6mm; padding: 2.4mm 2.6mm; background: #fff; display: flex; flex-direction: column; gap: 0.9mm; }
  .cp-stat-card b { font-size: 8.7pt; color: #0f243e; }
  .cp-stat-card span { font-size: 7.15pt; line-height: 1.35; color: #222; }
  .cp-q1-hooks { border: 0.9pt solid #111; border-radius: 1.8mm; padding: 3mm 3.4mm; background: #fff; flex: 1; display: flex; flex-direction: column; justify-content: center; margin-bottom: 2.6mm; }
  .cp-hooks-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.6mm 3.8mm; font-size: 7.35pt; line-height: 1.38; margin-top: 1.6mm; }
  .cp-arch-tbl { width: 100%; border-collapse: collapse; font-size: 7.75pt; line-height: 1.42; flex: 1; }
  .cp-arch-tbl th { background: #0f243e; color: #fff; padding: 2.5mm 2.4mm; text-align: left; font-size: 7.2pt; }
  .cp-arch-tbl td { border: 0.6pt solid #999; padding: 3.8mm 2.4mm; vertical-align: middle; }
  .cp-ban-strip { border: 1.2pt dashed #111; background: #f6f4ef; border-radius: 1.6mm; padding: 3mm 3.4mm; margin-top: 3.2mm; }
  .cp-ban-h { font-size: 7.25pt; font-weight: 800; letter-spacing: 0.04em; color: #0f243e; margin-bottom: 1.1mm; }
  .cp-ban-strip p { font-size: 7.6pt; line-height: 1.45; }
  .cp-chain-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.4mm; margin-top: 1.4mm; font-size: 7.3pt; line-height: 1.38; }
  .cp-chain-grid > div { border-left: 2pt solid #0f243e; padding-left: 2mm; }
  .cp-matrix-tbl { width: 100%; border-collapse: collapse; font-size: 7.55pt; line-height: 1.4; }
  .cp-matrix-tbl th { background: #0f243e; color: #fff; padding: 2.2mm 2mm; text-align: left; font-size: 7pt; }
  .cp-matrix-tbl td { border: 0.6pt solid #888; padding: 2.9mm 2mm; vertical-align: top; }
  .cp-buster-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3.4mm; flex: 1; margin-bottom: 3mm; }
  .cp-buster-card { border: 0.95pt solid #111; border-radius: 1.8mm; padding: 3.8mm 3.4mm; background: #fff; display: flex; flex-direction: column; justify-content: center; }
  .cp-buster-h { font-size: 8.5pt; font-weight: 800; color: #0f243e; border-bottom: 0.7pt solid #ddd; padding-bottom: 1.3mm; margin-bottom: 1.8mm; }
  .cp-buster-card p { font-size: 7.85pt; line-height: 1.48; }

  /* Practice Paper Sec A (p. 74) — crisp portrait Punch + notice text side by side */
  .cp-secA .pr-head { display: flex; justify-content: space-between; align-items: center; gap: 3mm; margin-bottom: 2.2mm; }
  .cp-secA .pr-head h1 { font-size: 16.5pt; line-height: 1.12; }
  .cp-secA .pr-marks-box { display: flex; flex-direction: column; align-items: center; justify-content: center; background: #0f243e; color: #fff; padding: 2mm 3.4mm; border-radius: 1.5mm; white-space: nowrap; }
  .cp-secA .pr-marks-box b { font-size: 11.5pt; line-height: 1.05; }
  .cp-secA .pr-marks-box span { font-size: 7pt; opacity: 0.9; }
  .cp-secA .pr-sources-grid { display: grid; grid-template-columns: 0.94fr 1.06fr; gap: 3mm; margin: 2.4mm 0 3mm; }
  .cp-secA .pr-src-card { border: 0.9pt solid #111; border-radius: 1.5mm; padding: 2.2mm 2.6mm; background: #fff; display: flex; flex-direction: column; }
  .cp-secA .pr-src-prov { font-size: 7.1pt; line-height: 1.32; color: #222; border-bottom: 0.6pt solid #ddd; padding-bottom: 1.2mm; margin-bottom: 1.6mm; }
  .cp-secA .pr-src-photo img { width: 100%; height: 90mm; object-fit: contain; display: block; background: #fafafa; }
  .cp-secA .pr-src-text p { font-family: 'Lora', Georgia, serif; font-size: 9.2pt; line-height: 1.56; color: #111; }
  .cp-secA .pr-q-stack { display: flex; flex-direction: column; gap: 2.8mm; }
  .cp-secA .pr-turn-note { margin-top: auto; }
  .cp-secB .pr-q-card { padding: 3.1mm 3.4mm; margin-bottom: 2.8mm; }
  .cp-secB .pr-planning-note { margin-top: auto; }

  /* Model & Answer Pages (pp. 70–73, 84–88) — calm, generous fill <=12mm gap */
  .cp-model-fill .md-block-padded { flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 4.5mm 4.6mm; margin-bottom: 3.2mm; }
  .cp-p72 .md-block-padded { flex: none; padding: 3.4mm 4mm; margin-bottom: 3.2mm; }
  .cp-p72 .md-block-padded:last-of-type { flex: 1; justify-content: center; margin-bottom: 2.8mm; }
  .cp-p72 .md-answer-p66 { font-size: 9.2pt; line-height: 1.56; }
  .cp-p72 .md-answer-p66 p { margin-bottom: 2.6mm; }
  .cp-p72 .md-answer-p66 p:last-child { margin-bottom: 0; }
  .cp-model-fill[data-kind="models-secA-q2a"] .md-answer-p65,
  .cp-model-fill[data-kind="models-secB-q5-q6"] .md-answer-p67,
  .cp-model-fill[data-kind="practice-models-2"] .md-answer,
  .cp-model-fill[data-kind="practice-models-4"] .md-answer,
  .cp-model-fill[data-kind="practice-models-5"] .md-answer { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 2.8mm; font-size: 9.4pt !important; line-height: 1.56 !important; padding: 2.8mm 4.2mm; margin-bottom: 2.8mm; }
  .cp-model-fill[data-kind="models-secA-q2a"] .md-src-photo img { height: 64mm; width: 100%; object-fit: contain; display: block; background: #fafafa; }
  .cp-model-fill[data-kind="practice-models-2"] .md-answer p,
  .cp-model-fill[data-kind="practice-models-4"] .md-answer p,
  .cp-model-fill[data-kind="practice-models-5"] .md-answer p { font-size: 9.55pt !important; line-height: 1.58 !important; }
  .cp-model-fill .md-cap-standalone { margin-top: auto; margin-bottom: 2.2mm; }
  .cp-model-fill .md-why-lg { margin-top: 1.8mm; margin-bottom: 2.4mm; }

  /* Writing Booklet & Countdown (pp. 76, 90) */
  .exw-fu-tbl .exw-fu-box { height: 24mm; border: 0.7pt solid #666; background: #fff; }
  .cme-plan-strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; margin-bottom: 2.2mm; }
  .cme-plan-strip > div { border: 0.8pt solid #000; border-radius: 1mm; padding: 1.6mm 2mm; min-height: 19mm; background: #fafafa; font-size: 7.2pt; }
  .eee-plan-tall > div { min-height: 24mm; }
  .eee-cd-list { display: flex; flex-direction: column; gap: 2mm; }
  .eee-cd-row { display: grid; grid-template-columns: 31mm 1fr; gap: 2.5mm; align-items: center; border: 0.85pt solid #000; border-radius: 1mm; padding: 1.9mm 3mm; background: #fff; }
  .eee-cd-row:nth-child(even) { background: #f9fafb; }
  .eee-cd-day { font-size: 7.5pt; color: #000; display: flex; align-items: center; gap: 1.5mm; white-space: nowrap; }
  .eee-cd-row p { font-size: 7.75pt; line-height: 1.34; color: #1f2937; }
  .eee-rag-tbl { width: 100%; border-collapse: collapse; font-size: 7.75pt; line-height: 1.3; }
  .eee-rag-tbl th { background: #000; color: #fff; font-size: 6.95pt; text-transform: uppercase; letter-spacing: 0.05em; text-align: left; padding: 1.8mm 2.2mm; border: 0.6pt solid #000; }
  .eee-rag-tbl td { padding: 2.15mm 2.2mm; border: 0.6pt solid #9ca3af; color: #111827; }
  .eee-rag-tbl tr:nth-child(even) td { background: #f9fafb; }
  .eee-exam-ready-box { border: 1pt solid #000; border-radius: 1.4mm; padding: 3mm 3.6mm; background: #fff; margin-top: 3.4mm !important; margin-bottom: 2.4mm; flex: 1; display: flex; flex-direction: column; justify-content: center; }
  .eee-ready-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3.2mm 4.6mm; margin-top: 2mm; font-size: 7.6pt; }
  .eee-ready-grid .line { border-bottom: 0.65pt solid #666; height: 8mm; }
  .eee-ev-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.3mm; flex: 1; margin-bottom: 2.8mm; }
  .eee-ev-card { border: 0.9pt solid #000; border-top: 2pt solid #000; border-radius: 1mm; padding: 2mm 2.4mm; background: #fff; display: flex; flex-direction: column; justify-content: flex-start; }
  .eee-ev-card b { font-family: 'Lora', Georgia, serif; font-size: 9pt; color: #000; margin-bottom: 0.8mm; display: block; }
  .eee-ev-card span { font-size: 7.25pt; line-height: 1.33; color: #1f2937; display: block; }
`;
