/**
 * scripts/render_maos_china_workbooks.cjs
 *
 * HistoryStep — GCSE v3 12-Page Skills-First Classroom Workbook Engine
 * Target: Mao's China, 1945–76 (Pearson Edexcel GCSE Paper 3, Option 32 • 1HI0/32)
 *
 * Compiles FOUR 12-Page Colour-Cover Monochrome-Interior Booklets (KT1–KT4)
 * AND the 48-Page Combined Master Workbook (`maos_china_pupil_workbook_MASTER.pdf`):
 *   - p. 1: Split-Column Colour Front Cover + Untruncated 1HI0/32 Topic Checklist
 *   - pp. 2–3: Center-Spine Revision Timeline & Natural Earth GIS Era Atlas
 *   - pp. 4–5 (L1): Open Verso Spine + Q1 Visual Source Inference Lab
 *   - pp. 6–7 (L2): Open Verso Spine + Q2 Explain Why (12m) Lab
 *   - pp. 8–9 (L3): Open Verso Spine + AO3 Single-Source Utility Lab (0% Section B overlap)
 *   - pp. 10–11 (L4): Open Verso Spine + AO4 Interpretations Lab (Q3b / Q3c / Q3d / Q3d)
 *   - p. 12: Editorial DIRT Back Cover & Assessment Record
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const sharp = require('sharp');
const {
  renderVersoLessonQr,
  getCoverAutoFitScript,
} = require('./components/render_standard_cover.cjs');
const {
  renderGcseEditorialBackCover,
  getGcseBackCoverCss,
  getGcseBackCoverCustomizerScript,
} = require('./components/render_gcse_editorial_back_cover.cjs');
const {
  renderPaper3V3SkillLabRecto,
  getAutoFillWritingLinesScript,
} = require('./components/render_paper3_v3_skill_labs.cjs');
const {
  MAOS_CHINA_FOOTERS,
  MAOS_CHINA_KEY_TOPICS_METADATA,
} = require('./components/maos_china_workbook_metadata.cjs');
const { MAOS_CHINA_ENQUIRY_CONFIGS } = require('./components/maos_china_enquiry_configs.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historystep.co.uk';

const SPEC_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'paper3_32_maos_china.json'), 'utf8'),
);
const UNIT_DATA = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', 'maos_china.json'), 'utf8'),
);
const LESSON_MAP = Object.fromEntries((UNIT_DATA.lessons || []).map((l) => [l.id, l]));

const cmeGoldenSrc = fs.readFileSync(path.join(__dirname, 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract CSS from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0];

const MC_EXTRA_STYLE = `
  <style>
    .task-line, .wb-ruled-line, .cornell-row {
      height: 8.5mm !important;
      flex: none !important;
      border-bottom: 1.0px solid #000000;
      width: 100%;
      margin: 0;
      box-sizing: border-box;
    }
    svg g { opacity: 1 !important; }
    @media print {
      .page:last-of-type, .a4-page:last-of-type {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
    }
    ${getGcseBackCoverCss()}
  </style>
`;

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSourceText(lessonId, letter) {
  const l = LESSON_MAP[lessonId];
  if (!l) return '';
  const src = (l.sources || []).find((s) => String(s.letter || '').toUpperCase() === letter.toUpperCase());
  return String((src && (src.content || src.text)) || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SHUFFLE_ORDER = [4, 1, 8, 2, 6, 0, 9, 3, 7, 5];

function getShuffledVocab10(cfg) {
  const raw = String(cfg.wordBank || '')
    .split(/\s*(?:•|&bull;)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  const ten = raw.slice(0, 10);
  if (ten.length < 10) return ten;
  return SHUFFLE_ORDER.map((i) => ten[i]).filter(Boolean);
}

const ATLAS_BY_KT = {
  KT1: {
    svgPath: '/images/maos_china/atlas/maos_china_era_1_civil_war_1945_59.svg',
    caption: 'Cartographic Reference: Yan’an, Huaihai Campaign, Beijing, Shanghai, Tibet & Yalu River Front (1945–59)',
  },
  KT2: {
    svgPath: '/images/maos_china/atlas/maos_china_era_2_economy_famine_1949_65.svg',
    caption: 'Cartographic Reference: Anshan Steel, Five-Year Plan Sites, Xinyang & Sichuan Great Famine Belt (1949–65)',
  },
  KT3: {
    svgPath: '/images/maos_china/atlas/maos_china_era_3_cultural_rev_1966_76.svg',
    caption: 'Cartographic Reference: Tiananmen Rallies, Shanghai January Storm, Wuhan & Youth Rustication Routes (1966–76)',
  },
  KT4: {
    svgPath: '/images/maos_china/atlas/maos_china_era_4_life_society_1949_76.svg',
    caption: 'Cartographic Reference: Xinjiang, Beijing, Qinghai, Qufu, Luoyang, Shanghai & Lhasa Society & Faith Centres (1949–76)',
  },
};

const COVER_DETAILS = {
  KT1: {
    imgRel: '/images/maos_china/cover_kt1_civil_war.jpg',
    isLandscape: true,
    alt: 'People’s Liberation Army columns marching through Beijing’s West Gate in 1949',
    title: 'People’s Liberation Army Entering Beijing Through the West Gate',
    photographer: 'Archival Press Photograph',
    date: '1949',
    repository: 'Archival Collection (Public Domain)',
    heading: 'From Civil War Victory to One-Party State',
    para1:
      'When ceasefire talks collapsed in 1946, disciplined People’s Liberation Army encirclements at Liaoshen and Huaihai—alongside rural land redistribution and runaway Nationalist hyperinflation—carried Mao Zedong to Beijing’s Tiananmen gate to proclaim the People’s Republic of China on 1 October 1949.',
    para2:
      'Across 1949–57, Beijing secured Tibet, fought US forces to a stalemate across Korea’s Yalu River, launched Three-Antis and Five-Antis purges, and reversed the brief 1957 Hundred Flowers openness into the sweeping Anti-Rightist crackdown.',
    discussionPrompt:
      'Did Mao and the CCP secure China mainly through popular reforms and Korean War patriotism, or through relentless terror and mass purges?',
    anchorDates: [
      { date: '1946–Jan 1949', event: 'Civil War resumes; PLA wins Liaoshen & Huaihai encirclements' },
      { date: '1 Oct 1949', event: 'Mao proclaims the People’s Republic of China atop Tiananmen' },
      { date: 'Oct 1950', event: 'PLA enters Tibet and crosses Yalu River into Korean War' },
      { date: '1951–1952', event: 'Suppression of Counter-Revolutionaries, Three-Antis & Five-Antis' },
      { date: 'Sep 1954', event: 'First PRC Constitution adopted; Gao Gang & Rao Shushi purged' },
      { date: 'May–Jun 1957', event: 'Hundred Flowers backlash launches Anti-Rightist Laogai exiles' },
    ],
  },
  KT2: {
    imgRel: '/images/maos_china/cover_kt2_economy_glf.jpg',
    isLandscape: true,
    alt: 'Rural backyard steel furnaces built during the 1958 Great Leap Forward campaign',
    title: 'Village Backyard Steel Furnaces During the Great Leap Forward',
    photographer: 'Archival Documentary Photograph',
    date: '1958',
    repository: 'Archival Collection (Public Domain)',
    heading: 'Utopian Ambition, Famine & Recovery',
    para1:
      'Following the 1950 Agrarian Reform Law, Speak Bitterness meetings smashed village landlordism before Mao rushed 95% of farm households into collectives by 1956—while $300m Soviet loans drove heavy industrial growth in the First Five-Year Plan.',
    para2:
      'Rejecting Soviet planning in 1958, Mao hurled villagers into 26,000 People’s Communes and 600,000 backyard furnaces. False grain quotas, Lysenko errors, and Peng Dehuai’s purge triggered the Great Famine until Liu Shaoqi and Deng Xiaoping revived private plots.',
    discussionPrompt:
      'Was the catastrophic 1959–62 Great Famine driven primarily by Mao’s utopian ideological blind spots, or by terrified local officials fabricating grain figures?',
    anchorDates: [
      { date: 'Jun 1950', event: 'Agrarian Reform Law launches Speak Bitterness land division' },
      { date: '1953–1957', event: 'First Five-Year Plan quadruples steel with Soviet engineers' },
      { date: 'Jul 1955–1956', event: 'Enforced collectivisation absorbs 95% into Higher-Stage APCs' },
      { date: 'May 1958', event: 'Great Leap Forward launches Communes & 600,000 steel furnaces' },
      { date: 'Jul 1959–1962', event: 'Lushan purge of Peng Dehuai deepens deadly rural Great Famine' },
      { date: '1961–1965', event: 'Liu Shaoqi & Deng Xiaoping close mess halls & restore private plots' },
    ],
  },
  KT3: {
    imgRel: '/images/maos_china/cover_kt3_cultural_rev.jpg',
    isLandscape: true,
    alt: 'Chairman Mao Zedong and Vice-Chairman Lin Biao reviewing Red Guard rallies from Tiananmen rostrum in Beijing, 1966',
    title: 'Mao Zedong and Lin Biao Reviewing Red Guard Rallies in Beijing',
    photographer: 'China Pictorial / State Press',
    date: '1966',
    repository: 'Archival Collection (Public Domain)',
    heading: 'Teenage Rebellion, Terror & Succession',
    para1:
      'Fearful that Liu Shaoqi and Deng Xiaoping were slipping toward "revisionism," Mao bypassed the Politburo in May 1966 and mobilised eleven million teenage Red Guards to smash the Four Olds, terrorise teachers, and topple Party committees.',
    para2:
      'Armed anarchy across Wuhan forced PLA troops to exile seventeen million city youths ("Up to the Mountains") as Liu died in prison. Lin Biao’s 1971 plane crash and Nixon’s 1972 summit preceded Mao’s death and the 1976 arrest of the Gang of Four.',
    discussionPrompt:
      'Did Mao launch the Cultural Revolution mainly to protect revolutionary socialism, or to destroy Liu Shaoqi and win back personal control of China?',
    anchorDates: [
      { date: 'Nov 1965', event: 'Radical attack on Wu Han’s play opens Cultural Revolution' },
      { date: 'May–Aug 1966', event: 'May Sixteenth Circular & Red August smash Four Olds' },
      { date: 'Jan 1967', event: 'Shanghai January Storm & factional fighting grip Chinese cities' },
      { date: '1968–1969', event: '17m urban youths exiled; purged President Liu Shaoqi dies in prison' },
      { date: 'Sep 1971–Feb 1972', event: 'Lin Biao dies in Mongolia crash; US President Nixon visits Mao' },
      { date: 'Sep–Oct 1976', event: 'Mao Zedong dies; Hua Guofeng arrests Jiang Qing & Gang of Four' },
    ],
  },
  KT4: {
    imgRel: '/images/maos_china/l14_b3_wuhan_women_textile_1966.jpg',
    isLandscape: true,
    alt: 'Chinese women textile workers operating spinning frames in a state-run Wuhan mill, 1966',
    title: 'Women Workers Operating Spinning Frames in a Wuhan Textile Mill',
    photographer: 'Archival State Press',
    date: '1966',
    repository: 'Archival Collection (Public Domain)',
    heading: 'Daily Transformation Under State Control',
    para1:
      'The 1950 Marriage Law outlawed arranged matches, foot-binding, and concubinage, sending women into paid mills like Hao Jianxiu’s—yet female politicians remained scarce at the top as rural patriarchy and an exhausting "double burden" endured.',
    para2:
      'Simplified Pinyin reading and 1.5 million village Barefoot Doctors doubled Chinese life expectancy to ~65 by 1976—even as 1966 school closures scarred universities, Eight Model Operas ruled theatre, and harsh campaigns closed religious sanctuaries.',
    discussionPrompt:
      'How far did Mao’s rule genuinely liberate ordinary women, villagers, and patients between 1949 and 1976 despite Cultural Revolution repression?',
    anchorDates: [
      { date: 'May 1950', event: 'New Marriage Law ends arranged marriage & expands divorce rights' },
      { date: '1950s', event: 'Winter literacy classes & simplified Pinyin spread basic reading' },
      { date: 'Mar 1959', event: 'Tibetan Uprising crushed; Buddhist monasteries suppressed' },
      { date: '1964–1965', event: 'Little Red Book distributed; June 26 Directive creates Barefoot Doctors' },
      { date: '1966–1976', event: 'Universities closed ("Lost Generation"); Eight Model Operas enforced' },
      { date: 'By 1976', event: 'Life expectancy climbs from ~35 to ~65 amidst underground faith' },
    ],
  },
};

const MAOS_CHINA_SPINE_CANVAS = {
  KT1: {
    part1Range: '1945–1949',
    part1Heading: 'Civil War Collapse, Rural Land Strategy &amp; Founding of the PRC',
    part1Cue: 'Guomindang Weaknesses left &bull; Communist Military &amp; Political Gains right',
    part1Continue: 'Continues to Korean War, Mass Campaigns &amp; Hundred Flowers (Page 3) &rarr;',
    spineLeft: [
      { date: '1946–1947', title: 'Chongqing Collapse &amp; Yan’an Retreat', kt: 'KT 1.1', leftCue: '3m GMD vs 1m CCP Arms', rightCue: 'Mobile War &amp; Rural Land Backing' },
      { date: 'NOV 1948–49', title: 'Liaoshen &amp; Huaihai Encirclements', kt: 'KT 1.1', leftCue: 'Forced Conscripts &amp; Hyperinflation', rightCue: 'Lin Biao &amp; 5m Peasant Helpers' },
      { date: '1 OCT 1949', title: 'Proclamation of the PRC at Tiananmen', kt: 'KT 1.2', leftCue: 'Chiang Retreats to Taiwan', rightCue: 'Common Programme &amp; Politburo Rule' },
      { date: '1949–1951', title: 'PLA Restraint &amp; Tibet Annexation', kt: 'KT 1.2', leftCue: 'Eight Points for Attention', rightCue: 'Chamdo Advance &amp; Lhasa Pact' },
    ],
    part2Range: '1950–1957',
    part2Heading: 'Korean War, Mass Purges, Laogai Terror &amp; Hundred Flowers Backlash',
    part2Cue: 'Internal &amp; External Drives left &bull; One-Party Consolidation Outcomes right',
    spineRight: [
      { date: 'OCT 1950–53', title: 'Korean War Across Yalu River', kt: 'KT 1.3', leftCue: 'War Mobilisation &amp; US Clashes', rightCue: 'National Pride &amp; Spy Hunts' },
      { date: '1951–1952', title: 'Three-Antis, Five-Antis &amp; Terror', kt: 'KT 1.3', leftCue: 'Denunciation Rallies &amp; Fines', rightCue: 'Laogai Camps &amp; Urban Control' },
      { date: '1954–1956', title: '1954 Constitution &amp; Thought Reform', kt: 'KT 1.3–1.4', leftCue: 'Gao Gang Purged; Sufan Drive', rightCue: 'Work-Unit Danwei Policing' },
      { date: 'MAY–JUN 1957', title: 'Hundred Flowers &amp; Anti-Rightist Purge', kt: 'KT 1.4', leftCue: 'Democracy Wall Criticism', rightCue: '500,000+ Labelled &amp; Exiled' },
    ],
  },
  KT2: {
    part1Range: '1949–1957',
    part1Heading: 'Land Reform, Enforced Collectivisation &amp; First Five-Year Plan',
    part1Cue: 'Rural &amp; Industrial Goals left &bull; Structural Shifts Across China right',
    part1Continue: 'Continues to Great Leap Forward, Famine &amp; Recovery (Page 3) &rarr;',
    spineLeft: [
      { date: 'JUN 1950', title: 'Agrarian Reform &amp; Speak Bitterness', kt: 'KT 2.1', leftCue: 'Under 10% Owned 70% Land', rightCue: '40% Divided Across 300m Peasants' },
      { date: '1951–1956', title: 'Mutual Aid to Enforced Collectives', kt: 'KT 2.1', leftCue: 'Lower APCs Under 15% Voluntary', rightCue: '95%+ Absorbed Without Deeds' },
      { date: 'FEB 1950', title: 'Sino-Soviet Treaty &amp; $300m Loans', kt: 'KT 2.2', leftCue: '10,000 Soviet Engineers Arrive', rightCue: 'Anshan Steel &amp; Heavy Machinery' },
      { date: '1953–1957', title: 'First Five-Year Plan Output Surge', kt: 'KT 2.2', leftCue: 'Coal Doubled, Steel Quadrupled', rightCue: 'Urban Housing &amp; Goods Squeezed' },
    ],
    part2Range: '1958–1965',
    part2Heading: 'The Great Leap Forward, Lushan Purge, Great Famine &amp; Recovery',
    part2Cue: 'Utopian Policy Mistakes left &bull; Famine &amp; Pragmatic Recovery right',
    spineRight: [
      { date: 'MAY–AUG 1958', title: 'Communes &amp; 600k Backyard Furnaces', kt: 'KT 2.3', leftCue: '26,000 Mess-Hall Communes', rightCue: 'Smelted Pots Yield Brittle Iron' },
      { date: '1958–1959', title: 'Four Pests &amp; Lysenko Farm Errors', kt: 'KT 2.3', leftCue: 'Sparrows Killed; Deep Ploughing', rightCue: 'Locusts &amp; Ruined Crops' },
      { date: 'JUL 1959–61', title: 'Lushan Purge &amp; The Great Famine', kt: 'KT 2.3–2.4', leftCue: 'Peng Dehuai Fired; USSR Exit', rightCue: 'False Quotas Starve Millions' },
      { date: '1961–1965', title: 'Liu Shaoqi &amp; Deng Xiaoping Recovery', kt: 'KT 2.4', leftCue: 'Mess Halls &amp; Communes Shrunk', rightCue: 'Private Plots Revive Grain Supply' },
    ],
  },
  KT3: {
    part1Range: '1965–1967',
    part1Heading: 'Origins of the Cultural Revolution, Red Guards &amp; Red August Terror',
    part1Cue: 'Elite Factional Triggers left &bull; Street Mobilisation &amp; Violence right',
    part1Continue: 'Continues to Anarchy, Rustication, Lin Biao &amp; 1976 (Page 3) &rarr;',
    spineLeft: [
      { date: 'NOV 1965', title: 'Attack on Wu Han’s Hai Rui Play', kt: 'KT 3.1', leftCue: 'Mao Fears Liu–Deng Revisionism', rightCue: 'Yao Wenyuan Fires First Shot' },
      { date: 'MAY–JUL 1966', title: 'May Sixteenth Circular &amp; Swim', kt: 'KT 3.1', leftCue: 'Jiang Qing Group Bypasses Politburo', rightCue: 'Mao’s Yangtze Publicity Signal' },
      { date: 'AUG 1966', title: 'Song Binbin &amp; Smashing Four Olds', kt: 'KT 3.2', leftCue: '11m Youths at Tiananmen', rightCue: 'Struggle Sessions &amp; Qufu Raids' },
      { date: 'JAN 1967', title: 'Shanghai Storm &amp; Red Terror', kt: 'KT 3.2', leftCue: 'Lao She Driven to Death', rightCue: 'Party Committees Overthrown' },
    ],
    part2Range: '1967–1976',
    part2Heading: 'Factional Anarchy, Youth Exile, Lin Biao’s Crash &amp; Gang of Four',
    part2Cue: 'PLA Suppression &amp; Exile left &bull; Diplomacy &amp; 1976 Succession right',
    spineRight: [
      { date: '1967–1968', title: 'Wuhan Anarchy &amp; PLA Crackdown', kt: 'KT 3.2–3.3', leftCue: 'Stolen Army Guns &amp; Street Wars', rightCue: 'Revolutionary Committees Restored' },
      { date: '1968–1969', title: '17m Youths Sent Up to Mountains', kt: 'KT 3.3', leftCue: 'Liu Shaoqi Dies in Kaifeng Prison', rightCue: 'Urban Red Guards Dispersed' },
      { date: '1971–1972', title: 'Lin Biao Crash &amp; Nixon Visit', kt: 'KT 3.3', leftCue: 'Trident Down Over Mongolia', rightCue: 'Zhou Enlai Opens US Détente' },
      { date: 'APR–OCT 1976', title: 'Qingming, Mao’s Death &amp; Arrest', kt: 'KT 3.4', leftCue: 'Tiananmen Wreaths Honoured Zhou', rightCue: 'Hua Guofeng Arrests Gang of Four' },
    ],
  },
  KT4: {
    part1Range: '1949–1976',
    part1Heading: 'Propaganda, Thought Control &amp; Women’s Changing Status',
    part1Cue: 'Ideology &amp; Legal Reform left &bull; Lived Constraints &amp; Limits right',
    part1Continue: 'Continues to Education, Barefoot Doctors &amp; Faith (Page 3) &rarr;',
    spineLeft: [
      { date: '1949–1966', title: 'Cult of Mao &amp; Little Red Book', kt: 'KT 4.1', leftCue: 'Lin Biao Army Edition Spreads', rightCue: 'Mao Badges &amp; Morning Bowing' },
      { date: '1966–1976', title: 'Jiang Qing’s Eight Model Operas', kt: 'KT 4.1', leftCue: 'Old Classics &amp; Folk Art Banned', rightCue: 'Uniform Heroic Plots Nationwide' },
      { date: 'MAY 1950', title: 'Marriage Law &amp; Binding Bans', kt: 'KT 4.2', leftCue: 'Arranged Matches &amp; Concubines Ended', rightCue: 'Rural Tradition Resists Slowly' },
      { date: '1950s–1976', title: 'Female Brigades &amp; Double Burden', kt: 'KT 4.2', leftCue: 'Hao Jianxiu Cotton Mills', rightCue: 'Unshared Chores; Few Top Posts' },
    ],
    part2Range: '1949–1976',
    part2Heading: 'Literacy Drives, Barefoot Doctors &amp; Suppression of Religion',
    part2Cue: 'Public Welfare &amp; State Campaigns left &bull; Cultural Costs &amp; Faith Survival right',
    spineRight: [
      { date: '1950s', title: 'Pinyin Script &amp; Winter Schools', kt: 'KT 4.3', leftCue: 'Worker-Peasant Literacy Surges', rightCue: 'Political Texts Dominate Syllabi' },
      { date: '1966–1976', title: 'Closed Schools &amp; Lost Generation', kt: 'KT 4.3', leftCue: 'University Entrance Halted 10 Yrs', rightCue: 'Teachers Beaten; Science Harmed' },
      { date: '1965–1976', title: 'June 26 Directive &amp; Barefoot Doctors', kt: 'KT 4.3', leftCue: '1.5m Rural Village Paramedics', rightCue: 'Life Expectancy Climbs ~35 to ~65' },
      { date: '1949–1976', title: 'State Atheism, Tibet &amp; House Faith', kt: 'KT 4.4', leftCue: 'Three-Self Churches; Qufu Raids', rightCue: 'Monasteries Closed; Quiet Prayer' },
    ],
  },
};

const MAOS_CHINA_V3_LAB_CONFIGS = {
  // --- Q1 VISUAL SOURCE INFERENCE LABS (PAGE 5) ---
  lesson_1: {
    template: 'q1_source_lab',
    qIdx: 2,
    imgRel: '/images/maos_china/l01_b3_pla_huaihai_1948.jpg',
    imgAlt: 'PLA infantry and captured tank advancing across snowy terrain during the Huaihai Campaign, late 1948',
    imgCaption: 'Source A: PLA Infantry &amp; Tank at Huaihai (Late 1948)',
    imgMaxH: '47mm',
    colW: '68mm',
    qrUrl: `${HUB_BASE}/?view=exam-trainer&unit=maos_china&lesson=lesson_1&eq=3`,
    qrLabel: 'EXAM<br>MODELS',
    scopeCue: 'Scan under Source A for Q1 Exam Models',
    notes: [
      ['1', 'Equipment &amp; Tanks', 'What do armoured vehicles beside infantry suggest about strength?'],
      ['2', 'Winter Conditions', 'What do snow and heavy padded coats tell us about endurance?'],
      ['3', 'Formation &amp; Focus', 'Look at how soldiers lie low and aim steadily together.'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },
  lesson_5: {
    template: 'q1_source_lab',
    qIdx: 2,
    imgRel: '/images/maos_china/l05_s4_jianming_cooperative_tractor.jpg',
    imgAlt: 'Smiling peasants sharing a farm donkey inside the Jianming Agricultural Producers Cooperative, early 1950s',
    imgCaption: 'Source A: Villagers &amp; Shared Donkey, Jianming Cooperative (Early 1950s)',
    imgMaxH: '47mm',
    colW: '66mm',
    qrUrl: `${HUB_BASE}/?view=exam-trainer&unit=maos_china&lesson=lesson_5&eq=3`,
    qrLabel: 'EXAM<br>MODELS',
    scopeCue: 'Scan under Source A for Q1 Exam Models',
    notes: [
      ['1', 'Facial Expressions', 'What do bright smiles suggest about how publicity shows cooperatives?'],
      ['2', 'Shared Animal', 'Notice how several peasants stand closely around one donkey.'],
      ['3', 'Level of Machinery', 'Is there modern mechanised equipment, or simple village livestock?'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },
  lesson_9: {
    template: 'q1_source_lab',
    qIdx: 0,
    imgRel: '/images/maos_china/l09_s1_anti_liu_deng_poster.jpg',
    imgAlt: 'Cultural Revolution propaganda poster attacking Liu Shaoqi and Deng Xiaoping',
    imgCaption: 'Source A: Anti-Liu &amp; Deng Propaganda Poster (1966–67)',
    imgMaxH: '48mm',
    colW: '56mm',
    tourId: 'mc_l09_src_a',
    scopeCue: 'Audio Tour under Source A covers this poster only',
    notes: [
      ['1', 'Central Figures', 'How are senior targets depicted compared with revolutionary crowds?'],
      ['2', 'Weapons &amp; Posture', 'What do raised fists, pens, or banners communicate about tone?'],
      ['3', 'Visual Contrast', 'Notice size, expressions, and bold propaganda framing.'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },
  lesson_13: {
    template: 'q1_source_lab',
    qIdx: 0,
    imgRel: '/images/maos_china/l13_s1_mao_badges_collection.jpg',
    imgAlt: 'Collection of Chairman Mao enamel loyalty badges produced during the Cultural Revolution',
    imgCaption: 'Source A: Chairman Mao Loyalty Badges Collection (1960s)',
    imgMaxH: '47mm',
    colW: '66mm',
    tourId: 'mc_l13_src_a',
    scopeCue: 'Audio Tour under Source A covers these badges only',
    notes: [
      ['1', 'Sheer Variety', 'What does displaying dozens of badge styles suggest about reach?'],
      ['2', 'Repeated Image', 'Why does Mao&rsquo;s portrait appear beside bright rays and slogans?'],
      ['3', 'Public Wear', 'What did pinning a loyalty badge daily signal to neighbours?'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },

  // --- Q2 EXPLAIN WHY (12m) LABS (PAGE 7) ---
  lesson_2: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },
  lesson_6: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },
  lesson_10: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },
  lesson_14: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },

  // --- Q3(a) SINGLE-SOURCE UTILITY LABS (PAGE 9, 0% OVERLAP WITH SECTION B) ---
  lesson_3: {
    template: 'q3a_utility_lab',
    badgeRight: 'Urban Control, 1951–52',
    scopeCue: 'Audio Tour under Source B covers this photo only',
    imgRel: '/images/maos_china/l03_s4_shanghai_daxin_factory_1952.jpg',
    imgAlt: 'State inspectors examining machinery castings at Shanghai Daxin Ironworks, 1952',
    imgCaption: 'Source B: Shanghai Daxin Ironworks Inspection (1952)',
    imgMaxH: '48mm',
    colW: '64mm',
    tourId: 'mc_l03_src_d',
    srcBNotes: [
      ['1', 'Content &bull; Supervision', 'What exact scene inside the factory does the camera capture?'],
      ['2', 'Context &bull; Five-Antis', 'Link this 1952 inspection to fines and state takeover of firms.'],
      ['3', 'Provenance &bull; Origin', 'Official 1952 state photo &mdash; reliable on machinery &amp; officials?'],
      ['4', 'Provenance &bull; Limit', 'What intimidating struggle meetings stay outside the frame?'],
    ],
    srcCTitle: 'Step 2 &bull; Study Source C (Shanghai Clerk Recollection, 1952 Five-Antis) &amp; Complete the Three Quick Checks',
    srcCExcerptText: getSourceText('lesson_3', 'D'),
    srcCTableHeaders: ['Content &bull; Ledgers', 'Context &bull; 90% Audited', 'Provenance &bull; Clerk Memory'],
    step3Topic: 'Communist control of Chinese cities during 1951–52',
  },
  lesson_7: {
    template: 'q3a_utility_lab',
    badgeRight: 'Great Famine, 1958–62',
    scopeCue: 'Audio Tour under Source B covers this poster only',
    imgRel: '/images/maos_china/l07_s3_four_pests_sparrow_poster.jpg',
    imgAlt: '1958 Four Pests propaganda poster reading Everybody Comes to Beat Sparrows',
    imgCaption: 'Source B: Four Pests Sparrow Poster (1958)',
    imgMaxH: '50mm',
    colW: '48mm',
    tourId: 'mc_l07_src_c',
    srcBNotes: [
      ['1', 'Content &bull; Message', 'How does the poster involve ordinary children in farming targets?'],
      ['2', 'Context &bull; Ecological Cost', 'Explain how killing sparrows led to locust swarms &amp; crop loss.'],
      ['3', 'Provenance &bull; Purpose', '1958 propaganda poster &mdash; does bias make it useless?'],
      ['4', 'Provenance &bull; Limit', 'Which devastating results of 1959–61 does it hide?'],
    ],
    srcCTitle: 'Step 2 &bull; Study Source C (Liu Shaoqi, Seven Thousand Cadres Conference Speech, Jan 1962) &amp; Complete the Three Quick Checks',
    srcCExcerptText: getSourceText('lesson_7', 'C'),
    srcCTableHeaders: ['Content &bull; 30/70 Ratio', 'Context &bull; Famine Errors', 'Provenance &bull; 1962 Speech'],
    step3Topic: 'the mistakes that caused the Great Famine (1958–62)',
  },
  lesson_11: {
    template: 'q3a_utility_lab',
    badgeRight: 'Cultural Revolution Economy, 1966–71',
    scopeCue: 'Audio Tour under Source B covers this poster only',
    imgRel: '/images/maos_china/l11_s2_smash_economism_poster_1967.jpg',
    imgAlt: '1967 Shanghai Cultural Revolution poster titled Smash Economism',
    imgCaption: 'Source B: &ldquo;Smash Economism!&rdquo; Poster (Mar 1967)',
    imgMaxH: '50mm',
    colW: '48mm',
    tourId: 'mc_l11_src_a',
    srcBNotes: [
      ['1', 'Content &bull; Imagery', 'What does the giant worker&rsquo;s hammer target in this poster?'],
      ['2', 'Context &bull; January Storm', 'Link Shanghai rebels to attacks on wages and factory bonuses.'],
      ['3', 'Provenance &bull; Purpose', 'Radical 1967 propaganda &mdash; reliable on slogans &amp; hostility?'],
      ['4', 'Provenance &bull; Limit', 'What street fighting and output drops are concealed?'],
    ],
    srcCTitle: 'Step 2 &bull; Study Source C (Factory Engineer Account, 1967–68) &amp; Complete the Three Quick Checks',
    srcCExcerptText: getSourceText('lesson_11', 'A'),
    srcCTableHeaders: ['Content &bull; Furnaces', 'Context &bull; Purges', 'Provenance &bull; Engineer Account'],
    step3Topic: 'the economic and human effects of the Cultural Revolution (1966–71)',
  },
  lesson_15: {
    template: 'q3a_utility_lab',
    badgeRight: 'Education &amp; Health, 1949–76',
    scopeCue: 'Audio Tour under Source B covers this photo only',
    imgRel: '/images/maos_china/l15_s1_reading_picture_books_1951.jpg',
    imgAlt: 'Shanghai residents reading illustrated story booklets at a street table in 1951',
    imgCaption: 'Source B: Reading Picture Booklets, Shanghai (1951)',
    imgMaxH: '48mm',
    colW: '66mm',
    tourId: 'mc_l15_src_a',
    srcBNotes: [
      ['1', 'Content &bull; Readers', 'Who gathers around the booklet table in this 1951 scene?'],
      ['2', 'Context &bull; Literacy Drive', 'Link cheap booklets to Pinyin and winter adult classes.'],
      ['3', 'Provenance &bull; Origin', 'Contemporary 1951 city photo &mdash; reliable on access?'],
      ['4', 'Provenance &bull; Limit', 'What political messaging &amp; rural school gaps are missed?'],
    ],
    srcCTitle: 'Step 2 &bull; Study Source C (Rural Barefoot Doctor / Nurse Account, 1970s) &amp; Complete the Three Quick Checks',
    srcCExcerptText: getSourceText('lesson_15', 'D'),
    srcCTableHeaders: ['Content &bull; Gains/Limits', 'Context &bull; 1.5m Doctors', 'Provenance &bull; Rural Nurse'],
    step3Topic: 'changes in education and healthcare in Mao&rsquo;s China (1949–76)',
  },

  // --- INTERPRETATIONS LABS (PAGE 11, ROTATING Q3b / Q3c / Q3d) ---
  lesson_4: {
    mode: 'q3b',
    qIdx: 6,
    eqIdx: 7,
    notesPage: 10,
    enquiryHeading: 'Enquiry Focus: Why Mao Launched &amp; Reversed the Hundred Flowers (1956–57)',
    q3bRow2Prompt: 'Which evidence backs each motive &mdash; and what is left out?',
  },
  lesson_8: {
    mode: 'q3c',
    qIdx: 6,
    eqIdx: 7,
    notesPage: 10,
    enquiryHeading: 'Enquiry Focus: How China&rsquo;s Economy Recovered (1962–65)',
    srcBShortLabel: 'Source B &bull; Deng Xiaoping (July 1962)',
    srcBShortText: '&ldquo;It does not matter whether a cat is yellow or black, so long as it catches mice. At this moment, filling empty rice bowls comes first.&rdquo;',
    srcCShortLabel: 'Source C &bull; People&rsquo;s Daily Report on Daqing Oilfield (April 1964)',
    srcCShortText: '&ldquo;Under central state planning and Iron Man Wang Jinxi&rsquo;s drilling teams, Daqing oil workers broke foreign dependence and powered China&rsquo;s industrial revival.&rdquo;',
  },
  lesson_12: {
    mode: 'q3d_micro',
    qIdx: 6,
    eqIdx: 7,
    notesPage: 10,
    supportInterpNum: 1,
    enquiryHeading: 'Enquiry Focus: Why the Cultural Revolution Ended (1968–76)',
    criteriaHint: 'Did it end when street chaos stopped or when radicals fell?',
  },
  lesson_16: {
    mode: 'q3d_micro',
    qIdx: 6,
    eqIdx: 7,
    notesPage: 10,
    supportInterpNum: 1,
    enquiryHeading: 'Enquiry Focus: CCP Attacks on Traditional Culture &amp; Religion (1949–76)',
    criteriaHint: 'Weigh public control of shrines vs private family belief.',
  },
};

function collectRequiredImages(ktList) {
  const set = new Set();
  for (const ktId of ktList) {
    if (COVER_DETAILS[ktId]) set.add(COVER_DETAILS[ktId].imgRel);
    if (ATLAS_BY_KT[ktId]) set.add(ATLAS_BY_KT[ktId].svgPath);
    for (const cfg of MAOS_CHINA_ENQUIRY_CONFIGS[ktId] || []) {
      const lab = MAOS_CHINA_V3_LAB_CONFIGS[cfg.rawLessonId];
      if (lab && lab.imgRel) set.add(lab.imgRel);
    }
  }
  return Array.from(set);
}

async function buildCompressedImageMap(relPaths) {
  const map = {};
  for (const rel of relPaths) {
    if (!rel || map[rel]) continue;
    const clean = rel.replace(/^\//, '');
    const candidates = [
      path.join(ROOT, 'public', clean),
      path.join(ROOT, clean),
      path.join(ROOT, 'public', 'images', path.basename(clean)),
    ];
    const diskPath = candidates.find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
    if (!diskPath) throw new Error(`Missing visual asset on disk: ${rel}`);
    if (diskPath.toLowerCase().endsWith('.svg')) {
      const svgText = fs.readFileSync(diskPath, 'utf8');
      map[rel] = `data:image/svg+xml;base64,${Buffer.from(svgText, 'utf8').toString('base64')}`;
      continue;
    }
    const buf = await sharp(diskPath)
      .flatten({ background: '#ffffff' })
      .resize({ width: 920, height: 920, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();
    map[rel] = `data:image/jpeg;base64,${buf.toString('base64')}`;
  }
  return map;
}

function buildOption32SpecBox(ktNum) {
  const section = SPEC_JSON.sections.find((s) => s.keyTopicNumber === ktNum);
  if (!section) throw new Error(`Missing Option 32 spec section for KT ${ktNum}`);
  return {
    title: `Hub GCSE Topic Checklist • Aligned to Edexcel 1HI0/32 (Key Topic ${ktNum})`,
    subtopics: (section.topics || []).map((t) => ({
      title: String(t.title || '').replace(/<[^>]+>/g, '').replace(/^\d+\.\s*/, '').trim(),
      items: (t.points || []).map((pt) => String(pt || '').replace(/<[^>]+>/g, '').trim()),
    })),
  };
}

function renderClassicFooter(pageNum, text, totalPages = 12) {
  const isEven = pageNum % 2 === 0;
  return isEven
    ? `<div class="page-footer-strip">
         <span class="footer-page-num" style="margin-right: 8px;">${pageNum}/${totalPages}</span>
         <span class="footer-quip" style="text-align: right; flex: 1;">${esc(text)}</span>
       </div>`
    : `<div class="page-footer-strip">
         <span class="footer-quip" style="text-align: left; flex: 1; margin-right: 8px;">${esc(text)}</span>
         <span class="footer-page-num">${pageNum}/${totalPages}</span>
       </div>`;
}

function renderMaosChinaFrontCover(ktId, ktMeta, footerText, imgMap) {
  const ktNum = ktMeta.keyTopicNum;
  const c = COVER_DETAILS[ktId];
  const coverB64 = imgMap[c.imgRel];
  const specBox = buildOption32SpecBox(ktNum);
  const specCount = specBox.subtopics.reduce((acc, st) => acc + (st.items || []).length, 0);

  const specRowsHtml = specBox.subtopics
    .map((sub, sIdx) => {
      const hdr = `
        <tr class="spec-chk-subrow" style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1; border-top: ${sIdx > 0 ? '1.1px solid #0f284e' : 'none'};">
          <td colspan="3" class="spec-chk-subhdr" style="padding: 2.2px 8px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; color: #0f284e;">
            ${ktNum}.${sIdx + 1} &bull; ${esc(sub.title)}
          </td>
        </tr>`;
      const items = (sub.items || [])
        .map(
          (pt) => `
        <tr style="border-bottom: 0.75px solid #e2e8f0; background: #ffffff;">
          <td class="spec-chk-item" style="padding: 2.2px 8px; font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.18; color: #0f172a; border-right: 1px solid #cbd5e1;">${esc(pt)}</td>
          <td style="width: 46px; text-align: center; vertical-align: middle; border-right: 1px solid #cbd5e1;"><div class="spec-chk-box" style="width: 11px; height: 11px; border: 1.3px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
          <td style="width: 46px; text-align: center; vertical-align: middle;"><div class="spec-chk-box" style="width: 11px; height: 11px; border: 1.3px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
        </tr>`,
        )
        .join('');
      return hdr + items;
    })
    .join('');

  const imgColW = '80mm';
  const heroBoxH = specCount >= 10 ? '66mm' : '72mm';
  const fullTitle = `Key Topic ${ktNum}: ${ktMeta.title}`;
  const titlePt = fullTitle.length > 52 ? '16.5pt' : '18.2pt';

  return `
  <div class="page page-container recto-page" id="page-1">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; gap: 3.5px;">

      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; flex-shrink: 0;">
        <span data-department-name="The History Department" style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; color: #0f284e;">
          <span class="school-brand-target">The History Department</span> &bull; HistoryStep
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #0f284e;">
          For Edexcel GCSE (1HI0/32) &bull; Paper 3: Modern Depth Study
        </span>
      </div>

      <div style="padding: 1px 0; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 2.2fr 1.1fr 1.3fr; gap: 16px; font-family: 'Inter', sans-serif; font-size: 8.1pt;">
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 46px; font-size: 7.7pt; color: #0f284e; font-weight: 800;">Name:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 12px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 44px; font-size: 7.7pt; color: #0f284e; font-weight: 800;">Class:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 12px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 60px; font-size: 7.7pt; color: #0f284e; font-weight: 800;">Teacher:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 12px;"></div>
          </div>
        </div>
      </div>

      <div style="text-align: center; margin: 0; flex-shrink: 0;">
        <div style="color: #b91c1c; font-family: 'Inter', sans-serif; font-size: 8.1pt; font-weight: 900; text-transform: uppercase; letter-spacing: 1.0px; margin-bottom: 1px;">
          Key Topic ${ktNum} &bull; ${esc(ktMeta.dateRange)} &bull; 12-Page Skills Pupil Workbook
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: ${titlePt}; line-height: 1.08; color: #0f284e; margin: 0 0 2px 0; font-weight: 900;">
          ${esc(fullTitle)}
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.5pt; color: #334155; font-style: italic; font-weight: 600;">
          ${esc(ktMeta.subtitle)}
        </div>
      </div>

      <div style="border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: ${imgColW} 1fr; height: ${heroBoxH}; background: #ffffff;">
          <div style="background: #ffffff; border-right: 1.4px solid #0f284e; padding: 3.5px; display: flex; justify-content: center; align-items: center; overflow: hidden;">
            <img src="${coverB64}" alt="${esc(c.alt)}" style="max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; display: block;">
          </div>
          <div data-cover-hero-right style="padding: 7px 11px; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff; height: 100%; min-height: 0; box-sizing: border-box; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5px; flex-shrink: 0;">
                <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; letter-spacing: 0.65px; text-transform: uppercase; color: #0f284e;">
                  Mao’s China, 1945–76 Overview
                </span>
                <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px; border-radius: 2px;">
                  ${esc(ktMeta.dateRange)}
                </span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 12.0pt; font-weight: 900; color: #0f284e; margin: 0 0 3.5px 0; line-height: 1.12;">
                ${esc(c.heading)}
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.8pt; line-height: 1.38; color: #1e293b; margin: 0 0 4px 0;">
                ${esc(c.para1)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.8pt; line-height: 1.38; color: #1e293b; margin: 0;">
                ${esc(c.para2)}
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.4px solid #b91c1c; background: #f8fafc; padding: 4px 7px; font-family: 'Inter', sans-serif; font-size: 8.0pt; line-height: 1.24; color: #0f172a; margin-top: 3px; flex-shrink: 0;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Key Question:</strong> <em>${esc(c.discussionPrompt)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f284e; padding: 2.5px 8px; border-top: 1.4px solid #0f284e; background: #ffffff; gap: 8px;">
          <span><em>${esc(c.title)}</em> &mdash; ${esc(c.photographer)} (${esc(c.date)})</span>
          <span style="font-weight: 700; color: #334155; white-space: nowrap;">${esc(c.repository)}</span>
        </div>
      </div>

      <div style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="background: #0f284e; color: #ffffff; padding: 2.5px 9px; display: flex; justify-content: space-between; align-items: center;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.45px; color: #ffffff;">
            Paper 3 Modern Depth Study Exam Guide &bull; 52 Marks &bull; 1h 30m
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #cbd5e1; text-transform: uppercase;">
            For Edexcel 1HI0/32
          </span>
        </div>
        <div style="padding: 4px 5px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; background: #f8fafc;">
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.6px solid #0284c7; border-radius: 3px; padding: 4px 5.5px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="background: #0f172a; color: #38bdf8; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 0.5px 4px; border-radius: 2px;">Q1 &bull; 4m</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0369a1;">5m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #0f284e; margin-bottom: 1.5px;">Source Inference</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.18; color: #1e293b;">Two valid deductions from Source backed by exact detail.</div>
          </div>
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.6px solid #0f766e; border-radius: 3px; padding: 4px 5.5px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="background: #0f172a; color: #5eead4; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 0.5px 4px; border-radius: 2px;">Q2 &bull; 12m</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f766e;">18m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #0f284e; margin-bottom: 1.5px;">Explain Why</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.18; color: #1e293b;">3 linked causal paragraphs + own knowledge tied to the question.</div>
          </div>
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.6px solid #2563eb; border-radius: 3px; padding: 4px 5.5px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="background: #0f172a; color: #60a5fa; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 0.5px 4px; border-radius: 2px;">Q3(a) &bull; 8m</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #1d4ed8;">15m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #0f284e; margin-bottom: 1.5px;">Source Utility</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.18; color: #1e293b;">Judge Sources B &amp; C on content, provenance &amp; own knowledge.</div>
          </div>
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.6px solid #b91c1c; border-radius: 3px; padding: 4px 5.5px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="background: #0f172a; color: #fca5a5; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 0.5px 4px; border-radius: 2px;">3(b–d) &bull; 28m</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #b91c1c;">52m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #0f284e; margin-bottom: 1.5px;">Interpretations</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.18; color: #1e293b;">Difference (4m), reason why (4m) &amp; verdict essay (16m+4 SPaG).</div>
          </div>
        </div>
      </div>

      <div data-cover-checklist-box style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
          <thead>
            <tr style="border-bottom: 1.4px solid #0f284e; background: #0f284e; color: #ffffff;">
              <th style="padding: 3px 8px; text-align: left; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; border-right: 1px solid rgba(255,255,255,0.25);">
                ${esc(specBox.title || `Pearson Edexcel 1HI0/32 • Key Topic ${ktNum} Specification Checklist`)}
              </th>
              <th style="padding: 3px 2px; width: 46px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 3px 2px; width: 46px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>
            ${specRowsHtml}
          </tbody>
        </table>
      </div>

      ${renderClassicFooter(1, footerText, 12)}
    </div>
  </div>`;
}

function renderTimelineSpread(ktId, ktNum, footers, imgMap) {
  const spineCfg = MAOS_CHINA_SPINE_CANVAS[ktId];
  const atlasInfo = ATLAS_BY_KT[ktId];
  const atlasUri = atlasInfo && imgMap[atlasInfo.svgPath] ? imgMap[atlasInfo.svgPath] : '';

  const renderPart = (pageNum, isFirst) => {
    const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
    const nodes = isFirst ? spineCfg.spineLeft : spineCfg.spineRight;
    const range = isFirst ? spineCfg.part1Range : spineCfg.part2Range;
    const heading = isFirst ? spineCfg.part1Heading : spineCfg.part2Heading;
    const cue = isFirst ? spineCfg.part1Cue : spineCfg.part2Cue;

    const nodesHtml = nodes
      .map(
        (n) => `
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 4px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 7px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.14;">
              &#9666; ${n.leftCue}
            </div>
            <div style="background: #000000; color: #ffffff; padding: 4px 10px; border-radius: 18px; font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; box-shadow: 0 0 0 4px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1px 5.5px; border-radius: 10px; font-size: 6.7pt; font-weight: 900;">${n.date}</span>
              <span>${n.title}</span>
              <span style="font-size: 6.4pt; font-weight: 700; color: #ffffff;">(${n.kt})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.14;">
              ${n.rightCue} &#9656;
            </div>
          </div>
        </div>`,
      )
      .join('\n');

    const atlasBoxHtml = !isFirst && atlasUri
      ? `
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3px 5px; background: #ffffff; margin: 2px 0 3px 0; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 2px;">
          ${esc(atlasInfo.caption)}
        </div>
        <div style="text-align: center; background: #ffffff;">
          <img src="${atlasUri}" alt="${esc(atlasInfo.caption)}" style="max-height: 54mm; max-width: 100%; width: auto; height: auto; object-fit: contain; filter: grayscale(100%) contrast(1.08); display: block; margin: 0 auto;" />
        </div>
      </div>`
      : '';

    return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="position: relative; display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            REVISION TIMELINE &bull; ${range}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            KEY TOPIC ${ktNum} &bull; SPECIFICATION SPINE (PART ${isFirst ? '1' : '2'})
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.2pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          ${heading}
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.1pt; color: #000000; line-height: 1.22;">
          <strong>CONSOLIDATION MIND-MAP CANVAS:</strong> Annotate causes, individuals, and turning points off each milestone (${cue}).
        </div>
      </div>

      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 3px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${nodesHtml}
      </div>

      ${atlasBoxHtml}

      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #000000; padding-top: 2px; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; flex-shrink: 0; margin-bottom: 1px;">
        <span>&#9666; Causes &amp; triggers left</span>
        <span>${isFirst ? spineCfg.part1Continue : `Key Topic ${ktNum} Specification Spine Complete &rarr;`}</span>
      </div>

      ${renderClassicFooter(pageNum, footers[pageNum - 1], 12)}
    </div>
  </div>`;
  };

  return renderPart(2, true) + renderPart(3, false);
}

function renderEnquirySpinePage(cfg, lessonData, ktNum, pageNum, footerText) {
  const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
  const lessonId = cfg.rawLessonId;
  const isWorkedPage4 = ktNum === 1 && pageNum === 4;
  const rawStages = lessonData.workbook_stages || cfg.stages || [];
  const startPage = pageNum;
  const endPage = pageNum + 1;
  const subTitle = (lessonData.title || cfg.title || '')
    .replace(/^(?:KT|Key Topic)\s*\d+(?:\.\d+)?\s*:?\s*/i, '')
    .trim();

  const marginMm = 26;
  const roadmapRowsHtml = rawStages
    .map((st, sIdx) => {
      const stepNum = st.step || sIdx + 1;
      const stageDate = st.date || st.dates || '';
      const qText = (st.questionHeading || st.question || st.heading || '').replace(/^\[[\d\.]+\]\s*/, '').trim();
      return `
            <div style="display: flex; align-items: baseline; gap: 7px; font-family: 'Inter', sans-serif; font-size: 9.0pt; line-height: 1.26; border-bottom: ${sIdx < rawStages.length - 1 ? '0.65px dotted #71717a' : 'none'}; padding-bottom: ${sIdx < rawStages.length - 1 ? '2.5px' : '0'};">
              <span style="font-weight: 900; font-size: 8.7pt; min-width: 22px; color: #000000;">Q${stepNum}.</span>
              <span style="font-weight: 800; font-size: 8.2pt; min-width: 82px; color: #000000; white-space: nowrap;">${esc(stageDate)}</span>
              <span style="font-weight: 700; color: #000000; flex: 1;">${esc(qText)}</span>
            </div>`;
    })
    .join('\n');

  const workedAttr = isWorkedPage4
    ? `data-worked-cue="Q1 &bull; 1945–47" data-worked-margin="${marginMm}" data-worked-note="[MODELLED Q1 NOTE] CCP land reform won peasant backing &rarr; 5m helpers fuelled Huaihai victory"`
    : '';

  const vocabTerms = getShuffledVocab10(cfg);
  const vocabItemsHtml = vocabTerms
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 5px; font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 700; color: #000000; line-height: 1.24;">
          <span style="display: inline-block; width: 11px; height: 11px; border: 1.25px solid #000000; border-radius: 1.2px; flex-shrink: 0; background: #ffffff;"></span>
          <span>${esc(term)}</span>
        </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2.5px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 6.5px; border-radius: 2px;">
              KT ${ktNum}.${cfg.lessonNum} &bull; Start Here
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              Edexcel GCSE (1HI0/32) &bull; Paper 3 &bull; pp. ${startPage}&ndash;${endPage}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 13.0pt; color: #000000; margin: 0 0 2.5px 0; font-weight: 900; line-height: 1.15;">
            ${esc(lessonData.enquiry || lessonData.enquiry_question || cfg.enquiryQuestion)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 600; color: #000000; line-height: 1.18;">
            ${esc(subTitle)}
          </div>
        </div>
        <div style="flex-shrink: 0;">
          ${renderVersoLessonQr({
            unitId: 'maos_china',
            lessonId,
            label: 'LESSON<br>AUDIO',
            sizeMm: 14.0,
          })}
        </div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 2px; padding: 4px 8px; margin-bottom: 5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2.5px; border-bottom: 1.0px solid #000000; padding-bottom: 1.5px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.0pt; text-transform: uppercase; letter-spacing: 0.3px;">Lesson Roadmap &bull; Five Questions to Answer in Order</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-style: italic;">Write Q1&ndash;Q5 shorthand below</span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 2px;">
          ${roadmapRowsHtml}
        </div>
      </div>

      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; position: relative; border-top: 1.4px solid #000000;">
        <div style="display: flex; border-bottom: 1.0px solid #000000; padding: 2px 0; font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; flex-shrink: 0;">
          <span style="width: ${marginMm}mm; flex-shrink: 0; border-right: 1.1px solid #000000; padding-right: 4px;">Q &bull; Date</span>
          <span style="flex: 1; padding-left: 7px;">Shorthand Lesson Notes (Key Facts, Laws, Dates &amp; Causal Links)</span>
        </div>
        <div style="position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column;">
          <div style="position: absolute; left: ${marginMm}mm; top: 0; bottom: 0; width: 1.1px; background: #000000; pointer-events: none; z-index: 2;"></div>
          <div data-auto-lines data-line-height="8.5" ${workedAttr} style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
        </div>
      </div>

      <div style="border-top: 1.6px solid #000000; padding-top: 4px; margin-top: 3px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.9pt; text-transform: uppercase; letter-spacing: 0.3px;">Key Terms Check (Tick When Used in Your Notes &amp; Exam Practice)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-style: italic;">10 core terms</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 3px 10px;">
          ${vocabItemsHtml}
        </div>
      </div>

      ${renderClassicFooter(pageNum, footerText, 12)}
    </div>
  </div>`;
}

function renderMaosChinaBackCover(ktId, ktMeta, cfgs, footerText) {
  const ktNum = ktMeta.keyTopicNum;
  const c = COVER_DETAILS[ktId];
  return renderGcseEditorialBackCover({
    unitId: 'maos_china',
    examCode: 'Edexcel GCSE (1HI0/32)',
    keyTopicNum: ktNum,
    title: ktMeta.title,
    dateRange: ktMeta.dateRange,
    unitLabel: "Mao's China, 1945–76",
    examGuideKey: 'edexcel_p3',
    lessons: (cfgs || []).map((cfg, idx) => ({
      ...cfg,
      id: cfg.rawLessonId,
      code: `KT${ktNum}.${cfg.lessonNum}`,
      enquiryQuestion: (LESSON_MAP[cfg.rawLessonId] && LESSON_MAP[cfg.rawLessonId].enquiry) || cfg.enquiryQuestion || '',
      startPage: 4 + idx * 2,
      endPage: 5 + idx * 2,
    })),
    anchorDates: (c && c.anchorDates) || [],
    totalPages: 12,
    footerHtml: renderClassicFooter(12, footerText, 12),
  });
}

function buildMaosChinaKeyTopicWorkbook(ktId, imgMap = {}) {
  const ktMeta = MAOS_CHINA_KEY_TOPICS_METADATA[ktId];
  if (!ktMeta) throw new Error(`Unknown Key Topic ID: ${ktId}`);
  const totalPages = 12;
  const footers = MAOS_CHINA_FOOTERS[ktId];
  const ktNum = ktMeta.keyTopicNum;
  const enquiryConfigs = MAOS_CHINA_ENQUIRY_CONFIGS[ktId] || [];

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Key Topic ${ktNum}: ${esc(ktMeta.title)} — Pupil Workbook (12-Page Skills Edition, 1HI0/32)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700;1,800&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
  ${MC_EXTRA_STYLE}
</head>
<body>
`;

  html += renderMaosChinaFrontCover(ktId, ktMeta, footers[0], imgMap);
  html += renderTimelineSpread(ktId, ktNum, footers, imgMap);

  enquiryConfigs.forEach((cfg, idx) => {
    const spinePageNum = 4 + idx * 2;
    const labPageNum = spinePageNum + 1;
    const lessonId = cfg.rawLessonId;
    const lessonData = LESSON_MAP[lessonId];
    if (!lessonData) throw new Error(`Missing lesson data for ${lessonId}`);
    const cfgWithRealId = { ...cfg, id: lessonId };
    html += renderEnquirySpinePage(cfgWithRealId, lessonData, ktNum, spinePageNum, footers[spinePageNum - 1]);
    html += renderPaper3V3SkillLabRecto({
      unitId: 'maos_china',
      hubBase: HUB_BASE,
      cfg: cfgWithRealId,
      lessonData,
      ktNum,
      pageNum: labPageNum,
      footerText: footers[labPageNum - 1],
      imgMap,
      lab: MAOS_CHINA_V3_LAB_CONFIGS[lessonId],
      totalPages,
      renderFooter: renderClassicFooter,
    });
  });

  html += renderMaosChinaBackCover(ktId, ktMeta, enquiryConfigs, footers[totalPages - 1]);

  html += `
  <script>
    ${getAutoFillWritingLinesScript()}
    ${getCoverAutoFitScript()}
    ${getGcseBackCoverCustomizerScript()}
    function runWorkbookLayoutPass() {
      autoFitCoverTypography();
      autoFillWritingLines();
    }
    window.addEventListener('DOMContentLoaded', runWorkbookLayoutPass);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(runWorkbookLayoutPass);
    if (document.readyState !== 'loading') runWorkbookLayoutPass();
  </script>
</body>
</html>`;

  return html;
}

async function compileAll() {
  const args = process.argv.slice(2);
  const allKts = ['KT1', 'KT2', 'KT3', 'KT4'];
  const requested = args.filter((a) => allKts.includes(a.toUpperCase())).map((a) => a.toUpperCase());
  const targets = requested.length > 0 ? requested : allKts;

  console.log(`🚀 Compiling ${targets.join(', ')} v3 12p workbooks for Mao’s China (1HI0/32)...`);
  const imgMap = await buildCompressedImageMap(collectRequiredImages(targets));
  console.log(`🖼️  Embedded ${Object.keys(imgMap).length} compressed archival assets & Natural Earth SVG atlases.`);

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--allow-file-access-from-files', '--no-sandbox', '--disable-setuid-sandbox'],
  });

  const compiledPdfs = [];
  const combinedBodyChunks = [];

  try {
    for (const kt of targets) {
      const html = buildMaosChinaKeyTopicWorkbook(kt, imgMap);
      const pubHtml = path.join(ROOT, 'public', 'units', 'maos_china', `pupil_workbook_${kt}.html`);
      const unitHtml = path.join(ROOT, 'units', 'maos_china', `pupil_workbook_${kt}.html`);
      fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
      fs.mkdirSync(path.dirname(unitHtml), { recursive: true });
      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(unitHtml, html, 'utf8');

      const bodyInner = ((html.match(/<body>([\s\S]*?)<script>/) || [])[1] || '').replace(
        /id="page-(\d+)"/g,
        `id="${kt}-page-$1"`,
      );
      combinedBodyChunks.push(bodyInner);

      const page = await browser.newPage();
      await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluateHandle('document.fonts.ready');
      await page.evaluate(() => {
        if (typeof window.autoFitCoverTypography === 'function') window.autoFitCoverTypography();
        if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
      });

      const checkOverflowsScript = path.join(ROOT, 'scripts', 'check_overflows.cjs');
      execSync(`node "${checkOverflowsScript}" "${pubHtml}" --strict`, { stdio: 'inherit' });

      const pdfPath = path.join(ROOT, 'public', 'pdfs', `maos_china_pupil_workbook_${kt}.pdf`);
      fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
      const pdfBuf = await page.pdf({
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });
      const tmpPdf = pdfPath + '.tmp';
      fs.writeFileSync(tmpPdf, pdfBuf);
      try { fs.unlinkSync(pdfPath); } catch {}
      fs.renameSync(tmpPdf, pdfPath);
      await page.close();

      fs.copyFileSync(pdfPath, path.join(ROOT, 'public', 'units', 'maos_china', `workbook_${kt}.pdf`));

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== 12) {
        throw new Error(`Skia page count mismatch for ${kt}: expected 12, got ${parsed.numpages}`);
      }
      const mb = fs.statSync(pdfPath).size / (1024 * 1024);
      if (mb >= 24) throw new Error(`${kt} PDF exceeded 24 MiB threshold (${mb.toFixed(2)} MiB)`);
      console.log(`✅ Compiled Mao’s China ${kt}: exact ${parsed.numpages}/12 pages (${mb.toFixed(2)} MiB)`);
      compiledPdfs.push(pdfPath);
    }

    if (targets.length === 4) {
      const masterHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Mao’s China, 1945–76 — Complete 48-Page Pupil Workbook (KT1–KT4 • 1HI0/32)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700;1,800&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
  ${MC_EXTRA_STYLE}
</head>
<body>
${combinedBodyChunks.join('\n')}
  <script>
    ${getAutoFillWritingLinesScript()}
    ${getCoverAutoFitScript()}
    ${getGcseBackCoverCustomizerScript()}
    function runWorkbookLayoutPass() {
      autoFitCoverTypography();
      autoFillWritingLines();
    }
    window.addEventListener('DOMContentLoaded', runWorkbookLayoutPass);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(runWorkbookLayoutPass);
    if (document.readyState !== 'loading') runWorkbookLayoutPass();
  </script>
</body>
</html>`;

      fs.writeFileSync(path.join(ROOT, 'public', 'units', 'maos_china', 'pupil_workbook.html'), masterHtml, 'utf8');
      fs.writeFileSync(path.join(ROOT, 'units', 'maos_china', 'pupil_workbook.html'), masterHtml, 'utf8');

      const mergedDoc = await PDFDocument.create();
      for (const pdfPath of compiledPdfs) {
        const subDoc = await PDFDocument.load(fs.readFileSync(pdfPath));
        const copied = await mergedDoc.copyPages(subDoc, subDoc.getPageIndices());
        copied.forEach((p) => mergedDoc.addPage(p));
      }
      const masterPdfBytes = await mergedDoc.save({ useObjectStreams: true });
      const masterPdfPath = path.join(ROOT, 'public', 'pdfs', 'maos_china_pupil_workbook_MASTER.pdf');
      const canonicalPdf = path.join(ROOT, 'public', 'pdfs', 'maos_china_pupil_workbook.pdf');
      for (const dest of [masterPdfPath, canonicalPdf]) {
        const tmp = dest + '.tmp';
        fs.writeFileSync(tmp, masterPdfBytes);
        try { fs.unlinkSync(dest); } catch {}
        fs.renameSync(tmp, dest);
      }

      const masterParsed = await pdfParse(fs.readFileSync(masterPdfPath));
      if (masterParsed.numpages !== 48) {
        throw new Error(`MASTER PDF page count mismatch: expected 48, got ${masterParsed.numpages}`);
      }
      const masterMb = fs.statSync(masterPdfPath).size / (1024 * 1024);
      if (masterMb >= 18) throw new Error(`MASTER PDF exceeded 18 MiB threshold (${masterMb.toFixed(2)} MiB)`);
      console.log(`✅ Compiled Mao’s China MASTER Workbook: ${masterParsed.numpages}/48 pages (${masterMb.toFixed(2)} MiB)`);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  compileAll().catch((err) => {
    console.error('❌ Mao’s China workbook compile failed:', err);
    process.exit(1);
  });
}

module.exports = {
  COVER_DETAILS,
  MAOS_CHINA_SPINE_CANVAS,
  MAOS_CHINA_V3_LAB_CONFIGS,
  renderMaosChinaBackCover,
  buildMaosChinaKeyTopicWorkbook,
};
