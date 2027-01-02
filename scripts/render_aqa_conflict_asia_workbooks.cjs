/**
 * scripts/render_aqa_conflict_asia_workbooks.cjs
 *
 * Compiles the 32-Page (8 folded A3 sheets) Golden-Template Pupil Workbook for
 * AQA GCSE (9–1) History Paper 1 Section B Option BD (8145/1B/D):
 * Conflict and Tension in Asia, 1950–1975.
 *
 * Exact 32-Page Saddle-Stitch Architecture:
 *  - Page 1:       Full-Colour Balanced Front Cover (Inchon 1950 Hero Plate, 12-Row AQA 8145/1B/D Spec PLC, 4-Cell Q1–Q4 Guide Strip)
 *  - Pages 2–25:   12 Double-Page Enquiry Spreads:
 *                  - Verso: 5-Stage Chronological Spine (Stage 1 worked Cornell shorthand on P2 ONLY) + 10-Term Vocab Checklist + Lesson QR
 *                  - Recto (Paper 1B Specialist Layouts):
 *                    * 5 × Q1 (4m) + Q3 Write an Account (8m) [L1, L3, L5, L9, L11]
 *                    * 4 × Dedicated Full-Page Q2 Utility of Sources (12m) [L2, L6, L8, L12]
 *                    * 3 × Dedicated Full-Page Q4 Statement Evaluation Essay (16m + 4 SPaG = 20m) [L4, L7, L10]
 *  - Pages 26–27:  Open Center-Spine Master Revision Mind-Map Canvas (12 Turning Points, 1945–1975)
 *  - Pages 28–29:  Master Chronology, Causation & AQA Q1 Visual Sources / Q3 Account Consolidation Workout
 *  - Pages 30–31:  Closed-Book Unscaffolded AQA Paper 1B Mini-Mock (28 + 4 SPaG = 32 Marks: Q1 4m + Q3 8m on p.30, full-page Q4 16+4 SPaG on p.31) + DIRT
 *  - Page 32:      Standard Back Cover (14-Row Progress & Mark Tracker, Hub QR, Paper 1B Golden Rules, AQA Non-Endorsement Notice)
 *
 * Enforces:
 *  - Pure #000000 monochrome interior (Pages 2–31) & single-layer mirrored narrow margins (@page margin: 0, 6mm outer / 9mm spine)
 *  - Uniform 8.5mm open ruled lines across Verso & Recto
 *  - Zero school identifiers (strictly HistoryStep / school-brand-target)
 *  - 0px overflow + Cover Legibility Gate via check_overflows.cjs --strict + exact 32-page Skia pdf-parse gate
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { generateQrSvg } = require('./components/render_standard_cover.cjs');
const {
  renderGcseEditorialBackCover,
  getGcseBackCoverCss,
  getGcseBackCoverCustomizerScript,
} = require('./components/render_gcse_editorial_back_cover.cjs');
const { renderGcseOpenVerso, getGcseOpenVersoScript } = require('./components/render_gcse_open_verso.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historystep.co.uk';
const TOTAL_PAGES = 32;
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\9b29d654-fd9b-436e-8b10-5432515114a0\\scratch\\print_previews';

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'aqa_conflict_asia.json'), 'utf8'));

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBase64Image(relativePath) {
  if (!relativePath) return '';
  const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  const cand = path.join(ROOT, 'public', cleanPath);
  if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
    const ext = path.extname(cand).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
    return 'data:' + mime + ';base64,' + fs.readFileSync(cand).toString('base64');
  }
  return '';
}

function cleanQuestionStem(q) {
  return String(q || '')
    .replace(/^Q\d+\.\s*/i, '')
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*\d+\s*SPaG)?\]\s*$/i, '')
    .trim();
}

function formatMarksNowrap(text) {
  return String(text || '').replace(/\[(\d+\s*marks?(?:\s*\+\s*\d+\s*SPaG)?)\]/gi, '<span style="white-space: nowrap;">[$1]</span>');
}

const cmeGoldenSrc = fs.readFileSync(path.join(ROOT, 'scripts', 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract GOLDEN_STYLE from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0].replace('</style>', '\n    svg g { opacity: 1 !important; }\n  </style>');

const RAW_LESSON_VOCAB_10 = {
  0: ['38th parallel', 'Kim Il Sung', 'Syngman Rhee', 'Mao Zedong (1949)', 'Domino Theory', 'NSC-68 & Containment', 'Dean Acheson', 'Sino-Soviet Pact', 'T-34 Tanks', '25 June 1950'],
  1: ['Harry S. Truman', 'Soviet UN Boycott', 'UN Resolution 83', '16-Nation Coalition', 'Pusan Perimeter', 'Inchon Landings', 'Douglas MacArthur', 'Rollback North', 'Yalu River', 'Zhou Enlai'],
  2: ['Manchuria Belt', 'PVA Under Peng Dehuai', 'Chosin Reservoir', 'Night Marches', 'Seoul Retaken (1951)', 'Matthew Ridgway', 'Limited War', 'Atomic Weapons', 'Wake Island', 'Civilian Supremacy'],
  3: ['Pork Chop Hill', 'US Bombing of North', 'Panmunjom Talks', 'Voluntary Repatriation', 'Dwight Eisenhower', 'Death of Stalin (1953)', 'Operation Big Switch', '27 July Armistice', 'DMZ Border', 'SEATO Alliance'],
  4: ['Ho Chi Minh', 'Viet Minh', 'Vo Nguyen Giap', 'Dien Bien Phu (1954)', 'Geneva Accords', '17th Parallel', '1956 Elections', 'Ngo Dinh Diem', 'Buddhist Discrimination', 'Vietcong (NLF 1960)'],
  5: ['John F. Kennedy', '16,000 Advisers', 'Strategic Hamlets', '1963 Buddhist Crisis', 'Thich Quang Duc', 'US Cable 243', 'Diem Overthrow (Nov 63)', 'USS Maddox', 'Tonkin Resolution (88–2)', 'Da Nang Marines'],
  6: ['Cu Chi Tunnels', 'Bamboo Punji Traps', 'Ho Chi Minh Trail', 'Bicycle Logistics', 'Search and Destroy', 'Zippo Raids', 'Operation Rolling Thunder', 'Napalm', 'Agent Orange', 'Dr Đặng Thùy Trâm'],
  7: ['Tet Offensive (1968)', 'Saigon US Embassy', 'Battle of Hue', 'Credibility Gap', 'Walter Cronkite', 'LBJ Withdrawal (Mar 68)', 'My Lai Massacre', 'Lt William Calley', 'Hugh Thompson Jr', 'Seymour Hersh (1969)'],
  8: ['Richard Nixon', 'Henry Kissinger', 'Peace with Honour', 'Vietnamisation & ARVN', 'Operation Menu (1969)', 'Cambodia Incursion (1970)', 'Lam Son 719 (Laos)', 'Madman Theory', '1972 China/USSR Summits', 'Linebacker II'],
  9: ['Living-Room War', 'Fulbright Hearings', 'Draft Inequality', 'Muhammad Ali', 'Martin Luther King Jr', 'Kent State (4 May 70)', 'Daniel Ellsberg', 'Pentagon Papers (1971)', 'Silent Majority', 'Hard Hat Rallies'],
  10: ['Paris Peace Accords', 'Le Duc Tho', 'Nguyễn Thị Bình', 'Operation Homecoming', 'Watergate Scandal', 'Gerald Ford', '1973 War Powers Act', 'Phuoc Long (1975)', 'Spring Offensive', 'Operation Frequent Wind'],
  11: ['Nationalist Commitment', '12-Month US Tours', 'Soviet SAMs & China Aid', 'ARVN Desertion', '$168 Billion Strain', 'Robert McNamara', '2–3m Indochinese Dead', '58,000 US Dead', 'Boat People Refugees', 'Vietnam Syndrome'],
};

const SHUFFLE_ORDER = [5, 1, 8, 3, 0, 9, 4, 2, 7, 6];
function getShuffledVocab10(idx) {
  const raw = RAW_LESSON_VOCAB_10[idx] || [];
  return SHUFFLE_ORDER.map((i) => raw[i]).filter(Boolean);
}

const CENTREFOLD_DATA = {
  leftNodes: [
    { num: 1, date: '1945–JUN 1950', title: 'Korea Partition & Invasion', part: 'Part 1.1', leftCue: '38th Parallel, Mao 49 & NSC-68', rightCue: 'T-34 Tanks & 25 June Attack', teacherLeft: '1945 Japanese defeat split Korea at 38°N under Kim & Rhee; Mao’s 1949 win drove Domino Theory.', teacherRight: 'Acheson’s omission and Stalin’s T-34 tanks backed 90,000 North Korean troops taking Seoul.' },
    { num: 2, date: 'JUN–OCT 1950', title: 'Resolution 83, Inchon & Yalu', part: 'Part 1.2', leftCue: 'Soviet Boycott & Pusan Defence', rightCue: 'Inchon Surprise & Yalu Push', teacherLeft: 'Soviet boycott passed UN Resolution 83; 16 nations (90% US) held Pusan Perimeter.', teacherRight: 'MacArthur’s Inchon landing freed Seoul before rollback crossed North toward China’s Yalu.' },
    { num: 3, date: 'OCT 50–APR 51', title: 'China Enters & MacArthur Fired', part: 'Part 1.3', leftCue: 'Peng Dehuai & Chosin Ambush', rightCue: 'Limited War & 11 Apr Dismissal', teacherLeft: '300,000 Chinese PVA crossed the Yalu quietly, trapping UN Marines at Chosin and taking Seoul.', teacherRight: 'Clashes over bombing China and atomic arms forced Truman to sack MacArthur for civilian rule.' },
    { num: 4, date: '1951–JUL 1953', title: 'Panmunjom & 1953 Armistice', part: 'Part 1.4', leftCue: 'Hill Trenches & POW Deadlock', rightCue: 'Eisenhower, Stalin & DMZ Truce', teacherLeft: 'Heavy US bombing and Panmunjom POW repatriation rows stalled peace for two bloody years.', teacherRight: 'Eisenhower’s pressure and Stalin’s 5 March 1953 death sealed the 27 July DMZ after 3m dead.' },
    { num: 5, date: '1954–1960', title: 'Dien Bien Phu, Geneva & NLF', part: 'Part 2.1', leftCue: 'Giap’s Victory & 17th Parallel', rightCue: 'Blocked 1956 Vote & Diem Rule', teacherLeft: 'Giap crushed France at Dien Bien Phu; Geneva drew a provisional 17°N border pending 1956 polls.', teacherRight: 'US-backed Diem blocked 1956 votes and oppressed Buddhists and peasants, sparking the 1960 Vietcong.' },
    { num: 6, date: '1961–MAR 1965', title: 'JFK Advisers & Tonkin Cheque', part: 'Part 2.2', leftCue: 'Hamlets & 1963 Buddhist Crisis', rightCue: 'Tonkin 88–2, Jets & Da Nang', teacherLeft: 'Kennedy sent 16,000 advisers and Hamlets; temple raids sparked Cable 243 and Diem’s murder.', teacherRight: 'Disputed August 1964 USS Maddox reports passed Tonkin, opening Rolling Thunder & Da Nang Marines.' },
  ],
  rightNodes: [
    { num: 7, date: '1965–1968', title: 'Guerrillas vs US Firepower', part: 'Part 2.3', leftCue: 'Tunnels, Traps & Bicycle Trail', rightCue: 'Zippo Raids, Chemicals & Diary', teacherLeft: 'Cu Chi tunnels, bamboo traps and Trail bicycle crews outlasted Westmoreland’s body counts.', teacherRight: 'Napalm, Agent Orange and Zippo raids angered peasants without breaking Dr Trâm’s trail resolve.' },
    { num: 8, date: '1968–1969', title: 'Tet Offensive & My Lai Exposure', part: 'Part 2.4', leftCue: 'Embassy TV & Cronkite Verdict', rightCue: 'Thompson Rescue & Hersh Report', teacherLeft: '70,000 fighters struck Tet targets; TV scenes created a credibility gap and pushed LBJ out.', teacherRight: 'Hugh Thompson halted Calley’s My Lai killings before 1969 exposure left US morals shattered.' },
    { num: 9, date: '1969–1972', title: 'Nixon, Cambodia & Linebacker', part: 'Part 3.1', leftCue: 'Vietnamisation & Menu Bombing', rightCue: 'Laos Panic, China/USSR & Air War', teacherLeft: 'Troops dropped under 30,000 while secret 1969 Operation Menu raids tore Cambodia apart.', teacherRight: '1971 Laos flight showed ARVN limits before Beijing summits and Linebacker II forced Paris talks.' },
    { num: 10, date: '1965–1972', title: 'TV, Anti-War Protest & Leaks', part: 'Part 3.2', leftCue: 'Draft Inequality, Ali & Kent State', rightCue: 'Pentagon Papers & Silent Majority', teacherLeft: 'Living-room TV, Fulbright Hearings, Ali/MLK and May 1970 Kent State shootings divided America.', teacherRight: 'Ellsberg’s 1971 leak forced Tonkin repeal, even as Hard Hats backed Nixon’s 1972 landslide.' },
    { num: 11, date: '1973–APR 1975', title: 'Paris Accords & Fall of Saigon', part: 'Part 3.3', leftCue: 'Homecoming & Watergate Purge', rightCue: '55-Day Offensive & Frequent Wind', teacherLeft: 'January 1973 Accords freed 591 POWs yet left NVA inside South as Congress cut aid under War Powers.', teacherRight: 'Hanoi’s March 1975 Spring Offensive overran ARVN before helicopters evacuated Saigon on 30 April.' },
    { num: 12, date: '1954–1975+', title: 'Why USA Failed & Legacy', part: 'Part 3.4', leftCue: 'Nationalism vs Corrupt Saigon', rightCue: '$168bn, Dead & Vietnam Syndrome', teacherLeft: '30-year nationalist resolve and Soviet/China aid defeated flawed US firepower and weak Saigon rule.', teacherRight: '2–3m Indochinese dead, Agent Orange harm, boat refugees and 58,000 US dead reshaped US caution.' },
  ],
};

const WORKOUT_DATA = {
  chronologyItems: [
    { letter: 'A', event: 'United Nations Security Council passes Resolution 83 to build a 16-nation Korean force', year: '27 Jun 1950', order: 1 },
    { letter: 'B', event: 'Ohio National Guardsmen shoot dead four unarmed students at Kent State University', year: '4 May 1970', order: 8 },
    { letter: 'C', event: 'General Giap’s Viet Minh defeat French forces at Dien Bien Phu', year: '7 May 1954', order: 4 },
    { letter: 'D', event: '70,000 NLF and NVA fighters launch the Tet Offensive across South Vietnam', year: '31 Jan 1968', order: 7 },
    { letter: 'E', event: 'North Vietnamese tanks enter Saigon’s Palace gates completing the Fall of Saigon', year: '30 Apr 1975', order: 10 },
    { letter: 'F', event: 'Joseph Stalin dies in Moscow, unlocking Panmunjom Korean Armistice talks', year: '5 Mar 1953', order: 3 },
    { letter: 'G', event: 'President Truman dismisses General Douglas MacArthur over limited-war policy', year: '11 Apr 1951', order: 2 },
    { letter: 'H', event: 'US Congress passes the Gulf of Tonkin Resolution 88–2 in the Senate', year: '7 Aug 1964', order: 5 },
    { letter: 'I', event: 'Kissinger, Le Duc Tho and Nguyễn Thị Bình sign the Paris Peace Accords', year: '27 Jan 1973', order: 9 },
    { letter: 'J', event: '3,500 US combat Marines wade ashore at Da Nang launching full ground war', year: '8 Mar 1965', order: 6 },
  ],
  causeRows: [
    { cause: '1. UN forces capture Seoul at Inchon and cross the 38th parallel to China’s Yalu River (Sep–Oct 1950)', prompt: 'Explain the direct military and political impact on Korea and Washington:', answer: '300,000 Chinese PVA troops ambushed UN columns at Chosin and retook Seoul, forcing Truman to sack MacArthur when he urged bombing China.' },
    { cause: '2. Ngo Dinh Diem blocks promised 1956 polls and backs rich landlords against Buddhist farmers (1955–63)', prompt: 'Explain how these choices transformed conflict across South Vietnam:', answer: 'Rural anger birthed the Vietcong in 1960 while the 1963 Buddhist Crisis led US Cable 243 to back Diem’s overthrow, leaving unstable Saigon coups.' },
    { cause: '3. US troops carry out Search and Destroy Zippo raids and chemical attacks alongside Tet TV scenes (1965–68)', prompt: 'Explain how tactics in Vietnam and media coverage reshaped US politics:', answer: 'Burning huts and 25,000 civilian deaths drove peasants to the NLF, while live Embassy Tet scenes and Walter Cronkite led LBJ to bow out.' },
    { cause: '4. Congress passes the 1973 War Powers Act amidst Watergate and slashes aid to Saigon (1973–75)', prompt: 'Explain why South Vietnam collapsed rapidly by 30 April 1975:', answer: 'With Nixon gone and President Ford barred from bombing, fuel-starved ARVN crumbled in 55 days during Hanoi’s 1975 Spring Offensive.' },
  ],
  q1Drill1: {
    sourceLabel: 'Source A (Workout)',
    sourceTitle: 'General MacArthur Off Inchon (15 September 1950)',
    provenance: 'Official US Navy photograph taken aboard USS Mount McKinley during the Inchon landings, 15 September 1950.',
    image: '/images/aqa_conflict_asia/l02_s3_macarthur_wonsan_korea_1950.jpg',
    question: 'Source A supports the view that MacArthur’s leadership boosted UN confidence in autumn 1950. How do you know? Explain your answer using Source A and your contextual knowledge. [4 marks]',
    wagoll: '<p>Source A supports this because General MacArthur smiles confidently aboard his flagship USS Mount McKinley off Inchon surrounded by attentive staff officers. From contextual knowledge, MacArthur overruled naval fears over Inchon’s thirty-foot tides on 15 September 1950, cutting northern supply routes and liberating Seoul inside two weeks—though overconfidence soon tempted Washington to cross north to China’s Yalu River.</p>',
  },
  q1Drill2: {
    sourceLabel: 'Source B (Workout)',
    sourceTitle: 'National Student Strike Poster Calling for May 4th Action (1970)',
    provenance: 'Contemporary protest poster circulated across US campuses immediately after the 4 May 1970 Kent State shootings.',
    image: '/images/aqa_conflict_asia/l10_s3_may4_student_strike_poster_1970.jpg',
    question: 'Source B shows anti-war anger united campus protesters with wider civil rights protests in May 1970. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
    wagoll: '<p>Source B clearly supports this because the bold poster uses clenched raised fists associated with Black civil rights activism beneath the call “Dare to Struggle, Dare to Win! Strike May 4th.” From contextual knowledge, Nixon’s April 1970 Cambodia incursion and the 4 May 1970 Kent State shootings of four students sparked strikes across 400 US colleges, uniting civil rights critics like MLK’s movement and anti-draft students.</p>',
  },
  q3Drill: {
    question: 'Write an account of how the 1964 Gulf of Tonkin incident escalated US involvement into full combat by March 1965. [8 marks]',
    wagoll: '<p>Between August 1964 and March 1965, events in the Gulf of Tonkin transformed advisory assistance into open US warfare across three phases. First, after North Vietnamese torpedo boats fired on destroyer USS Maddox backing coastal raids on 2 August 1964, stormy sonar confusion produced claims of a second 4 August strike that secret files later proved never occurred.</p><p>Second, campaigning against hawk Barry Goldwater, President Lyndon B. Johnson framed the incident as urgent open-sea aggression to win the Gulf of Tonkin Resolution 88–2 in the Senate—gaining blank-cheque power to take “all necessary measures” without declaring formal war.</p><p>Finally, when Saigon’s weak post-Diem regimes staggered under attacks such as Pleiku in early 1965, Johnson used Tonkin authority to launch Operation Rolling Thunder bombing and land 3,500 US Marines at Da Nang on 8 March 1965.</p>',
  },
};

const MINI_MOCK_DATA = {
  title: 'End-of-Course Closed-Book Mini-Mock • AQA Paper 1B (8145/1B/D)',
  sourceA: {
    label: 'Source A',
    title: 'Freed US Prisoners Aboard Operation Homecoming Plane (February 1973)',
    provenance: 'Official USAF photograph of returning US POWs leaving Hanoi after the January 1973 Paris Peace Accords.',
    image: '/images/aqa_conflict_asia/l11_s2_operation_homecoming_1973.jpg',
  },
  q1: {
    stem: 'Source A supports the view that the 1973 Paris Peace Accords brought deep relief to Americans. How do you know? Explain your answer using Source A and your contextual knowledge. [4 marks]',
    wagoll: '<p>Source A vividly demonstrates deep American relief because jubilant, cheering freed US prisoners throw their arms in celebration inside a US Air Force jet leaving Hanoi. From contextual knowledge, the 27 January 1973 Paris Peace Accords freed 591 US POWs during Operation Homecoming and brought all remaining US combat troops home by 29 March 1973—making voters treat the war as ended even though NVA units remained in South Vietnam.</p>',
  },
  q3: {
    stem: 'Write an account of how the Korean War moved from Chinese intervention in October 1950 to the July 1953 Armistice. [8 marks]',
    wagoll: '<p>Between October 1950 and July 1953, Korea shifted from sudden Chinese counter-attack to bitter trench stalemate and truce through three stages. First, fearing UN columns nearing Manchuria’s factories, Mao sent Peng Dehuai’s People’s Volunteer Army across the Yalu River in October 1950, encircling US Marines at Chosin and retaking Seoul by January 1951 before General MacArthur’s calls for atomic escalation led Truman to fire him in April 1951.</p><p>Second, from July 1951 fortified bunkers froze fronts near the 38th parallel amidst heavy US bombing of Pyongyang, while Panmunjom talks deadlocked for two years over voluntary repatriation of POWs.</p><p>Finally, Dwight D. Eisenhower’s November 1952 election brought pressure for progress, and Joseph Stalin’s death on 5 March 1953 moved Moscow to tell Mao and Kim Il Sung to accept neutral POW screening—producing the 27 July 1953 Armistice along the DMZ.</p>',
  },
  q4: {
    stem: UNIT_DATA.lessons[11].exam_practice.questions[2].question,
    wagoll: UNIT_DATA.lessons[11].exam_practice.questions[2].model_answer || UNIT_DATA.lessons[11].exam_practice.questions[2].model,
  },
};

const RECTO_MODE_BY_IDX = [
  'q1_q3',   // L1
  'q2_full', // L2
  'q1_q3',   // L3
  'q4_full', // L4
  'q1_q3',   // L5
  'q2_full', // L6
  'q4_full', // L7
  'q2_full', // L8
  'q1_q3',   // L9
  'q4_full', // L10
  'q1_q3',   // L11
  'q2_full', // L12
];

function extractReferencedSourceLetters(questionText) {
  const found = [];
  const regex = /\bSources?\s+([A-E])(?:\s+and\s+([A-E]))?/gi;
  let m;
  while ((m = regex.exec(String(questionText || ''))) !== null) {
    if (m[1] && !found.includes(m[1].toUpperCase())) found.push(m[1].toUpperCase());
    if (m[2] && !found.includes(m[2].toUpperCase())) found.push(m[2].toUpperCase());
  }
  return found;
}

function buildLessonConfig(lesson, globalIdx) {
  const partNum = Math.floor(globalIdx / 4) + 1;
  const idxInPart = (globalIdx % 4) + 1;
  const code = `Part ${partNum}.${idxInPart}`;
  const leftPage = 2 + globalIdx * 2;
  const rightPage = leftPage + 1;
  const startTbPage = 4 + globalIdx * 2;
  const subTitle = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '').trim();
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];
  const rectoMode = RECTO_MODE_BY_IDX[globalIdx];

  const findSrc = (letter) => (lesson.sources || []).find((s) => String(s.letter || '').toUpperCase() === letter);

  let task1 = null;
  let task2 = null;
  let printedSources = [];

  if (rectoMode === 'q1_q3') {
    const q1 = qs.find((q) => q.type === 'aqa_source_know_4');
    const q3 = qs.find((q) => q.type === 'aqa_account_8');
    const letters = extractReferencedSourceLetters(q1.question);
    const srcObj = findSrc(letters[0] || 'A') || (lesson.sources || [])[0];
    if (srcObj) printedSources = [srcObj];

    task1 = {
      codeLabel: 'Q1 (4m)',
      header: 'Question 1 &bull; Source Analysis &amp; Contextual Knowledge (5 mins)',
      marks: 4,
      stem: `${cleanQuestionStem(q1.question)} [4 marks]`,
      method: '<strong>Method:</strong> Identify 1–2 specific visual/textual clues from the source AND link directly to your own contextual knowledge or provenance.',
      wagoll: q1.model || q1.model_answer || '',
    };
    task2 = {
      codeLabel: 'Q3 (8m)',
      header: 'Question 3 &bull; Write an Account of How Crisis or Warfare Escalated (10 mins)',
      marks: 8,
      marksDisplay: '8',
      stem: `${cleanQuestionStem(q3.question)} [8 marks]`,
      wagoll: q3.model || q3.model_answer || '',
      methodCells: [
        ['1. Trigger Phase', 'Explain how the event began with precise dates, leaders &amp; context'],
        ['2. Escalation Link', 'Show cause &amp; effect: why tension grew or policy transformed'],
        ['3. Wider Outcome', 'Explain the broader military or diplomatic consequence across 1950–1975'],
      ],
      connectives: '<em>Initially, tensions mounted when... &bull; This directly escalated the conflict because... &bull; Consequently, superpower strategy shifted...</em>',
    };
  } else if (rectoMode === 'q2_full') {
    const q2 = qs.find((q) => q.type === 'aqa_utility_12');
    const letters = extractReferencedSourceLetters(q2.question);
    printedSources = letters.map(findSrc).filter(Boolean);
    if (printedSources.length < 2) {
      printedSources = (lesson.sources || []).slice(0, 2);
    }

    task1 = null;
    task2 = {
      codeLabel: 'Q2 (12m)',
      header: 'Question 2 &bull; How Useful Are Both Sources? (Dedicated Full-Page &bull; 15 mins)',
      marks: 12,
      marksDisplay: '12',
      stem: `${cleanQuestionStem(q2.question)} [12 marks]`,
      wagoll: q2.model || q2.model_answer || '',
      methodCells: [
        ['1. First Source (C+P+K)', 'Analyse specific content + provenance (date/author/purpose) + own knowledge'],
        ['2. Second Source (C+P+K)', 'Analyse content + provenance + own knowledge (judge strictly at its date)'],
        ['3. Combined Verdict', 'Weigh how BOTH sources work together &amp; reach a sharp utility judgement'],
      ],
      connectives: '<em>Source X is highly useful because it reveals... &bull; Testing its provenance exposes... &bull; Taken together, both sources...</em>',
    };
  } else {
    const q4 = qs.find((q) => q.type === 'aqa_essay_16_spag');
    task1 = null;
    task2 = {
      codeLabel: 'Q4 (16+4)',
      header: 'Question 4 &bull; Extended Statement Evaluation Essay (Dedicated Full-Page &bull; 25 mins &bull; +4 SPaG)',
      marks: 20,
      marksDisplay: '16 + 4 SPaG',
      stem: `${cleanQuestionStem(q4.question)} [16 marks + 4 SPaG]`,
      wagoll: q4.model || q4.model_answer || '',
      methodCells: [
        ['1. Named Factor', 'Analyse the factor in the statement deeply with exact dates, people &amp; impact'],
        ['2. Two+ Other Factors', 'Weigh at least two competing causes/factors from across the period'],
        ['3. Links &amp; Verdict (+4 SPaG)', 'Explain how factors interacted + sustain a clear judgement with specialist terms'],
      ],
      connectives: '<em>There is strong evidence for the statement because... &bull; However, an equally decisive factor was... &bull; Crucially, these factors interacted... Overall...</em>',
    };
  }

  return {
    num: globalIdx + 1,
    partNum,
    code,
    leftPage,
    rightPage,
    pages: `pp. ${leftPage}–${rightPage}`,
    lessonId: lesson.id,
    inquiryQuestion: lesson.enquiry || lesson.enquiryQuestion,
    subTitle,
    textbookPages: `pp. ${startTbPage}–${startTbPage + 1}`,
    spineMode: lesson.spine_mode || 'chronological',
    stages: lesson.workbook_stages.map((st, sIdx) => ({
      step: sIdx + 1,
      date: st.date || st.dates || '',
      theme: st.theme || '',
      questionHeading: st.questionHeading || st.question,
    })),
    vocabBank: getShuffledVocab10(globalIdx),
    rectoMode,
    printedSources,
    task1,
    task2,
  };
}

function renderClassicFooter(pageNum) {
  if (pageNum % 2 === 0) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span>
        <span class="footer-quip" style="text-align: right;">For AQA GCSE (9–1) History (8145/1B/D) &bull; Conflict and Tension in Asia, 1950–1975</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;">HistoryStep &bull; GCSE Pupil Workbook (Parts 1–3)</span>
        <span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span>
      </div>`;
}

function renderFrontCover() {
  const coverB64 = getBase64Image('/images/aqa_conflict_asia/unit_cover_conflict_asia.jpg');
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_conflict_asia`);

  const enquiryPlcItems = [
    { partHeader: 'Part 1: Conflict in Korea, 1950–1953' },
    { code: '1.1', title: 'Origins of the Korean War: 38th Parallel Partition, Kim Il Sung & Invasion (1945–50)', pp: 'pp. 2–3' },
    { code: '1.2', title: 'UN Resolution 83, Pusan Defence, Inchon Landings & Push to the Yalu River (1950)', pp: 'pp. 4–5' },
    { code: '1.3', title: 'Chinese Intervention (Chosin Reservoir) & Truman Dismissing General MacArthur (1950–51)', pp: 'pp. 6–7' },
    { code: '1.4', title: 'Hill Stalemate, Panmunjom POW Deadlock, Stalin’s Death & July 1953 Armistice', pp: 'pp. 8–9' },
    { partHeader: 'Part 2: Escalation of Conflict in Vietnam, 1954–1968' },
    { code: '2.1', title: 'Dien Bien Phu (1954), Geneva Accords, Diem’s Regime & Birth of the Vietcong (1960)', pp: 'pp. 10–11' },
    { code: '2.2', title: 'JFK’s 16,000 Advisers, Strategic Hamlets, Buddhist Crisis & Gulf of Tonkin (1961–65)', pp: 'pp. 12–13' },
    { code: '2.3', title: 'Guerrilla Warfare (Cu Chi & Ho Chi Minh Trail) vs Search and Destroy & Chemical Weapons', pp: 'pp. 14–15' },
    { code: '2.4', title: 'The Tet Offensive (1968), Credibility Gap, Cronkite & the My Lai Massacre (1968–69)', pp: 'pp. 16–17' },
    { partHeader: 'Part 3: The Ending of Conflict in Vietnam, 1969–1975' },
    { code: '3.1', title: 'Nixon’s Vietnamisation, Secret Cambodia Raids (1969), Laos (1971) & Linebacker II', pp: 'pp. 18–19' },
    { code: '3.2', title: 'Living-Room Television, Draft Protest, Kent State Shootings (1970) & Pentagon Papers', pp: 'pp. 20–21' },
    { code: '3.3', title: 'Paris Peace Accords (1973), Watergate, War Powers Act & the Fall of Saigon (1975)', pp: 'pp. 22–23' },
    { code: '3.4', title: 'Why the USA Failed in Vietnam: Nationalism, Weak Allies & Human Legacy (1954–75)', pp: 'pp. 24–25' },
  ];

  const plcRowsHtml = enquiryPlcItems
    .map((row) => {
      if (row.partHeader) {
        return `
      <tr style="background: #eff6ff; border-bottom: 1px solid #94a3b8;">
        <td colspan="3" style="padding: 1.8px 6px; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; color: #1e3a5f; text-transform: uppercase; letter-spacing: 0.25px; line-height: 1.14;">
          ${esc(row.partHeader)}
        </td>
      </tr>`;
      }
      return `
      <tr style="border-bottom: 0.8px solid #cbd5e1; background: #ffffff;">
        <td style="padding: 1.8px 6px; font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.16; color: #0f172a; border-right: 1px solid #cbd5e1;">
          <strong style="color: #1e3a5f;">Part ${row.code}</strong> &bull; ${esc(row.title)} <span style="color: #64748b; font-weight: 600;">(${row.pp})</span>
        </td>
        <td style="width: 13mm; text-align: center; vertical-align: middle; border-right: 1px solid #cbd5e1;">
          <span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px; background: #ffffff;"></span>
        </td>
        <td style="width: 13mm; text-align: center; vertical-align: middle;">
          <span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px; background: #ffffff;"></span>
        </td>
      </tr>`;
    })
    .join('');

  const qStrip = [
    ['Q1 &bull; Source Analysis', '4m', '#0369a1', '#e0f2fe', 'Explain how Source A supports or opposes a view using source detail + own knowledge.'],
    ['Q2 &bull; Utility of Sources', '12m', '#0f766e', '#ccfbf1', 'Evaluate Content + Provenance + Own Knowledge on BOTH sources + combined verdict.'],
    ['Q3 &bull; Write an Account', '8m', '#b45309', '#fef3c7', 'Write a sequenced 2–3 phase causal explanation showing how crisis or war unfolded.'],
    ['Q4 &bull; Statement Essay', '16m + 4 SPaG', '#1e3a5f', '#dbeafe', 'Weigh named factor vs alternative factor(s), explain interactions &amp; sustain a clear verdict.'],
  ]
    .map(
      ([title, m, col, bg, desc]) => `
      <div style="border: 1.1px solid #0f172a; border-top: 2.5px solid ${col}; border-radius: 3px; padding: 3px 6px; background: #ffffff;">
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1.5px;">
          <strong style="font-size: 7.5pt; color: #0f172a; text-transform: uppercase;">${title}</strong>
          <span style="font-size: 7.5pt; font-weight: 900; background: ${bg}; color: ${col}; padding: 0.5px 4px; border-radius: 2px; white-space: nowrap;">${m}</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #334155; line-height: 1.14;">${desc}</div>
      </div>`,
    )
    .join('');

  return `
  <div class="page page-container front-cover-page" id="page-1" style="padding: 4mm 6.5mm; background: #ffffff;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 3px;">
      <div data-department-name="The History Department" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2.5px solid #1e3a5f; padding-bottom: 2px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #1e3a5f; text-transform: uppercase; letter-spacing: 0.4px;">
          <span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #ffffff; background: #1e3a5f; padding: 1.5px 8px; border-radius: 2px; text-transform: uppercase;">
          For AQA GCSE (9–1) History &bull; Paper 1B (8145/1B/D)
        </div>
      </div>

      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); color: #ffffff; border-radius: 4px; padding: 5px 10px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
          <div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #fcd34d; margin-bottom: 1px;">
              WIDER WORLD DEPTH STUDY PUPIL WORKBOOK (32 PAGES &bull; ALL 12 ENQUIRIES)
            </div>
            <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 16.5pt; font-weight: 900; margin: 0 0 1px 0; line-height: 1.06; color: #ffffff;">
              Conflict and Tension in Asia, 1950–1975
            </h1>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #e2e8f0; font-weight: 500;">
              Korea (1950–53) &bull; Vietnam Escalation, Guerrilla War &amp; Tet (1954–68) &bull; US Protests &amp; Fall of Saigon (1969–75)
            </div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center; background: #ffffff; padding: 2.5px; border-radius: 3px; flex-shrink: 0;">
            <div style="width: 13mm; height: 13mm;">${hubQr}</div>
            <span data-qr-caption style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #0f172a; text-transform: uppercase; margin-top: 1px;">Audio &bull; App</span>
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1.4fr 0.9fr 0.7fr; gap: 8px; margin-top: 4px; padding-top: 4px; border-top: 1px solid rgba(255,255,255,0.28); font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700;">
          <div style="display: flex; align-items: baseline; gap: 5px;"><span>Name:</span><span class="line" style="flex: 1; border-bottom: 1.2px solid #ffffff; height: 10px; display: inline-block;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 5px;"><span>Class:</span><span class="line" style="flex: 1; border-bottom: 1.2px solid #ffffff; height: 10px; display: inline-block;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 5px;"><span>Target:</span><span class="line" style="flex: 1; border-bottom: 1.2px solid #ffffff; height: 10px; display: inline-block;"></span></div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 7px; border: 1.4px solid #0f172a; border-radius: 4px; padding: 5px; background: #f8fafc; flex-shrink: 0;">
        <div style="display: flex; flex-direction: column;">
          <div style="height: 44mm; background: #0f172a; border-radius: 3px; overflow: hidden; display: flex; align-items: center; justify-content: center;">
            <img src="${coverB64}" alt="US Marines climbing wooden ladder at Inchon seawall on 15 September 1950" style="width: 100%; height: 100%; object-fit: cover; object-position: center 40%;">
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #334155; margin-top: 2px; line-height: 1.14;">
            <strong>Archival Plate:</strong> Marines climbing the Inchon seawall (15 September 1950, NARA Public Domain).
          </div>
        </div>
        <div style="display: flex; flex-direction: column; justify-content: flex-start; gap: 5px; font-family: 'Inter', sans-serif;">
          <div>
            <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #b45309; letter-spacing: 0.3px; margin-bottom: 1.5px;">
              Look Closely &bull; 3 Details to Spot
            </div>
            <ul style="margin: 0 0 3px 0; padding-left: 13px; font-size: 7.5pt; line-height: 1.18; color: #0f172a;">
              <li style="margin-bottom: 1.5px;">Marines haul rifles and packs up narrow ladders over high concrete walls against Inchon’s 30-foot tides.</li>
              <li style="margin-bottom: 1.5px;">Bold amphibious landings saved South Korea in 1950 yet pushing to China’s Yalu provoked Chinese intervention.</li>
              <li>Across Vietnam (1954–75), Vietnamese nationalism and guerrilla supply trails proved far harder for US force to defeat.</li>
            </ul>
          </div>
          <div style="border: 1.2px solid #1e3a5f; border-left: 3.5px solid #b45309; background: #ffffff; border-radius: 3px; padding: 3px 6px;">
            <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #1e3a5f; margin-bottom: 1px;">Class Discussion Prompt</div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 7.6pt; font-weight: 700; font-style: italic; color: #0f172a; line-height: 1.18;">
              Why did American containment hold South Korea by 1953 yet collapse inside Vietnam by April 1975?
            </div>
          </div>
        </div>
      </div>

      <div style="border: 1.3px solid #0f172a; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #1e3a5f; color: #ffffff; padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between; flex-shrink: 0;">
          <span>Hub GCSE Topic Checklist &bull; Aligned to AQA 8145/1B/D (1950–1975)</span>
          <span>Tick as You Master Each Enquiry</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; flex: 1;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.2px solid #0f172a; font-family: 'Inter', sans-serif; font-size: 7.5pt; text-transform: uppercase; color: #0f172a;">
              <th style="padding: 1.5px 6px; text-align: left; border-right: 1px solid #cbd5e1;">Specification Part &amp; Mandatory Enquiry</th>
              <th style="padding: 1.5px; text-align: center; border-right: 1px solid #cbd5e1; width: 14mm;">Taught</th>
              <th style="padding: 1.5px; text-align: center; width: 15mm;">Revised</th>
            </tr>
          </thead>
          <tbody>${plcRowsHtml}</tbody>
        </table>
      </div>

      <div style="flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #1e3a5f; margin-bottom: 1.5px; display: flex; justify-content: space-between;">
          <span>AQA Paper 1 Section B (8145/1B/D) Exam Question Tariffs</span>
          <span>Total: 40 Marks + 4 SPaG = 44 Marks &bull; 60 Minutes</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px;">
          ${qStrip}
        </div>
      </div>

      ${renderClassicFooter(1)}
    </div>
  </div>`;
}

function renderMonochromeSourceBox(src, heightMm = 36) {
  const b64 = src.image ? getBase64Image(src.image) : '';
  const quoteText = String(src.content || src.quote || src.text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (b64) {
    const quoteHtml = quoteText
      ? `<div style="font-family: 'Georgia', serif; font-size: 8.1pt; color: #000000; line-height: 1.24; margin-top: 2.5px;">&ldquo;${esc(quoteText.replace(/^[“"]|[”"]$/g, ''))}&rdquo;</div>`
      : '';
    const imgH = quoteText ? Math.max(18, Math.round(heightMm * 0.56)) : heightMm;
    return `
      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 4px 6px; background: #f4f4f5; display: flex; flex-direction: column;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; border-bottom: 0.9px solid #000000; padding-bottom: 1.5px; margin-bottom: 2.5px; line-height: 1.15;">
          Source ${esc(src.letter)} &bull; ${esc(src.title)}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-style: italic; color: #000000; line-height: 1.18; margin-bottom: 2.5px;">
          ${esc(src.provenance)}
        </div>
        <div style="height: ${imgH}mm; background: #ffffff; border: 0.8px solid #000000; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 2px;">
          <img src="${b64}" alt="${esc(src.image_alt || src.title)}" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12);">
        </div>
        ${quoteHtml}
      </div>`;
  }
  const fallbackQuote = quoteText || String(src.caption || '').trim();
  return `
      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 5px 7.5px; background: #f4f4f5; display: flex; flex-direction: column;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; border-bottom: 0.9px solid #000000; padding-bottom: 1.5px; margin-bottom: 2.5px; line-height: 1.15;">
          Source ${esc(src.letter)} &bull; ${esc(src.title)}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-style: italic; color: #000000; line-height: 1.2; margin-bottom: 3px;">
          ${esc(src.provenance)}
        </div>
        <div style="font-family: 'Georgia', serif; font-size: 9.6pt; color: #000000; line-height: 1.32; padding-top: 3px;">
          &ldquo;${esc(fallbackQuote.replace(/^[“"]|[”"]$/g, ''))}&rdquo;
        </div>
      </div>`;
}

function renderLessonSpread(cfg) {
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=aqa_conflict_asia&lesson=${cfg.lessonId}`;

  const versoHtml = renderGcseOpenVerso({
    unitId: 'aqa_conflict_asia',
    lessonId: cfg.lessonId,
    pageNum: cfg.leftPage,
    totalPages: TOTAL_PAGES,
    code: `${cfg.code} &bull; Enquiry ${String(cfg.num).padStart(2, '0')}`,
    inquiryQuestion: cfg.inquiryQuestion,
    subTitle: cfg.subTitle,
    textbookPages: cfg.textbookPages,
    hubUrl: lessonUrl,
    stages: cfg.stages,
    spineMode: cfg.spineMode,
    vocabBank: cfg.vocabBank,
    workedCue: cfg.leftPage === 2 ? '1945–1949' : '',
    workedNote:
      cfg.leftPage === 2
        ? '1945 38th parallel splits Korea &rarr; 1948 Kim &amp; Rhee regimes clash &rarr; 1949 China win alarms USA'
        : '',
    pageStyle: 'padding: 4mm 6mm;',
    footerHtml: renderClassicFooter(cfg.leftPage),
  });

  const methodStripHtml = `
      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
        ${cfg.task2.methodCells
          .map(
            ([h, b], idx) => `
          <div style="padding: 3.5px 6px; ${idx < 2 ? 'border-right: 1px solid #000000;' : ''} font-family: 'Inter', sans-serif; font-size: 7.8pt; line-height: 1.2;">
            <strong style="display: block; text-transform: uppercase;">${h}</strong>
            <span>${b}</span>
          </div>`,
          )
          .join('')}
      </div>
      <div style="padding: 3px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.8pt; color: #000000; line-height: 1.2;">
        <strong>Bridge From Left Page:</strong> Draw evidence from Stages 1–5 &bull; <strong>Connectives:</strong> ${cfg.task2.connectives}
      </div>`;

  let rectoHeaderLabel = '';
  let rectoRightBadge = '';
  let rectoContentHtml = '';

  if (cfg.rectoMode === 'q1_q3') {
    rectoHeaderLabel = `${cfg.code} &bull; AQA Paper 1 Section B (8145/1B/D) Source Analysis &amp; Account`;
    rectoRightBadge = '12 Marks Total &bull; 15 Minutes';
    const src0 = cfg.printedSources[0];
    const hasImg = src0 && src0.image && getBase64Image(src0.image);

    const q1BlockHtml = hasImg
      ? `
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase;">${cfg.task1.header}</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="display: grid; grid-template-columns: 62mm 1fr; gap: 7px; align-items: start; margin-bottom: 2px;">
          ${renderMonochromeSourceBox(src0, 32)}
          <div style="display: flex; flex-direction: column;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 2px;">
              ${formatMarksNowrap(esc(cfg.task1.stem))}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; color: #000000; line-height: 1.18; margin-bottom: 1.5px; border-top: 0.8px dashed #000000; padding-top: 2px; margin-top: 3px;">
              ${cfg.task1.method}
            </div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
          </div>
        </div>
      </div>`
      : `
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase;">${cfg.task1.header}</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        ${src0 ? `<div style="margin-bottom: 2.5px;">${renderMonochromeSourceBox(src0, 26)}</div>` : ''}
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 1.5px;">
          ${formatMarksNowrap(esc(cfg.task1.stem))}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; color: #000000; line-height: 1.18; margin-bottom: 1px; border-top: 0.8px dashed #000000; padding-top: 2px; margin-top: 3px;">
          ${cfg.task1.method}
        </div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
      </div>`;

    rectoContentHtml = `
      ${q1BlockHtml}
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 2.5px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 3px 7px; border-bottom: 1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase;">${cfg.task2.header}</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.4pt; font-weight: 800; color: #000000; line-height: 1.18;">
            ${formatMarksNowrap(esc(cfg.task2.stem))}
          </div>
        </div>
        ${methodStripHtml}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 2px 0;"></div>`;
  } else if (cfg.rectoMode === 'q2_full') {
    rectoHeaderLabel = `${cfg.code} &bull; AQA Paper 1 Section B (8145/1B/D) Dedicated Source Utility Practice`;
    rectoRightBadge = '12 Marks &bull; 15 Minutes';
    rectoContentHtml = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-bottom: 3.5px; flex-shrink: 0;">
        ${cfg.printedSources.slice(0, 2).map((s) => renderMonochromeSourceBox(s, 34)).join('')}
      </div>
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 3px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 3.5px 7px; border-bottom: 1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase;">${cfg.task2.header}</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.6pt; font-weight: 800; color: #000000; line-height: 1.2;">
            ${formatMarksNowrap(esc(cfg.task2.stem))}
          </div>
        </div>
        ${methodStripHtml}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 2px 0;"></div>`;
  } else {
    rectoHeaderLabel = `${cfg.code} &bull; AQA Paper 1 Section B (8145/1B/D) Dedicated Extended Essay Practice`;
    rectoRightBadge = '16 Marks + 4 SPaG = 20 Marks &bull; 25 Minutes';
    rectoContentHtml = `
      <div style="border: 1.5px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 4.5px 8px; border-bottom: 1.1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase;">${cfg.task2.header}</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 7px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 16 &nbsp;+&nbsp; &nbsp;&nbsp;&nbsp; / 4 SPaG</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; font-weight: 900; color: #000000; line-height: 1.22;">
            ${formatMarksNowrap(esc(cfg.task2.stem))}
          </div>
        </div>
        ${methodStripHtml}
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-top: 1px solid #000000; background: #ffffff;">
          <div style="padding: 2.5px 6px; border-right: 1px solid #000000; min-height: 15mm;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; line-height: 1.16;">Plan Box 1 &bull; Named Factor Evidence:</div>
          </div>
          <div style="padding: 2.5px 6px; border-right: 1px solid #000000; min-height: 15mm;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; line-height: 1.16;">Plan Box 2 &bull; Other Factor(s) Evidence:</div>
          </div>
          <div style="padding: 2.5px 6px; min-height: 15mm;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; line-height: 1.16;">Plan Box 3 &bull; Interaction &amp; Overall Verdict:</div>
          </div>
        </div>
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 2px 0;"></div>`;
  }

  return versoHtml + `

  <div class="page page-container recto-page interior-monochrome" id="page-${cfg.rightPage}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
          ${rectoHeaderLabel}
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; text-transform: uppercase;">
          ${rectoRightBadge}
        </span>
      </div>

      ${rectoContentHtml}

      ${renderClassicFooter(cfg.rightPage)}
    </div>
  </div>`;
}

function renderCentrefoldCanvas() {
  const qrSvg = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_conflict_asia`);
  const renderNodes = (nodes) =>
    nodes
      .map(
        (b) => `
      <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 4px 0;">
        <div style="display: flex; align-items: center; justify-content: center; gap: 4px; width: 100%;">
          <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.18;">
            &#9666; ${esc(b.leftCue)}
          </div>
          <div style="background: #000000; color: #ffffff; padding: 3px 6.5px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 3px; box-shadow: 0 0 0 4px #ffffff; border: 1.4px solid #000000; flex-shrink: 0;">
            <span style="background: #ffffff; color: #000000; padding: 1px 4px; border-radius: 10px; font-size: 7.5pt; font-weight: 900;">${esc(b.date)}</span>
            <span style="color: #ffffff;">${esc(b.title)}</span>
            <span style="font-size: 7.5pt; font-weight: 700; color: #ffffff;">(${esc(b.part)})</span>
          </div>
          <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.18;">
            ${esc(b.rightCue)} &#9656;
          </div>
        </div>
      </div>`,
      )
      .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-26" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">Master Mind-Map Canvas &bull; Part I</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; text-transform: uppercase;">1945–1965: Korea &amp; Vietnam Escalation</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          Open Center-Spine Specification Canvas (Turning Points 1–6)
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2.5px 6px; font-family: 'Inter', sans-serif; font-size: 7.8pt; color: #000000; line-height: 1.2;">
          <strong>HOW TO USE THIS CANVAS (pp. 26–27):</strong> Branch key triggers, leaders, and dates into the open space on the left, and military or diplomatic consequences into the open space on the right, using retrieval before checking your textbook.
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 4px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 14px; bottom: 14px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(CENTREFOLD_DATA.leftNodes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800; text-transform: uppercase;">Continues Across Page 27 (1965–1975) &#10132;</span>
      </div>
      ${renderClassicFooter(26)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-27" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">Master Mind-Map Canvas &bull; Part II</span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800; text-transform: uppercase;">Interactive 5-Ring Mind Map &rarr;</span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
            Guerrilla Tactics, Home Protests &amp; Fall of Saigon (Turning Points 7–12)
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2.5px 6px; font-family: 'Inter', sans-serif; font-size: 7.8pt; color: #000000; line-height: 1.2;">
            <strong>CHECK &amp; REVISE:</strong> Test every causal link from Guerrilla Warfare (1965) to the Fall of Saigon (30 April 1975) before sitting the Consolidation Workout (pp. 28–29) and Closed-Book Mini-Mock (pp. 30–31).
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; flex-shrink: 0;">
          <div style="width: 12.5mm; height: 12.5mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff;">${qrSvg}</div>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; margin-top: 1px; white-space: nowrap;">Course Hub</span>
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 4px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 14px; bottom: 14px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(CENTREFOLD_DATA.rightNodes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800; text-transform: uppercase;">25-Year Asia Arc Complete (1950–1975) &#10132;</span>
      </div>
      ${renderClassicFooter(27)}
    </div>
  </div>`;
}

function renderWorkoutSpread() {
  const seqRowsHtml = WORKOUT_DATA.chronologyItems
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #000000;">
        <td style="width: 8mm; text-align: center; font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; border-right: 1px solid #000000; padding: 2px 2px;">${item.letter}</td>
        <td style="padding: 2px 4.5px; font-family: 'Georgia', serif; font-size: 8.0pt; line-height: 1.18; border-right: 1px solid #000000;">${esc(item.event)}</td>
        <td style="width: 21mm; text-align: center; border-right: 1px solid #000000; padding: 2px 4px;"><div style="border-bottom: 1.1px solid #000000; height: 11px; width: 100%;"></div></td>
        <td style="width: 14mm; text-align: center; padding: 2px 3px;"><span style="display: inline-block; width: 16px; height: 14px; border: 1.2px solid #000000; border-radius: 2px;"></span></td>
      </tr>`,
    )
    .join('\n');

  const causeRowsHtml = WORKOUT_DATA.causeRows
    .map(
      (row) => `
      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 2.5px 6px; background: #ffffff; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="flex-shrink: 0; margin-bottom: 1px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; color: #000000; line-height: 1.15;">${esc(row.cause)}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-style: italic; color: #000000; line-height: 1.15;">${esc(row.prompt)}</div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>`,
    )
    .join('\n');

  const renderVisualQ1Drill = (dr, idx) => {
    const b64 = getBase64Image(dr.image);
    return `
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3px 7px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-bottom: 1.5px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase;">Q1 Visual Drill ${idx + 1} &bull; ${esc(dr.sourceTitle)} (5 mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="display: grid; grid-template-columns: 58mm 1fr; gap: 6px; align-items: start;">
          <div style="border: 1px solid #000000; padding: 2px; background: #f4f4f5;">
            <div style="height: 36mm; background: #ffffff; display: flex; align-items: center; justify-content: center; overflow: hidden;">
              <img src="${b64}" alt="${esc(dr.sourceTitle)}" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12);">
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-style: italic; line-height: 1.15; margin-top: 1.5px;">${esc(dr.provenance)}</div>
          </div>
          <div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 800; color: #000000; line-height: 1.17; margin-bottom: 1px;">${formatMarksNowrap(esc(dr.question))}</div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
          </div>
        </div>
      </div>`;
  };

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-28" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Master Consolidation Workout &bull; Chronology &amp; Causation</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Score: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 14</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.14;">
          Sequencing Conflict in Asia (1950–1975) &amp; Causal Links
        </h2>
      </div>
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.2px solid #000000; padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; display: flex; justify-content: space-between;">
          <span>TASK A &bull; Number Events A–J in Chronological Order (1 = Earliest, 10 = Latest) &amp; Write the Date</span>
          <span>[10 Marks]</span>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.5pt; text-transform: uppercase;">
              <th style="padding: 1.5px; border-right: 1px solid #ffffff;">ID</th>
              <th style="padding: 1.5px 5px; text-align: left; border-right: 1px solid #ffffff;">AQA 8145/1B/D Specification Turning Point</th>
              <th style="padding: 1.5px; border-right: 1px solid #ffffff;">Month / Year</th>
              <th style="padding: 1.5px;">Order</th>
            </tr>
          </thead>
          <tbody>${seqRowsHtml}</tbody>
        </table>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase;">TASK B &bull; Cause &rarr; Direct Strategic Consequence Chain</span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900;">[4 Marks]</span>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 2.5px; margin-bottom: 2px;">${causeRowsHtml}</div>
      ${renderClassicFooter(28)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-29" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Exam Workout &bull; AQA Q1 Visual Sources &amp; Q3 Account</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; text-transform: uppercase;">16 Marks Total &bull; 20 Minutes</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.14;">
          Rapid AQA Paper 1B Visual Evidence &amp; Tonkin Escalation Drills
        </h2>
      </div>

      ${renderVisualQ1Drill(WORKOUT_DATA.q1Drill1, 0)}
      ${renderVisualQ1Drill(WORKOUT_DATA.q1Drill2, 1)}

      <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 4px 7px; display: flex; flex-direction: column; background: #ffffff; margin-bottom: 2px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase;">Q3 Drill &bull; Write an Account of Gulf of Tonkin Escalation (10 mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(esc(WORKOUT_DATA.q3Drill.question))}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; line-height: 1.18; border-top: 0.8px dashed #000000; padding-top: 1.5px; margin-bottom: 2px; flex-shrink: 0;">
          <strong>Checklist:</strong> &#9633; Sea Clash (USS Maddox, Aug 1964) &nbsp;&bull;&nbsp; &#9633; Resolution (88–2 Vote) &nbsp;&bull;&nbsp; &#9633; Escalation (Rolling Thunder &amp; Da Nang Marines, Mar 1965)
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      ${renderClassicFooter(29)}
    </div>
  </div>`;
}

function renderColdMiniMockSpread() {
  const mm = MINI_MOCK_DATA;
  const srcAB64 = getBase64Image(mm.sourceA.image);
  return `
  <div class="page page-container verso-page interior-monochrome" id="page-30" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.8px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 4px; background: #f4f4f5; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 2px; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">Closed-Book Unscaffolded Mini-Mock</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase;">40 Minutes &bull; Total (pp. 30–31): &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 28 + 4 SPaG</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 900;">${esc(mm.title)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 700; white-space: nowrap;">Answer Q1, Q3 (p. 30) &amp; Q4 (p. 31) without notes.</span>
        </div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 4px 7px; margin-bottom: 4px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase;">Q1 &bull; Visual Source Analysis (5 mins &bull; Unscaffolded)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="display: grid; grid-template-columns: 72mm 1fr; gap: 7px; align-items: start;">
          <div style="border: 1.1px solid #000000; padding: 2.5px 4px; background: #f4f4f5;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; border-bottom: 0.8px solid #000000; padding-bottom: 1px; margin-bottom: 2px; line-height: 1.15;">${esc(mm.sourceA.label)} &bull; ${esc(mm.sourceA.title)}</div>
            <div style="height: 46mm; background: #ffffff; display: flex; align-items: center; justify-content: center; overflow: hidden;">
              <img src="${srcAB64}" alt="${esc(mm.sourceA.title)}" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12);">
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-style: italic; line-height: 1.15; margin-top: 1.5px;">${esc(mm.sourceA.provenance)}</div>
          </div>
          <div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 800; line-height: 1.2; margin-bottom: 2px;">${formatMarksNowrap(esc(mm.q1.stem))}</div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
          </div>
        </div>
      </div>

      <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 4px 7px; display: flex; flex-direction: column; background: #ffffff; margin-bottom: 2px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase;">Q3 &bull; Write an Account of an International Crisis (10 mins &bull; Unscaffolded)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.4pt; font-weight: 800; line-height: 1.2; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(esc(mm.q3.stem))}</div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      ${renderClassicFooter(30)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-31" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.5px solid #000000; border-radius: 3px; padding: 4.5px 8px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase;">Q4 &bull; Extended Statement Evaluation Essay (25 mins &bull; Unscaffolded)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 7px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 16 &nbsp;+&nbsp; &nbsp;&nbsp;&nbsp; / 4 SPaG</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.8pt; font-weight: 900; color: #000000; line-height: 1.22;">
          <strong>Q4</strong> &nbsp;${formatMarksNowrap(esc(mm.q4.stem))}
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 3.5px 0;"></div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 3.5px 8px; background: #f4f4f5; margin-bottom: 2px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase;">Post-Mock Green-Pen Feedback &amp; Improvement Target (DIRT)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700;">Record total (/32) on Back Cover (Page 32)</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Strength (WWW):</span>
          <div style="flex: 1; border-bottom: 1.1px solid #000000; height: 11px;"></div>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Target / Missing Detail to Add (EBI):</span>
          <div style="flex: 1; border-bottom: 1.1px solid #000000; height: 11px;"></div>
        </div>
        <div style="border-bottom: 1.1px solid #000000; height: 6mm;"></div>
      </div>

      ${renderClassicFooter(31)}
    </div>
  </div>`;
}

function renderBackCover(lessons) {
  const allNodes = [...(CENTREFOLD_DATA.leftNodes || []), ...(CENTREFOLD_DATA.rightNodes || [])];
  const anchorDates = [0, 3, 4, 7, 10, 11]
    .filter((i) => i < allNodes.length)
    .map((i) => ({ date: allNodes[i].date, event: allNodes[i].title }));

  return renderGcseEditorialBackCover({
    unitId: 'aqa_conflict_asia',
    examCode: 'AQA 8145/1B/D',
    kicker: 'Course Revision Record &bull; Progress, Feedback &amp; Home Study',
    datesTitle: 'Course Chronology &bull; Six Anchor Dates to Know Cold',
    hubLabel: 'Full Course Hub',
    title: 'Conflict & Tension in Asia, 1950–1975',
    lessons: lessons.map((l) => ({ ...l, id: l.id || l.lessonId })),
    anchorDates,
    examGuideKey: 'aqa_p1b',
    totalPages: TOTAL_PAGES,
    footerHtml: renderClassicFooter(32),
  });
}

function buildWorkbookData() {
  const lessons = UNIT_DATA.lessons.map((l, idx) => buildLessonConfig(l, idx));
  return { lessons, centrefold: CENTREFOLD_DATA, workout: WORKOUT_DATA, miniMock: MINI_MOCK_DATA };
}

function buildWorkbookHtml() {
  const { lessons } = buildWorkbookData();
  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Conflict and Tension in Asia, 1950–1975 (AQA 8145/1B/D) — 32-Page GCSE Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,500;0,600;0,700;1,400&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
  <style>${getGcseBackCoverCss()}</style>
</head>
<body>
`;

  html += renderFrontCover();
  lessons.forEach((cfg) => {
    html += renderLessonSpread(cfg);
  });
  html += renderCentrefoldCanvas();
  html += renderWorkoutSpread();
  html += renderColdMiniMockSpread();
  html += renderBackCover(lessons);

  html += `
  <script>
    ${getGcseOpenVersoScript()}
    ${getGcseBackCoverCustomizerScript()}
  </script>
</body>
</html>`;

  return html;
}

async function compileWorkbook() {
  console.log('======================================================================');
  console.log('📘 COMPILING 32-PAGE GOLDEN-TEMPLATE PUPIL WORKBOOK (AQA 8145/1B/D)');
  console.log('======================================================================\n');

  const html = buildWorkbookHtml();
  const pubHtml = path.join(ROOT, 'public', 'units', 'aqa_conflict_asia', 'pupil_workbook.html');
  const srcHtml = path.join(ROOT, 'units', 'aqa_conflict_asia', 'pupil_workbook.html');
  const pdfPath = path.join(ROOT, 'public', 'pdfs', 'aqa_conflict_asia_pupil_workbook.pdf');

  fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
  fs.mkdirSync(path.dirname(srcHtml), { recursive: true });
  fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

  fs.writeFileSync(pubHtml, html, 'utf8');
  fs.writeFileSync(srcHtml, html, 'utf8');

  const checkOverflowsScript = path.join(ROOT, 'scripts', 'check_overflows.cjs');
  execSync(`node "${checkOverflowsScript}" "${pubHtml}" --strict`, { stdio: 'inherit' });

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => {
      if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
      if (typeof window.fillGcseBackCoverLines === 'function') window.fillGcseBackCoverLines();
    });

    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      timeout: 120000,
    });

    await page.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
    for (const pNum of [1, 2, 3, 5, 9, 26, 29, 30, 31, 32]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_conflict_asia_wb_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }
    await page.close();
  } finally {
    await browser.close();
  }

  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  if (parsed.numpages !== TOTAL_PAGES) {
    throw new Error(`❌ Skia Spillover on Pupil Workbook: got ${parsed.numpages} pages (expected ${TOTAL_PAGES})!`);
  }
  const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Compiled & Verified 32-Page Golden-Template Pupil Workbook (${parsed.numpages}/32p, ${mb} MB, 0px overflow) -> ${pdfPath}`);
}

module.exports = {
  buildWorkbookData,
  buildWorkbookHtml,
  compileWorkbook,
};

if (require.main === module) {
  compileWorkbook().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
