/**
 * scripts/lib/kdp_book_weimar.mjs
 *
 * Unit-specific data, quiz selector, Who's Who dossier, 2026+ Paper 3
 * Exam Technique, Annotated Grade 9 Models, Unseen Practice Paper 3,
 * Ruled 90-Minute Writing Booklet, Self-Marking Guide & KDP Listing Sheet
 * for Edexcel GCSE (9–1) History Paper 3 (Option 31):
 * Weimar & Nazi Germany, 1918–39 (`weimar_nazi_germany`).
 *
 * 100% commercially cleared museum provenance, zero AI artwork,
 * zero synthetic historian attributions, strictly calibrated to
 * `data/calibration/examiner_memory_bank.json`.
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

export const WEIMAR_META = {
  unitId: 'weimar_nazi_germany',
  slug: 'weimar-nazi-germany',
  mockReviewUrl:
    'https://historystep.co.uk/?view=mock-review&unit=weimar_nazi_germany&papers=p3&p3=31&mp_p3=kdp_book_unseen_1',
  fileBase: 'HistoryStep-GCSE-Weimar-Nazi-Germany-KDP',
  shortTitle: 'Weimar & Nazi Germany',
  displayTitle: 'Weimar & Nazi Germany',
  subtitle: '1918–1939',
  coverSubline: '1918–1939',
  coverTitleFontPt: 36,
  coverSubFontPt: 15.2,
  coverSubFontWeight: 700,
  coverSubLetterSpacing: '0.12em',
  coverPaperPill: 'FOR EDEXCEL · PAPER 3',
  coverTag: 'FOR EDEXCEL GCSE (9–1) HISTORY · 2026 ONWARDS',
  bookStrap: 'THE 1-MIN KNOWLEDGE & BLURT REVISION BOOK',
  specCode: 'Option 31 (1HI0/31)',
  examPaper: 'Paper 3: Modern Depth Study',
  paperShort: 'Paper 3',
  optionShort: 'Option 31',
  spineCode: 'P3 · 31',
  archiveStampRef: 'CATALOGUE REF: HS-31-1918',
  archiveStampNote: '100% REAL ARCHIVES · 0% AI-GENERATED PHOTOS.',
  ownerLostLine:
    'If found, please return to the owner above promptly before their next mock.',
  retestCuratorNote:
    'Curator’s note: Even historians double-check whether the Dawes Plan was 1924 and the Young Plan was 1929. Write your tricky ones here.',
  examinerWarning:
    'May include accurately spelling Gleichschaltung under timed exam pressure.',
  examDuration: '1 hr 30 mins',
  examDurationLong: '1 Hour 30 Minutes',
  ktCountLabel: '4',
  ktSpanLabel: 'KT 1–KT 4',
  eraLabel: '1918–1939',
  roadmapTitle: '21-Year Big Picture & Paper 3 Map',
  roadmapSub:
    'Keep this one-page roadmap in mind as you revise each spread — Paper 3 constantly rewards tracking how crises, choices, terror, and propaganda shifted Germany between 1918 and 1939.',
  bigPictureTitle: 'Connecting the 4 Key Topics',
  bigPictureSub:
    'Use this page after finishing the spreads to link Weimar’s fragility, Hitler’s rise, Nazi dictatorship, and daily life into one clear 1918–39 story before timed practice.',
  bigPictureThreadLabel: 'Big Thread Across 1918–1939',
  bigPictureThreadPrompt:
    'How did democracy collapse into dictatorship — and why did terror and propaganda affect different Germans so unevenly?',
  whosWhoSub1: 'Weimar Republic & Hitler’s Rise',
  whosWhoSub2: 'Dictatorship, Control & Daily Life',
  whosWhoTitle1: 'Who’s Who: Weimar & Hitler’s Rise (1918–1933)',
  whosWhoTitle2: 'Key Figures: Dictatorship, Opposition & Life (1933–1939)',
  whosWhoLead1:
    'Top-band Paper 3 answers pair named politicians, rivals, and institutions with exact dates. Cover the details beneath each name to test dates, events, and exam value.',
  whosWhoLead2:
    'Exact names, dates, and examiner takeaways for KT 3–KT 4 essays — plus the 15 anchor dates you should recall instantly in the exam room.',
  anchorDatesHeading: '15 MUST-KNOW ANCHOR DATES · 1918–1939',
  modelsCountLabel: '6',
  modelsTocLabel: '6 Grade 9 Worked Model Answers',
  modelsCoverLabel: '6 Annotated Models',
  practiceTitle: 'Unseen Practice Paper 3 (52m)',
  practiceShortTitle: 'Unseen Paper 3 + Grade 9 Models',
  practiceFullBlurb:
    'Exam Technique Cheat Sheet, 6 Annotated Models, full 52-mark Unseen Paper + 8 Ruled Writing Pages, Grade 9 Answers & Instant Feedback QR.',
  backCoverLead:
    'Everything you need for <b>Edexcel Paper 3 (Option 31)</b> in one calm 96-page workbook &mdash; updated for 2026+ exams, combining clear notes, blurt sheets, quick-fire quizzes, a full unseen mock, and free audio.',
  backCoverDisclaimer:
    'Independent study guide aligned to Pearson Edexcel GCSE (9&ndash;1) History Paper 3 (Option 31, 2026 onwards); not endorsed by or affiliated with Pearson Education Ltd or Edexcel. 100% genuine museum archives &mdash; cover: Reichstag, Berlin (9 Nov 1918), Public Domain.',
  backCoverKts: [
    { id: 'KT 1', sub: 'Weimar Republic<br>1918–1929' },
    { id: 'KT 2', sub: 'Hitler’s Rise<br>1919–1933' },
    { id: 'KT 3', sub: 'Nazi Control<br>1933–1939' },
    { id: 'KT 4', sub: 'Life in Germany<br>1933–1939' },
  ],
  coverUspBullet3: 'Unseen Paper 3, Writing Pages & Grade 9 Models',
  howToUseTip3Prefix: 'Check Who’s Who, Quizzes, Exam Models & Unseen Paper at the back:',
  howToUseMixTitle: 'Mix Across Topics',
  howToUseExamText: 'Paper 3 technique, 6 Grade 9 worked models, and a full <b>Unseen Practice Paper 3</b> with 8 ruled exam writing pages.',
  howToUseLadderPreExam: 'Jump between KT 1–KT 4 randomly to practise causation, sources, and interpretations.',
  backCoverQuizBlurb:
    'Tiered recall questions across every Key Topic plus Mixed-KT Challenges with a full Answer Key — ideal for solo checking or testing with family or friends.',
  copyrightProvenanceHtml:
    '<p><b>Worked model &amp; practice primary sources:</b> Page {modelsStart} Source A &mdash; adapted from Chancellor Gustav Stresemann&rsquo;s Rentenmark Decree (15 November 1923), <i>Reichsgesetzblatt</i> Part I, official German statute law (Public Domain). Page {modelsStartPlus1} Source B &mdash; adapted from the Reichstag Fire Emergency Decree (28 February 1933), <i>Reichsgesetzblatt</i> Part I, No. 17 (Public Domain). Page {modelsStartPlus1} Source C &mdash; VE 301 <i>Volksempf&auml;nger</i> radio receiver (c. 1938), Rijksmuseum, Amsterdam (NG-2009-110, CC0 1.0 Public Domain Dedication). Page {practiceSecA} Source A &mdash; adapted from the Law for the Encouragement of Marriage (1 June 1933), <i>Reichsgesetzblatt</i> Part I, No. 62 (Public Domain). Page {practiceSecB} Source B &mdash; boycott outside N. Israel department store, Berlin (1 April 1933), Narodowe Archiwum Cyfrowe / National Digital Archives of Poland (NAC 3/1/0/17/12414/34, Public Domain Mark 1.0 / EU Anonymous Expired). Page {practiceSecB} Source C &mdash; adapted from the British Consul-General&rsquo;s report from Frankfurt on <i>Kristallnacht</i> (11 November 1938), The National Archives, Kew (FO 371/21637, Pre-1976 Crown Copyright Expired / Public Domain). Interpretations 1 &amp; 2 are original HistoryStep modern-perspective extracts written without fictional or copyrighted historian attributions.</p>',
  backInsideMockBullet:
    '<b>Full Printable Mock Papers &amp; Mark Schemes</b> &mdash; practise Paper 3 under authentic 1h 30m timing.',
  accentNavy: '#0f243e',
  accentGold: '#d9a441',
  accentCream: '#faf7f0',
  coverImage: '/images/weimar_nazi_germany/kdp_cover_reichstag_proclamation_1918.jpg',
  coverCaption:
    'Crowds outside the Reichstag during the proclamation of the German Republic, 9 November 1918 (Public Domain)',
  coverCreditFull:
    'Front cover plate: Crowds gathered outside the Reichstag building in Berlin during Philipp Scheidemann’s proclamation of the German Republic, 9 November 1918, International Film Service press photograph, US National Archives (NARA NAID 31478581, 165-WW-160A-35). Public Domain.',
  sourceAImage: '/images/weimar_nazi_germany/kt3/wng_l11_s1_volksempfaenger_ve301_hires.jpg',
  practiceSourceAImage: '/images/weimar_nazi_germany/kt4/wng_kt4_l16_s1_boycott_israel_store_1933.jpg',
  practiceSourceACropBottomPx: 38,
  practiceSourceACropRect: { leftPct: 0, topPct: 0.36, widthPct: 0.62, heightPct: 0.58 },
  ktSummaries: [
    {
      id: 'KT 1',
      name: 'The Weimar Republic, 1918–29',
      turningPoint:
        '1918 revolution, Constitution flaws, Versailles (1919), 1923 Ruhr/hyperinflation, then Stresemann’s Rentenmark, Dawes & Young Plans, Locarno & League.',
      continuity:
        'Heavy reliance on US loans, proportional representation instability, Article 48 loopholes & fierce nationalist anger persisted beneath the Golden Years.',
    },
    {
      id: 'KT 2',
      name: 'Hitler’s Rise to Power, 1919–33',
      turningPoint:
        'DAP/25-Point Programme, failed 1923 Putsch, Bamberg reorganisation (1926), Wall Street Crash (1929), 6m jobless & January 1933 backstairs deal.',
      continuity:
        'Voters gave the Nazis only 2.6% in 1928 and dropped them in Nov 1932 — elite miscalculation by Papen & Hindenburg opened the door.',
    },
    {
      id: 'KT 3',
      name: 'Nazi Control & Dictatorship, 1933–39',
      turningPoint:
        'Reichstag Fire, Enabling Act (1933), Night of the Long Knives, Army Oath (1934), SS/Gestapo terror, Goebbels’ propaganda & 1936 Berlin Olympics.',
      continuity:
        'Church groups (Confessing Church, Pius XI), Edelweiss Pirates, Swing Youth & quiet grumbling showed Nazi control was wide but never total.',
    },
    {
      id: 'KT 4',
      name: 'Life in Nazi Germany, 1933–39',
      turningPoint:
        'Marriage Loans & Mother’s Cross, compulsory Hitler Youth (1936/39), RAD/autobahns/KdF, 1933 boycott, Nuremberg Laws (1935) & Kristallnacht (1938).',
      continuity:
        'Rearmament forced women back to work; invisible unemployment & wage freezes masked real costs while persecution destroyed minority lives.',
    },
  ],
  seriesOthers: [
    { title: 'Medicine Through Time, c1250–present', meta: 'Paper 1 · Option 11' },
    { title: 'Early Elizabethan England, 1558–88', meta: 'Paper 2 · Option B4' },
    { title: 'Superpower Relations & the Cold War, 1941–91', meta: 'Paper 2 · Option P4' },
    { title: 'Crime & Punishment in Britain, c1000–present', meta: 'Paper 1 · Option 10' },
    { title: 'The American West, c1835–c1895', meta: 'Paper 2 · Option P3' },
    { title: 'Anglo-Saxon & Norman England, c1060–88', meta: 'Paper 2 · Option B1' },
    { title: 'Migrants in Britain, c800–present', meta: 'Paper 1 · Option 13' },
    { title: 'Warfare & British Society, c1250–present', meta: 'Paper 1 · Option 12' },
  ],
  kdpSubtitle:
    'For Edexcel Paper 3 (1HI0/31): 1918–39 — 23 Blurt Spreads, 120 Quiz Qs, Unseen Practice Paper & Grade 9 Models',
  kdpKeywords: [
    'edexcel gcse history weimar nazi germany blurt',
    'gcse history weimar and nazi germany 1918 39',
    'edexcel 1hi0 paper 3 option 31 revision book',
    'gcse history active recall blurt workbook',
    'weimar nazi germany grade 9 model answers',
    'year 10 year 11 edexcel paper 3 revision guide',
    'gcse history interpretations exam technique 2026',
  ],
};

// =========================================================================
// 120 UNIQUE, NON-MCQ, ZERO-LEAKAGE RETRIEVAL QUIZ QUESTIONS (KT 1–4 + MIXED)
// =========================================================================

export function buildWeimarQuizSections(rootDir, selectLessonRetrievalQuestions, getQuizPip) {
  const unitPath = path.join(rootDir, 'data', 'weimar_nazi_germany.json');
  const unitData = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
  const badRe =
    /which of the following|which statement|which option|all of the above|none of the above|select the|tick the|source [a-e]\b|this (?:source|poster|photo|photograph|image|cartoon|extract|graph|chart|speech|document)|shown above|above extract|in the box|in the passage|as shown|refer to|the temporary one/i;
  const used = new Set();

  const pickFromLesson = (lessonId, k, ktTag) => {
    const lesson = unitData.lessons.find((l) => l.id === lessonId);
    if (!lesson) throw new Error(`Missing lesson "${lessonId}" in data/weimar_nazi_germany.json`);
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
      title: 'The Weimar Republic, 1918–29',
      subtitle: '1918 revolution, Constitution, Versailles, 1923 crisis, Stresemann & culture',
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
      title: 'Hitler’s Rise to Power, 1919–33',
      subtitle: 'DAP, 25-Point Programme, Munich Putsch, lean years, Depression & 1933 deal',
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
      title: 'Nazi Control & Dictatorship, 1933–39',
      subtitle: 'Reichstag Fire, Enabling Act, SS/Gestapo, propaganda, Churches & resistance',
      entries: [
        ['lesson_3_1', 5],
        ['lesson_3_2', 5],
        ['lesson_3_3', 5],
        ['lesson_3_4', 5],
      ],
    },
    {
      key: 'kt4',
      badge: 'KT 4',
      title: 'Life in Nazi Germany, 1933–39',
      subtitle: 'Women, Hitler Youth & schools, work & KdF, Nuremberg Laws & Kristallnacht',
      entries: [
        ['lesson_4_1', 5],
        ['lesson_4_2', 5],
        ['lesson_4_3', 5],
        ['lesson_4_4', 5],
      ],
    },
    {
      key: 'synoptic',
      badge: 'MIXED A',
      title: 'Synoptic Mixed-KT Challenge I (KT 1–KT 4)',
      subtitle: 'Interleaved recall across Weimar, Hitler’s rise, dictatorship & daily life',
      entries: [
        ['lesson_1_1', 1, 'KT1'], ['lesson_2_1', 1, 'KT2'], ['lesson_3_1', 1, 'KT3'], ['lesson_4_1', 1, 'KT4'],
        ['lesson_1_2', 1, 'KT1'], ['lesson_2_2', 1, 'KT2'], ['lesson_3_2', 1, 'KT3'], ['lesson_4_2', 1, 'KT4'],
        ['lesson_1_3', 1, 'KT1'], ['lesson_2_3', 1, 'KT2'], ['lesson_3_3', 1, 'KT3'], ['lesson_4_3', 1, 'KT4'],
        ['lesson_1_4', 1, 'KT1'], ['lesson_2_4', 1, 'KT2'], ['lesson_3_4', 1, 'KT3'], ['lesson_4_4', 1, 'KT4'],
        ['lesson_1_1', 1, 'KT1'], ['lesson_2_2', 1, 'KT2'], ['lesson_3_3', 1, 'KT3'], ['lesson_4_4', 1, 'KT4'],
      ],
    },
    {
      key: 'synoptic',
      badge: 'MIXED B',
      title: 'Synoptic Mixed-KT Challenge II (KT 1–KT 4)',
      subtitle: 'Second exam-week mixed test — spot exact dates, German terms & people fast',
      entries: [
        ['lesson_1_2', 1, 'KT1'], ['lesson_2_3', 1, 'KT2'], ['lesson_3_4', 1, 'KT3'], ['lesson_4_1', 1, 'KT4'],
        ['lesson_1_3', 1, 'KT1'], ['lesson_2_4', 1, 'KT2'], ['lesson_3_1', 1, 'KT3'], ['lesson_4_2', 1, 'KT4'],
        ['lesson_1_4', 1, 'KT1'], ['lesson_2_1', 1, 'KT2'], ['lesson_3_2', 1, 'KT3'], ['lesson_4_3', 1, 'KT4'],
        ['lesson_1_1', 1, 'KT1'], ['lesson_2_2', 1, 'KT2'], ['lesson_3_3', 1, 'KT3'], ['lesson_4_4', 1, 'KT4'],
        ['lesson_1_3', 1, 'KT1'], ['lesson_2_4', 1, 'KT2'], ['lesson_3_2', 1, 'KT3'], ['lesson_4_2', 1, 'KT4'],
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
// WHO'S WHO (20 ESSENTIAL INDIVIDUALS / INSTITUTIONS) + 15 ANCHOR DATES
// =========================================================================

export const WEIMAR_WHOS_WHO_P1 = [
  {
    name: 'Friedrich Ebert',
    dates: '1871–1925',
    era: 'KT 1',
    role: 'SPD leader & first Weimar President',
    detail: 'Signed the Armistice and Ebert–Groener Pact (Nov 1918), crushed the Spartacist Uprising with Freikorps, and defeated the 1920 Kapp Putsch via general strike.',
    examLink: 'Saved democracy early — yet relied on right-wing army generals.',
  },
  {
    name: 'Luxemburg & Liebknecht',
    dates: 'Killed Jan 1919',
    era: 'KT 1',
    role: 'Spartacist League leaders (KPD)',
    detail: 'Led the January 1919 left-wing rising in Berlin to build a Soviet-style republic; Freikorps troops captured and murdered both without trial.',
    examLink: 'Exposed deep SPD–Communist hatred that later blocked Nazi resistance.',
  },
  {
    name: 'Wolfgang Kapp',
    dates: 'March 1920',
    era: 'KT 1',
    role: 'Right-wing civil servant & putschist',
    detail: 'Backed by 5,000 armed Freikorps soldiers, seized Berlin for four days until workers launched a paralysing general strike and cut power and water.',
    examLink: 'Proved Weimar could defeat a right-wing coup only with worker unity.',
  },
  {
    name: 'Gustav Stresemann',
    dates: '1878–1929',
    era: 'KT 1',
    role: 'Chancellor (1923) & Foreign Minister',
    detail: 'Ended Ruhr passive resistance, launched the Rentenmark (Nov 1923), and negotiated Dawes (1924), Locarno (1925), League entry (1926), Kellogg–Briand (1928) & Young Plan (1929).',
    examLink: 'Main force behind Weimar’s recovery — but died weeks before the Crash.',
  },
  {
    name: 'Walter Gropius & Bauhaus',
    dates: '1919–1933',
    era: 'KT 1',
    role: 'Modernist architecture movement',
    detail: 'Founded the Bauhaus school combining craft and industry in clean concrete-and-glass designs; conservatives condemned it as un-German “cultural Bolshevism”.',
    examLink: 'Key Golden Years cultural proof — plus why traditionalists turned angry.',
  },
  {
    name: 'Anton Drexler',
    dates: '1884–1942',
    era: 'KT 2',
    role: 'Founder of the DAP (1919)',
    detail: 'Started the tiny anti-Semitic German Workers’ Party in Munich in 1919 and co-wrote the 25-Point Programme (Feb 1920) before Hitler displaced him in 1921.',
    examLink: 'Built the early shell Hitler rebranded into the NSDAP.',
  },
  {
    name: 'Ernst Röhm & the SA',
    dates: '1921–1934',
    era: 'KT 2–3',
    role: 'Brownshirt paramilitary commander',
    detail: 'Led violent SA street fighters protecting Nazi meetings and intimidating KPD/SPD rivals; grew to over 2 million men by 1934, alarming the German army.',
    examLink: 'Built street power (KT 2), then purged in the Night of the Long Knives (KT 3).',
  },
  {
    name: 'Heinrich Brüning',
    dates: 'Chancellor 1930–32',
    era: 'KT 2',
    role: '“Hunger Chancellor” (Centre Party)',
    detail: 'Cut unemployment benefits, raised taxes, and governed via President Hindenburg’s Article 48 decrees as joblessness hit 6 million in 1932.',
    examLink: 'Turned Great Depression misery into collapse of trust in democracy.',
  },
  {
    name: 'Franz von Papen',
    dates: '1879–1969',
    era: 'KT 2',
    role: 'Conservative politician & Vice-Chancellor',
    detail: 'Dismissed in Dec 1932, he struck a secret deal with Hitler (Jan 1933) claiming he could “hire” him inside a cabinet with only three Nazis in eleven posts.',
    examLink: 'Classic fatal miscalculation unlocking Hitler’s Chancellorship.',
  },
  {
    name: 'Paul von Hindenburg',
    dates: 'President 1925–34',
    era: 'KT 2–3',
    role: 'WWI Field Marshal & Reich President',
    detail: 'Defeated Hitler in the April 1932 presidential run-off (53% to 37%), yet appointed him Chancellor on 30 Jan 1933; his death in Aug 1934 removed the last legal check.',
    examLink: 'Controlled Article 48 — vital link across KT 2 and KT 3.1.',
  },
];

export const WEIMAR_WHOS_WHO_P2 = [
  {
    name: 'Hermann Göring',
    dates: '1893–1946',
    era: 'KT 3–4',
    role: 'Prussian Interior Minister & Four-Year Plan chief',
    detail: 'Turned 50,000 SA men into auxiliary police in Feb 1933, founded the Gestapo (Apr 1933), and directed Germany’s 1936 Four-Year Plan for war readiness.',
    examLink: 'Linked 1933 terror take-over directly to 1936–39 rearmament economy.',
  },
  {
    name: 'Heinrich Himmler',
    dates: '1900–1945',
    era: 'KT 3',
    role: 'Head of the SS & German Police',
    detail: 'Expanded the black-shirted SS (240,000 by 1939), ran concentration camps starting at Dachau (Mar 1933), and united Gestapo, SD & police from 1936.',
    examLink: 'Central architect of the Nazi police state beyond ordinary courts.',
  },
  {
    name: 'Reinhard Heydrich',
    dates: '1904–1942',
    era: 'KT 3–4',
    role: 'Deputy SS head & SD intelligence chief',
    detail: 'Built the SD informer network spying on Nazi loyalty, oversaw Gestapo terror, and sent the 10 November 1938 secret telegram directing Kristallnacht arrests.',
    examLink: 'Proves 1938 anti-Jewish violence was state-coordinated, not spontaneous.',
  },
  {
    name: 'Joseph Goebbels',
    dates: '1897–1945',
    era: 'KT 2–3',
    role: 'Propaganda Minister (1933)',
    detail: 'Ran the Reich Chamber of Culture, newspapers, cheap Volksempfänger radios, films, mass rallies, and helped spark the November 1938 Kristallnacht pogrom.',
    examLink: 'Engineered mass consent & censorship alongside police-state fear.',
  },
  {
    name: 'Albert Speer',
    dates: '1905–1981',
    era: 'KT 3',
    role: 'Chief Nazi architect & rally designer',
    detail: 'Designed Nuremberg’s monumental Zeppelin Field and 130-searchlight “Cathedral of Light” to surround Hitler in awe-inspiring spectacle.',
    examLink: 'Strong visual evidence of how rallies shaped the Führer cult.',
  },
  {
    name: 'Pastor Martin Niemöller',
    dates: '1892–1984',
    era: 'KT 3',
    role: 'Confessing Church leader',
    detail: 'Co-founded the Pastors’ Emergency League (1933) and Confessing Church (1934) opposing the Nazi Reich Church; jailed in concentration camps from 1937 to 1945.',
    examLink: 'Balanced example: brave religious defiance — yet limited to church freedom.',
  },
  {
    name: 'Edelweiss Pirates & Swing Youth',
    dates: 'Late 1930s',
    era: 'KT 3',
    role: 'Non-conforming youth groups',
    detail: 'Working-class Pirates hiked, sang parody songs, and mocked Hitler Youth patrols; middle-class Swing Youth loved banned jazz, long hair & British fashion.',
    examLink: 'Key evidence that youth indoctrination faced stubborn everyday resistance.',
  },
  {
    name: 'Gertrud Scholtz-Klink',
    dates: '1902–1999',
    era: 'KT 4',
    role: 'Leader of the Nazi Women’s League',
    detail: 'Headed the NS-Frauenschaft and Deutsches Frauenwerk, promoting Kinder, Küche, Kirche domestic motherhood across millions of German women.',
    examLink: 'Shows the Nazis used women’s own organisations to spread traditional roles.',
  },
  {
    name: 'Baldur von Schirach',
    dates: '1907–1974',
    era: 'KT 4',
    role: 'Reich Youth Leader (from 1933)',
    detail: 'Merged rival clubs into the Hitler Youth and BDM, lifting membership toward 8 million through the 1936 and compulsory March 1939 laws.',
    examLink: 'Essential named leader for KT 4.2 youth essays & source utility.',
  },
  {
    name: 'Robert Ley',
    dates: '1890–1945',
    era: 'KT 4',
    role: 'Head of the German Labour Front (DAF)',
    detail: 'Replaced banned trade unions (May 1933) with DAF wage controls, Strength Through Joy (KdF) leisure perks, Beauty of Labour & the KdF-Wagen savings scheme.',
    examLink: 'Ideal proof of “carrot and stick” control over German workers.',
  },
];

export const WEIMAR_ANCHOR_DATES = [
  ['11 Nov 1918', 'Armistice signed'],
  ['Jan 1919', 'Spartacist Uprising'],
  ['28 Jun 1919', 'Versailles Treaty'],
  ['Mar 1920', 'Kapp Putsch'],
  ['Jan 1923', 'Ruhr occupied'],
  ['Nov 1923', 'Munich Putsch'],
  ['1924', 'Dawes Plan'],
  ['1926', 'League & Bamberg'],
  ['Oct 1929', 'Wall St Crash'],
  ['30 Jan 1933', 'Hitler Chancellor'],
  ['23 Mar 1933', 'Enabling Act'],
  ['30 Jun 1934', 'Long Knives'],
  ['Sep 1935', 'Nuremberg Laws'],
  ['Aug 1936', 'Berlin Olympics'],
  ['9 Nov 1938', 'Kristallnacht'],
];

// =========================================================================
// ROADMAP (p. 5) & BIG PICTURE (p. 52)
// =========================================================================

export function renderWeimarRoadmapPage({ meta, totalPages }) {
  const rows = meta.ktSummaries
    .map(
      (k) => `
      <div class="rm-row">
        <div class="rm-id">${esc(k.id)}</div>
        <div class="rm-content">
          <h3>${esc(k.name)}</h3>
          <div class="rm-cols">
            <div><span class="rm-lbl">KEY TURNING POINTS</span><p>${esc(k.turningPoint)}</p></div>
            <div><span class="rm-lbl">LIMITS &amp; CONTINUITY</span><p>${esc(k.continuity)}</p></div>
          </div>
        </div>
      </div>`,
    )
    .join('');

  return `
  <section class="page recto info-page weimar-4kt" data-page="5" data-kind="roadmap">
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
        <div class="rm-box-title">4 Core Threads Across 1918&ndash;1939</div>
        <div class="rm-chip-list">
          <div class="rm-item"><b>1. Democracy vs Dictatorship</b><span>Constitution, coalitions, Article 48, Enabling Act &amp; F&uuml;hrer oath.</span></div>
          <div class="rm-item"><b>2. Economy &amp; Living Standards</b><span>Hyperinflation, US loans, Depression, RAD, rearmament &amp; DAF/KdF.</span></div>
          <div class="rm-item"><b>3. Terror vs Persuasion</b><span>Freikorps, SA, SS, Gestapo, camps alongside Goebbels, radio &amp; rallies.</span></div>
          <div class="rm-item"><b>4. Groups in Society</b><span>Women, youth, workers, Churches, political opponents &amp; persecuted minorities.</span></div>
        </div>
      </div>
      <div class="rm-box">
        <div class="rm-box-title">Paper 3 Assessment Objectives (52 Marks)</div>
        <div class="rm-chip-list">
          <div class="rm-item"><b>AO1 &amp; AO2 &middot; Q2 (12m)</b><span>Explain why: 3 distinct causes backed by dated facts &amp; tight question links.</span></div>
          <div class="rm-item"><b>AO3 &middot; Q1 (4m) &amp; Q3(a) (8m)</b><span>Source A inference (no own knowledge) + Sources B &amp; C utility separately.</span></div>
          <div class="rm-item"><b>AO4 &middot; Q3(b) &amp; Q3(c) (4 + 4m)</b><span>Main difference of view + why historians differ using Sources B &amp; C.</span></div>
          <div class="rm-item"><b>AO4 + SPaG &middot; Q3(d) (16 + 4m)</b><span>Evaluate BOTH interpretations, HOW views are conveyed &amp; justified verdict.</span></div>
        </div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; historystep.co.uk</span>
      <span>Page 5 of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderWeimarBigPicturePage({ meta, pageNo, totalPages }) {
  const boxes = meta.ktSummaries
    .map(
      (k) => `
    <div class="bp-box">
      <div class="bp-head">
        <span class="kt-pill" style="margin-left:0;">${esc(k.id)}</span>
        <span class="bp-name">${esc(k.name)}</span>
      </div>
      <div class="bp-prompt">Biggest turning point &amp; 3 must-remember facts:</div>
      <div class="line"></div>
      <div class="line"></div>
      <div class="line"></div>
    </div>`,
    )
    .join('');

  return `
  <section class="page verso pad-page" data-page="${pageNo}" data-kind="big-picture">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Whole-Unit Big Picture</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>
    <div class="pad-intro">
      <h1>${esc(meta.bigPictureTitle)}</h1>
      <p>${esc(meta.bigPictureSub)}</p>
    </div>
    <div class="bp-grid">
      ${boxes}
      <div class="bp-box bp-thread">
        <div class="bp-head">
          <span class="bp-name">${esc(meta.bigPictureThreadLabel)}</span>
        </div>
        <div class="bp-prompt">${esc(meta.bigPictureThreadPrompt)}</div>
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
// PAPER 3 EXAM TECHNIQUE CHEAT SHEET (p. 68) & CAPS / GLOSSARY (p. 69)
// =========================================================================

export function renderWeimarExamTechniquePage({ meta, pageNo, totalPages }) {
  const cards = [
    {
      qNum: 'Q1',
      sec: 'Section A · Source A Inference',
      marks: '4 marks (2 + 2m) · 6 mins',
      stem: 'Give two things you can infer from Source A about…',
      steps: [
        'Make 2 separate, genuine deductions in your own words — never just copy or reword Source A.',
        'Back EACH inference with a short quote or clear visual detail directly from Source A.',
        'Zero marks for own knowledge, dates from memory, or provenance (NOP) on Question 1.',
      ],
    },
    {
      qNum: 'Q2(a) or Q2(b)',
      sec: 'Section A · Explain Why (Choose ONE)',
      marks: '12 marks · 18 mins',
      stem: 'EITHER 2(a) Explain why… OR 2(b) Explain why… (2 bullets each)',
      steps: [
        '2025/2026+ choice: answer EITHER Q2(a) OR Q2(b) — never both! Pick the topic where you know 3 strong causes.',
        'Causation only — NO intro needed, NO ranking of causes, NO evaluative conclusion. Write 3 developed PEEL paragraphs covering 3 distinct aspects.',
        'Echo the exact question words in your opening Point and end-of-paragraph “Therefore…” Link.',
      ],
    },
    {
      qNum: 'Q3(a)',
      sec: 'Section B · Sources B & C Utility',
      marks: '8 marks · 14 mins',
      stem: 'How useful are Sources B and C for an enquiry into…?',
      steps: [
        'Write two balanced paragraphs — Source B, then Source C. Do NOT compare them or pick a winner.',
        'In each: Content (quote/detail) + linked own knowledge + how Nature, Origin or Purpose (NOP) shapes usefulness.',
        'Never dismiss a source as “biased so useless” or complain about what it leaves out.',
      ],
    },
    {
      qNum: 'Q3(b)',
      sec: 'Section B · Main Difference',
      marks: '4 marks · 6 mins',
      stem: 'What is the main difference between the views in Interpretations 1 and 2?',
      steps: [
        'State the overarching difference of view or emphasis (not just two mismatched facts).',
        'Support clearly with one short quote or detail from Interpretation 1 and one from Interpretation 2.',
        'Zero marks for Sources B/C, author bias, dates, or own knowledge on Q3(b).',
      ],
    },
    {
      qNum: 'Q3(c)',
      sec: 'Section B · Why Interpretations Differ',
      marks: '4 marks · 8 mins',
      stem: 'Suggest one reason why Interpretations 1 and 2 give different views…',
      steps: [
        'Best route to 4/4: link Interpretation 1 to specific details inside Source B (or C) and Interpretation 2 to the other source.',
        'Never guess historian bias, nationality, age, or publication date — historiography stalls at Level 1.',
        'Keep it tight (~75–100 words): name the matching viewpoint AND quote the exact supporting source clue.',
      ],
    },
    {
      qNum: 'Q3(d)',
      sec: 'Section B · Agree With Interpretation 2',
      marks: '16 marks + 4 SPaG · 30 mins',
      stem: 'How far do you agree with Interpretation 2 about…?',
      steps: [
        'Carries 20 marks total (incl. the only +4 SPaG on Paper 3). Leave 3 minutes at the end to proofread.',
        'Evaluate BOTH Interpretation 2 (main focus) AND Interpretation 1 using precise 1918–39 own knowledge (you can also weave in supporting details from Sources B & C alongside wider context).',
        'To reach Level 4 (13–16/16), explain HOW each historian conveys their view (tone, language, emphasis, or chosen details) and sustain one clear verdict.',
      ],
    },
  ];

  return `
  <section class="page verso info-page exam-page" data-page="${pageNo}" data-kind="exam-technique">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 3 Exam Technique Cheat Sheet</div>
      <div class="mini-right">1HI0/31 &middot; 2026 Onwards</div>
    </header>

    <div class="ex-banner">
      <div>
        <h1>Paper 3: Weimar &amp; Nazi Germany, 1918&ndash;39</h1>
        <p>Aligned to Pearson Edexcel GCSE (9&ndash;1) History, Issue 6 (June 2026+) &middot; <b>1 Hour 30 Minutes &middot; 52 Marks</b> (incl. +4 SPaG on Q3d only) &middot; <b>30% of GCSE</b></p>
      </div>
    </div>

    <div class="ex-timing-strip">
      <div class="ex-tbox"><b>Section A &middot; Q1 &amp; Q2(a)/(b)</b><span>Inference (4m) + Explain Why (12m) &middot; <b>16m &middot; 24 mins</b></span></div>
      <div class="ex-tbox"><b>Section B &middot; Q3(a)&ndash;(d)</b><span>Utility, Diff, Why &amp; Verdict (+4 SPaG) &middot; <b>36m &middot; 58 mins</b></span></div>
      <div class="ex-tbox"><b>Reading &amp; Proofread</b><span>Read sources &amp; SPaG check<br><b>8 mins</b></span></div>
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
      <b>2026+ SPEC UPDATE &amp; EXAM-DAY TIP:</b> From Summer 2025+, Paper 3 Question 2 offers a choice: answer <b>EITHER Q2(a) OR Q2(b)</b> (never both!). From June 2026, Pearson&rsquo;s Issue 6 Erratum also places the <b>Concordat &amp; Reich Church</b> in <b>KT 3.3</b>. Leave 3 minutes to check spellings (<i>Stresemann, Hindenburg, Reichstag, Goebbels, Gestapo, Kristallnacht</i>).
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderWeimarCapsGlossaryPage({ meta, pageNo, totalPages }) {
  const traps = [
    ['1. Paraphrasing Instead of Inferring on Q1', 'Copying “workers were told to stop strikes” earns 0 on the inference line. Read between the lines in your own words, then quote the clue.'],
    ['2. Adding Own Knowledge to Q1 or Q3(b)', 'Zero marks exist for outside facts on Q1 or Q3(b). Save your Weimar and Nazi dates strictly for Q2, Q3(a), and Q3(d).'],
    ['3. Comparing Sources B & C on Q3(a)', 'Evaluating which source is “more useful” wastes minutes and earns 0 extra marks. Judge Source B and Source C separately.'],
    ['4. “Nazi Propaganda = Biased & Useless”', 'Propaganda is still strong evidence of regime aims, fears, and methods. Explain how Purpose affects usefulness of what IS inside the source.'],
    ['5. Guessing Historian Bias or Dates on Q3(c)', 'Claiming an author “was born later” or “is biased” caps Q3(c) at Level 1. Pair concrete clues from Sources B & C with Interpretations 1 & 2.'],
    ['6. Forgetting HOW Views Are Conveyed (Q3d)', 'Top Level 4 (15–16/16) requires noting tone, charged language, emphasis, or chosen details in both interpretations — not just debating facts.'],
    ['7. Only 2 Aspects or One Interpretation', 'Using fewer than 3 aspects caps Q2 at 8/12, and evaluating only Interpretation 2 on Q3(d) caps you well below Level 4. Always cover both views.'],
    ['8. Treating Interpretations as Primary Sources', 'Interpretations 1 & 2 are modern historians’ arguments (AO4), never eyewitness evidence. Never run a NOP bias check on them.'],
  ];

  const glossary = [
    ['Inference', 'A supported deduction worked out from Source A clues in your own words — going one step beyond what is literally stated.'],
    ['Causation', 'Explaining why an event happened (cause &rarr; effect links), not simply retelling dates in chronological order.'],
    ['Utility', 'How useful a contemporary primary source is for a specific enquiry, tested through content, own knowledge, and provenance.'],
    ['Provenance (NOP)', 'A source’s Nature (type), Origin (creator, date, place), and Purpose (why it was produced and for whom).'],
    ['Contemporary Source', 'Evidence created during 1918–39 (laws, diaries, photos, reports, posters) — used on Q1, Q3(a), and Q3(c).'],
    ['Interpretation', 'A modern historian’s written argument or viewpoint about 1918–39, judged in Q3(b), Q3(c), and Q3(d).'],
    ['Emphasis / Tone', 'Which facts an interpretation chooses to spotlight or leave quiet, and the strength of wording it uses to persuade readers.'],
    ['Contextual Knowledge', 'Your own exact historical facts (names, laws, figures, dates) used to confirm, challenge, or test typicality.'],
    ['Judgement', 'A clear, sustained decision on “How far do you agree?” carried consistently from your opening line to your final sentence.'],
    ['SPaG', 'Spelling, Punctuation, and Grammar — 4 extra marks assessed ONLY on Q3(d), rewarding accuracy and specialist terms.'],
  ];

  return `
  <section class="page recto info-page caps-page" data-page="${pageNo}" data-kind="caps-glossary">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mark Caps &amp; Command-Word Glossary</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="cg-sec">
      <div class="sec-h">Top 8 Paper 3 Examiner Traps That Cap Marks <span>Avoid these to protect Grades 7–9</span></div>
      <div class="cg-traps">
        ${traps
          .map(
            ([h, b]) => `
          <div class="cg-trap">
            <div class="cg-trap-h">${esc(h)}</div>
            <p>${esc(b)}</p>
          </div>`,
          )
          .join('')}
      </div>
    </div>

    <div class="cg-sec" style="margin-top:4mm;">
      <div class="sec-h">10-Term Exam Command-Word Glossary <span>Plain-English meanings for exam day</span></div>
      <table class="cg-glos">
        <tbody>
          ${glossary
            .map(
              ([term, def]) => `
            <tr>
              <td class="cg-term">${esc(term)}</td>
              <td class="cg-def">${def}</td>
            </tr>`,
            )
            .join('')}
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
// 4-PAGE ANNOTATED GRADE 9 WORKED MODEL ANSWERS (pp. 70–73)
// =========================================================================

export function renderWeimarModelsPage1({ meta, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page" data-page="${pageNo}" data-kind="models-secA">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (1 of 4)</div>
      <div class="mini-right">Section A &middot; Q1 &amp; Q2</div>
    </header>

    <div class="md-intro" style="margin-bottom:2mm;">
      <h1>Paper 3 Section A: Q1 Inference &amp; Q2 Explain Why</h1>
      <p>Realistic, full-mark Year 11 answers aligned to Edexcel 1HI0/31 (2026+ Issue 6). Zero parenthetical clutter, tight question echoes, pure timed-exam clarity.</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1</span><span class="md-btitle">Source A Inference (2 Supported Deductions)</span></div>
        <span class="ex-marks">4 marks (2 + 2m) &middot; 6 mins</span>
      </div>
      <div class="md-source-box md-source-lg">
        <div class="md-src-prov"><b>Source A:</b> Adapted from Chancellor Gustav Stresemann&rsquo;s official decree introducing the Rentenmark, published in the Reich Law Gazette on 15 November 1923.</div>
        <p>&ldquo;To rescue the German economy from total collapse and restore public faith in our currency, the government has established the Rentenbank. The new Rentenmark is backed not by worthless paper, but by a legal mortgage on the agricultural and industrial wealth of the nation. The printing of trillions of worthless paper marks has ceased immediately. The exchange rate is permanently fixed at one Rentenmark to one trillion old paper marks.&rdquo;</p>
      </div>
      <div class="md-stem md-stem-lg">Study Source A. Give two things you can infer from Source A about <b>Germany&rsquo;s economic situation in November 1923</b>. <span>[4 marks]</span></div>
      <div class="md-answer md-answer-p64">
        <p><b>Inference 1 [2/2]:</b> I can infer that Germans had lost trust in their old money. Details in the source that tell me this: &ldquo;restore public faith in our currency&rdquo; and the warning about &ldquo;worthless paper.&rdquo;</p>
        <p><b>Inference 2 [2/2]:</b> I can infer that the government blamed unchecked money-printing for causing a crisis. Details in the source that tell me this: &ldquo;the printing of trillions of worthless paper marks has ceased immediately.&rdquo;</p>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Copying &ldquo;one Rentenmark equalled one trillion old marks&rdquo; as an inference is paraphrase, not deduction &mdash; and adding &ldquo;Ruhr&rdquo; own knowledge earns <b>0 marks</b>.
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q2</span><span class="md-btitle">Explain Why&hellip; (Causation Only &middot; 3 Aspects)</span></div>
        <span class="ex-marks">12 marks &middot; 18 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Explain why <b>Hitler was appointed Chancellor of Germany in January 1933</b>. <span>[12 marks]</span></div>
      <div class="md-stim md-stim-lg">You may use the following in your answer: &bull; The Wall Street Crash and unemployment &bull; The role of Franz von Papen &mdash; <i>You must also use information of your own.</i></div>
      <div class="md-answer md-answer-p66">
        <p>One reason Hitler was appointed Chancellor in January 1933 was the <b>mass misery caused by the Wall Street Crash and Great Depression</b>. When American loans were recalled after October 1929, German factories shut and unemployment climbed to six million by 1932. Moderate governments under Heinrich Br&uuml;ning cut benefits and raised taxes, losing public trust, while desperate middle-class savers and farmers feared a Communist revolution as KPD votes reached one hundred seats in November 1932. Hitler promised &ldquo;Work and Bread&rdquo;, turning the Nazis into the largest Reichstag party with 230 seats in July 1932. <b>Therefore, the Depression helped Hitler become Chancellor because it destroyed trust in moderate parties and made the Nazis unavoidable.</b></p>
        <p>A second reason Hitler was appointed Chancellor was the <b>backstairs political plotting of Franz von Papen</b>. After President Hindenburg dismissed Papen in December 1932 and appointed Kurt von Schleicher, Papen grew determined to win back influence. He secretly met Hitler at banker Kurt von Schr&ouml;der&rsquo;s villa on 4 January 1933 and struck a deal to serve as Vice-Chancellor, foolishly boasting he could control Hitler inside a conservative cabinet holding only three Nazi posts out of eleven. <b>Therefore, Papen&rsquo;s ambition helped Hitler become Chancellor because he handed Hitler respectability and persuaded elites he could be tamed.</b></p>
        <p>A third reason Hitler was appointed Chancellor was <b>President Hindenburg&rsquo;s weakness and pressure from wealthy industrialists</b>. The ageing President disliked Hitler intensely, yet Article 48 decrees could not pass laws smoothly without Reichstag backing after Schleicher lost support in January 1933. Meanwhile, powerful businessmen and landowners warned Hindenburg that blocking Hitler risked civil war or a Communist takeover. <b>Consequently, Hitler became Chancellor on 30 January 1933 because Hindenburg ran out of workable alternatives and yielded to elite pressure.</b></p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS REACHES LEVEL 4 (10&ndash;12/12)</div>
        <ul>
          <li><b>3 distinct aspects + zero wasted conclusion:</b> Economic crisis (Depression), Papen&rsquo;s plotting, and Hindenburg/industrialist pressure (3rd own-knowledge aspect).</li>
          <li><b>PEEL Bookends:</b> Every paragraph opens and ends echoing &ldquo;appointed Chancellor in January 1933&rdquo; with exact dates and figures in running prose.</li>
        </ul>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderWeimarModelsPage2({ meta, sourceCUri, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page weimar-model-fill" data-page="${pageNo}" data-kind="models-secB-q3a">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (2 of 4)</div>
      <div class="mini-right">Section B &middot; Q3(a) Utility</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Paper 3 Section B: Q3(a) Source Utility (Nazi Control)</h1>
      <p>Sources B and C below power <b>Q3(a), Q3(b), Q3(c), and Q3(d)</b> across pages ${pageNo}&ndash;${pageNo + 2} &mdash; notice how one cohesive Section B pack mirrors a real Edexcel Paper 3 exam.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q3(a)</span><span class="md-btitle">Evaluating Source Utility (Sources B &amp; C Separately)</span></div>
      <span class="ex-marks">8 marks &middot; 14 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2.6mm;">Study Sources B and C. How useful are Sources B and C for an enquiry into <b>how the Nazis controlled the German people in the years 1933&ndash;39</b>? Explain your answer, using Sources B and C and your knowledge of the historical context. <span>[8 marks]</span></div>

    <div class="md-sources-pair md-sources-balanced">
      <div class="md-source-box md-src-text-balanced">
        <div class="md-src-prov"><b>Source B:</b> Adapted from the Reichstag Fire Emergency Decree, issued on 28 February 1933 and published in the Reich Law Gazette.</div>
        <p>&ldquo;On the basis of Article 48, Paragraph 2 of the Constitution, the following is decreed as a defence against Communist acts of violence endangering the state. Articles 114, 115, 117, 118, 123, 124, and 153 of the Constitution are suspended until further notice. It is therefore permissible to restrict personal freedom, freedom of opinion including the press, the right to assemble, and to violate the privacy of postal, telegraphic, and telephone communications.&rdquo;</p>
      </div>
      <div class="md-source-box md-src-photo">
        <div class="md-src-prov"><b>Source C:</b> A VE 301 <i>Volksempf&auml;nger</i>, or &ldquo;People&rsquo;s Receiver&rdquo; radio, designed for mass sale from 1933 under Joseph Goebbels&rsquo;s Ministry of Propaganda. It was priced cheaply and built with a short range limited to German stations.</div>
        <img src="${sourceCUri}" style="object-fit:contain;background:#e4e4e6;" alt="VE 301 Volksempfänger Nazi People's Receiver radio receiver from the 1930s">
      </div>
    </div>

    <div class="md-answer md-answer-p65">
      <p><b>Source B</b> is very useful for showing how the Nazis used legal terror to crush opposition in 1933. It suspends seven constitutional rights, letting police restrict press freedom, ban meetings, and tap mail or phones against &ldquo;Communist acts of violence.&rdquo; From my own knowledge, Göring and Hitler exploited the Reichstag Fire of 27 February 1933 to win Hindenburg&rsquo;s signature, arresting four thousand Communists and opening Dachau in March, enabling Gestapo &ldquo;protective custody&rdquo; without trial. As an <b>official Reich Law Gazette decree</b>, it frames repression as emergency defence rather than openly admitting dictatorship, yet accurately shows how Weimar freedoms fell under the cover of legality.</p>
      <p><b>Source C</b> is equally useful for revealing how propaganda shaped daily thought inside homes. The VE 301 <i>Volksempf&auml;nger</i> displays a short-range dial pre-printed solely with German transmitters such as Berlin, Munich, Hamburg, and Leipzig, shutting out foreign broadcasts. From my own knowledge, Goebbels&rsquo;s Propaganda Ministry subsidised this radio so roughly seventy per cent of German households owned one by 1939, piping Hitler&rsquo;s speeches into living rooms and factories while foreign listening became a criminal offence. As a <b>mass-produced regime product</b>, it cannot prove whether every family believed what they heard, yet its physical design clearly shows how cheaply and deliberately the state monopolised news.</p>
    </div>

    <div class="md-why md-why-p65">
      <div class="md-why-h">WHY THIS REACHES LEVEL 3 (7&ndash;8/8 &middot; ALL 3 AO3 STRANDS)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Independent evaluation (NO comparison):</b> Two balanced paragraphs judge Source B and Source C separately with zero wasted comparison lines.</div>
        <div><b>2. Sharp object reading on Source C:</b> Spotting the German-only station dial on the real Rijksmuseum radio unlocks genuine AO3 analysis.</div>
        <div><b>3. Purposeful Provenance (NOP):</b> Official law justifying repression as &ldquo;defence&rdquo; vs state-engineered radio designed to monopolise news.</div>
        <div><b>4. Qualitative Own Knowledge:</b> 4,000 Communist arrests, Dachau (Mar 1933), Gestapo protective custody, and 70% household radio ownership by 1939.</div>
      </div>
    </div>
    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Saying &ldquo;Source B is biased because Hitler wanted power&rdquo; or &ldquo;Source C doesn&rsquo;t show Gestapo spies&rdquo; stalls at <b>Level 1&ndash;2 (2&ndash;4/8)</b>.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderWeimarModelsPage3({ meta, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page weimar-dual-blocks" data-page="${pageNo}" data-kind="models-secB-q3bc">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (3 of 4)</div>
      <div class="mini-right">Section B &middot; Q3(b) &amp; Q3(c)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Paper 3 Section B: Q3(b) Difference &amp; Q3(c) Why They Differ</h1>
      <p>Notice how both interpretations are concise modern-perspective extracts with clean, non-fictional attribution &mdash; never run a NOP bias check on them.</p>
    </div>

    <div class="md-sources-pair" style="margin-bottom:2.8mm;">
      <div class="md-source-box md-src-text-balanced">
        <div class="md-src-prov"><b>Interpretation 1:</b> From a modern history of the Nazi dictatorship, published in 2012.</div>
        <p>&ldquo;Above all, the Nazi regime stayed in power through ruthless fear and legal repression. From the very first weeks of 1933, constitutional rights were swept aside to permit arbitrary arrests, press bans, and spying. Behind every quiet street stood the threat of the SS, the Gestapo, and concentration camps, leaving ordinary Germans too terrified to organise serious resistance.&rdquo;</p>
      </div>
      <div class="md-source-box md-src-text-balanced">
        <div class="md-src-prov"><b>Interpretation 2:</b> From a modern study of everyday life and persuasion in Nazi Germany, published in 2018.</div>
        <p>&ldquo;While fear played a background role, the regime controlled most Germans mainly by winning their consent through clever propaganda and shared emotion. Affordable radios brought the F&uuml;hrer&rsquo;s voice warmly into millions of homes, while choreographed rallies, cinema, and censored news shut out rival ideas. Many citizens willingly conformed because propaganda made Nazi rule feel modern, united, and inspiring.&rdquo;</p>
      </div>
    </div>

    <div class="md-block md-block-padded md-block-p66">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3(b)</span><span class="md-btitle">Main Difference Between the Views</span></div>
        <span class="ex-marks">4 marks &middot; 6 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Study Interpretations 1 and 2. They give different views about <b>how the Nazis controlled the German people in the years 1933&ndash;39</b>. What is the main difference between these views? Explain your answer, using details from both interpretations. <span>[4 marks]</span></div>
      <div class="md-answer md-answer-p66">
        <p>The main difference between the interpretations is whether Nazi control rested mainly on <b>fear and repression or on winning consent through propaganda</b>. Interpretation 1 argues Germans obeyed because of &ldquo;ruthless fear and legal repression,&rdquo; stressing how the SS, Gestapo, and concentration camps made citizens &ldquo;too terrified&rdquo; to resist. In contrast, Interpretation 2 claims the Nazis relied primarily on &ldquo;winning their consent through clever propaganda,&rdquo; using affordable radios and rallies so many citizens &ldquo;willingly conformed.&rdquo;</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Defines the overarching clash first:</b> Fear/repression vs consent/propaganda, backed by brief matched quotes from BOTH extracts &mdash; zero own knowledge!</li>
        </ul>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Saying &ldquo;one is positive and one is negative&rdquo; without quoting both interpretations, or bringing in outside dates from memory, caps you at <b>1&ndash;2/4</b>.
      </div>
    </div>

    <div class="md-block md-block-padded md-block-p66">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3(c)</span><span class="md-btitle">Why Interpretations Differ (Match to Sources B &amp; C)</span></div>
        <span class="ex-marks">4 marks &middot; 8 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Suggest one reason why Interpretations 1 and 2 give different views about <b>how the Nazis controlled the German people in the years 1933&ndash;39</b>. You may use Sources B and C (page ${pageNo - 1}) to help explain your answer. <span>[4 marks]</span></div>
      <div class="md-answer md-answer-p66">
        <p>One reason the interpretations differ is that <b>each historian has given weight to different contemporary sources</b>. Interpretation 1 stresses &ldquo;legal repression&rdquo; and arbitrary arrests, which matches Source B, the February 1933 Emergency Decree suspending rights of &ldquo;personal freedom,&rdquo; press freedom, and private mail. In contrast, Interpretation 2 argues that affordable radios brought the regime &ldquo;warmly into millions of homes,&rdquo; matching Source C, the mass-produced VE 301 <i>Volksempf&auml;nger</i> built solely to pick up German stations. Because they drew on different types of evidence, they reached contrasting conclusions about Nazi control.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Specific clue pairing:</b> Links <i>Int 1 &harr; Source B</i> (quote + decree detail) AND <i>Int 2 &harr; Source C</i> (quote + German-only radio dial) &mdash; zero bias/date guesswork!</li>
        </ul>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Writing &ldquo;Int 1 was written in 2012 so is outdated&rdquo; or only writing &ldquo;they used different sources&rdquo; without quoting details caps you at <b>1&ndash;2/4</b>.
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderWeimarModelsPage4({ meta, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page weimar-model-fill" data-page="${pageNo}" data-kind="models-secB-q3d">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (4 of 4)</div>
      <div class="mini-right">Section B &middot; Q3(d) (+4 SPaG)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Paper 3 Section B: Q3(d) Agree With Interpretation 2 (+4 SPaG)</h1>
      <p>The highest-value question on Paper 3 (20 marks total). Notice how <b>HOW each historian conveys their view</b> (tone, phrasing, emphasis) unlocks 15&ndash;16/16.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q3(d)</span><span class="md-btitle">Evaluating Historical Interpretations &amp; Verdict</span></div>
      <span class="ex-marks">16 marks + 4 SPaG &middot; 30 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2.8mm;">How far do you agree with <b>Interpretation 2</b> about how the Nazis controlled the German people in the years 1933&ndash;39? Explain your answer, using both interpretations and your knowledge of the historical context. <span>[16 marks + 4 marks SPaG]</span></div>

    <div class="md-answer md-answer-p67 md-answer-p67-solo">
      <p><span class="md-tag-inline">INTRO + VERDICT</span> I agree only partly with Interpretation 2. Propaganda clearly won active consent from millions, yet Interpretation 1 is stronger on what stopped dissent when persuasion failed. Overall, <b>fear and terror set the boundaries inside which propaganda worked</b>.</p>
      <p><span class="md-tag-inline">SUPPORT INT 2</span> On the one hand, Interpretation 2 convincingly highlights how cleverly the regime built everyday consent. Using warm, upbeat phrasing such as &ldquo;warmly into millions of homes&rdquo; and &ldquo;modern, united, and inspiring,&rdquo; the author deliberately emphasises appeal and unity rather than coercion. Both Source C and wider context back this up: as Source C shows, Goebbels&rsquo;s Propaganda Ministry mass-produced cheap short-range VE 301 radios restricted to German stations, reaching seventy per cent of homes by 1939. Alongside Albert Speer&rsquo;s Nuremberg rallies, Reich Chamber of Culture censorship, the 1936 Berlin Olympics, and Strength Through Joy outings, many citizens saw Hitler as restoring pride and order after the Depression. <b>Yet Interpretation 2 downplays how openly propaganda depended on fear once citizens stepped out of line.</b></p>
      <p><span class="md-tag-inline">EVALUATE INT 1</span> In contrast, Interpretation 1 puts terror at the centre of Nazi rule. Its stark, forceful wording &mdash; &ldquo;ruthless fear,&rdquo; &ldquo;swept aside,&rdquo; and &ldquo;too terrified&rdquo; &mdash; conveys an atmosphere of constant threat and selects extreme repression as its main focus. Source B and wider context confirm this legal backbone: Source B shows the February 1933 Emergency Decree suspending personal freedom, press rights, and private mail immediately after the Reichstag Fire. From my own knowledge, Dachau opened in March 1933, while the SS grew to 240,000 men alongside Himmler&rsquo;s Gestapo and the People&rsquo;s Court. Even with roughly thirty thousand Gestapo officers, citizen denunciations silenced critics from the banned SPD to pastor Martin Niem&ouml;ller, jailed in 1937. <b>However, Interpretation 1 exaggerates terror by ignoring genuine popularity among many workers and young people</b>, plus quiet non-conformity among Swing Youth and Edelweiss Pirates.</p>
      <p><span class="md-tag-inline">VERDICT</span> Overall, I disagree that propaganda was the <i>main</i> tool alone. Propaganda persuaded millions who already welcomed order and jobs, giving Interpretation 2 real force. Yet terror was the decisive shield: without the Gestapo, camps, and rigged courts suppressing rival parties and free media, Goebbels&rsquo;s message could never have stayed unchallenged across Germany between 1933 and 1939.</p>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS REACHES LEVEL 4 (13&ndash;16/16) + TOP-BAND SPaG</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Evaluates BOTH interpretations deeply:</b> Anchors on Interpretation 2 first, then weighs Interpretation 1 thoroughly with balanced limits on each.</div>
        <div><b>2. Analyses HOW views are conveyed:</b> Quotes upbeat phrasing (&ldquo;modern, united, and inspiring&rdquo;) vs stark tone (&ldquo;ruthless fear,&rdquo; &ldquo;too terrified&rdquo;) to reach Level 4.</div>
        <div><b>3. Integrates Sources B &amp; C + own context:</b> Links VE 301 radio (Source C) &amp; Feb 1933 Decree (Source B) seamlessly with 70% radios, Olympics, Dachau, 240k SS, Gestapo &amp; Niem&ouml;ller.</div>
        <div><b>4. Top-band SPaG security:</b> Clear paragraph structure, accurate punctuation, and specialist terms (<i>Reich Chamber of Culture, denunciations, People&rsquo;s Court, conformity</i>).</div>
      </div>
    </div>
    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Treating Interpretations 1 &amp; 2 as &ldquo;biased primary sources&rdquo; or forgetting to note <b>how each author&rsquo;s tone or emphasis conveys their view</b> blocks top Level 4.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// UNSEEN EXAM-STYLE PRACTICE PAPER 3 (pp. 74–75, 52m · 1 hr 30 mins)
// =========================================================================

export function renderWeimarPracticePaperSecA({ meta, pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page practice-page" data-page="${pageNo}" data-kind="practice-secA">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Unseen Exam-Style Practice Paper 3</div>
      <div class="mini-right">1HI0/31-Style &middot; Section A</div>
    </header>

    <div class="pr-banner">
      <div class="pr-b-left">
        <div class="pr-kicker">UNSEEN EXAM-STYLE PRACTICE PAPER 3 &middot; ${esc(meta.specCode)}</div>
        <h1>Weimar &amp; Nazi Germany, 1918&ndash;39</h1>
        <p>Write your timed answers directly on the <b>Ruled Exam Writing Pages (pp. ${pm.examWriteStart}&ndash;${pm.examWriteEnd})</b> before turning to pp. ${pm.practiceModelsStart}&ndash;${pm.selfMark} for Grade 9 answers &amp; self-marking.</p>
      </div>
      <div class="pr-b-stats">
        <b>52 Marks</b>
        <span>1 hr 30 mins</span>
        <span>2026+ Format</span>
      </div>
    </div>

    <div class="pr-sec-bar">
      <span>SECTION A: Inference &amp; Causation &mdash; Answer Q1 and EITHER Q2(a) OR Q2(b)</span>
      <span>16 marks &middot; Recommended time: 24 mins</span>
    </div>

    <div class="pr-sources-h">Source for use with Question 1</div>
    <div class="md-source-box pr-src-text-box" style="margin-bottom:2.8mm;">
      <div class="md-src-prov"><b>Source A:</b> Adapted from the Law for the Encouragement of Marriage, issued on 1 June 1933 and published in the Reich Law Gazette.</div>
      <p>&ldquo;Section 1: German citizens of Aryan descent who marry after this law takes force may apply for an interest-free marriage loan of up to 1,000 Reichsmarks.<br>
      Section 2: The loan is issued as vouchers to buy furniture and household goods.<br>
      Section 3: The grant of the loan depends upon the female partner giving up her permanent paid job and agreeing not to return to employment while her husband earns enough to support the family.<br>
      Section 5: For each living child born to the marriage, twenty-five per cent of the original loan sum will be cancelled.&rdquo;</p>
    </div>

    <div class="pr-q-list" style="gap:2.5mm;">
      <div class="pr-q-card pr-secB-card">
        <div class="pr-q-row">
          <span class="pr-qnum">1</span>
          <span class="pr-qtxt">Give two things you can infer from Source A about <b>Nazi policies towards women in 1933</b>.<br><i>Complete the two inference frames on page ${pm.examWriteStart} of your Writing Booklet.</i></span>
          <span class="pr-qmk">[4]</span>
        </div>
        <div class="pr-q-total">(Total for Question 1 = 4 marks &middot; Recommended: 6 mins &mdash; zero own knowledge needed)</div>
      </div>

      <div class="pr-q-card pr-secB-card" style="padding:2.6mm 3.2mm;">
        <div style="font-size:7pt;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#111827;margin-bottom:1.8mm;border-bottom:0.8pt solid #000000;padding-bottom:1mm;">Answer EITHER Question 2(a) OR Question 2(b) &mdash; Tick ONE box only (never both!)</div>
        <div class="pr-q-row">
          <span class="pr-qnum" style="min-width:10.5mm;">2 (a)</span>
          <span class="pr-qtxt">Explain why <b>Hitler was able to establish a dictatorship in Germany in the years 1933&ndash;34</b>.</span>
          <span class="pr-qmk">[12]</span>
        </div>
        <div class="pr-stim-box" style="margin-top:1.4mm;margin-bottom:1.6mm;padding:1.6mm 2.8mm;">
          <div class="pr-stim-h">You may use the following in your answer:</div>
          <ul style="margin:0.5mm 0 0.5mm 4mm;">
            <li>The Reichstag Fire (February 1933)</li>
            <li>The Night of the Long Knives (June 1934)</li>
          </ul>
          <div class="pr-stim-f">You <b>must</b> also use information of your own.</div>
        </div>

        <div style="text-align:center;font-weight:800;font-size:7.6pt;letter-spacing:0.14em;color:#000000;margin:1.8mm 0;">&mdash;&mdash;&mdash; &nbsp; OR &nbsp; &mdash;&mdash;&mdash;</div>

        <div class="pr-q-row">
          <span class="pr-qnum" style="min-width:10.5mm;">2 (b)</span>
          <span class="pr-qtxt">Explain why <b>the Weimar Republic faced major challenges in the years 1919&ndash;23</b>.</span>
          <span class="pr-qmk">[12]</span>
        </div>
        <div class="pr-stim-box" style="margin-top:1.4mm;margin-bottom:1.2mm;padding:1.6mm 2.8mm;">
          <div class="pr-stim-h">You may use the following in your answer:</div>
          <ul style="margin:0.5mm 0 0.5mm 4mm;">
            <li>The Treaty of Versailles (1919)</li>
            <li>The French occupation of the Ruhr (1923)</li>
          </ul>
          <div class="pr-stim-f">You <b>must</b> also use information of your own.</div>
        </div>
        <div class="pr-q-total">(Total for Question 2 = 12 marks &middot; Answer EITHER 2(a) OR 2(b) &mdash; never both! &middot; Recommended: 18 mins &middot; 3 separate causation paragraphs)</div>
      </div>
    </div>

    <div class="pr-score-wrap" style="margin-top:auto;margin-bottom:2.8mm;">
      <div class="pr-score-h">TIMING CHECKLIST FOR PAPER 3 <span>(90 minutes total &middot; 2025/2026+ Format)</span></div>
      <table class="pr-score-tbl">
        <thead>
          <tr><th>Section A</th><th>Q1 (4m)</th><th>Q2(a)/(b) (12m)</th><th>Q3(a) (8m)</th><th>Q3(b) (4m)</th><th>Q3(c) (4m)</th><th>Q3(d) (16+4)</th><th>Check</th></tr>
        </thead>
        <tbody>
          <tr><td><b>Minutes</b></td><td>6 mins</td><td>18 mins</td><td>14 mins</td><td>6 mins</td><td>8 mins</td><td>30 mins</td><td>8 mins</td></tr>
        </tbody>
      </table>
    </div>

    <div class="pr-turn-note" style="margin-top:2.4mm;">
      <b>NEXT &rarr;</b> Continue directly to <b>Section B (Sources B &amp; C, Interpretations 1 &amp; 2, and Question 3(a)&ndash;(d))</b> on page ${pm.practiceSecB}.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Practice Paper &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderWeimarPracticePaperSecB({ meta, pm, practiceSourceAUri, pageNo, totalPages }) {
  return `
  <section class="page recto info-page practice-page" data-page="${pageNo}" data-kind="practice-secB">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Unseen Exam-Style Practice Paper 3</div>
      <div class="mini-right">1HI0/31-Style &middot; Section B</div>
    </header>

    <div class="pr-sec-bar" style="margin-top:0.5mm;">
      <span>SECTION B: Sources &amp; Historical Interpretations</span>
      <span>36 marks (incl. 4 SPaG) &middot; Recommended time: 58 mins</span>
    </div>

    <div class="pr-sources-h">Sources for use with Questions 3(a) and 3(c)</div>
    <div class="md-sources-pair pr-sources-pair" style="margin-bottom:2.2mm;">
      <div class="md-source-box md-src-photo pr-src-box">
        <div class="md-src-prov"><b>Source B:</b> A press photograph taken on 1 April 1933 outside the N. Israel Jewish department store in Berlin during the Nazi boycott of Jewish businesses. The German placard reads &ldquo;Germans! Defend yourselves! Do not buy from Jews!&rdquo; above a smaller English banner reading &ldquo;buy only at German shops!&rdquo;</div>
        <img src="${practiceSourceAUri}" style="max-height:46mm;object-fit:cover;object-position:center center;" alt="Crowds outside the N. Israel Jewish department store in Berlin during the April 1933 boycott">
      </div>
      <div class="md-source-box pr-src-text-box">
        <div class="md-src-prov"><b>Source C:</b> Adapted from a confidential dispatch sent by the British Consul-General in Frankfurt to the Foreign Office in London on 11 November 1938, describing events after the night of 9&ndash;10 November.</div>
        <p>&ldquo;The devastation committed in Frankfurt since yesterday morning is beyond description. Gangs of young men armed with iron bars and clubs, clearly directed by party leaders, smashed every Jewish shopfront in the city centre. Synagogues have been reduced to smoking shells, their holy scrolls dragged into gutters and torched while police looked on passively and prevented anyone from intervening. Thousands of respectable doctors, lawyers, and merchants were dragged from their beds at dawn and marched under armed SS guard to the station for deportation to Buchenwald. The local population watched in stunned silence; I saw no signs of spontaneous approval.&rdquo;</p>
      </div>
    </div>

    <div class="pr-sources-h">Interpretations for use with Questions 3(b), 3(c) and 3(d)</div>
    <div class="md-sources-pair pr-sources-pair" style="margin-bottom:2.2mm;">
      <div class="md-source-box pr-src-text-box">
        <div class="md-src-prov"><b>Interpretation 1:</b> From a modern history of Nazi racial policy, published in 2014.</div>
        <p>&ldquo;The destruction of Jewish life in Germany was carried out primarily through steady, legal pressure and public exclusion starting in 1933. Boycotts outside Jewish shops, racist laws stripping away citizenship and jobs, and relentless anti-Semitic propaganda slowly isolated Jewish neighbours from everyday society. Long before mass violence erupted in late 1938, official paperwork and economic pressure had already pushed tens of thousands out of business and out of the country.&rdquo;</p>
      </div>
      <div class="md-source-box pr-src-text-box">
        <div class="md-src-prov"><b>Interpretation 2:</b> From a modern history of Nazi terror in the late 1930s, published in 2019.</div>
        <p>&ldquo;Although prejudice grew earlier, the real turning point in anti-Jewish persecution came with the sudden explosion of brutal state violence in November 1938. During <i>Kristallnacht</i>, party-directed gangs smashed businesses, torched synagogues, and marched thousands of innocent men to concentration camps while police refused to step in. This orchestrated shock shattered any lingering hope among Jewish families that they could wait out Nazi rule safely inside Germany.&rdquo;</p>
      </div>
    </div>

    <div class="pr-q-list" style="gap:2mm;">
      <div class="pr-q-card">
        <div class="pr-q-row">
          <span class="pr-qnum">3 (a)</span>
          <span class="pr-qtxt">How useful are Sources B and C for an enquiry into <b>the persecution of Jewish people in Nazi Germany in the years 1933&ndash;39</b>? <i>Explain using Sources B and C and your knowledge.</i></span>
          <span class="pr-qmk">[8]</span>
        </div>
      </div>
      <div class="pr-q-card">
        <div class="pr-q-row">
          <span class="pr-qnum">3 (b)</span>
          <span class="pr-qtxt">Study Interpretations 1 and 2. They give different views about <b>the persecution of Jewish people in Nazi Germany in the years 1933&ndash;39</b>. What is the <b>main difference</b> between these views? <i>Explain using details from both interpretations.</i></span>
          <span class="pr-qmk">[4]</span>
        </div>
      </div>
      <div class="pr-q-card">
        <div class="pr-q-row">
          <span class="pr-qnum">3 (c)</span>
          <span class="pr-qtxt">Suggest <b>one reason why</b> Interpretations 1 and 2 give different views about the persecution of Jewish people in Nazi Germany in the years 1933&ndash;39. <i>You may use Sources B and C to help.</i></span>
          <span class="pr-qmk">[4]</span>
        </div>
      </div>
      <div class="pr-q-card">
        <div class="pr-q-row">
          <span class="pr-qnum">3 (d)</span>
          <span class="pr-qtxt"><b>How far do you agree with Interpretation 2</b> about the persecution of Jewish people in Nazi Germany in the years 1933&ndash;39? <i>Explain using both interpretations and your knowledge.</i></span>
          <span class="pr-qmk">[16+4]</span>
        </div>
      </div>
    </div>

    <div class="pr-score-wrap" style="margin-top:2.2mm;">
      <div class="pr-score-h">MY TIMED PAPER 3 SCORE RECORD <span>(Fill in after checking pp. ${pm.practiceModelsStart}&ndash;${pm.selfMark})</span></div>
      <table class="pr-score-tbl">
        <thead>
          <tr><th>Q1</th><th>Q2(a)/(b)</th><th>Q3(a)</th><th>Q3(b)</th><th>Q3(c)</th><th>Q3(d)</th><th>SPaG</th><th>TOTAL</th></tr>
        </thead>
        <tbody>
          <tr><td>&nbsp;&nbsp;/ 4</td><td>&nbsp;&nbsp;/ 12</td><td>&nbsp;&nbsp;/ 8</td><td>&nbsp;&nbsp;/ 4</td><td>&nbsp;&nbsp;/ 4</td><td>&nbsp;&nbsp;/ 16</td><td>&nbsp;&nbsp;/ 4</td><td><b>&nbsp;&nbsp;/ 52</b></td></tr>
        </tbody>
      </table>
      <div class="pr-stop-line">
        <span><b>Time taken:</b> ______ mins</span>
        <span><b>STOP &mdash; write on pp. ${pm.examWriteStart}&ndash;${pm.examWriteEnd} before turning to p. ${pm.practiceModelsStart}!</b></span>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Practice Paper (${esc(meta.shortTitle)}) &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// 8 AUTHENTIC RULED TIMED PAPER 3 WRITING PAGES (pp. 76–83)
// =========================================================================

export function renderWeimarExamWritingPages({ pm, totalPages }) {
  const p = pm.examWriteStart;
  const pSecA = pm.practiceSecA;
  const pSecB = pm.practiceSecB;

  const p1 = `
  <section class="page verso info-page exw-page" data-page="${p}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Timed Paper 3 Writing Booklet (1 of 8)</div>
      <div class="mini-right">Section A &middot; Q1 &amp; Q2 Start &middot; Prompts p. ${pSecA}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q1</span><span class="exw-qtitle">Give two things you can infer from Source A about Nazi policies towards women in 1933.</span></div>
      <div class="exw-meta"><span>6 mins</span><b>___ / 4</b></div>
    </div>
    <div class="exw-fu-box">
      <div class="exw-fu-row">
        <div class="exw-fu-lbl"><b>(i) What I can infer:</b> <span>(in your own words — no own knowledge!)</span></div>
        ${renderExamLines(2, 'exw-line-fu')}
        <div class="exw-fu-lbl" style="margin-top:1.6mm;"><b>Details in the source that tell me this:</b> <span>(short exact quote)</span></div>
        ${renderExamLines(2, 'exw-line-fu')}
      </div>
      <div class="exw-fu-row">
        <div class="exw-fu-lbl"><b>(ii) What I can infer:</b> <span>(second distinct idea)</span></div>
        ${renderExamLines(2, 'exw-line-fu')}
        <div class="exw-fu-lbl" style="margin-top:1.6mm;"><b>Details in the source that tell me this:</b> <span>(short exact quote)</span></div>
        ${renderExamLines(2, 'exw-line-fu')}
      </div>
    </div>

    <div class="exw-qhead" style="margin-top:4mm;">
      <div><span class="exw-qnum">Q2(a)/(b)</span><span class="exw-qtitle">Tick ONE: <span class="chk-sq"></span> 2(a) Dictatorship 1933&ndash;34 &nbsp; <span class="chk-sq"></span> 2(b) Weimar Challenges 1919&ndash;23</span></div>
      <div class="exw-meta"><span>18 mins</span><b>___ / 12</b></div>
    </div>
    <div class="exw-tip">3 separate causes + exact dates + end each paragraph linking back to your chosen question (continues on p. ${p + 1}).</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(15)}</div>
    <footer class="footer">
      <span>HistoryStep &middot; Write your timed mock here &middot; Answers on pp. ${pm.practiceModelsStart}&ndash;${pm.practiceModelsEnd}</span>
      <span>Page ${p} of ${totalPages}</span>
    </footer>
  </section>`;

  const p2 = `
  <section class="page recto info-page exw-page" data-page="${p + 1}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Timed Paper 3 Writing Booklet (2 of 8)</div>
      <div class="mini-right">Section A &middot; Q2(a)/(b) (continued)</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q2 (cont.)</span><span class="exw-qtitle">Chosen Question 2(a) or 2(b) (continued)</span></div>
      <div class="exw-meta"><span>Causation only</span></div>
    </div>
    <div class="exw-tip">Remember: <b>zero ranking conclusion</b> needed on Q2 &mdash; 3 explained causes + tight &ldquo;Therefore&hellip;&rdquo; links earn 12/12.</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>Q2 QUICK CHECK:</b> <span class="chk-sq"></span> 3 separate causes &nbsp; <span class="chk-sq"></span> Exact dates (1933&ndash;34 or 1919&ndash;23) &nbsp; <span class="chk-sq"></span> Question words echoed in every wrap-up link</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Section B Q3(a) Source Utility on p. ${p + 2}</span>
      <span>Page ${p + 1} of ${totalPages}</span>
    </footer>
  </section>`;

  const p3 = `
  <section class="page verso info-page exw-page" data-page="${p + 2}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Timed Paper 3 Writing Booklet (3 of 8)</div>
      <div class="mini-right">Section B &middot; Q3(a) &middot; Sources on p. ${pSecB}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3 (a)</span><span class="exw-qtitle">How useful are Sources B and C for an enquiry into the persecution of Jewish people, 1933&ndash;39?</span></div>
      <div class="exw-meta"><span>14 mins</span><b>___ / 8</b></div>
    </div>
    <div class="exw-tip">Judge separately (no comparison!): <b>Source B</b> (content + context + NOP) &bull; <b>Source C</b> (content + context + NOP).</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <footer class="footer">
      <span>HistoryStep &middot; Continue onto extra space on p. ${p + 7} only if needed</span>
      <span>Page ${p + 2} of ${totalPages}</span>
    </footer>
  </section>`;

  const p4 = `
  <section class="page recto info-page exw-page" data-page="${p + 3}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Timed Paper 3 Writing Booklet (4 of 8)</div>
      <div class="mini-right">Section B &middot; Q3(b) &amp; Q3(c) &middot; Extracts on p. ${pSecB}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3 (b)</span><span class="exw-qtitle">What is the main difference between Interpretations 1 and 2?</span></div>
      <div class="exw-meta"><span>6 mins</span><b>___ / 4</b></div>
    </div>
    <div class="exw-tip">State the <b>overall clash of view</b>, then quote one short clue from Interpretation 1 and one from Interpretation 2 (zero own knowledge).</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(12)}</div>

    <div class="exw-qhead" style="margin-top:5mm;">
      <div><span class="exw-qnum">Q3 (c)</span><span class="exw-qtitle">Suggest one reason why Interpretations 1 and 2 give different views.</span></div>
      <div class="exw-meta"><span>8 mins</span><b>___ / 4</b></div>
    </div>
    <div class="exw-tip">Pair specific details from <b>Sources B &amp; C</b> directly with the matching arguments in Interpretations 1 &amp; 2 (zero bias guesswork).</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(14)}</div>
    <footer class="footer">
      <span>HistoryStep &middot; Next: Q3(d) Evaluative Essay on pp. ${p + 4}&ndash;${p + 6}</span>
      <span>Page ${p + 3} of ${totalPages}</span>
    </footer>
  </section>`;

  const p5 = `
  <section class="page verso info-page exw-page" data-page="${p + 4}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Timed Paper 3 Writing Booklet (5 of 8)</div>
      <div class="mini-right">Section B &middot; Q3(d) Essay (1 of 3) &middot; p. ${pSecB}</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3 (d)</span><span class="exw-qtitle">How far do you agree with Interpretation 2 about Jewish persecution, 1933&ndash;39? (+4 SPaG)</span></div>
      <div class="exw-meta"><span>30 mins</span><b>___ / 20</b></div>
    </div>
    <div class="exw-tip"><b>Intro + verdict</b> &bull; <b>Test Int 2</b> (facts + tone/emphasis) &bull; <b>Test Int 1</b> (facts + tone/emphasis) &bull; <b>Balanced Final Verdict</b></div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>Q3(d) REMINDER:</b> Evaluate <b>both</b> Interpretation 2 and Interpretation 1 &mdash; and note <b>how</b> each author&rsquo;s tone or word choice conveys their view.</div>
    <footer class="footer">
      <span>HistoryStep &middot; Essay continues on pp. ${p + 5}&ndash;${p + 6}</span>
      <span>Page ${p + 4} of ${totalPages}</span>
    </footer>
  </section>`;

  const p6 = `
  <section class="page recto info-page exw-page" data-page="${p + 5}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Timed Paper 3 Writing Booklet (6 of 8)</div>
      <div class="mini-right">Section B &middot; Q3(d) Essay (2 of 3)</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3 (d)</span><span class="exw-qtitle">Interpretation 2 Essay (continued)</span></div>
      <div class="exw-meta"><span>Cover BOTH!</span></div>
    </div>
    <div class="exw-tip">Keep linking dated 1933&ndash;39 evidence directly back to how far you agree with Interpretation 2.</div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-mini-bar"><b>Q3(d) PACE CHECK:</b> Aim to weigh <b>Interpretation 1</b> alongside <b>Interpretation 2</b> here, saving p. ${p + 6} for your sustained verdict &amp; SPaG check.</div>
    <footer class="footer">
      <span>HistoryStep &middot; Remember to mention HOW each author conveys their view (tone/emphasis)</span>
      <span>Page ${p + 5} of ${totalPages}</span>
    </footer>
  </section>`;

  const p7 = `
  <section class="page verso info-page exw-page" data-page="${p + 6}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Timed Paper 3 Writing Booklet (7 of 8)</div>
      <div class="mini-right">Section B &middot; Q3(d) Essay (3 of 3)</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">Q3 (d)</span><span class="exw-qtitle">Interpretation 2 Essay &mdash; Verdict &amp; Final Check</span></div>
      <div class="exw-meta"><span>+4 SPaG</span></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(28)}</div>
    <div class="exw-spag-strip" style="margin-top:auto;">
      <b>2-MIN SPaG CHECK:</b>
      <span><span class="chk-sq"></span> Capital letters &amp; names</span>
      <span><span class="chk-sq"></span> Clear paragraphs</span>
      <span><span class="chk-sq"></span> Key spellings checked</span>
      <span><span class="chk-sq"></span> Final judgement clear</span>
    </div>
    <footer class="footer">
      <span>HistoryStep &middot; Finished? Turn to p. ${pm.practiceModelsStart} for Grade 9 Answers &amp; p. ${pm.selfMark} to self-mark!</span>
      <span>Page ${p + 6} of ${totalPages}</span>
    </footer>
  </section>`;

  const p8 = `
  <section class="page recto info-page exw-page weimar-exw-plan" data-page="${p + 7}" data-kind="exam-write">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Timed Paper 3 Writing Booklet (8 of 8)</div>
      <div class="mini-right">Planning Box &amp; Extra Space</div>
    </header>
    <div class="exw-qhead">
      <div><span class="exw-qnum">PLAN</span><span class="exw-qtitle">5-Minute Q3(d) Plan (Use before writing on p. ${p + 4})</span></div>
      <div class="exw-meta"><span>Not marked</span></div>
    </div>
    <div class="exw-plan-grid">
      <div class="exw-plan-box"><b>My Line &amp; Verdict (Intro)</b><span>Agree / Partly / Disagree with Int 2 &mdash; why?</span></div>
      <div class="exw-plan-box"><b>Interpretation 2 (Main Focus)</b><span>Author tone/emphasis + facts confirming &amp; limiting it:</span></div>
      <div class="exw-plan-box"><b>Interpretation 1 (Counter-View)</b><span>Author tone/emphasis + facts confirming &amp; limiting it:</span></div>
      <div class="exw-plan-box"><b>Final Judgement (Conclusion)</b><span>Which view is stronger overall across 1933&ndash;39?</span></div>
    </div>
    <div class="exw-qhead" style="margin-top:4mm;">
      <div><span class="exw-qnum">EXTRA</span><span class="exw-qtitle">Additional Answer Space &mdash; Write the question number in the margin</span></div>
      <div class="exw-meta"><span>Optional</span></div>
    </div>
    <div class="exw-lines exw-lines-margin">${renderExamLines(18)}</div>
    <footer class="footer">
      <span>HistoryStep &middot; STOP &mdash; finish writing before turning to p. ${pm.practiceModelsStart}!</span>
      <span>Page ${p + 7} of ${totalPages}</span>
    </footer>
  </section>`;

  return [p1, p2, p3, p4, p5, p6, p7, p8];
}

// =========================================================================
// 5-PAGE UNSEEN PAPER 3 GRADE 9 WORKED ANSWERS (pp. 84–88)
// =========================================================================

export function renderWeimarPracticeModelsPage1({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page weimar-dual-blocks weimar-p84-tight" data-page="${pageNo}" data-kind="practice-models-1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Practice Paper Grade 9 Answers (1 of 5)</div>
      <div class="mini-right">Section A &middot; Q1 &amp; Q2</div>
    </header>

    <div class="md-intro" style="margin-bottom:2mm;">
      <h1>Unseen Paper 3 Answers: Q1 Inference &amp; Q2(a) Explain Why</h1>
      <p>Calibrated full-mark answers for Q1 and <b>Q2(a)</b> from page ${pm.practiceSecA}. Full Grade 9 model for <b>Q2(b)</b> is printed on page ${pm.practiceModelsEnd}.</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1</span><span class="md-btitle">Source A Inference (Law for the Encouragement of Marriage, 1933)</span></div>
        <span class="ex-marks">4 marks (2 + 2m) &middot; 6 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Study Source A (page ${pm.practiceSecA}). Give two things you can infer from Source A about <b>Nazi policies towards women in 1933</b>. <span>[4 marks]</span></div>
      <div class="md-answer md-answer-p64">
        <p><b>Inference 1 [2/2]:</b> I can infer that the Nazis wanted married women to stay out of paid jobs. Details in the source: &ldquo;the female partner giving up her permanent paid job.&rdquo;</p>
        <p><b>Inference 2 [2/2]:</b> I can infer that the Nazis used money rewards to push up the birth rate. Details in the source: &ldquo;for each living child born&hellip; twenty-five per cent of the original loan sum will be cancelled.&rdquo;</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Two genuine deductions in own words:</b> Translates the law&rsquo;s rules into Nazi aims (removing women from jobs + paying couples to have children), backed by crisp quotes.</li>
        </ul>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Mentioning <i>Kinder, K&uuml;che, Kirche</i> or the Mother&rsquo;s Cross from memory scores <b>0</b> on Q1 &mdash; stay 100% inside Source A!
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q2 (a)</span><span class="md-btitle">Explain Why Hitler Established a Dictatorship, 1933&ndash;34</span></div>
        <span class="ex-marks">12 marks &middot; 18 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Explain why <b>Hitler was able to establish a dictatorship in Germany in the years 1933&ndash;34</b>. <span>[12 marks]</span></div>
      <div class="md-stim md-stim-lg">You may use the following: &bull; The Reichstag Fire (February 1933) &bull; The Night of the Long Knives (June 1934) &mdash; <i>You must also use information of your own.</i></div>
      <div class="md-answer md-answer-p66">
        <p>One key reason Hitler was able to establish a dictatorship in Germany in 1933&ndash;34 was the <b>Reichstag Fire on 27 February 1933</b>. Blaming Dutch Communist Marinus van der Lubbe, Hitler persuaded President Hindenburg to sign the Emergency Decree under Article 48 the next day. This suspended free speech, press freedom, and protection from arrest without trial, letting Göring&rsquo;s police jail four thousand Communists and wreck their election campaign. <b>Therefore, the Reichstag Fire helped Hitler establish a dictatorship because it let him smash his strongest rivals legally.</b></p>
        <p>A second reason was the <b>Enabling Act passed on 23 March 1933</b>. Inside the Kroll Opera House, armed SA and SS men intimidated deputies while the eighty-one Communist members were barred from attending. Winning 444 votes to 94, Hitler gained the right to pass laws for four years without consulting the Reichstag, swiftly banning trade unions in May and outlawing all rival political parties by July 1933. <b>Therefore, the Enabling Act helped Hitler establish a dictatorship because it turned Germany into a legal one-party state.</b></p>
        <p>A third reason was the <b>Night of the Long Knives on 30 June 1934 and Hindenburg&rsquo;s death soon after</b>. Ernst R&ouml;hm&rsquo;s two-million-strong SA wanted a socialist &ldquo;second revolution&rdquo; and alarmed the regular army. By ordering the SS to murder R&ouml;hm and rivals like Kurt von Schleicher, Hitler won the army generals&rsquo; trust. When Hindenburg died on 2 August 1934, Hitler combined President and Chancellor as F&uuml;hrer and made soldiers swear a personal oath of loyalty. <b>Consequently, eliminating the SA and taking the oath let Hitler establish a total dictatorship in 1933&ndash;34.</b></p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS REACHES LEVEL 4 (10&ndash;12/12)</div>
        <ul>
          <li><b>3 distinct aspects + exact own knowledge:</b> Reichstag Fire, Enabling Act (own-knowledge middle step!), and Night of the Long Knives + Hindenburg/army oath.</li>
          <li><b>Tight PEEL Bookends:</b> Pure causation &mdash; zero ranking conclusion, zero brackets around dates (27 February 1933, 23 March 1933, 30 June 1934, 2 August 1934).</li>
        </ul>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Writing only about the Reichstag Fire and Night of the Long Knives without a 3rd aspect (such as the Enabling Act) caps you at <b>8/12</b>.
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Practice Paper Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderWeimarPracticeModelsPage2({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page weimar-model-fill" data-page="${pageNo}" data-kind="practice-models-2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Practice Paper Grade 9 Answers (2 of 5)</div>
      <div class="mini-right">Section B &middot; Q3(a) Utility</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Unseen Paper 3 Answers: Q3(a) Source Utility</h1>
      <p>Top-band Level 3 (7&ndash;8/8) answer evaluating Sources B and C from page ${pm.practiceSecB} independently &mdash; content, specific own knowledge, and purposeful NOP.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q3(a)</span><span class="md-btitle">Evaluating Source Utility (Persecution of Jewish People, 1933&ndash;39)</span></div>
      <span class="ex-marks">8 marks &middot; 14 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:3mm;">How useful are Sources B and C on page ${pm.practiceSecB} for an enquiry into <b>the persecution of Jewish people in Nazi Germany in the years 1933&ndash;39</b>? <span>[8 marks]</span></div>

    <div class="md-answer md-answer-p71">
      <p><b>Source B</b> is very useful for showing public, economic targeting of Jewish businesses in early Nazi rule. Taken on 1 April 1933 outside Berlin&rsquo;s N. Israel store, it shows crowds beside a banner warning Germans not to buy from Jews. Crucially, the smaller English subtitle &ldquo;buy only at German shops&rdquo; exposes Nazi anxiety over foreign press criticism. From my own knowledge, this SA boycott struggled to win compliance and ended after one day, yet signalled escalating laws including the 1933 Civil Service dismissals and 1935 Nuremberg Laws. As a <b>Polish press photo of one staged Berlin scene</b>, it misses rural towns yet proves how openly early persecution was managed for overseas eyes.</p>
      <p><b>Source C</b> is equally useful for showing organised state terror in November 1938. The British Consul-General describes gangs armed with iron bars smashing Frankfurt&rsquo;s Jewish shops, burning synagogues, and marching doctors and lawyers to Buchenwald while police stood aside. From my own knowledge, <i>Kristallnacht</i> destroyed over 7,500 shops and 1,000 synagogues nationwide, killed at least 91 people, and imprisoned roughly 30,000 Jewish men before a one-billion-mark fine completed Aryanisation. Written as a <b>confidential diplomatic dispatch to London</b> rather than propaganda, it candidly notes &ldquo;no signs of spontaneous approval&rdquo; to expose Nazi lies, though reporting only Frankfurt reflects one city rather than every German town.</p>
    </div>

    <div class="md-why md-why-p65" style="margin-top:2.5mm;">
      <div class="md-why-h">WHY THIS REACHES LEVEL 3 (7&ndash;8/8 &middot; ALL 3 AO3 STRANDS)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Evaluates B &amp; C separately:</b> Two balanced paragraphs with zero wasted comparison lines declaring one &ldquo;better&rdquo;.</div>
        <div><b>2. Sharp visual clue on Source B:</b> Spotting the English banner reveals Nazi worry over foreign press backlash in April 1933!</div>
        <div><b>3. Rich own knowledge:</b> 1933 Civil Service bans, 1935 Nuremberg Laws, 7,500 shops, 1,000+ synagogues, 91 killed, 30,000 arrested, 1bn RM fine.</div>
        <div><b>4. Purposeful NOP:</b> Confidential diplomatic dispatch checking official lies vs foreign press photo of one staged Berlin boycott day.</div>
      </div>
    </div>

    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Saying &ldquo;Source B is staged so it is useless&rdquo; or marking Source C down for not reporting rural villages caps you at <b>Level 1&ndash;2 (2&ndash;4/8)</b>.
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">QUICK DIAGNOSTIC: WHAT PUSHES Q3(a) FROM 5/8 TO 8/8?</div>
      <table class="md-diag-tbl">
        <thead>
          <tr><th>AO3 Strand</th><th>Mid-Tier (5/8 &middot; Level 2)</th><th>Top-Tier (8/8 &middot; Level 3)</th></tr>
        </thead>
        <tbody>
          <tr><td><b>Content</b></td><td>Broadly says &ldquo;Jews were attacked and shops boycotted&rdquo;.</td><td>Picks exact clues (English banner, iron bars, Buchenwald marches, silent crowds).</td></tr>
          <tr><td><b>Own Knowledge</b></td><td>Repeats general facts about racism.</td><td>Adds dated escalation (1933 boycott &rarr; 1935 Nuremberg &rarr; 1938 stats &amp; fine).</td></tr>
          <tr><td><b>Provenance (NOP)</b></td><td>States &ldquo;a British consul is neutral so reliable&rdquo;.</td><td>Explains <i>how</i> confidential reporting vs one city/day shapes usefulness &amp; typicality.</td></tr>
        </tbody>
      </table>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Practice Paper Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderWeimarPracticeModelsPage3({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page weimar-model-fill weimar-dual-blocks weimar-p86-tight" data-page="${pageNo}" data-kind="practice-models-3">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Practice Paper Grade 9 Answers (3 of 5)</div>
      <div class="mini-right">Section B &middot; Q3(b) &amp; Q3(c)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Unseen Paper 3 Answers: Q3(b) Difference &amp; Q3(c) Why Differ</h1>
      <p>Model answers to Q3(b) and Q3(c) from page ${pm.practiceSecB}. Together they are worth 8 quick marks &mdash; nail both inside 14 minutes.</p>
    </div>

    <div class="md-block md-block-padded md-block-p66">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3(b)</span><span class="md-btitle">Main Difference Between Interpretations 1 and 2</span></div>
        <span class="ex-marks">4 marks &middot; 6 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Study Interpretations 1 and 2 (page ${pm.practiceSecB}). What is the <b>main difference</b> between these views about the persecution of Jewish people in 1933&ndash;39? <span>[4 marks]</span></div>
      <div class="md-answer md-answer-p66">
        <p>The main difference is over <b>whether Jewish persecution was driven mainly by gradual legal exclusion from 1933 or by a sudden turn to violent terror in late 1938</b>. Interpretation 1 argues persecution came through &ldquo;steady, legal pressure and public exclusion,&rdquo; claiming boycotts, racist laws, and propaganda &ldquo;slowly isolated&rdquo; Jewish Germans before 1938. In contrast, Interpretation 2 views November 1938 as &ldquo;the real turning point,&rdquo; stressing how &ldquo;brutal state violence&rdquo; during <i>Kristallnacht</i> smashed businesses, burnt synagogues, and shattered Jewish hopes of staying safely.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Clear overarching contrast + short paired quotes:</b> Gradual legal/economic squeeze (1933–37) vs sudden violent turning point (Nov 1938).</li>
        </ul>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Saying &ldquo;one talks about laws and the other talks about Kristallnacht&rdquo; without naming the difference of <i>view</i> caps at <b>2/4</b>.
      </div>
    </div>

    <div class="md-block md-block-padded md-block-p66">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3(c)</span><span class="md-btitle">Why Interpretations 1 and 2 Give Different Views</span></div>
        <span class="ex-marks">4 marks &middot; 8 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Suggest <b>one reason why</b> Interpretations 1 and 2 give different views about the persecution of Jewish people in 1933&ndash;39. You may use Sources B and C to help. <span>[4 marks]</span></div>
      <div class="md-answer md-answer-p66">
        <p>The interpretations differ because <b>each historian placed weight on a different source</b>. Interpretation 1 argues that &ldquo;boycotts outside Jewish shops&rdquo; slowly drove Jews from economic life, which matches Source B, the April 1933 photograph showing Germans warned &ldquo;Do not buy from Jews&rdquo; outside the N. Israel store. In contrast, Interpretation 2 focuses on the &ldquo;sudden explosion of brutal state violence&rdquo; during <i>Kristallnacht</i>, matching Source C, the November 1938 Frankfurt report detailing torched synagogues and mass arrests for Buchenwald. Different evidence led each author to highlight a different turning point.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Exact cross-links:</b> Pairs <i>Int 1 &harr; Source B</i> AND <i>Int 2 &harr; Source C</i> using concrete quotes from all four extracts.</li>
        </ul>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Guessing &ldquo;Interpretation 2 was published later in 2019 so knew more&rdquo; earns <b>Level 1 (1/4)</b> &mdash; never judge historiography dates!
      </div>
    </div>

    <div class="md-compare-card" style="margin-top:auto;margin-bottom:2.2mm;">
      <div class="md-compare-h">QUICK DIAGNOSTIC: WHAT PUSHES Q3(b) &amp; Q3(c) FROM 2/4 TO 4/4?</div>
      <table class="md-diag-tbl">
        <thead>
          <tr><th>Question</th><th>Mid-Tier (2/4 &middot; Level 1/2)</th><th>Top-Tier (4/4 &middot; Full Marks)</th></tr>
        </thead>
        <tbody>
          <tr><td><b>Q3(b) Main Difference</b></td><td>Lists separate details (&ldquo;Int 1 says laws, Int 2 says Kristallnacht&rdquo;) without stating the clash of view.</td><td>Defines the overall disagreement (gradual legal squeeze vs sudden 1938 turning point) + quotes BOTH views.</td></tr>
          <tr><td><b>Q3(c) Why Differ</b></td><td>Writes &ldquo;they used different sources&rdquo; without linking specific clues &mdash; or guesses author bias/date.</td><td>Explicitly pairs a concrete clue from Source B with Int 1 AND a concrete clue from Source C with Int 2.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="md-check-box">
      <b>QUICK SELF-CHECK &mdash; TICK IF YOU HIT EVERY STEP:</b>
      <div class="md-check-row">
        <span><span class="chk-sq"></span> Q3(b) overall clash + both quoted</span>
        <span><span class="chk-sq"></span> Q3(c) Int 1 &harr; Source B &amp; Int 2 &harr; Source C</span>
        <span><span class="chk-sq"></span> Zero NOP bias guesswork</span>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Practice Paper Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderWeimarPracticeModelsPage4({ pm, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page weimar-model-fill" data-page="${pageNo}" data-kind="practice-models-4">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Practice Paper Grade 9 Answers (4 of 5)</div>
      <div class="mini-right">Section B &middot; Q3(d) (+4 SPaG)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Unseen Paper 3 Answers: Q3(d) Essay (Strongly Agree)</h1>
      <p>Level 4 (13&ndash;16/16 + Top-Band SPaG) model answer to Q3(d) from page ${pm.practiceSecB} &mdash; weighing both interpretations, tone, Sources B &amp; C, and 1933&ndash;39 context.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q3(d)</span><span class="md-btitle">Evaluative Essay &mdash; Persecution of Jewish People, 1933&ndash;39</span></div>
      <span class="ex-marks">16 marks + 4 SPaG &middot; 30 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2.8mm;">How far do you agree with <b>Interpretation 2</b> about the persecution of Jewish people in Nazi Germany in the years 1933&ndash;39? Explain your answer, using both interpretations and your knowledge of the historical context. <span>[16 + 4 SPaG]</span></div>

    <div class="md-answer md-answer-p67 md-answer-p73">
      <p><span class="md-tag-inline">INTRO + VERDICT</span> I largely agree with Interpretation 2. Earlier laws and boycotts destroyed Jewish rights step by step, giving Interpretation 1 real weight, yet <b><i>Kristallnacht</i> in November 1938 marked the decisive turning point</b> when state terror replaced gradual exclusion.</p>
      <p><span class="md-tag-inline">SUPPORT INT 2</span> Firstly, Interpretation 2 convincingly highlights the brutal step-change of November 1938. Dramatic phrases such as &ldquo;sudden explosion,&rdquo; &ldquo;brutal state violence,&rdquo; and &ldquo;orchestrated shock&rdquo; deliberately emphasise how sharply life worsened overnight rather than gradually. Source C and wider context confirm this: Source C&rsquo;s Frankfurt consular dispatch describes party-directed gangs burning synagogues and marching doctors and lawyers to Buchenwald while police stood aside. Nationally, after Ernst vom Rath&rsquo;s murder in Paris, Goebbels and Heydrich oversaw the smashing of 7,500 Jewish shops, over 1,000 burned synagogues, at least 91 deaths, and roughly 30,000 arrests. A one-billion-mark fine, forced Aryanisation, and school bans drove total economic ruin and around 250,000 departures, including <i>Kindertransport</i> rescues, by 1939. <b>Yet Interpretation 2 slightly downplays how earlier laws had already removed Jewish defences before November 1938.</b></p>
      <p><span class="md-tag-inline">EVALUATE INT 1</span> On the other hand, Interpretation 1 properly tracks the long build-up from 1933 to 1937. Its calmer, measured wording &mdash; &ldquo;steady, legal pressure&rdquo; and &ldquo;slowly isolated&rdquo; &mdash; selects official decrees and everyday exclusion rather than street riots to shape its argument. Source B and wider context back this up: Source B captures public anti-Jewish placards posted outside Berlin&rsquo;s N. Israel store on 1 April 1933 to intimidate shoppers. Alongside this boycott, the 1933 Civil Service Law expelled Jews from government jobs and teaching, while the September 1935 Nuremberg Laws stripped citizenship and banned mixed marriages. By 1938, mandatory property registration, &ldquo;Israel&rdquo; and &ldquo;Sarah&rdquo; middle names, and red &ldquo;J&rdquo; passport stamps marked every Jewish citizen openly. <b>However, calling paperwork the main force underplays why so many families stayed hoping to survive until <i>Kristallnacht</i> proved extreme violence could strike in broad daylight.</b></p>
      <p><span class="md-tag-inline">VERDICT</span> Overall, I largely agree with Interpretation 2. Interpretation 1 rightly shows that five years of boycotts, anti-Semitic propaganda, and Nuremberg Laws prepared the ground and removed legal rights, yet November 1938 was the unmistakable turning point that shattered remaining safety, closed normal life, and triggered mass flight from Nazi Germany before the war began.</p>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS REACHES LEVEL 4 (13&ndash;16/16) + TOP-BAND SPaG</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Evaluates BOTH views rigorously:</b> Anchors on Interpretation 2 first, then weighs Interpretation 1 with both support and limits.</div>
        <div><b>2. Clear &ldquo;HOW conveyed&rdquo; analysis:</b> Contrasts dramatic language (&ldquo;sudden explosion,&rdquo; &ldquo;orchestrated shock&rdquo;) against measured wording (&ldquo;steady, legal pressure&rdquo;).</div>
        <div><b>3. Integrates Sources B &amp; C + own context:</b> Pairs the 1933 boycott photo (Source B) &amp; Frankfurt dispatch (Source C) with Nuremberg Laws, 7,500 shops, 91 dead, 30k arrested &amp; 1bn RM fine.</div>
        <div><b>4. Top-band SPaG security:</b> Accurate punctuation, paragraph breaks, and specialist terminology (<i>Kristallnacht, Aryanisation, citizenship, emigration, synagogues</i>).</div>
      </div>
    </div>

    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Repeating Q3(b)/Q3(c) without testing claims against 1933&ndash;39 own knowledge, or ignoring how each historian conveys their view, blocks <b>Level 4</b>.
    </div>

    <div class="weimar-phrase-bank">
      <div class="weimar-phrase-h">Q3(d) PHRASE BANK: HOW TO ANALYSE TONE &amp; EMPHASIS NATURALLY</div>
      <div class="weimar-phrase-grid">
        <div><b>Spot dramatic tone:</b> &ldquo;Using strong phrases such as &lsquo;&hellip;&rsquo;, the author stresses how suddenly&hellip;&rdquo;</div>
        <div><b>Spot calm/measured tone:</b> &ldquo;Interpretation 1 adopts a steadier focus on paperwork and laws to argue&hellip;&rdquo;</div>
        <div><b>Spot selective emphasis:</b> &ldquo;By spotlighting &hellip;, Interpretation 2 downplays the earlier build-up of&hellip;&rdquo;</div>
        <div><b>Deliver a verdict:</b> &ldquo;Overall, while Interpretation 1 rightly shows &hellip;, Interpretation 2 is stronger because&hellip;&rdquo;</div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Practice Paper Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

export function renderWeimarPracticeModelsPage5({ pm, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page weimar-model-fill weimar-p88-compact" data-page="${pageNo}" data-kind="practice-models-5">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Practice Paper Grade 9 Answers (5 of 5)</div>
      <div class="mini-right">Q2(b) Model &middot; Q3(d) Alt Verdict &amp; SPaG</div>
    </header>

    <div class="md-intro" style="margin-bottom:1.8mm;">
      <h1>Unseen Paper 3: Q2(b) Model Answer, Alt Verdict &amp; +4 SPaG</h1>
      <p>Full 12/12 model for <b>Question 2(b)</b> on page ${pm.practiceSecA}, plus an alternative &ldquo;Disagree&rdquo; opening/verdict for Q3(d) and 15 must-check spellings.</p>
    </div>

    <div class="md-block md-block-padded" style="padding:2.8mm 3.4mm;gap:1.5mm;margin-bottom:2.8mm;">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q2 (b)</span><span class="md-btitle">Explain Why the Weimar Republic Faced Major Challenges, 1919&ndash;23</span></div>
        <span class="ex-marks">12 marks &middot; 18 mins</span>
      </div>
      <div class="md-stem md-stem-lg" style="font-size:8.2pt;padding:1.5mm 2.3mm;">Explain why <b>the Weimar Republic faced major challenges in the years 1919&ndash;23</b>. <span>[12 marks]</span></div>
      <div class="md-stim md-stim-lg" style="font-size:7.4pt;padding:1.1mm 2.3mm;">Bullets: &bull; The Treaty of Versailles (1919) &bull; The French occupation of the Ruhr (1923) &mdash; <i>Plus own information.</i></div>
      <div class="md-answer md-answer-p66" style="padding:0;">
        <p style="font-size:8.45pt;line-height:1.45;margin-bottom:1.8mm;">One major reason the Weimar Republic faced challenges in 1919&ndash;23 was the <b>Treaty of Versailles signed in June 1919</b>. Forced upon Germany as a Diktat with no debate, Article 231 pinned war guilt entirely on Germany alongside reparations of &pound;6.6 billion, loss of Alsace-Lorraine and overseas colonies, and an army cut to 100,000 men. Right-wing nationalists labelled Weimar politicians the November Criminals and spread the stab-in-the-back myth, turning public anger directly onto the new democracy. <b>Therefore, the Treaty of Versailles caused major challenges for the Weimar Republic because it destroyed trust in the government from its first year.</b></p>
        <p style="font-size:8.45pt;line-height:1.45;margin-bottom:1.8mm;">A second reason was <b>violent uprisings from both Left and Right combined with weak constitutional rules</b>. In January 1919 Communist Spartacists seized Berlin newspapers until President Ebert paid right-wing Freikorps units to crush them. Yet in March 1920 those same Freikorps backed Wolfgang Kapp&rsquo;s putsch to topple democracy while army commanders refused to fire on former comrades. Proportional Representation also produced fragile coalition governments, making crisis leadership slow and divisive. <b>Therefore, armed revolts and constitutional weakness caused major challenges because the Republic could not rely on loyalty from soldiers or stable majorities.</b></p>
        <p style="font-size:8.45pt;line-height:1.45;margin-bottom:0;">A third reason was the <b>French and Belgian occupation of the Ruhr in January 1923</b>. After Germany missed reparations payments in coal and timber, sixty thousand troops occupied Germany&rsquo;s industrial heartland. When the Weimar government ordered passive resistance and paid striking workers by printing unbacked paper money, prices spiralled into hyperinflation. By November 1923 a loaf of bread cost 200 billion marks and middle-class savings vanished overnight, fuelling extremism such as Hitler&rsquo;s Munich Putsch. <b>Consequently, the Ruhr occupation caused major challenges in 1919&ndash;23 by wrecking living standards and faith in Weimar competence.</b></p>
      </div>
      <div class="md-why md-why-lg" style="margin-top:1.1mm;padding:1.6mm 2.3mm;">
        <div class="md-why-h">WHY THIS REACHES LEVEL 4 (10&ndash;12/12)</div>
        <ul>
          <li style="font-size:7.55pt;line-height:1.34;"><b>3 distinct aspects + own knowledge:</b> Versailles, Spartacists/Kapp Putsch/PR (own knowledge), and Ruhr/hyperinflation &mdash; zero parens, tight PEEL Bookends, no ranking conclusion.</li>
        </ul>
      </div>
    </div>

    <div class="md-block md-block-padded" style="padding:2.5mm 3.2mm;gap:1.3mm;margin-bottom:2.8mm;">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3(d) ALT</span><span class="md-btitle">Alternative &ldquo;Disagree&rdquo; Opening &amp; Verdict (Same 16+4 Credit!)</span></div>
        <span class="ex-marks">Level 4 Strategy</span>
      </div>
      <div class="md-answer md-answer-p66" style="padding:0;">
        <p style="font-size:8.2pt;line-height:1.4;margin-bottom:1.3mm;"><b>Intro:</b> I disagree that November 1938 was the main turning point, because five years of legal isolation between 1933 and 1937 made <i>Kristallnacht</i> possible. Interpretation 1&rsquo;s calmer focus on &ldquo;steady, legal pressure&rdquo; better explains how Jewish citizens were stripped of rights long before party gangs burned synagogues.</p>
        <p style="font-size:8.2pt;line-height:1.4;margin-bottom:0;"><b>Verdict:</b> Over four hundred anti-Jewish decrees &mdash; including the 1935 Nuremberg Laws and April 1938 property registration &mdash; cut off income and protection first. While Interpretation 2 vividly captures the horror of <i>Kristallnacht</i>, 1938 violently accelerated a catastrophe already well underway.</p>
      </div>
    </div>

    <div class="md-block md-block-padded" style="margin-top:0;padding:2.4mm 3.1mm;gap:1.2mm;margin-bottom:2.8mm;">
      <div class="md-bhead">
        <div><span class="ex-qnum">+4 SPaG</span><span class="md-btitle">15 High-Value Spellings to Lock In for Paper 3</span></div>
        <span class="ex-marks">Worth 1 whole grade boundary!</span>
      </div>
      <div class="md-why md-why-lg" style="margin-top:0.6mm;padding:1.8mm 2.3mm;">
        <div class="md-why-grid md-why-grid-lg" style="grid-template-columns:repeat(5, 1fr);gap:1.8mm 1.8mm;text-align:center;font-size:7.45pt;line-height:1.28;">
          <div><b>Stresemann</b><br><span>(double n)</span></div>
          <div><b>Hindenburg</b><br><span>(-burg)</span></div>
          <div><b>Reichstag</b><br><span>(-ei-, -stag)</span></div>
          <div><b>Goebbels</b><br><span>(oe, double b)</span></div>
          <div><b>Kristallnacht</b><br><span>(K, double l)</span></div>
          <div><b>Aryanisation</b><br><span>(-ise/-isation)</span></div>
          <div><b>Volksempf&auml;nger</b><br><span>(radio)</span></div>
          <div><b>Gleichschaltung</b><br><span>(control)</span></div>
          <div><b>Nuremberg</b><br><span>(Laws, 1935)</span></div>
          <div><b>Niem&ouml;ller</b><br><span>(-ie-, -ll-)</span></div>
          <div><b>Versailles</b><br><span>(-ailles)</span></div>
          <div><b>Reparations</b><br><span>(-par-, -tions)</span></div>
          <div><b>Hyperinflation</b><br><span>(one word)</span></div>
          <div><b>Freikorps</b><br><span>(-ei-, -korps)</span></div>
          <div><b>Enabling Act</b><br><span>(March 1933)</span></div>
        </div>
      </div>
    </div>

    <div class="weimar-phrase-bank" style="margin-top:auto;margin-bottom:2.4mm;padding:2.3mm 3.1mm;">
      <div class="weimar-phrase-h">3-STEP 30-MINUTE PACE PLAN FOR ANY PAPER 3 Q3(d) ESSAY</div>
      <div class="weimar-phrase-grid" style="grid-template-columns:repeat(3, 1fr);gap:2.4mm;font-size:7.35pt;">
        <div><b>Mins 1&ndash;4 &middot; Plan:</b> Pick verdict, underline 2 tone quotes per view &amp; jot 4 exact dates.</div>
        <div><b>Mins 5&ndash;27 &middot; Write:</b> Intro &rarr; test Int 2 &rarr; test Int 1 &rarr; sustained verdict.</div>
        <div><b>Mins 28&ndash;30 &middot; SPaG:</b> Check capitals, paragraphs, punctuation &amp; 15 terms above.</div>
      </div>
    </div>

    <footer class="footer" style="margin-top:0;">
      <span>HistoryStep &middot; Practice Paper Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// SELF-MARKING GUIDE + LIVE 1-CLICK MOCK REVIEW STUDIO QR (p. 89)
// =========================================================================

export function renderWeimarPracticeSelfMarkPage({ meta, pm, qrSvg, pageNo, totalPages }) {
  const rows = [
    ['Q1', '/ 4', '2 distinct inferences in own words + 2 exact Source A details (zero own knowledge).', 'KT 4.1a–b (pp. 40–43)'],
    ['Q2(a)/(b)', '/ 12', '3 separate causes (2a: 1933–34 dictatorship OR 2b: 1919–23 challenges) + dates + links.', 'KT 3.1 / KT 1.2'],
    ['Q3(a)', '/ 8', 'Sources B & C judged separately: content + exact persecution knowledge + NOP.', 'KT 4.4a (pp. 48–49)'],
    ['Q3(b)', '/ 4', 'Overall clash of view stated + short quote from BOTH Interpretations (no own knowledge).', 'KT 4.4a (pp. 48–49)'],
    ['Q3(c)', '/ 4', 'Pairs concrete clues from Sources B & C directly with Interpretations 1 & 2.', 'Technique (p. 68)'],
    ['Q3(d)', '/ 16', 'Both interpretations weighed + tone/emphasis noted + dated facts + clear verdict.', 'KT 4.4a–b (pp. 48–51)'],
    ['SPaG', '/ 4', 'Accurate capitals, punctuation, paragraphing &amp; specialist German history terms.', `Glossary (p. ${pm.capsGloss})`],
  ];

  return `
  <section class="page recto info-page selfmark-page" data-page="${pageNo}" data-kind="practice-selfmark">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Unseen Paper 3 Self-Marking Guide</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="htu-head" style="margin-bottom:2.8mm;">
      <h1>Self-Mark Your Practice Paper &amp; Target Weak Spreads</h1>
      <p>Be honest with a green pen &mdash; compare your timed script (pp. ${pm.examWriteStart}&ndash;${pm.examWriteEnd}) against pages ${pm.practiceModelsStart}&ndash;${pm.practiceModelsEnd}, record each mark below, and jump straight back to any spread where you dropped marks.</p>
    </div>

    <table class="sm-table">
      <thead>
        <tr>
          <th class="sm-q">Q</th>
          <th class="sm-mk">Mark</th>
          <th class="sm-crit">Full-Mark Check (Tick If Hit!)</th>
          <th class="sm-go">Spread to Re-Blurt</th>
        </tr>
      </thead>
      <tbody>
        ${rows
          .map(
            ([q, mk, crit, go]) => `
          <tr>
            <td class="sm-q"><b>${esc(q)}</b></td>
            <td class="sm-mk">___ ${esc(mk)}</td>
            <td class="sm-crit"><span class="chk-sq" style="margin-right:1.6mm;"></span>${crit}</td>
            <td class="sm-go">${esc(go)}</td>
          </tr>`,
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
      <b>Official Benchmark Reference:</b> Pearson Edexcel notional Paper 31 boundaries shift slightly each summer (for reference, June 2024&ndash;25 were <b>Grade 4: 29</b> &middot; <b>Grade 7: 38</b> &middot; <b>Grade 9: 45&ndash;46</b> out of 52). Never guess why you got a score &mdash; use your question marks above to see exactly where marks dropped.
    </div>

    <div class="sm-feedback-qr">
      <div class="sm-qr-box">${qrSvg(meta.mockReviewUrl)}</div>
      <div class="sm-qr-txt">
        <div class="cp-qr-kicker">FREE DIGITAL TOOL &middot; ZERO LOGINS &middot; 100% PRIVATE IN YOUR BROWSER</div>
        <h3>Get Tailored Question Feedback &amp; a Personalised Revision Plan</h3>
        <p>Scan this QR code to open HistoryStep&rsquo;s free <b>Mock Review Studio</b> with <b>all 6 questions from pages ${pm.practiceSecA}&ndash;${pm.practiceSecB} pre-loaded</b>. Simply enter your marks from the table above for tailored feedback and a bespoke revision plan &mdash; zero sign-up or data upload.</p>
      </div>
    </div>

    <div class="sm-targets-wrap">
      <div class="sec-h">My Top 3 Exam-Day Fixes <span>Write specific actions, not &ldquo;revise more&rdquo;</span></div>
      <div class="sm-target-box">
        <div class="sm-t-lbl">FIX 1 &mdash; Biggest mark-drop topic or question type (plus page number to re-blurt):</div>
        <div class="line"></div>
        <div class="line"></div>
      </div>
      <div class="sm-target-box">
        <div class="sm-t-lbl">FIX 2 &mdash; One technique habit I will lock in next time (e.g. NOP purpose, Int tone, Q3c source pair):</div>
        <div class="line"></div>
        <div class="line"></div>
      </div>
      <div class="sm-target-box">
        <div class="sm-t-lbl">FIX 3 &mdash; Three exact facts, dates, or German spellings I missed &amp; will copy onto page ${pm.retest}:</div>
        <div class="line"></div>
        <div class="line"></div>
      </div>
    </div>

    <div class="sm-retest-strip">
      <b>WHEN TO RE-SIT:</b> Leave <b>7 days</b>, re-blurt the spreads listed in Fix 1 above, then cover pages ${pm.practiceModelsStart}&ndash;${pm.practiceModelsEnd} and re-write your two lowest-scoring questions under strict timed conditions.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

// =========================================================================
// KDP UPLOAD LISTING SHEET (Weimar & Nazi Germany, 96p)
// =========================================================================

export function buildWeimarListingSheetMd({ meta, data, dims, interiorFile, coverFile }) {
  return `# Amazon KDP Upload Listing Sheet — ${meta.displayTitle}

> **Generated:** ${new Date().toISOString().slice(0, 10)} · **Files in this folder:** \`${interiorFile}\` & \`${coverFile}\`

---

## 1. Exact Paperback Details (Tab 1 in KDP)

| Field | Value to Paste |
| :--- | :--- |
| **Language** | English |
| **Book Title** | \`Weimar & Nazi Germany: The 1-Min Knowledge & Blurt Revision Book\` |
| **Subtitle** | \`For Edexcel Paper 3 (1HI0/31): 1918–39 — 23 Blurt Spreads, 120 Quiz Qs, Unseen Practice Paper & Grade 9 Models\` |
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
<p><b>Most GCSE History students know they should revise — fewer know how to make facts, dates, and interpretation skills actually stick until exam day.</b></p>
<p>The <b>HistoryStep 1-Min Knowledge &amp; Blurt Revision Book</b> combines explained revision notes AND structured active-recall blurt sheets inside one calm A4 paperback. Every single topic sits on a matched <b>2-page facing spread</b>:</p>
<ul>
  <li><b>Left Page (Knowledge Sheet):</b> 3 core pillars, 9 explained specifics with bolded dates and names, causal <b>&rarr;</b> links, Verdict, <i>Or argue</i> counter-point, and offline Going Deeper clues.</li>
  <li><b>Right Page (Recall Blurt Sheet):</b> Cover the left page, write what you remember on spacious 8.5&nbsp;mm ruled lines, uncover immediately, and fix every gap in green pen — zero phone needed.</li>
</ul>
<p><b>Inside this ${dims.totalPages}-page A4 book (aligned to Pearson Edexcel GCSE 9–1 Paper 3, Option 31, 2026 onwards):</b></p>
<ul>
  <li>All <b>4 Key Topics</b>: The Weimar Republic (1918–29), Hitler’s Rise to Power (1919–33), Nazi Control &amp; Dictatorship (1933–39), and Life in Nazi Germany (1933–39) — including the June 2026 Issue 6 Erratum.</li>
  <li><b>${data.lessons.length} facing spreads</b> (${data.lessons.length * 9} explained facts + causal links).</li>
  <li><b>Contents &amp; Spaced-Recall Tracker</b> (Blurt / Re-test / Ready mastery ticks), <b>21-Year Big Picture Roadmap</b>, <b>25-row Re-Test List</b> &amp; <b>Who&rsquo;s Who Dossier + 15 Anchor Dates</b>.</li>
  <li><b>120 Quick-Fire Retrieval Quiz Questions</b> (tiered across KT 1–KT 4 + two Mixed-KT Challenges) with a <b>complete Answer Key at the back</b> &mdash; ideal for solo checking or quick-fire practice with family or friends.</li>
  <li><b>2026+ Paper 3 Exam Technique Cheat Sheet</b> (1h 30m, 52 marks), Top 8 Examiner Mark Caps, 10-Term Glossary &amp; <b>6 Annotated Grade 9 Worked Model Answers</b> (covering Q1, Q2, Q3a with real VE 301 radio &amp; decree sources, Q3b, Q3c &amp; Q3d + 4 SPaG).</li>
  <li><b>Full Unseen Exam-Style Practice Paper 3 (52 marks, 2025/2026+ Q2a/Q2b choice) + 8 Ruled Timed Exam Writing Pages</b>, complete Grade 9 worked answers for every question (including BOTH Q2a &amp; Q2b plus an alternative Q3d verdict!), a Self-Marking Guide &amp; a <b>free QR Mock Feedback Generator</b> (zero logins, 100% browser-private).</li>
  <li><b>Free QR Digital Companion:</b> Scan any spread QR for British Studio 1-Min Audio Recaps, interactive Hide &amp; Blurt mode, and extra mock papers at historystep.co.uk (zero logins).</li>
</ul>
<p><b>100% genuine museum archives — zero AI-generated artwork.</b> Independent publication by HistoryStep; not endorsed by or affiliated with Pearson Education Ltd or Edexcel.</p>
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
| **Barcode Checkbox** | **LEAVE UNTICKED** *(We left a pure solid white 56 × 34 mm clear barcode reserve on the lower-right back cover so KDP places the barcode automatically.)* |

---

## 3. UK Pricing & Profit Breakdown (Tab 3 in KDP)

- **Printing Cost (Amazon.co.uk, Large Trim A4, B&W, 24–110p flat tier):** **£2.15** per copy
- **Royalty Rate:** **60%** at £7.99 or above

| UK List Price | Printing Cost | Net Royalty Per Copy Sold |
| :---: | :---: | :---: |
| **£7.99** *(Recommended — matches Medicine flagship!)* | £2.15 | **£2.64** |
| **£8.99** | £2.15 | **£3.24** |
| **£9.99** | £2.15 | **£3.84** |

> **UK VAT Watchdog:** Printed books are **0% zero-rated for VAT** in the UK. After launch, check the live Amazon.co.uk listing to confirm Amazon hasn't erroneously added 20% VAT — if it has, message KDP Support quoting HMRC VAT Notice 701/10.

---

## 4. Physical Proof Copy Checklist (Order Before Publishing!)

1. Click **Request Printed Proof** at the bottom of Tab 2 (~£2.15 + ~£3 UK shipping).
2. Inspect the physical copy in daylight:
   - Check ink contrast on the Left Page \`7.25pt\` sub-cards and \`13mm\` QR codes (scan 2 QRs with your phone!).
   - Check that the \`14mm\` inside glue-binding gutter leaves plenty of room when writing on the Right Page \`8.5mm\` lines.
   - Check front-cover 1918 Reichstag proclamation plate sharpness, printed spine centring, and back-cover barcode alignment.
3. Once happy, click **Publish** and film a 15-second "real hands flipping pages" clip for Facebook, Instagram & YouTube!
`;
}
