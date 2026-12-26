/**
 * scripts/render_maos_china_28page_master_textbook.cjs
 *
 * UNIFIED 28-PAGE PURE NARRATIVE CLASSROOM TEXTBOOK COMPILER
 * Option 32: Mao's China, 1945–76 (Pearson Edexcel GCSE 9–1 / 1HI0/32)
 *
 * Conforms strictly to the GCSE 28-Page Master Classroom Textbook Publishing Standard:
 * - Exactly 28 pages (7 folded A3 sheets, saddle-stitch), 0 blank pages, 0px overflow.
 * - Page 1: Master Front Cover (80mm x 68mm hero plate, archival caption, 2-paragraph overview, 2x6 12-Enquiry Directory)
 * - Page 2: Inside Front Cover Course Specification & Disciplinary Directory (KT1–KT4, Spreads 1–12 covering all 16 lessons)
 * - Page 3: Master Chronological Milestone Spine (18 defining causal turning points — Strictly Zero Maps Standard)
 * - Pages 4–27: 12 Double-Page Pure Narrative Spreads (>= 11.5pt Lora serif, 0 [1.1] in-prose pills, 0 primary source/vocab boxes)
 * - Page 28: Master 60-Question Knowledge Retrieval Quiz (6 topic cards x 10 questions, zero answers printed)
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');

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
  const cand = path.join(ROOT_DIR, 'public', cleanPath);
  if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
    const ext = path.extname(cand).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
    return 'data:' + mime + ';base64,' + fs.readFileSync(cand).toString('base64');
  }
  return relativePath;
}

function cleanProse(text) {
  if (!text) return '';
  return String(text)
    .replace(/<span\s+class=["'](?:para-ref|para-pill|archival-meta-tag)["']>[^<]*<\/span>\s*/gi, '')
    .replace(/\[\d+\.\d+[A-Z]?\]\s*/g, '')
    .replace(/\[Key Individual:\s*([^\]]+)\]/gi, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function formatMarkdown(text) {
  if (!text) return '';
  return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>');
}

function extractParagraphs(rawHtml) {
  if (!rawHtml) return [];
  return String(rawHtml)
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>\s*<br\s*\/?>/gi, '\n\n')
    .replace(/<\/?p[^>]*>/gi, '')
    .split(/\n\s*\n|\n/)
    .map((p) => cleanProse(p))
    .filter((p) => p.length > 0);
}

function loadMaosChinaData() {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'maos_china.json'), 'utf8'));
}

const MILESTONE_SPINE = [
  { date: '1945–1949', title: 'Civil War Collapse & Huaihai Encirclement', desc: 'Guomindang corruption, runaway paper hyperinflation, and forced conscripts surrendering near Xuzhou allow PLA forces to cross the Yangtze.' },
  { date: '1 Oct 1949', title: 'Proclamation of the People’s Republic of China', desc: 'Mao Zedong proclaims the PRC atop Tiananmen; Common Programme and People’s Democratic Dictatorship place Beijing firmly under CCP authority.' },
  { date: 'Jun 1950', title: 'Agrarian Reform Law & Marriage Law Passed', desc: 'Speak Bitterness village rallies divide 40% of farmland among 300 million peasants while the Marriage Law outlaws arranged matches and concubinage.' },
  { date: 'Oct 1950–53', title: 'Tibet Annexation & Korean War Intervention', desc: 'PLA forces enter Tibet and fight US-led UN armies across the Yalu River, cementing patriotic unity while intensifying internal security.' },
  { date: '1951–1952', title: 'Suppression of Counter-Revolutionaries, Three-Antis & Five-Antis', desc: 'Mass denunciations, public executions, and Laogai labour camps crush urban business independence, bribery, and former Nationalist officials.' },
  { date: '1953–1957', title: 'First Five-Year Plan & Enforced Collectivisation', desc: 'Backed by $300m Soviet loans, heavy industry quadruples steel while Mao pushes 95% of villagers into Higher-Stage collectives by late 1956.' },
  { date: '1957', title: 'Hundred Flowers Campaign & Anti-Rightist Backlash', desc: 'Brief free criticism explodes into attacks on CCP monopoly; Mao reverses course, labelling over 500,000 intellectuals as Rightists.' },
  { date: 'May–Aug 1958', title: 'Great Leap Forward: Communes & Backyard Steel', desc: 'Rural cooperatives merge into 26,000 giant People’s Communes; 600,000 furnaces melt domestic tools alongside Lysenkoite farming and Four Pests.' },
  { date: 'Jul 1959–1962', title: 'Lushan Purge of Peng Dehuai & Great Famine', desc: 'Defence Minister Peng Dehuai’s warning triggers ideological defiance; requisitioned false harvest quotas kill tens of millions across rural China.' },
  { date: '1961–1965', title: 'Liu Shaoqi & Deng Xiaoping Pragmatic Recovery', desc: 'Communal mess halls close and private garden plots reopen to revive grain harvests, leaving Mao convinced Party pragmatists are retreating.' },
  { date: 'May–Aug 1966', title: 'May Sixteenth Circular & Birth of the Red Guards', desc: 'Jiang Qing’s radical group bypasses the Politburo while Mao’s Yangtze swim and Tiananmen rallies urge students to smash the Four Olds.' },
  { date: '1966–1967', title: 'Red August Terror, Shanghai January Storm & Anarchy', desc: 'Teachers and writers like Lao She suffer struggle sessions; rival Red Guard factions seize PLA machine guns across Wuhan and Chongqing.' },
  { date: '1968–1969', title: 'PLA Crackdown, Youth Rustication & Liu’s Death', desc: 'Army control ends factional fighting, seventeen million city youths go Up to the Mountains, and purged President Liu Shaoqi dies secretly.' },
  { date: 'Sep 1971–1972', title: 'Lin Biao’s Mongolia Crash & Nixon’s Beijing Visit', desc: 'Mao’s named successor dies fleeing after an alleged coup plot, clearing Premier Zhou Enlai to welcome US President Nixon in 1972.' },
  { date: 'Apr–Oct 1976', title: 'Qingming Protests, Mao’s Death & Gang of Four Arrest', desc: 'Mourning Zhou Enlai sparks Tiananmen protests; Mao dies on 9 September and Hua Guofeng arrests Jiang Qing’s Gang of Four one month later.' },
  { date: '1950–1976', title: 'Mass Literacy, Pinyin & Barefoot Doctors Revolution', desc: 'Despite university closures in 1966, simplified characters lift reading while 1.5 million Barefoot Doctors double Chinese life expectancy.' },
  { date: '1949–1976', title: 'Double Burden & Women’s Changing Roles', desc: 'State textile brigades like Hao Jianxiu’s enter paid factories, yet village patriarchy lingers and top Politburo power stays overwhelmingly male.' },
  { date: '1966–1976', title: 'Little Red Book, Model Operas & Underground Faith', desc: 'Jiang Qing restricts arts to Eight Model Operas while Confucian shrines, churches, mosques, and Tibetan monasteries endure harsh suppression.' },
];

const ENQUIRY_EDITORIAL = [
  // KT1: Lessons 0,1,2,3 -> Spreads 1, 2, 3
  {
    num: 1,
    ktCode: 'KT 1.1–1.2',
    ktGroup: 'KEY TOPIC 1 (1945–57)',
    title: 'Civil War Victory & Founding the People’s Republic (1945–51)',
    shortTitle: 'Civil War & Founding PRC',
    enquiryQuestion: 'How did the CCP win the Civil War and secure power by 1951?',
    versoSubtitle: 'Part I: Chongqing Collapse, Huaihai Campaign & Urban Hyperinflation',
    rectoSubtitle: 'Part II: Tiananmen Proclamation, Common Programme & Tibet (1949–51)',
    rectoAnchor: 'Disciplined PLA tactics, land redistribution, and Nationalist economic collapse enabled Beijing to proclaim the PRC in 1949 and impose single-party authority nationwide.',
    lessonSourceA: 0,
    lessonSourceB: 1,
    isPaired: true,
    versoBlockIndices: [0, 2, 3],
    rectoBlockIndices: [0, 2, 3],
    densityClass: 'spread-density-dense',
  },
  {
    num: 2,
    ktCode: 'KT 1.3',
    ktGroup: 'KEY TOPIC 1 (1945–57)',
    title: 'Korean War, Mass Campaigns & Early Terror (1950–54)',
    shortTitle: 'Korean War & Mass Purges',
    enquiryQuestion: 'How did the Korean War and mass purges consolidate rule by 1954?',
    versoSubtitle: 'Part I: Yalu Intervention, Domestic Mobilisation & Suppression Campaign',
    rectoSubtitle: 'Part II: Three-Antis, Five-Antis, Laogai Camps & 1954 Constitution',
    rectoAnchor: 'Fighting US forces in Korea silenced internal dissent while the Three-Antis, Five-Antis, and Laogai terror crushed capitalists, corrupt officials, and political rivals.',
    lessonSourceA: 2,
    lessonSourceB: 2,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },
  {
    num: 3,
    ktCode: 'KT 1.4',
    ktGroup: 'KEY TOPIC 1 (1945–57)',
    title: 'Hundred Flowers Campaign & Anti-Rightist Purge (1956–57)',
    shortTitle: 'Hundred Flowers & Anti-Rightists',
    enquiryQuestion: 'Why did Hundred Flowers turn into the 1957 Anti-Rightist purge?',
    versoSubtitle: 'Part I: Yan’an Thought Reform, Sufan Purge & Hundred Flowers Call',
    rectoSubtitle: 'Part II: Unchecked Wall Posters & The 1957 Anti-Rightist Reversal',
    rectoAnchor: 'Shocked by fierce attacks against single-party rule on university Democracy Walls, Mao labelled over 500,000 intellectuals as Rightists and silenced critics for two decades.',
    lessonSourceA: 3,
    lessonSourceB: 3,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },

  // KT2: Lessons 4,5,6,7 -> Spreads 4, 5, 6
  {
    num: 4,
    ktCode: 'KT 2.1–2.2',
    ktGroup: 'KEY TOPIC 2 (1949–65)',
    title: 'Land Reform, Collectivisation & First Five-Year Plan (1949–57)',
    shortTitle: 'Land Reform & Five-Year Plan',
    enquiryQuestion: 'How did land reform, collectives & Soviet aid reshape China by 1957?',
    versoSubtitle: 'Part I: Speak Bitterness, Mutual Aid & 1955 Enforced Collectives',
    rectoSubtitle: 'Part II: Sino-Soviet Treaty, Anshan Heavy Steel & Urban Migration',
    rectoAnchor: 'Redistributing landlord estates bound peasants to the CCP in 1950 before enforced collectives and $300m Soviet industrial engineering quadrupled China’s steel output.',
    lessonSourceA: 4,
    lessonSourceB: 5,
    isPaired: true,
    versoBlockIndices: [1, 3, 4],
    rectoBlockIndices: [0, 2, 3],
    densityClass: 'spread-density-dense',
  },
  {
    num: 5,
    ktCode: 'KT 2.3',
    ktGroup: 'KEY TOPIC 2 (1949–65)',
    title: 'The Great Leap Forward & People’s Communes (1958–62)',
    shortTitle: 'Great Leap & Communes',
    enquiryQuestion: 'Why did the Great Leap Forward fail across communes and steel?',
    versoSubtitle: 'Part I: Giant People’s Communes, Backyard Steel & Labour Exhaustion',
    rectoSubtitle: 'Part II: Four Pests, Lysenko Errors & Lushan Purge of Peng Dehuai',
    rectoAnchor: 'Diverting farmers into fruitless backyard furnaces, enforcing flawed Lysenko planting, and purging critics like Peng Dehuai turned exaggerated grain targets into disaster.',
    lessonSourceA: 6,
    lessonSourceB: 6,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },
  {
    num: 6,
    ktCode: 'KT 2.4',
    ktGroup: 'KEY TOPIC 2 (1949–65)',
    title: 'The Great Famine & Liu–Deng Pragmatic Recovery (1959–65)',
    shortTitle: 'Famine Crisis & Recovery',
    enquiryQuestion: 'What caused the Great Famine and how did Liu and Deng recover food?',
    versoSubtitle: 'Part I: State Grain Seizures, Xinyang Famine Belt & Khrushchev Split',
    rectoSubtitle: 'Part II: Ending Mess Halls, Private Plots & Mao’s Distrust (1961–65)',
    rectoAnchor: 'Excessive grain requisitions and withdrawn Soviet technicians starved millions until Liu Shaoqi and Deng Xiaoping scrapped commune kitchens and restored private plots.',
    lessonSourceA: 7,
    lessonSourceB: 7,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },

  // KT3: Lessons 8,9,10,11 -> Spreads 7, 8, 9
  {
    num: 7,
    ktCode: 'KT 3.1–3.2',
    ktGroup: 'KEY TOPIC 3 (1966–76)',
    title: 'Launching the Cultural Revolution, Red Guards & Terror (1965–67)',
    shortTitle: 'Cultural Revolution & Red Terror',
    enquiryQuestion: 'Why did Mao unleash Red Guards and how did attacks become Red Terror?',
    versoSubtitle: 'Part I: Anti-Revisionist Fears, Wu Han & May Sixteenth Circular',
    rectoSubtitle: 'Part II: Smashing the Four Olds, Struggle Sessions & January Storm',
    rectoAnchor: 'Fearful of Liu and Deng’s bureaucratic pragmatism, Mao bypassed Party elders by backing eleven million Red Guards and Jiang Qing’s radicals into violent purges.',
    lessonSourceA: 8,
    lessonSourceB: 9,
    isPaired: true,
    versoBlockIndices: [0, 2, 4],
    rectoBlockIndices: [1, 2, 3],
    densityClass: 'spread-density-dense',
  },
  {
    num: 8,
    ktCode: 'KT 3.3',
    ktGroup: 'KEY TOPIC 3 (1966–76)',
    title: 'Downfall of Liu & Deng, Youth Exile & Lin Biao’s Crash (1968–72)',
    shortTitle: 'Youth Exile & Lin Biao Crash',
    enquiryQuestion: 'How did PLA control, youth exile & Lin Biao’s fall reshape politics?',
    versoSubtitle: 'Part I: Purging Liu Shaoqi & Sending 17m Youths Up to the Mountains',
    rectoSubtitle: 'Part II: Armed Restoration, 1971 Mongolia Crash & Nixon’s Visit',
    rectoAnchor: 'Sending troops into cities and exiling educated youth to remote farms quelled anarchy, while Lin Biao’s 1971 demise opened Beijing to US détente under Zhou Enlai.',
    lessonSourceA: 10,
    lessonSourceB: 10,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },
  {
    num: 9,
    ktCode: 'KT 3.4',
    ktGroup: 'KEY TOPIC 3 (1966–76)',
    title: 'Gang of Four, 1976 Succession & Mao’s Legacy (1972–76)',
    shortTitle: 'Gang of Four & 1976 Transition',
    enquiryQuestion: 'Why did the Gang of Four fail to hold power after Mao’s death in 1976?',
    versoSubtitle: 'Part I: Succession Rivalry, Criticise Lin & Recall of Deng Xiaoping',
    rectoSubtitle: 'Part II: April 1976 Tiananmen Protests, Death of Mao & October Arrest',
    rectoAnchor: 'Without Mao’s personal shield, public grief over Zhou Enlai exposed hatred of Jiang Qing’s faction, allowing Hua Guofeng and security forces to arrest the Gang of Four.',
    lessonSourceA: 11,
    lessonSourceB: 11,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },

  // KT4: Lessons 12,13,14,15 -> Spreads 10, 11, 12
  {
    num: 10,
    ktCode: 'KT 4.1–4.2',
    ktGroup: 'KEY TOPIC 4 (1949–76)',
    title: 'Propaganda, Thought Control, Women & Family Change (1949–76)',
    shortTitle: 'Women, Marriage & Cultural Control',
    enquiryQuestion: 'How did CCP rule reshape women’s lives and control culture by 1976?',
    versoSubtitle: 'Part I: Cult of Mao, Little Red Book, Model Operas & Thought Control',
    rectoSubtitle: 'Part II: 1950 Marriage Law, Female Labour & Double Burden Limits',
    rectoAnchor: 'While the Marriage Law ended arranged matches and drew millions of women into paid work, women faced a heavy double burden as Mao’s Cult and Model Operas policed expression.',
    lessonSourceA: 12,
    lessonSourceB: 13,
    isPaired: true,
    versoBlockIndices: [0, 2, 4],
    rectoBlockIndices: [0, 2, 4],
    densityClass: 'spread-density-dense',
  },
  {
    num: 11,
    ktCode: 'KT 4.3',
    ktGroup: 'KEY TOPIC 4 (1949–76)',
    title: 'Education, Literacy Drives & Health Care Transformation (1949–76)',
    shortTitle: 'Literacy & Barefoot Doctors',
    enquiryQuestion: 'How far did literacy drives & Barefoot Doctors improve daily life?',
    versoSubtitle: 'Part I: Pinyin Reform, Mass Literacy & Cultural Revolution Disruption',
    rectoSubtitle: 'Part II: Patriotic Health Campaigns & The Barefoot Doctors System',
    rectoAnchor: 'Simplified Pinyin reading and 1.5 million village Barefoot Doctors slashed infectious disease and doubled life expectancy, even as 1966 school closures scarred universities.',
    lessonSourceA: 14,
    lessonSourceB: 14,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },
  {
    num: 12,
    ktCode: 'KT 4.4',
    ktGroup: 'KEY TOPIC 4 (1949–76)',
    title: 'Attacks on Confucianism, Buddhism, Christianity & Islam (1949–76)',
    shortTitle: 'Religion & Cultural Belief',
    enquiryQuestion: 'How did the CCP suppress Confucianism, Buddhism, churches & Islam?',
    versoSubtitle: 'Part I: State Atheism, Three-Self Churches & Confucian Attacks',
    rectoSubtitle: 'Part II: 1959 Tibet Crackdown, Red Guard Raids & Underground Faith',
    rectoAnchor: 'Viewing churches, Confucian lineage, and monasteries as feudal rivals, Beijing replaced independent worship with state-patrolled patriotism before Cultural Revolution raids shut sanctuaries.',
    lessonSourceA: 15,
    lessonSourceB: 15,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },
];

const QUIZ_CARDS = [
  {
    topic: 'Card 1 · Civil War Victory & Founding PRC (KT1)',
    pageRange: 'pp. 4–5 · Enquiry 1',
    questions: [
      'When did full-scale Civil War resume between Chiang Kai-shek’s Guomindang and Mao’s CCP?',
      'Which Communist commander isolated Nationalist cities in Manchuria by November 1948?',
      'How many peasant cart-pushers supported the decisive Huaihai Campaign of 1948–49?',
      'What economic crisis ruined urban savers and workers inside Nationalist-held cities in 1948?',
      'Which great river did one million PLA soldiers cross in April 1949 to capture Nanjing and Shanghai?',
      'Where did Chiang Kai-shek retreat with China’s gold reserves and two million followers?',
      'On what exact date did Mao proclaim the People’s Republic of China atop Tiananmen?',
      'What temporary constitutional document did the CPPCC adopt in September 1949?',
      'Which three branches of government formed the new PRC administrative structure?',
      'Under Mao’s Eight Points for Attention, how were PLA troops ordered to treat civilians?',
    ],
  },
  {
    topic: 'Card 2 · Korean War, Purges & Hundred Flowers (KT1)',
    pageRange: 'pp. 6–9 · Enquiries 2–3',
    questions: [
      'Which autonomous Himalayan region did PLA forces enter in October 1950?',
      'Why did Chinese Volunteer troops cross the Yalu River into Korea in October 1950?',
      'What name was given to the rural and urban execution sweeps against suspected spies in 1950–51?',
      'Which 1951–52 purge targeted waste, corruption, and bureaucracy inside CCP government offices?',
      'Which 1952 campaign attacked private factory owners and merchants for bribery and tax evasion?',
      'What vast forced-labour camp system imprisoned political suspects for "reform through labour"?',
      'Which two senior regional leaders were purged in 1954 for allegedly building independent bases?',
      'What joyful invitation did Mao launch in May 1957 urging intellectuals to criticise Party bureaucracy?',
      'Roughly how many outspoken intellectuals and critics were condemned as Rightists from June 1957?',
      'Which Peking University poet was later imprisoned and executed for opposing the 1957 purge?',
    ],
  },
  {
    topic: 'Card 3 · Land Reform, Collectives & 5-Year Plan (KT2)',
    pageRange: 'pp. 10–11 · Enquiry 4',
    questions: [
      'Before 1949, roughly what percentage of China’s farmland did fewer than 10% of families own?',
      'What June 1950 law stripped landlord fields for redistribution across rural China?',
      'What were the tense village meetings where poor peasants publicly denounced landlords called?',
      'How many families pooled tools and oxen inside an early 1951 Mutual Aid Team?',
      'By late 1956, what percentage of rural households worked inside Higher-Stage collectives?',
      'What treaty of February 1950 brought $300 million in Soviet loans and 10,000 engineers?',
      'Which Manchurian city grew into China’s flagship integrated steel complex in the First Five-Year Plan?',
      'Why did Mao reject slow Soviet central planning after seeing China’s 1956 economic results?',
      'Which 1950 law granted women freedom to choose marriage partners and seek equal divorce?',
      'What was the name of the Qingdao textile model worker celebrated nationwide in 1951?',
    ],
  },
  {
    topic: 'Card 4 · Great Leap Forward, Famine & Recovery (KT2)',
    pageRange: 'pp. 12–15 · Enquiries 5–6',
    questions: [
      'How many giant People’s Communes replaced 750,000 cooperatives across China in 1958?',
      'What useless metal did 600,000 rural backyard furnaces produce by melting farm tools and woks?',
      'Name the four targets of the 1958 "Four Pests" eradication campaign that triggered locust plagues.',
      'Which discredited Soviet agronomist inspired disastrous close-planting and deep-ploughing in China?',
      'Which Defence Minister bravely warned Mao about commune starvation at the 1959 Lushan Plenum?',
      'Why did local cadres report inflated harvest tonnage figures to Beijing in 1958–60?',
      'How did Soviet leader Nikita Khrushchev worsen China’s crisis in summer 1960?',
      'Which Henan prefecture suffered catastrophic starvation during the Great Famine of 1959–61?',
      'Which two senior pragmatists took charge of recovery policies between 1961 and 1965?',
      'What rural incentive did Liu Shaoqi and Deng Xiaoping restore to revive peasant food harvests?',
    ],
  },
  {
    topic: 'Card 5 · Cultural Revolution, Red Guards & 1976 (KT3)',
    pageRange: 'pp. 16–21 · Enquiries 7–9',
    questions: [
      'Which historical play by Beijing vice-mayor Wu Han sparked radical attacks in November 1965?',
      'What radical committee replaced regular Politburo authority after the May Sixteenth Circular?',
      'What symbolic physical stunt did the 72-year-old Mao stage in July 1966?',
      'Name the "Four Olds" targeted for destruction by teenage Red Guards in August 1966.',
      'Who led the radical faction and later guided the Cultural Revolution’s Eight Model Operas?',
      'Which celebrated Beijing novelist drowned himself in August 1966 after brutal beatings?',
      'What January 1967 radical takeover in Shanghai inspired seizures of provincial CCP committees?',
      'Roughly how many city teenagers were sent "Up to the Mountains and Down to the Villages" (1968–76)?',
      'Which named successor to Mao died in a mysterious plane crash over Mongolia in September 1971?',
      'Who arrested Jiang Qing and the Gang of Four one month after Mao’s death in October 1976?',
    ],
  },
  {
    topic: 'Card 6 · Propaganda, Education, Health & Faith (KT4)',
    pageRange: 'pp. 22–27 · Enquiries 10–12',
    questions: [
      'What small crimson pocket volume compiled by Lin Biao became mandatory reading across China?',
      'How was women’s ongoing exhaustion from factory shifts plus unshared housework described?',
      'Why did female representation inside China’s top CCP Politburo stay tiny through 1976?',
      'What Romanised phonetic spelling system helped simplify Chinese reading lessons in the 1950s?',
      'Why were university entrance exams suspended between 1966 and 1976 ("Lost Generation")?',
      'What medical movement triggered by Mao’s June 1965 Directive trained 1.5 million village paramedics?',
      'Roughly how much did Chinese life expectancy increase between 1949 and 1976?',
      'What state-monitored Protestant association forced Chinese Christians to cut foreign ties?',
      'Which Tibetan uprising of March 1959 led to widespread suppression of Buddhist monasteries?',
      'How did the Gang of Four use the 1973 "Criticise Lin, Criticise Confucius" campaign politically?',
    ],
  },
];

function generateInsideFrontCover() {
  const specData = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'paper3_32_maos_china.json'), 'utf8'),
  );
  const spreadMap = {
    KT1: ['Spreads 1–3 · pp. 4–9 (L1.1–L1.4)'],
    KT2: ['Spreads 4–6 · pp. 10–15 (L2.1–L2.4)'],
    KT3: ['Spreads 7–9 · pp. 16–21 (L3.1–L3.4)'],
    KT4: ['Spreads 10–12 · pp. 22–27 (L4.1–L4.4)'],
  };

  return (specData.key_topics || specData.sections || [])
    .map((kt, ktIdx) => {
      const ktCode = `KT${ktIdx + 1}`;
      const rowsHtml = (kt.topics || kt.subtopics || [])
        .map((t, tIdx) => {
          const ptsText = (t.points || t.clauses || []).join(' • ');
          const spreadRef =
            ktIdx === 0 && tIdx <= 1
              ? 'Spread 1 · pp. 4–5'
              : ktIdx === 0
                ? `Spread ${tIdx} · pp. ${tIdx * 2 + 2}–${tIdx * 2 + 3}`
                : ktIdx === 1 && tIdx <= 1
                  ? 'Spread 4 · pp. 10–11'
                  : ktIdx === 1
                    ? `Spread ${tIdx + 3} · pp. ${(tIdx + 3) * 2 + 2}–${(tIdx + 3) * 2 + 3}`
                    : ktIdx === 2 && tIdx <= 1
                      ? 'Spread 7 · pp. 16–17'
                      : ktIdx === 2
                        ? `Spread ${tIdx + 6} · pp. ${(tIdx + 6) * 2 + 2}–${(tIdx + 6) * 2 + 3}`
                        : tIdx <= 1
                          ? 'Spread 10 · pp. 22–23'
                          : `Spread ${tIdx + 9} · pp. ${(tIdx + 9) * 2 + 2}–${(tIdx + 9) * 2 + 3}`;
          return `
            <div class="inside-spec-row">
              <div class="isr-header">
                <div class="isr-left">
                  <span class="isr-code">${ktCode}.${tIdx + 1}</span>
                  <span class="isr-question">${esc(t.title)}</span>
                </div>
                <span class="isr-pages">${spreadRef}</span>
              </div>
              <p class="isr-blurb">${esc(ptsText)}</p>
            </div>`;
        })
        .join('');

      return `
        <div class="inside-kt-group">
          <div class="inside-kt-header">
            <span class="ikt-badge">KEY TOPIC ${ktIdx + 1}</span>
            <span class="ikt-title">${esc(kt.title)}</span>
            <span style="margin-left:auto; font-family:var(--font-sans); font-size:6.2pt; font-weight:700; color:#475569;">${spreadMap[ktCode][0]}</span>
          </div>
          <div class="inside-kt-rows">${rowsHtml}</div>
        </div>`;
    })
    .join('');
}

function buildMaosChinaTextbookHtml() {
  const unitData = loadMaosChinaData();
  const coverImgData = getBase64Image('/images/maos_china/cover_unit_maos_china.jpg');
  const insideCoverHtml = generateInsideFrontCover();

  const coverTocHtml = ENQUIRY_EDITORIAL.map((ed, idx) => {
    const pStart = idx * 2 + 4;
    return `
      <div class="rsu-cov-enq-card" style="min-width: 0; overflow: hidden; background: rgba(255,255,255,0.96); color: #0f172a; border-radius: 3px; border-left: 3px solid #991b1b; padding: 2.8px 6px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 4px; min-width: 0;">
          <span class="rsu-cov-enq-title" style="font-family: 'Playfair Display', Georgia, serif; font-size: 7.5pt; font-weight: 800; color: #0f284e; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            ${String(idx + 1).padStart(2, '0')}. ${esc(ed.shortTitle)}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #991b1b; white-space: nowrap;">pp. ${pStart}–${pStart + 1}</span>
        </div>
        <div class="rsu-cov-enq-q" style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #334155; line-height: 1.18;">
          ${esc(ed.enquiryQuestion)}
        </div>
      </div>`;
  }).join('');

  const milestoneItemsHtml = MILESTONE_SPINE.map(
    (m) => `
      <div class="spine-item">
        <div class="spine-date-badge">${esc(m.date)}</div>
        <div class="spine-dot"></div>
        <div class="spine-content">
          <div class="spine-title-row"><span class="spine-title">${esc(m.title)}</span></div>
          <p class="spine-desc">${esc(m.desc)}</p>
        </div>
      </div>`,
  ).join('');

  let spreadsHtml = '';
  ENQUIRY_EDITORIAL.forEach((config) => {
    const num = config.num;
    const versoPage = num * 2 + 2;
    const rectoPage = versoPage + 1;

    const lessonA = unitData.lessons[config.lessonSourceA];
    const lessonB = unitData.lessons[config.lessonSourceB];
    if (!lessonA || !lessonB) throw new Error(`Missing lesson source for spread ${num}`);

    const buildSideBlocks = (lesson, blockIndices, refPrefix) => {
      const spStages = (lesson.causal_domino_spine && lesson.causal_domino_spine.stages) || [];
      const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
      const rawBlocks = (lesson.narrative_blocks || []).filter((b) => b.text && b.text.trim());
      return blockIndices.map((bIdx, i) => {
        const b = rawBlocks[bIdx];
        if (!b) throw new Error(`Missing block[${bIdx}] in ${lesson.id}`);
        const rawTitle = String(b.heading || b.theme_heading || b.title || (spStages[bIdx] && spStages[bIdx].title) || 'Section')
          .replace(/^\d+\.\s*/, '')
          .trim();
        const date = b.date || b.period || (spStages[bIdx] && spStages[bIdx].date) || '';
        const rawQ = (wbStages[bIdx] && wbStages[bIdx].question) || (spStages[bIdx] && spStages[bIdx].question) || b.question || '';
        const question = String(rawQ).replace(/<[^>]+>/g, ' ').replace(/^["'“\s]+|["'”\s]+$/g, '').trim();
        return {
          ref: `${refPrefix}.${i + 1}`,
          date,
          title: rawTitle,
          paras: extractParagraphs(b.text),
          question,
        };
      });
    };

    const versoBlocks = buildSideBlocks(lessonA, config.versoBlockIndices, `${num}`);
    const rectoBlocks = buildSideBlocks(
      lessonB,
      config.rectoBlockIndices,
      config.isPaired ? `${num}B` : `${num}`,
    ).map((b, i) => ({
      ...b,
      ref: `${num}.${versoBlocks.length + i + 1}`,
    }));

    const renderBlock = (b) => `
      <section class="narrative-block">
        <div class="block-header">
          <span class="block-ref">[${b.ref}]</span>
          ${b.date ? '<span class="block-date">' + esc(b.date) + '</span>' : ''}
          <h2 class="block-title">${esc(b.title)}</h2>
        </div>
        ${b.paras.map((p) => '<p class="prose-p">' + formatMarkdown(p) + '</p>').join('')}
        ${b.question ? '<div class="spread-stage-q spread-stage-q-bottom"><span class="sq-kicker">Check</span><span class="sq-text">' + esc(b.question) + '</span></div>' : ''}
      </section>`;

    spreadsHtml += `
    <div class="a4-page verso textbook-page ${config.densityClass}" data-page="${versoPage}" id="page-${versoPage}">
      <header class="page-running-header">
        <span class="rh-left">MAO’S CHINA (1945&ndash;76) &bull; ${esc(config.ktGroup)}</span>
        <span class="rh-right">${config.ktCode} &bull; PART I</span>
      </header>
      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${config.ktCode} &bull; SPREAD ${String(num).padStart(2, '0')} &bull; GCSE OPTION 32</span>
          <span class="enquiry-subtitle-tag">${esc(config.versoSubtitle)}</span>
        </div>
        <h1 class="enquiry-main-title">${esc(config.title)}</h1>
        <div class="enquiry-question-box">
          <span class="eq-badge">KEY ENQUIRY QUESTION</span>
          <span class="eq-text">${esc(config.enquiryQuestion)}</span>
        </div>
      </div>
      <div class="prose-body"><div class="prose-columns">${versoBlocks.map(renderBlock).join('')}</div></div>
      <footer class="page-running-footer">
        <span>HistoryStep &bull; Mao’s China, 1945&ndash;76 &bull; Spread ${String(num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page ${config.densityClass}" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span class="rh-left">MAO’S CHINA (1945&ndash;76)</span>
        <span class="rh-right">${config.ktCode} &bull; PART II</span>
      </header>
      <div class="recto-header-banner">
        <div class="recto-meta-row">
          <span class="recto-part-tag">${config.ktCode} &bull; CONTINUED</span>
          <span class="recto-subhead">${esc(config.rectoSubtitle)}</span>
        </div>
        <div class="recto-anchor-box">
          <span class="anchor-badge">KEY IDEA</span>
          <span class="anchor-text">${esc(config.rectoAnchor)}</span>
        </div>
      </div>
      <div class="prose-body"><div class="prose-columns">${rectoBlocks.map(renderBlock).join('')}</div></div>
      <footer class="page-running-footer">
        <span>HistoryStep &bull; Mao’s China, 1945&ndash;76 &bull; Spread ${String(num).padStart(2, '0')} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  const quizCardsHtml = QUIZ_CARDS.map((card, cIdx) => {
    const startQ = cIdx * 10 + 1;
    const listHtml = card.questions
      .map(
        (q, qIdx) => `
        <li class="quiz-q-item">
          <span class="q-num">${startQ + qIdx}.</span>
          <span class="q-text">${esc(q)}</span>
        </li>`,
      )
      .join('');
    return `
      <div class="quiz-card">
        <div class="quiz-card-head">
          <span class="quiz-card-title">${esc(card.topic)}</span>
          <span class="quiz-card-range">${esc(card.pageRange)}</span>
        </div>
        <ol class="quiz-card-list">${listHtml}</ol>
      </div>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Mao’s China, 1945–76 — 28-Page Master Classroom Textbook (1HI0/32)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700;1,800&display=swap" rel="stylesheet">
  <style>
    :root {
      --rsu-navy: #0f284e;
      --rsu-crimson: #991b1b;
      --rsu-crimson-dark: #7f1d1d;
      --rsu-blue-accent: #1d4ed8;
      --rsu-parchment: #fef2f2;
      --rsu-slate-ink: #1e293b;
      --font-display: 'Playfair Display', Georgia, serif;
      --font-body: 'Lora', Georgia, serif;
      --font-synopsis: 'Lora', Georgia, serif;
      --font-sans: 'Inter', -apple-system, sans-serif;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    @page { size: A4; margin: 0; }
    html, body { background: #ffffff; color: #0f172a; font-family: var(--font-body); }

    .a4-page {
      width: 210mm;
      height: 297mm;
      position: relative;
      overflow: hidden;
      background: #ffffff;
      page-break-after: always;
      break-after: page;
    }
    .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }

    .textbook-page {
      padding: 10mm 15mm 8mm 15mm !important;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
    }

    .front-cover {
      background: linear-gradient(155deg, #450a0a 0%, #7f1d1d 42%, #1e293b 100%);
      color: #ffffff;
      padding: 8.5mm 12mm 7mm 12mm !important;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .cover-top-masthead {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1.5px solid rgba(255,255,255,0.28);
      padding-bottom: 1.5mm;
      margin-bottom: 2mm;
      font-family: var(--font-sans);
    }
    .masthead-title { font-size: 7.6pt; font-weight: 900; letter-spacing: 0.05em; text-transform: uppercase; color: #fecaca; }
    .masthead-badge { font-size: 7.5pt; font-weight: 800; background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.25); padding: 1.5px 6px; border-radius: 2px; letter-spacing: 0.03em; }
    .cover-title-group { margin-bottom: 1.8mm; }
    .cover-spec-pill { display: inline-block; font-family: var(--font-sans); font-size: 7.5pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; background: #fef2f2; color: #7f1d1d; padding: 1.5px 7px; border-radius: 2px; margin-bottom: 1.2mm; }
    .cover-title-group h1 { font-family: var(--font-display); font-size: 20.5pt; font-weight: 900; line-height: 1.06; color: #ffffff; margin-bottom: 1mm; }
    .cover-title-group p { font-family: var(--font-sans); font-size: 7.8pt; font-weight: 600; color: #e2e8f0; letter-spacing: 0.01em; }
    .cover-hero-artwork-frame { background: rgba(255,255,255,0.96); border-radius: 4px; padding: 3px; display: flex; flex-direction: column; overflow: hidden; }
    .cover-hero-img-box { width: 100%; border-radius: 2px; overflow: hidden; display: flex; align-items: center; justify-content: center; }
    .cover-hero-caption { font-family: var(--font-sans); font-size: 7.5pt; color: #334155; padding: 2px 4px 1px 4px; line-height: 1.15; }
    .cover-synopsis-card { background: rgba(255,255,255,0.96); color: #0f172a; border-radius: 4px; border-left: 3.5px solid #991b1b; padding: 6px 9px; display: flex; flex-direction: column; }
    .cover-synopsis-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 4px; }
    .cover-synopsis-badge { font-family: var(--font-sans); font-size: 7.5pt; font-weight: 900; color: #7f1d1d; letter-spacing: 0.03em; }
    .cover-synopsis-tag { font-family: var(--font-sans); font-size: 7.5pt; font-weight: 700; color: #991b1b; letter-spacing: 0.02em; }
    .cover-synopsis-body p { font-family: var(--font-body); font-size: 9.0pt; line-height: 1.38; color: #1e293b; margin-bottom: 4px; text-align: justify; }
    .cover-synopsis-body p:last-child { margin-bottom: 0; }
    .cover-footer-meta { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.18); padding-top: 1.2mm; font-family: var(--font-sans); font-size: 7.5pt; color: #cbd5e1; text-transform: uppercase; letter-spacing: 0.02em; gap: 8px; }

    .page-running-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #cbd5e1; padding-bottom: 1.4mm; margin-bottom: 2.2mm; font-family: var(--font-sans); font-size: 6.2pt; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.05em; flex-shrink: 0; }
    .page-running-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #cbd5e1; padding-top: 1.5mm; margin-top: auto; font-family: var(--font-sans); font-size: 6.4pt; font-weight: 700; color: #475569; flex-shrink: 0; }
    .page-num { background: #0f284e; color: #ffffff; padding: 1px 6px; border-radius: 2px; font-weight: 800; }

    .inside-cover-page { padding: 9mm 14mm 7mm 14mm !important; background: #ffffff; display: flex; flex-direction: column; justify-content: flex-start; }
    .inside-cover-header-strip { border-bottom: 2px solid var(--rsu-navy); padding-bottom: 1.6mm; margin-bottom: 2.4mm; display: flex; justify-content: space-between; align-items: flex-end; }
    .ichs-title-group h2 { font-family: var(--font-display); font-size: 11pt; font-weight: 800; color: var(--rsu-navy); text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap; }
    .ichs-title-group p { font-family: var(--font-sans); font-size: 6.6pt; color: var(--rsu-crimson); font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 1px; white-space: nowrap; }
    .ichs-badge { font-family: var(--font-sans); font-size: 6.0pt; font-weight: 800; color: #ffffff; background: var(--rsu-navy); padding: 2px 7px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap; }
    .inside-cover-content { flex: 1; display: flex; flex-direction: column; justify-content: flex-start; gap: 5px; min-height: 0; }
    .inside-kt-header { background: #f1f5f9; border: 1px solid #cbd5e1; border-left: 3.5px solid var(--rsu-crimson); padding: 2px 7px; margin-bottom: 2.5px; display: flex; align-items: center; gap: 7px; }
    .ikt-badge { font-family: var(--font-sans); font-size: 6.6pt; font-weight: 800; color: var(--rsu-crimson); letter-spacing: 0.04em; }
    .ikt-title { font-family: var(--font-display); font-size: 7.8pt; font-weight: 700; color: var(--rsu-navy); }
    .inside-kt-rows { display: flex; flex-direction: column; gap: 2.5px; }
    .inside-spec-row { background: #ffffff; border: 1px solid #e2e8f0; border-left: 2.5px solid var(--rsu-blue-accent); padding: 2.4px 7px; border-radius: 2.5px; }
    .isr-header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1px; }
    .isr-left { display: flex; align-items: baseline; gap: 6px; flex: 1; min-width: 0; }
    .isr-code { font-family: var(--font-sans); font-size: 6.8pt; font-weight: 800; color: var(--rsu-crimson); white-space: nowrap; }
    .isr-question { font-family: var(--font-sans); font-size: 7.4pt; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .isr-pages { font-family: var(--font-sans); font-size: 6.4pt; font-weight: 700; color: #64748b; white-space: nowrap; margin-left: 8px; }
    .isr-blurb { font-family: var(--font-sans); font-size: 6.7pt; line-height: 1.24; color: #334155; margin: 0; text-align: justify; }

    .spine-page { background: #ffffff; padding: 10mm 14mm 8mm 14mm !important; display: flex; flex-direction: column; justify-content: flex-start; }
    .spine-header-strip { border-bottom: 2px solid var(--rsu-navy); padding-bottom: 1.6mm; margin-bottom: 2.8mm; display: flex; justify-content: space-between; align-items: flex-end; }
    .shs-title-group h2 { font-family: var(--font-display); font-size: 11.5pt; font-weight: 800; color: var(--rsu-navy); text-transform: uppercase; letter-spacing: 0.04em; }
    .shs-title-group p { font-family: var(--font-sans); font-size: 6.8pt; color: var(--rsu-crimson); font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 1px; }
    .shs-badge { font-family: var(--font-sans); font-size: 6.0pt; font-weight: 800; color: #ffffff; background: var(--rsu-crimson); padding: 2px 7px; border-radius: 2px; text-transform: uppercase; }
    .spine-container { position: relative; flex: 1; display: flex; flex-direction: column; justify-content: flex-start; gap: 4px; padding-left: 25mm; min-height: 0; }
    .spine-container::before { content: ''; position: absolute; left: 22mm; top: 4px; bottom: 4px; width: 2px; background: #cbd5e1; }
    .spine-item { position: relative; display: flex; align-items: flex-start; }
    .spine-date-badge { position: absolute; left: -25mm; width: 19.5mm; text-align: right; font-family: var(--font-sans); font-size: 6.6pt; font-weight: 800; color: var(--rsu-crimson); padding-top: 3px; white-space: nowrap; }
    .spine-dot { position: absolute; left: -3.7mm; top: 5.5px; width: 7px; height: 7px; border-radius: 50%; background: var(--rsu-navy); border: 1.5px solid #ffffff; box-shadow: 0 0 0 1px var(--rsu-navy); }
    .spine-content { flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-left: 2.5px solid var(--rsu-navy); border-radius: 2.5px; padding: 2.6px 7px; }
    .spine-title { font-family: var(--font-display); font-size: 7.8pt; font-weight: 800; color: var(--rsu-navy); }
    .spine-desc { font-family: var(--font-sans); font-size: 7.0pt; line-height: 1.24; color: #334155; margin-top: 0.5px; }

    .enquiry-title-banner { border-bottom: 2px solid var(--rsu-navy); padding-bottom: 2.2mm; margin-bottom: 3.0mm; flex-shrink: 0; }
    .enquiry-meta-row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.2mm; }
    .enquiry-badge { font-family: var(--font-sans); font-size: 6.8pt; font-weight: 800; color: var(--rsu-navy); letter-spacing: 0.08em; text-transform: uppercase; }
    .enquiry-subtitle-tag { font-family: var(--font-sans); font-size: 6.8pt; font-weight: 700; color: var(--rsu-crimson); letter-spacing: 0.03em; }
    .enquiry-main-title { font-family: var(--font-display); font-size: 13.8pt; font-weight: 800; color: var(--rsu-navy); line-height: 1.15; margin-bottom: 1.8mm; }
    .enquiry-question-box { background: #f8fafc; border: 1px solid #e2e8f0; border-left: 3.5px solid var(--rsu-blue-accent); padding: 2mm 3.5mm; border-radius: 2px; display: flex; align-items: baseline; gap: 8px; }
    .eq-badge { font-family: var(--font-sans); font-size: 6.2pt; font-weight: 800; color: #ffffff; background: var(--rsu-blue-accent); padding: 1.5px 5px; border-radius: 2px; white-space: nowrap; }
    .eq-text { font-family: var(--font-synopsis); font-style: italic; font-size: 9.0pt; font-weight: 600; color: var(--rsu-navy); line-height: 1.24; }

    .recto-header-banner { border-bottom: 2px solid var(--rsu-navy); padding-bottom: 2.2mm; margin-bottom: 3.0mm; flex-shrink: 0; }
    .recto-meta-row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.2mm; }
    .recto-part-tag { font-family: var(--font-sans); font-size: 6.8pt; font-weight: 800; color: var(--rsu-crimson); letter-spacing: 0.06em; text-transform: uppercase; }
    .recto-subhead { font-family: var(--font-sans); font-size: 6.8pt; font-weight: 700; color: #475569; }
    .recto-anchor-box { background: var(--rsu-parchment); border: 1px solid #cbd5e1; border-left: 3.5px solid var(--rsu-crimson); padding: 2mm 3.5mm; border-radius: 2px; display: flex; align-items: baseline; gap: 8px; }
    .anchor-badge { font-family: var(--font-sans); font-size: 6.2pt; font-weight: 800; color: #ffffff; background: var(--rsu-crimson); padding: 1.5px 5px; border-radius: 2px; white-space: nowrap; }
    .anchor-text { font-family: var(--font-body); font-style: italic; font-size: 8.6pt; color: var(--rsu-slate-ink); line-height: 1.26; }

    .prose-body { flex: 1; display: flex; flex-direction: column; justify-content: flex-start; min-height: 0; }
    .prose-columns { column-count: 2; column-gap: 7.5mm; column-fill: balance; text-align: justify; hyphens: auto; }
    .narrative-block { break-inside: auto; margin-bottom: 3.2mm; }
    .block-header { break-after: avoid; break-inside: avoid; display: flex; align-items: baseline; gap: 5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 1.2px; margin-bottom: 1.8mm; }
    .block-ref { font-family: var(--font-sans); font-size: 6.8pt; font-weight: 800; color: #ffffff; background: var(--rsu-navy); padding: 1px 4.5px; border-radius: 2px; white-space: nowrap; }
    .block-date { font-family: var(--font-sans); font-size: 6.6pt; font-weight: 700; color: var(--rsu-crimson); white-space: nowrap; }
    .block-title { font-family: var(--font-display); font-size: 8.5pt; font-weight: 700; color: var(--rsu-navy); line-height: 1.15; }
    .prose-p { font-family: var(--font-body); font-size: 11.5pt; line-height: 1.58; color: var(--rsu-slate-ink); margin-bottom: 2.5mm; text-align: justify; hyphens: auto; orphans: 2; widows: 2; }
    .prose-p:last-child { margin-bottom: 0; }

    .quiz-page { padding: 8mm 11mm 7mm 11mm !important; background: #ffffff; display: flex; flex-direction: column; justify-content: space-between; }
    .quiz-page .page-running-footer { font-size: 7.5pt; }
    .quiz-top-masthead { border-bottom: 2px solid var(--rsu-navy); padding-bottom: 1.2mm; margin-bottom: 1.5mm; display: flex; justify-content: space-between; align-items: flex-end; }
    .qtm-title-group h2 { font-family: var(--font-display); font-size: 12pt; font-weight: 900; color: var(--rsu-navy); text-transform: uppercase; letter-spacing: 0.03em; }
    .qtm-title-group p { font-family: var(--font-sans); font-size: 7.5pt; color: var(--rsu-crimson); font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; margin-top: 1px; }
    .qtm-badge { font-family: var(--font-sans); font-size: 7.5pt; font-weight: 800; color: #ffffff; background: var(--rsu-navy); padding: 2px 7px; border-radius: 2px; text-transform: uppercase; white-space: nowrap; }
    .quiz-instructions-banner { background: #f8fafc; border: 1px solid #cbd5e1; border-left: 3px solid var(--rsu-blue-accent); padding: 1.5mm 3mm; border-radius: 2px; font-family: var(--font-sans); font-size: 7.5pt; line-height: 1.22; color: #334155; margin-bottom: 1.8mm; }
    .quiz-grid { display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(3, 1fr); gap: 2.2mm 8px; flex: 1; min-height: 0; }
    .quiz-card { background: #ffffff; border: 1px solid #cbd5e1; border-top: 2.2px solid var(--rsu-navy); border-radius: 3px; padding: 1.6mm 2.4mm; display: flex; flex-direction: column; justify-content: space-between; }
    .quiz-card-head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid #e2e8f0; padding-bottom: 0.8mm; margin-bottom: 1mm; }
    .quiz-card-title { font-family: var(--font-display); font-size: 7.6pt; font-weight: 800; color: var(--rsu-navy); }
    .quiz-card-range { font-family: var(--font-sans); font-size: 7.5pt; font-weight: 700; color: #64748b; white-space: nowrap; }
    .quiz-card-list { list-style: none; display: flex; flex-direction: column; justify-content: space-between; flex: 1; gap: 0.5px; }
    .quiz-q-item { display: flex; align-items: baseline; gap: 3px; font-size: 7.5pt; line-height: 1.13; color: #1e293b; }
    .q-num { font-weight: 700; color: #7f1d1d; min-width: 15px; text-align: right; font-size: 7.5pt; }
    .q-text { flex: 1; }
    .spread-stage-q { break-inside: avoid; break-before: avoid; background: #f8fafc; border-left: 2.5px solid #991b1b; padding: 2.5px 6px; margin: 3.5px 0 0 0; border-radius: 0 3px 3px 0; display: flex; align-items: baseline; gap: 4.5px; line-height: 1.22; }
    .spread-stage-q .sq-kicker { font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 900; letter-spacing: 0.05em; text-transform: uppercase; color: #991b1b; background: #fee2e2; padding: 0.8px 3.8px; border-radius: 2px; flex-shrink: 0; }
    .spread-stage-q .sq-text { font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 700; color: #0f172a; line-height: 1.22; text-align: left; }
  </style>
</head>
<body>
  <div class="a4-page front-cover" id="page-1" data-page="1" data-department-name="The History Department">
    <header class="cover-top-masthead">
      <span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span>
      <span class="masthead-badge">KEY STAGE 4 &bull; PEARSON EDEXCEL GCSE OPTION 32</span>
    </header>
    <div class="cover-title-group">
      <span class="cover-spec-pill">1945 – 1976 &bull; Pearson Edexcel GCSE (9–1) History (1HI0/32)</span>
      <h1>Mao’s China, 1945–76</h1>
      <p>Civil War &amp; Consolidation (1945–57) &bull; Economy &amp; Famine (1949–65) &bull; Cultural Revolution &amp; Society (1966–76)</p>
    </div>
    <div style="display: grid; grid-template-columns: 80mm 1fr; gap: 10px; align-items: stretch; margin-bottom: 2.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom: 0;">
        <div class="cover-hero-img-box" style="height: 68mm; background: #0f172a;">
          <img src="${coverImgData}" alt="Mao Zedong proclaiming the People’s Republic of China atop Tiananmen, 1 October 1949" style="object-fit: contain; width: 100%; height: 100%;">
        </div>
        <div class="cover-hero-caption">
          Plate I: Mao Zedong proclaiming the People’s Republic of China at Tiananmen, 1 Oct 1949 (Public Domain).
        </div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom: 0; justify-content: center; min-width: 0; overflow: hidden;">
        <div class="cover-synopsis-header" style="gap: 6px; flex-wrap: wrap;">
          <span class="cover-synopsis-badge">HISTORICAL OVERVIEW &bull; 1945–76</span>
          <span class="cover-synopsis-tag">REVOLUTION, FAMINE &amp; UPHEAVAL</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            When truce talks collapsed in 1946, disciplined People’s Liberation Army encirclements, land redistribution, and Nationalist hyperinflation carried Mao Zedong onto Beijing’s Tiananmen gate to proclaim the People’s Republic of China in October 1949. Over eight transformative years, Korea’s war, mass purges, Laogai camps, and the 1957 Anti-Rightist backlash sealed single-party rule while Five-Year Plans and collectivisation remade city and farm.
          </p>
          <p>
            In 1958, Mao’s Great Leap Forward hurled villagers into giant People’s Communes and backyard furnaces—triggering the devastating Great Famine before Liu Shaoqi and Deng Xiaoping restored stability. Determined to crush pragmatism, Mao unleashed millions of Red Guards in the 1966 Cultural Revolution while state drives rebuilt literacy, women’s legal rights, Barefoot Doctors, and cultural control until 1976.
          </p>
        </div>
      </div>
    </div>
    <div id="cover-enquiries-grid" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px 7px; flex: 1; min-height: 0; align-content: center; margin-bottom: 2mm;">
      ${coverTocHtml}
    </div>
    <footer class="cover-footer-meta">
      <span>Page 1 &bull; Cover</span>
      <span>HistoryStep &bull; Option 32</span>
      <span>Spec Directory &bull; p. 2</span>
    </footer>
  </div>

  <div class="a4-page inside-cover-page" id="page-2" data-page="2">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">PEARSON EDEXCEL GCSE (9–1) HISTORY &bull; OPTION 32</span>
      <span class="header-right">INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>
    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 16 Canonical Lessons (Key Topics 1–4) &bull; Option 32 (1HI0/32)</p>
      </div>
      <span class="ichs-badge">Official Specification Alignment</span>
    </div>
    <div class="inside-cover-content">${insideCoverHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Mao’s China, 1945&ndash;76 &bull; Course Specification &amp; Disciplinary Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">PEARSON EDEXCEL GCSE (9–1) HISTORY &bull; OPTION 32</span>
      <span class="header-right">CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>
    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>18 Defining Turning Points &amp; Causal Dominoes (1945–1976) &bull; Advance Organiser</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>
    <div class="spine-container">${milestoneItemsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Mao’s China, 1945&ndash;76 &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  ${spreadsHtml}

  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; Mao’s China (1945–76)</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>
    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work with a study partner or complete solo in your exercise book. Each topic card targets 10 core specification facts, individuals, and turning points across Key Topics 1–4. Page references point to the exact double-page narrative spreads. <em>(Zero answers printed.)</em>
    </div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Mao’s China, 1945&ndash;76 &bull; Master Knowledge Retrieval Quiz</span>
      <span class="page-num">Page 28 / 28</span>
    </footer>
  </div>

  <script>
    function autoFitCoverEnquiries() {
      const page = document.querySelector('#page-1');
      const grid = document.querySelector('#cover-enquiries-grid');
      const footer = page ? page.querySelector('.cover-footer-meta') : null;
      if (!page || !grid || !footer) return;
      const cards = Array.from(grid.querySelectorAll('.rsu-cov-enq-card'));
      const titles = Array.from(grid.querySelectorAll('.rsu-cov-enq-title'));
      const qs = Array.from(grid.querySelectorAll('.rsu-cov-enq-q'));
      let fs = 7.6;
      let pad = 2.6;
      let gap = 3.0;
      const apply = (f, p, g) => {
        grid.style.gap = g.toFixed(1) + 'px 6px';
        cards.forEach(c => { c.style.padding = p.toFixed(1) + 'px 5.5px'; });
        titles.forEach(t => { t.style.fontSize = Math.max(7.5, f).toFixed(2) + 'pt'; });
        qs.forEach(q => { q.style.fontSize = Math.max(7.5, f - 0.1).toFixed(2) + 'pt'; });
      };
      apply(fs, pad, gap);
      while ((page.scrollHeight > page.clientHeight || grid.getBoundingClientRect().bottom > footer.getBoundingClientRect().top - 4) && pad > 1.5) {
        pad = Math.max(1.5, pad - 0.2);
        gap = Math.max(1.6, gap - 0.25);
        apply(7.5, pad, gap);
      }
    }

    function autoFitCoverBlurb() {
      const page = document.querySelector('#page-1');
      const body = document.querySelector('#cover-synopsis-body');
      if (!page || !body) return;
      let fs = 9.2;
      while (page.scrollHeight > page.clientHeight && fs > 9.0) {
        fs -= 0.1;
        body.querySelectorAll('p').forEach(p => {
          p.style.fontSize = fs.toFixed(1) + 'pt';
          p.style.lineHeight = '1.35';
          p.style.marginBottom = '3px';
        });
      }
    }

    function autoFitInsideCoverDirectory() {
      const page = document.querySelector('#page-2');
      if (!page) return;
      const content = page.querySelector('.inside-cover-content');
      const footer = page.querySelector('.page-running-footer');
      const rows = Array.from(page.querySelectorAll('.inside-spec-row'));
      const blurbs = Array.from(page.querySelectorAll('.isr-blurb'));
      const questions = Array.from(page.querySelectorAll('.isr-question'));
      const codes = Array.from(page.querySelectorAll('.isr-code'));
      const pages = Array.from(page.querySelectorAll('.isr-pages'));
      const ktTitles = Array.from(page.querySelectorAll('.ikt-title'));
      const ktBadges = Array.from(page.querySelectorAll('.ikt-badge'));
      if (!content || !footer || !rows.length) return;

      const footerTop = footer.getBoundingClientRect().top;
      const getLastBottom = () => {
        const last = page.querySelector('.inside-kt-group:last-child .inside-spec-row:last-child');
        return last ? last.getBoundingClientRect().bottom : 0;
      };

      let fs = 6.7;
      let padY = 2.4;
      let rowGap = 2.5;
      let groupGap = 5.0;
      const applyStyles = (tFs, tPadY, tRowGap, tGroupGap) => {
        content.style.gap = tGroupGap.toFixed(1) + 'px';
        page.querySelectorAll('.inside-kt-rows').forEach(r => r.style.gap = tRowGap.toFixed(1) + 'px');
        rows.forEach(r => r.style.padding = tPadY.toFixed(1) + 'px 7px');
        blurbs.forEach(b => { b.style.fontSize = tFs.toFixed(2) + 'pt'; b.style.lineHeight = '1.22'; });
        questions.forEach(q => q.style.fontSize = (tFs + 0.6).toFixed(2) + 'pt');
        codes.forEach(c => c.style.fontSize = tFs.toFixed(2) + 'pt');
        pages.forEach(p => p.style.fontSize = Math.max(5.8, tFs - 0.3).toFixed(2) + 'pt');
        ktTitles.forEach(t => t.style.fontSize = (tFs + 0.9).toFixed(2) + 'pt');
        ktBadges.forEach(b => b.style.fontSize = Math.max(5.8, tFs - 0.1).toFixed(2) + 'pt');
      };

      applyStyles(fs, padY, rowGap, groupGap);
      while ((page.scrollHeight > page.clientHeight || getLastBottom() > footerTop - 6) && fs > 5.4) {
        fs -= 0.1;
        padY = Math.max(1.5, padY - 0.1);
        rowGap = Math.max(1.5, rowGap - 0.1);
        groupGap = Math.max(3.0, groupGap - 0.2);
        applyStyles(fs, padY, rowGap, groupGap);
      }

      const clearance = footerTop - getLastBottom();
      if (clearance > 14 && page.scrollHeight <= page.clientHeight) {
        let best = [fs, padY, rowGap, groupGap];
        for (let tFs = fs + 0.1; tFs <= 7.8; tFs += 0.1) {
          const d = tFs - fs;
          const cand = [tFs, padY + d * 0.5, rowGap + d * 0.4, groupGap + d * 0.7];
          applyStyles(...cand);
          if (getLastBottom() <= footerTop - 8 && page.scrollHeight <= page.clientHeight) best = cand;
          else break;
        }
        applyStyles(...best);
      }
    }

    function autoFitPage3Milestones() {
      const page = document.querySelector('#page-3');
      if (!page) return;
      const spineContainer = page.querySelector('.spine-container');
      const footer = page.querySelector('.page-running-footer');
      const items = Array.from(page.querySelectorAll('.spine-item'));
      const descs = Array.from(page.querySelectorAll('.spine-desc'));
      const titles = Array.from(page.querySelectorAll('.spine-title'));
      const badges = Array.from(page.querySelectorAll('.spine-date-badge'));
      const contents = Array.from(page.querySelectorAll('.spine-content'));
      if (!spineContainer || !footer || !items.length) return;

      const footerTop = footer.getBoundingClientRect().top;
      const getLastBottom = () => {
        const last = page.querySelector('.spine-item:last-child');
        return last ? last.getBoundingClientRect().bottom : 0;
      };
      const apply = (fs, gap, padY) => {
        spineContainer.style.gap = gap.toFixed(1) + 'px';
        descs.forEach(d => { d.style.fontSize = fs.toFixed(1) + 'pt'; d.style.lineHeight = '1.22'; });
        titles.forEach(t => t.style.fontSize = (fs + 0.6).toFixed(1) + 'pt');
        badges.forEach(b => b.style.fontSize = (fs - 0.3).toFixed(1) + 'pt');
        contents.forEach(c => { c.style.paddingTop = padY.toFixed(1) + 'px'; c.style.paddingBottom = padY.toFixed(1) + 'px'; });
      };

      let fs = 6.9;
      let gap = 4.0;
      let padY = 2.6;
      apply(fs, gap, padY);
      while ((page.scrollHeight > page.clientHeight || getLastBottom() > footerTop - 6) && fs > 5.8) {
        fs -= 0.1;
        gap = Math.max(2.0, gap - 0.2);
        padY = Math.max(1.6, padY - 0.15);
        apply(fs, gap, padY);
      }

      if (footerTop - getLastBottom() > 12 && page.scrollHeight <= page.clientHeight) {
        let best = [fs, gap, padY];
        for (let tFs = fs + 0.1; tFs <= 8.5; tFs += 0.1) {
          const d = tFs - fs;
          const cand = [tFs, gap + d * 0.9, padY + d * 0.4];
          apply(...cand);
          if (getLastBottom() <= footerTop - 8 && page.scrollHeight <= page.clientHeight) best = cand;
          else break;
        }
        apply(...best);
      }
    }

    function autoFitSpreadTypography() {
      const measureLeafBottom = (root) => {
        let maxB = 0;
        const leaves = root.querySelectorAll('p, h2, h3, h4, .block-header, .sec-head, .block-hdr, .spread-stage-q, li');
        for (const el of leaves) {
          for (const r of el.getClientRects()) {
            if (r.width > 0 && r.height > 0 && r.bottom > maxB) maxB = r.bottom;
          }
        }
        if (maxB === 0) {
          for (const el of root.children) {
            const b = el.getBoundingClientRect().bottom;
            if (b > maxB) maxB = b;
          }
        }
        return maxB || root.getBoundingClientRect().bottom;
      };

      document.querySelectorAll('.textbook-page').forEach(page => {
        const pageNum = parseInt(page.getAttribute('data-page'), 10);
        if (pageNum < 4 || pageNum > 27) return;
        const prose = page.querySelector('.prose-columns');
        if (!prose) return;
        const paragraphs = Array.from(page.querySelectorAll('.prose-p'));
        const blocks = Array.from(page.querySelectorAll('.narrative-block'));
        const headers = Array.from(page.querySelectorAll('.block-header, .sec-head'));
        if (!paragraphs.length) return;
        const footer = page.querySelector('.page-running-footer');
        const footerTop = footer ? footer.getBoundingClientRect().top : page.clientHeight - 30;

        const headerBanner = page.querySelector('.enquiry-title-banner, .recto-header-banner');
        prose.style.paddingLeft = '';
        prose.style.paddingRight = '';
        prose.style.paddingTop = '';
        prose.style.columnGap = '';
        if (headerBanner) headerBanner.style.marginBottom = '';

        const applySpread = (st) => {
          paragraphs.forEach(p => {
            p.style.fontSize = st.fs.toFixed(2) + 'pt';
            p.style.lineHeight = st.lh.toFixed(2);
            p.style.marginBottom = st.mb.toFixed(1) + 'px';
          });
          blocks.forEach((b, idx) => {
            b.style.marginBottom = idx < blocks.length - 1 ? st.blockMb.toFixed(1) + 'px' : '0px';
          });
          headers.forEach(h => { h.style.marginBottom = st.hdrMb.toFixed(1) + 'px'; });
          prose.style.paddingLeft = st.padX ? st.padX.toFixed(2) + 'mm' : '';
          prose.style.paddingRight = st.padX ? st.padX.toFixed(2) + 'mm' : '';
          prose.style.paddingTop = st.padTop ? st.padTop.toFixed(1) + 'px' : '';
          prose.style.columnGap = st.colGap.toFixed(2) + 'mm';
        };

        const fitsClean = () => {
          const leafBottom = measureLeafBottom(prose);
          const proseBottom = prose.getBoundingClientRect().bottom;
          return Math.max(leafBottom, proseBottom) <= footerTop - 8 && page.scrollHeight <= page.clientHeight + 0.5 && prose.scrollWidth <= prose.clientWidth + 2;
        };

        let bestState = null;
        for (let testFs = 11.5; testFs <= 14.6 + 0.001; testFs += 0.05) {
          const st = {
            fs: testFs,
            lh: 1.52 + (testFs - 10.5) * 0.07,
            mb: Math.min(15.0, 5.5 + (testFs - 10.5) * 2.2),
            blockMb: Math.min(22.0, 7.5 + (testFs - 10.5) * 3.4),
            hdrMb: Math.min(7.5, 3.0 + Math.max(0, testFs - 11.5) * 1.0),
            padX: 0,
            colGap: 8.0,
            padTop: 0,
          };
          applySpread(st);
          if (fitsClean()) {
            bestState = st;
          } else break;
        }

        if (!bestState) {
          for (let testFs = 11.4; testFs >= 8.8 - 0.001; testFs -= 0.1) {
            const t = Math.max(0, (testFs - 8.8) / (11.4 - 8.8));
            const st = {
              fs: testFs,
              lh: 1.26 + t * 0.22,
              mb: 1.8 + t * 2.7,
              blockMb: 2.5 + t * 3.0,
              hdrMb: 1.5 + t * 1.0,
              padX: 0,
              colGap: 8.0,
              padTop: 0,
            };
            applySpread(st);
            if (fitsClean()) {
              bestState = st;
              break;
            }
          }
        }

        if (bestState) {
          applySpread(bestState);

          let step = 0;
          while (step < 24) {
            const curGap = footerTop - measureLeafBottom(prose);
            if (curGap <= 28) break;
            const nextState = {
              ...bestState,
              lh: Math.min(1.88, bestState.lh + 0.02),
              mb: Math.min(18.0, bestState.mb + 0.5),
              blockMb: Math.min(26.0, bestState.blockMb + 0.7),
              hdrMb: Math.min(9.0, bestState.hdrMb + 0.2),
            };
            if (nextState.lh === bestState.lh && nextState.mb === bestState.mb && nextState.blockMb === bestState.blockMb) break;
            applySpread(nextState);
            if (fitsClean()) {
              bestState = nextState;
            } else {
              applySpread(bestState);
              break;
            }
            step++;
          }

          step = 0;
          while (step < 26) {
            const curGap = footerTop - measureLeafBottom(prose);
            if (curGap <= 48) break;
            const nextState = {
              ...bestState,
              padX: Math.min(11.0, bestState.padX + 0.45),
              colGap: Math.min(14.5, bestState.colGap + 0.25),
              padTop: Math.min(12.0, bestState.padTop + 0.5),
              lh: Math.min(1.94, bestState.lh + 0.01),
              mb: Math.min(22.0, bestState.mb + 0.3),
              blockMb: Math.min(32.0, bestState.blockMb + 0.4),
            };
            if (
              nextState.padX === bestState.padX &&
              nextState.colGap === bestState.colGap &&
              nextState.padTop === bestState.padTop &&
              nextState.lh === bestState.lh &&
              nextState.mb === bestState.mb &&
              nextState.blockMb === bestState.blockMb
            ) break;
            applySpread(nextState);
            if (fitsClean()) {
              bestState = nextState;
            } else {
              applySpread(bestState);
              break;
            }
            step++;
          }
        }
      });
    }

    window.addEventListener('load', () => {
      autoFitCoverBlurb();
      autoFitCoverEnquiries();
      autoFitInsideCoverDirectory();
      autoFitPage3Milestones();
      autoFitSpreadTypography();
    });
    window.autoFitCoverBlurb = autoFitCoverBlurb;
    window.autoFitCoverEnquiries = autoFitCoverEnquiries;
    window.autoFitInsideCoverDirectory = autoFitInsideCoverDirectory;
    window.autoFitPage3Milestones = autoFitPage3Milestones;
    window.autoFitSpreadTypography = autoFitSpreadTypography;
  </script>
</body>
</html>`;
}

async function main() {
  console.log('================================================================');
  console.log('🏛️ COMPILING UNIFIED 28-PAGE MASTER TEXTBOOK: MAO’S CHINA (1HI0/32)');
  console.log('================================================================\n');

  const htmlContent = buildMaosChinaTextbookHtml();
  const htmlOutputDir = path.join(ROOT_DIR, 'public', 'units', 'maos_china');
  const rootHtmlOutputDir = path.join(ROOT_DIR, 'units', 'maos_china');
  const pdfOutputDir = path.join(ROOT_DIR, 'public', 'pdfs');

  fs.mkdirSync(htmlOutputDir, { recursive: true });
  fs.mkdirSync(rootHtmlOutputDir, { recursive: true });
  fs.mkdirSync(pdfOutputDir, { recursive: true });

  const htmlMasterPath = path.join(htmlOutputDir, 'textbook_28p_MASTER.html');
  const htmlDefaultPath = path.join(htmlOutputDir, 'textbook.html');
  fs.writeFileSync(htmlMasterPath, htmlContent, 'utf8');
  fs.writeFileSync(htmlDefaultPath, htmlContent, 'utf8');
  fs.writeFileSync(path.join(rootHtmlOutputDir, 'textbook_28p_MASTER.html'), htmlContent, 'utf8');
  fs.writeFileSync(path.join(rootHtmlOutputDir, 'textbook.html'), htmlContent, 'utf8');

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files', '--font-render-hinting=none'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 1697, deviceScaleFactor: 2 });
    await page.goto('file:///' + htmlMasterPath.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'], timeout: 60000 });
    await page.evaluateHandle('document.fonts.ready');

    await page.evaluate(() => {
      if (typeof autoFitCoverBlurb === 'function') autoFitCoverBlurb();
      if (typeof autoFitCoverEnquiries === 'function') autoFitCoverEnquiries();
      if (typeof autoFitInsideCoverDirectory === 'function') autoFitInsideCoverDirectory();
      if (typeof autoFitPage3Milestones === 'function') autoFitPage3Milestones();
      if (typeof autoFitSpreadTypography === 'function') autoFitSpreadTypography();
    });
    await new Promise((r) => setTimeout(r, 800));

    const calibratedHtml = await page.content();
    fs.writeFileSync(htmlMasterPath, calibratedHtml, 'utf8');
    fs.writeFileSync(htmlDefaultPath, calibratedHtml, 'utf8');
    fs.writeFileSync(path.join(rootHtmlOutputDir, 'textbook_28p_MASTER.html'), calibratedHtml, 'utf8');
    fs.writeFileSync(path.join(rootHtmlOutputDir, 'textbook.html'), calibratedHtml, 'utf8');

    console.log('Running Automated Reprographics Page Budget Audit...');
    const auditResults = await auditPageBudget(page, {
      maxPages: 28,
      exactPageCount: 28,
      footerVoidWarningThresholdPx: 55,
      pageSelector: '.a4-page',
    });
    printSpaceAuditReport(auditResults, 'maos_china/textbook_28p_MASTER.html');

    if (auditResults.hasErrors) {
      throw new Error('REPROGRAPHIC COMPLIANCE FAILED on Mao’s China 28-page Master Textbook');
    }

    const pdfMasterPath = path.join(pdfOutputDir, 'maos_china_28p_master_textbook.pdf');
    const pdfMasterAlias = path.join(pdfOutputDir, 'maos_china_textbook_28p_MASTER.pdf');
    const pdfDefaultPath = path.join(pdfOutputDir, 'maos_china_textbook.pdf');

    await page.pdf({
      path: pdfMasterPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    fs.copyFileSync(pdfMasterPath, pdfMasterAlias);
    fs.copyFileSync(pdfMasterPath, pdfDefaultPath);

    const parsed = await pdfParse(fs.readFileSync(pdfMasterPath));
    if (parsed.numpages !== 28) {
      throw new Error(`Skia physical page count mismatch: expected 28, got ${parsed.numpages}`);
    }
    const mb = (fs.statSync(pdfMasterPath).size / (1024 * 1024)).toFixed(2);
    console.log(`\n✅ Compiled 28p Master Textbook: exact ${parsed.numpages}/28 pages (${mb} MiB) -> ${pdfMasterPath}`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
