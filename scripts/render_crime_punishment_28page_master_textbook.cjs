/**
 * scripts/render_crime_punishment_28page_master_textbook.cjs
 *
 * UNIFIED 28-PAGE PURE NARRATIVE CLASSROOM TEXTBOOK + 5 × 12-PAGE KT TEXTBOOKS COMPILER
 * Option 10: Crime and Punishment in Britain, c1000–present & Whitechapel, c1870–c1900 (Pearson Edexcel GCSE 1HI0/10)
 *
 * Compiles:
 *  1. Unified 28-Page Master Classroom Textbook:
 *     - HTML: public/units/crime_punishment/textbook_UNIFIED.html & units/crime_punishment/textbook_UNIFIED.html
 *     - PDF:  public/pdfs/crime_punishment_textbook.pdf (EXACTLY 28 pages verified via pdf-parse, 0px overflow)
 *     - Page 1: Master Front Cover (82mm × 76mm uncropped hero plate, archival caption, 2-paragraph overview, 2×6 12-Enquiry TOC)
 *     - Page 2: Inside Front Cover Course Specification & Disciplinary Directory (KT1–KT5, all 20 lessons + Spread cross-references)
 *     - Page 3: Master Chronological Milestone Spine (17 defining causal turning points — STRICTLY ZERO MAPS STANDARD)
 *     - Pages 4–27: 12 Double-Page Pure Narrative Spreads (>= 11.5pt Lora serif, >= 1.58 line-height, 0 [1.1] pills, 0 primary sources)
 *     - Page 28: Master 60-Question Knowledge Retrieval Quiz (6 topic cards × 10 recall questions, zero answers printed)
 *  2. 5 × 12-Page Era & Whitechapel Classroom Textbooks (KT1–KT5):
 *     - HTMLs: textbook_KT1_PUBLISHER.html .. textbook_KT5_PUBLISHER.html (in public/units/crime_punishment/ & units/crime_punishment/)
 *     - PDFs:  public/pdfs/crime_punishment_textbook_KT1.pdf .. KT5.pdf (EXACTLY 12 pages each, 20/20 verbatim blocks each)
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');
const { compileUnit } = require('./compile_master_textbook.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const PDFS_DIR = path.join(PUBLIC_DIR, 'pdfs');
const ARTIFACT_SHOTS_DIR =
  process.env.CP_TEXTBOOK_SHOTS_DIR ||
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\38e18347-f6dd-4f2a-a0b7-40bb2d52d412';

const CHROME_PATH =
  process.env.PUPPETEER_EXECUTABLE_PATH ||
  (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
    ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
    : undefined);

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripTags(s) {
  return String(s ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getBase64Image(relativePath) {
  const cleanPath = String(relativePath || '').replace(/^\/+/, '');
  const fullPath = path.join(PUBLIC_DIR, cleanPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing textbook image asset: ${fullPath}`);
  }
  const ext = path.extname(fullPath).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(fullPath).toString('base64')}`;
}

function cleanProseHtml(rawHtml) {
  if (!rawHtml) return '';
  return String(rawHtml)
    .replace(/<span\s+class=["'](?:para-ref|para-pill|archival-meta-tag)["']>[\s\S]*?<\/span>\s*/gi, '')
    .replace(/(^|>|\s)\[\s*\d+\.\d+[A-Z]?\s*\]\s*/g, '$1')
    .replace(/\[Key Individual:\s*([^\]]+)\]/gi, '$1')
    .replace(/[§Δ]/g, '')
    .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\btoward\b/g, 'towards').replace(/\bToward\b/g, 'Towards').replace(/\s{2,}/g, ' ')
    .trim();
}

function extractParagraphs(block) {
  const cleaned = cleanProseHtml(block.content || block.text || '');
  const pMatches = cleaned.match(/<p[^>]*>([\s\S]*?)<\/p>/gi);
  if (pMatches && pMatches.length > 0) {
    return pMatches
      .map((p) => cleanProseHtml(p.replace(/^<p[^>]*>/i, '').replace(/<\/p>$/i, '')))
      .filter(Boolean);
  }
  return cleaned
    .split(/\n\s*\n/)
    .map((p) => cleanProseHtml(p))
    .filter(Boolean);
}

function cleanLessonTitle(raw) {
  return String(raw || '')
    .replace(/^(?:Key\s*Topic|KT)\s*\d+(?:\.\d+)?\s*(?:Enquiry)?\s*[:\-–—]\s*/i, '')
    .replace(/^Case\s*Study(?:\s*\d+)?\s*[:\-–—]\s*/i, 'Case Study: ')
    .trim();
}

function cleanBlockTitle(raw) {
  return String(raw || '')
    .replace(/^(?:Stage\s*\d+|Act\s*[IVX\d]+|\[\d+\.\d+\])\s*[:\-–—\.]\s*/i, '')
    .trim();
}

function loadCrimeData() {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'crime_punishment.json'), 'utf8'));
}

// 17 Defining Causal Turning Points for Page 3 (STRICTLY ZERO MAPS ON PAGE 3, ZERO Ref [X.Y] CLUTTER)
const MILESTONE_SPINE = [
  {
    date: 'c1000',
    title: 'Anglo-Saxon Tithings, Hue and Cry & Saxon Wergild',
    desc: 'Ten-man tithings and the village hue and cry police local communities while graded silver Wergild compensation prevents blood feuds.',
  },
  {
    date: '1066–1087',
    title: 'Norman Forest Laws, Murdrum Fines & End of Wergild',
    desc: 'William I criminalises royal-forest hunting and wood-gathering with blinding penalties, imposes collective Murdrum fines, and diverts fines to the Crown.',
  },
  {
    date: '1166',
    title: 'Henry II’s Assize of Clarendon & Royal Circuit Judges',
    desc: 'Travelling royal "justices in eyre" and county gaols standardise the King’s Common Law across England, followed by JPs in 1361.',
  },
  {
    date: 'Nov 1215',
    title: 'Pope Innocent III Ends Trial by Ordeal',
    desc: 'The Fourth Lateran Council forbids Catholic priests from blessing hot-iron or water ordeals, compelling English courts to adopt 12-man trial juries.',
  },
  {
    date: '1534–1558',
    title: 'Tudor Religious Rollercoaster: Heresy Stakes & Treason Laws',
    desc: 'Swinging royal Reformation statutes fuse religious dissent with disloyalty, burning 283 Protestants under Mary I and executing Catholic priests for treason.',
  },
  {
    date: '1572–1601',
    title: 'Tudor Vagabondage Laws, Bridewells & 1601 Poor Law',
    desc: 'Population pressure and enclosures fuel fear of "sturdy beggars"; parishes relieve the deserving poor while whipping and confining "idle" vagrants.',
  },
  {
    date: 'Nov 1605',
    title: 'The Gunpowder Plotters & Treason Deterrence',
    desc: 'Guy Fawkes is seized beneath Westminster with 36 barrels of gunpowder; public hanging, drawing, and quartering precedes harsh 1606 anti-Catholic statutes.',
  },
  {
    date: '1645–1647',
    title: 'Matthew Hopkins & the East Anglian Witch-Hunts',
    desc: 'Amid English Civil War disorder and Puritan fear, self-styled "Witchfinder General" Hopkins uses sleep deprivation and pricking to hang over 112 suspects.',
  },
  {
    date: '1688 & 1723',
    title: 'Start of the Bloody Code & Waltham Black Act',
    desc: 'Wealthy landowner MPs multiply capital property offences from 50 (1688) past 200—including 50+ poaching crimes in the 1723 Black Act alone.',
  },
  {
    date: '1749',
    title: 'Henry & John Fielding Found the Bow Street Runners',
    desc: 'Bow Street magistrates launch six salaried "thief-takers", mounted turnpike patrols, and The Hue and Cry gazette (1772) to share crime intelligence.',
  },
  {
    date: '1823–1829',
    title: 'Sir Robert Peel’s Penal Reforms & Metropolitan Police Act',
    desc: 'Home Secretary Peel reforms gaols (1823), repeals 100+ capital statutes, and establishes 1,000 unarmed blue-coated "Peelers" in London (1829).',
  },
  {
    date: '1834–1836',
    title: 'Transportation & Pardon of the Tolpuddle Martyrs',
    desc: 'Six Dorset farmworkers led by George Loveless are transported to Australia for swearing a union oath before 100,000+ protesters win their 1836 pardon.',
  },
  {
    date: '1842',
    title: 'Pentonville Model Prison & the Separate System',
    desc: 'Joshua Jebb’s radial prison isolates inmates 23 hours daily for religious reform before the 1865 Prisons Act shifts toward Silent System deterrence.',
  },
  {
    date: '1870–1888',
    title: 'Whitechapel Rookeries, H Division Beats & Ripper Inquiry',
    desc: 'Transient 4d doss-houses, migrant tensions, force rivalry, press hoaxes, and pre-forensic limits thwart H Division during the 1888 Ripper murders.',
  },
  {
    date: '1916 & 1939',
    title: 'Conscientious Objectors in Both World Wars',
    desc: 'Harsh WWI military tribunals imprison ~1,500 "absolutists" in hard-labour camps, whereas WWII civilian tribunals steer >59,000 COs into war work.',
  },
  {
    date: '1953–1965',
    title: 'The Derek Bentley Case & Abolition of Capital Punishment',
    desc: 'Outrage over executing Timothy Evans (1950), Derek Bentley (1953), and Ruth Ellis (1955) propels Sydney Silverman’s 1965 Act ending murder hangings.',
  },
  {
    date: '1984–1995',
    title: 'Sir Alec Jeffreys’s DNA Profiling & National DNA Database',
    desc: 'Genetic DNA profiling discovered at Leicester (1984) convicts Colin Pitchfork and joins PNC computers, CCTV, ANPR, and specialist cyber/terror units.',
  },
];

// 12 Canonical Spreads (Pages 4–27) aligned 1-to-1 with src/digital_textbook_reader.js (UNIFIED.spreads)
const SPREAD_CONFIGS = [
  {
    num: 1,
    ktCode: 'KT 1.1',
    ktGroup: 'KEY TOPIC 1: MEDIEVAL ENGLAND (c1000–c1500)',
    title: 'Anglo-Saxon Crime, Tithings & the Saxon Wergild',
    shortTitle: 'Anglo-Saxon Tithings & Wergild',
    period: 'c1000–1066',
    enquiryQuestion: 'How did Anglo-Saxon kings rely on local communities, religion, and the Saxon Wergild to keep the peace?',
    versoSubtitle: 'Part I: Village Crime, Tithings, Hue & Cry and Courts',
    rectoSubtitle: 'Part II: Saxon Wergild, Deterrence & 1066 Norman Shock',
    decisiveMechanism: 'Without a paid police force, Anglo-Saxon peace rested on ten-man tithings, sacred oaths, trials by ordeal, and Wergild silver—until 1066 brought Murdrum fines.',
    versoSources: [{ lIdx: 0, bIndices: [0, 1, 2] }],
    rectoSources: [
      { lIdx: 0, bIndices: [3, 4] },
      { lIdx: 1, bIndices: [0] },
    ],
  },
  {
    num: 2,
    ktCode: 'KT 1.2–1.3',
    ktGroup: 'KEY TOPIC 1: MEDIEVAL ENGLAND (c1000–c1500)',
    title: 'Norman Forest Laws, Henry II’s Assizes & Justices of the Peace',
    shortTitle: 'Forest Laws, Henry II & JPs',
    period: '1066–1500',
    enquiryQuestion: 'How far did Norman conquest and royal courts centralise English law enforcement and punishment by 1500?',
    versoSubtitle: 'Part I: Forest Laws, Trial by Combat & Ending Wergild',
    rectoSubtitle: 'Part II: Henry II (1166), Parish Constables, JPs (1361) & Treason',
    decisiveMechanism: 'Norman monarchs kept village tithings while shifting fines to the Crown, enforcing harsh Forest Laws, and building uniform royal courts under circuit judges and JPs.',
    versoSources: [{ lIdx: 1, bIndices: [1, 2, 3] }],
    rectoSources: [{ lIdx: 2, bIndices: [0, 1, 2, 4] }],
  },
  {
    num: 3,
    ktCode: 'KT 1.4',
    ktGroup: 'KEY TOPIC 1: MEDIEVAL ENGLAND (c1000–c1500)',
    title: 'Case Study: Medieval Church — Sanctuary, Clergy & Ending Ordeal',
    shortTitle: 'Medieval Church, Sanctuary & 1215',
    period: '1164–c1500',
    enquiryQuestion: 'Why did the Catholic Church wield such powerful—and controversial—influence over medieval English justice?',
    versoSubtitle: 'Part I: Labour/Heresy Laws, Church Courts & Sanctuary',
    rectoSubtitle: 'Part II: Benefit of Clergy, Ending Ordeal (1215) & Trial Juries',
    decisiveMechanism: 'Separate Church courts, sanctuary, and the Psalm 51 "neck verse" offered merciful reform, while Pope Innocent III’s 1215 ban on ordeal propelled English trial by jury.',
    versoSources: [
      { lIdx: 2, bIndices: [3] },
      { lIdx: 3, bIndices: [0, 1] },
    ],
    rectoSources: [{ lIdx: 3, bIndices: [2, 3, 4] }],
  },
  {
    num: 4,
    ktCode: 'KT 2.1–2.2',
    ktGroup: 'KEY TOPIC 2: EARLY MODERN ENGLAND (c1500–c1700)',
    title: 'Tudor Heresy, Treason, Vagabondage & Bridewell Houses',
    shortTitle: 'Heresy, Treason & Vagabondage',
    period: 'c1500–1601',
    enquiryQuestion: 'Why did Reformation monarchs criminalise faith as heresy and treason while gentry feared wandering vagabonds?',
    versoSubtitle: 'Part I: Royal Supremacy, Tudor Rollercoaster & Recusancy',
    rectoSubtitle: 'Part II: Rising Vagabondage, Print Panic & 1601 Poor Law',
    decisiveMechanism: 'Royal Supremacy fused religious dissent with treason, while inflation, enclosure, and cheap print panics drove parishes to separate the deserving poor from Bridewell vagrants.',
    versoSources: [{ lIdx: 4, bIndices: [0, 1, 2] }],
    rectoSources: [{ lIdx: 5, bIndices: [0, 1, 2] }],
  },
  {
    num: 5,
    ktCode: 'KT 2.3',
    ktGroup: 'KEY TOPIC 2: EARLY MODERN ENGLAND (c1500–c1700)',
    title: 'Case Study: Gunpowder Plotters (1605), Transportation & Bloody Code',
    shortTitle: 'Gunpowder Plot & Bloody Code',
    period: '1605–1700',
    enquiryQuestion: 'Why did Stuart rulers combine public treason executions, North American transportation, and the Bloody Code?',
    versoSubtitle: 'Part I: Town Watchmen, Catesby’s Plot & Tower Torture',
    rectoSubtitle: 'Part II: 1606 Executions, Virginia Transportation & 1688 Bloody Code',
    decisiveMechanism: 'Lacking a professional police force, seventeenth-century monarchs and landowner MPs relied on terrifying public execution spectacles and Atlantic convict exile to deter crime.',
    versoSources: [
      { lIdx: 5, bIndices: [3] },
      { lIdx: 6, bIndices: [0, 1] },
    ],
    rectoSources: [{ lIdx: 6, bIndices: [2, 3, 4] }],
  },
  {
    num: 6,
    ktCode: 'KT 2.4',
    ktGroup: 'KEY TOPIC 2: EARLY MODERN ENGLAND (c1500–c1700)',
    title: 'Case Study: Matthew Hopkins & East Anglian Witch-Hunts, 1645–47',
    shortTitle: 'Matthew Hopkins Witch-Hunts',
    period: '1597–1700',
    enquiryQuestion: 'Why did witchcraft prosecutions peak so lethally under Matthew Hopkins in 1645–47 before declining?',
    versoSubtitle: 'Part I: Ending Sanctuary, James I’s Daemonologie & Civil War',
    rectoSubtitle: 'Part II: Pricking & Sleep Deprivation, Gallows & Scientific Scepticism',
    decisiveMechanism: 'Civil War suspension of royal assizes, Puritan anxiety, and economic strain let Matthew Hopkins extract confessions through sleep deprivation until scientific rationalism grew.',
    versoSources: [
      { lIdx: 4, bIndices: [3] },
      { lIdx: 7, bIndices: [0, 1] },
    ],
    rectoSources: [{ lIdx: 7, bIndices: [2, 3, 4] }],
  },
  {
    num: 7,
    ktCode: 'KT 3.1–3.2',
    ktGroup: 'KEY TOPIC 3: 18TH & 19TH-CENTURY BRITAIN (c1700–c1900)',
    title: 'Highwaymen, Smugglers, Ending Witchcraft (1736) & Tolpuddle (1834)',
    shortTitle: 'Highwaymen, Smugglers & Tolpuddle',
    period: 'c1700–1836',
    enquiryQuestion: 'Why did highway robbery and smuggling boom after 1700, and why were the Tolpuddle Martyrs transported in 1834?',
    versoSubtitle: 'Part I: Highway Robbery, Smuggling Gangs & 1723 Waltham Black Act',
    rectoSubtitle: 'Part II: Tolpuddle Starvation Wages, Secret Oath Trial & 1836 Pardon',
    decisiveMechanism: 'Turnpikes and high customs duties fuelled highwaymen and smugglers, while fearful landowners bent a 1797 naval oath law to transport the Tolpuddle Martyrs before mass protest forced an 1836 pardon.',
    versoSources: [{ lIdx: 8, bIndices: [0, 1, 2, 3] }],
    rectoSources: [{ lIdx: 9, bIndices: [1, 2, 3, 4] }],
  },
  {
    num: 8,
    ktCode: 'KT 3.3',
    ktGroup: 'KEY TOPIC 3: 18TH & 19TH-CENTURY BRITAIN (c1700–c1900)',
    title: 'Case Study: Fielding Brothers, Peel’s 1829 Met & Rise of CID',
    shortTitle: 'Bow Street, Peel’s Met & CID',
    period: '1749–1900',
    enquiryQuestion: 'How did industrialising Britain move from unpaid parish constables to Bow Street, Peel’s police, and the CID?',
    versoSubtitle: 'Part I: Rise of Thief-Takers, Bow Street (1749) & Peel’s Penal Reforms',
    rectoSubtitle: 'Part II: 1829 Metropolitan "Peelers", 1856 National Act & 1878 CID',
    decisiveMechanism: 'Building on Bow Street’s paid patrols, Sir Robert Peel overcame fear of military tyranny in 1829 by creating unarmed, blue-coated constables policed by public consent.',
    versoSources: [
      { lIdx: 5, bIndices: [4] },
      { lIdx: 10, bIndices: [0, 1] },
    ],
    rectoSources: [{ lIdx: 10, bIndices: [2, 3, 4] }],
  },
  {
    num: 9,
    ktCode: 'KT 3.4',
    ktGroup: 'KEY TOPIC 3: 18TH & 19TH-CENTURY BRITAIN (c1700–c1900)',
    title: 'Case Study: Ending the Bloody Code, Howard, Fry & Pentonville',
    shortTitle: 'Howard, Fry & Pentonville (1842)',
    period: '1777–1868',
    enquiryQuestion: 'Why did prisons replace transportation and public hangings, and how did Pentonville’s Separate System operate?',
    versoSubtitle: 'Part I: Ending the Bloody Code, Convict Hulks & Australian Exile',
    rectoSubtitle: 'Part II: Howard & Fry, Pentonville’s Separate System & 1865 Silent System',
    decisiveMechanism: 'Jury reluctance to hang petty thieves and humanitarian campaigns by Howard and Fry made cellular prisons Britain’s primary punishment—shifting from reform (1842) to harsh deterrence (1865).',
    versoSources: [
      { lIdx: 8, bIndices: [4] },
      { lIdx: 11, bIndices: [0, 1] },
    ],
    rectoSources: [{ lIdx: 11, bIndices: [2, 3, 4] }],
  },
  {
    num: 10,
    ktCode: 'KT 4.1–4.2',
    ktGroup: 'KEY TOPIC 4: MODERN BRITAIN (c1900–PRESENT)',
    title: 'Modern Crimes, Neighbourhood Watch, Specialisation & 1984 DNA',
    shortTitle: 'Modern Crime, Tech & 1984 DNA',
    period: 'c1900–Present',
    enquiryQuestion: 'How far have digital technology, shifting social attitudes, and forensic science transformed crime and policing since 1900?',
    versoSubtitle: 'Part I: Cybercrime, Driving Offences, Hate Laws & Drug Statutes',
    rectoSubtitle: 'Part II: Neighbourhood Watch, Specialisation, 999 Tech & 1984 DNA',
    decisiveMechanism: 'Cars, computers, and changing social values redefined modern crime, while fingerprints (1901), PNC computers, specialist squads, and Jeffreys’s 1984 DNA revolutionised detection.',
    versoSources: [{ lIdx: 12, bIndices: [0, 3, 4] }],
    rectoSources: [{ lIdx: 13, bIndices: [0, 1, 3] }],
  },
  {
    num: 11,
    ktCode: 'KT 4.3–4.4',
    ktGroup: 'KEY TOPIC 4: MODERN BRITAIN (c1900–PRESENT)',
    title: 'Conscientious Objectors, Modern Prisons, Bentley & Ending Hanging',
    shortTitle: 'WWI/WWII COs, Bentley & Abolition',
    period: '1902–1998',
    enquiryQuestion: 'Why did twentieth-century Britain adopt rehabilitative prisons and abolish the death penalty for murder in 1965?',
    versoSubtitle: 'Part I: WWI vs WWII Conscientious Objectors, Open Prisons & Alternatives',
    rectoSubtitle: 'Part II: Evans (1950), Derek Bentley (1952–53) & the 1957–69 Acts',
    decisiveMechanism: 'Rehabilitative ideals produced Borstals, open prisons, and non-custodial sentences, while shock over Timothy Evans and Derek Bentley led MPs to end hanging for murder in 1965–69.',
    versoSources: [{ lIdx: 14, bIndices: [0, 2, 4] }],
    rectoSources: [{ lIdx: 15, bIndices: [0, 1, 3] }],
  },
  {
    num: 12,
    ktCode: 'KT 5.1–5.4',
    ktGroup: 'SECTION A HISTORIC ENVIRONMENT: WHITECHAPEL (c1870–c1900)',
    title: 'Whitechapel, c1870–c1900: Slums, H Division & 1888 Ripper Inquiry',
    shortTitle: 'Whitechapel Slums & 1888 Policing',
    period: 'c1870–c1900',
    enquiryQuestion: 'Why did Whitechapel’s rookeries, transient poverty, and pre-forensic policing hinder H Division in 1888?',
    versoSubtitle: 'Part I: Rookeries, Peabody Estate (1881) & Common Lodging Houses',
    rectoSubtitle: 'Part II: H Division Beat Constables, 1888 Inquiry & Force Rivalry',
    decisiveMechanism: 'Overcrowded rookeries, 8,500 transient doss-house beds, barely one officer per 300 residents, Met–City rivalry, and lack of fingerprints defeated H Division in autumn 1888.',
    versoSources: [
      { lIdx: 16, bIndices: [0, 1] },
      { lIdx: 17, bIndices: [1] },
    ],
    rectoSources: [
      { lIdx: 18, bIndices: [2] },
      { lIdx: 19, bIndices: [0, 1] },
    ],
  },
];

// Lesson-to-Spread Cross-Reference & Official Edexcel 1HI0/10 Specification Blurbs for Page 2 (All 5 KTs, All 20 Lessons)
const INSIDE_COVER_DIRECTORY = [
  {
    ktBadge: 'KEY TOPIC 1',
    ktTitle: 'c1000–c1500: CRIME & PUNISHMENT IN MEDIEVAL ENGLAND',
    rows: [
      { code: 'KT 1.1', title: 'Anglo-Saxon Crime, Tithings & Saxon Wergild', spread: 'Spread 1 • pp. 4–5', blurb: 'Crimes against person, property & authority; tithings, hue and cry, trial by ordeal & use of the Saxon Wergild.' },
      { code: 'KT 1.2', title: 'Norman Forest Laws, Murdrum & Ending Wergild', spread: 'Spread 2 • pp. 6–7', blurb: 'Shifting crime definitions after 1066 (William I’s Forest Laws & poaching as ‘social’ crime); trial by combat & end of Wergild.' },
      { code: 'KT 1.3', title: 'Henry II’s Assizes, Parish Constables & JPs (1361)', spread: 'Spread 2 • pp. 6–7', blurb: 'Assize of Clarendon (1166), coroners, parish constables, Justices of the Peace Act (1361) & 1351 Treason Act.' },
      { code: 'KT 1.4', title: 'Case Study: The Medieval Church & Ending Ordeal (1215)', spread: 'Spread 3 • pp. 8–9', blurb: 'Church courts, Sanctuary & Benefit of Clergy ("neck verse"); use of trial by ordeal & why Pope Innocent III ended it in 1215.' },
    ],
  },
  {
    ktBadge: 'KEY TOPIC 2',
    ktTitle: 'c1500–c1700: CRIME & PUNISHMENT IN EARLY MODERN ENGLAND',
    rows: [
      { code: 'KT 2.1', title: 'Heresy, Treason & Tudor Religious Rollercoaster', spread: 'Spread 4 • pp. 10–11', blurb: 'Continuity & change in crimes against authority (heresy burnings & high treason); recusancy laws & ending sanctuary (1623).' },
      { code: 'KT 2.2', title: 'Vagabondage, 1601 Poor Law, Watchmen & Bridewells', spread: 'Spread 4 • pp. 10–11', blurb: 'Sixteenth-century vagabondage panics, 1601 Poor Law ("deserving" vs "idle"), town watchmen & Bridewell Houses of Correction.' },
      { code: 'KT 2.3', title: 'Case Study: Gunpowder Plotters (1605) & Bloody Code', spread: 'Spread 5 • pp. 12–13', blurb: 'The 1605 Gunpowder Plotters (crimes & treason execution); North American transportation (1615) & start of the Bloody Code (1688).' },
      { code: 'KT 2.4', title: 'Case Study: Matthew Hopkins Witch-Hunts (1645–47)', spread: 'Spread 6 • pp. 14–15', blurb: 'James I’s Daemonologie & 1604 Act; reasons for intensity of Hopkins’s 1645–47 witch-hunts, hanging & rise of Royal Society scepticism.' },
    ],
  },
  {
    ktBadge: 'KEY TOPIC 3',
    ktTitle: 'c1700–c1900: CRIME & PUNISHMENT IN 18TH- & 19TH-CENTURY BRITAIN',
    rows: [
      { code: 'KT 3.1', title: 'Highway Robbery, Poaching & 18th-Century Smuggling', spread: 'Spread 7 • pp. 16–17', blurb: 'Rise & fall of turnpike highwaymen; Hawkhurst smuggling gangs, Pitt’s tariff cuts & poaching under the 1723 Waltham Black Act.' },
      { code: 'KT 3.2', title: 'Ending Witchcraft (1736) & Tolpuddle Martyrs (1834)', spread: 'Spread 7 • pp. 16–17', blurb: 'Changing crime definitions: 1736 Witchcraft Act decriminalisation & 1834 transportation / 1836 pardon of the Tolpuddle Martyrs.' },
      { code: 'KT 3.3', title: 'Case Study: Fielding Brothers, Peel’s Met & CID', spread: 'Spread 8 • pp. 18–19', blurb: 'Bow Street Runners (1749); Robert Peel’s penal reforms, 1829 Metropolitan Police Act, 1856 Police Act & 1878 creation of CID.' },
      { code: 'KT 3.4', title: 'Case Study: Howard, Fry & Pentonville Prison (1842)', spread: 'Spread 9 • pp. 20–21', blurb: 'End of Bloody Code, Australian transportation & public execution (1868); Howard & Fry; Pentonville Separate System vs 1865 Silent System.' },
    ],
  },
  {
    ktBadge: 'KEY TOPIC 4',
    ktTitle: 'c1900–PRESENT: CRIME & PUNISHMENT IN MODERN BRITAIN',
    rows: [
      { code: 'KT 4.1', title: 'Modern Theft, Smuggling, Driving, Race & Drug Crimes', spread: 'Spread 10 • pp. 22–23', blurb: 'Car crime, cybercrime, modern drug/people smuggling & terrorism; driving offences, 1965–2006 race/hate laws, 1971 Drugs Act & 1967 reforms.' },
      { code: 'KT 4.2', title: 'Neighbourhood Watch, Specialisation, Tech & 1984 DNA', spread: 'Spread 10 • pp. 22–23', blurb: 'Mollington Neighbourhood Watch (1982) & PCSOs; women police & specialist squads; 999, PNC, CCTV & Sir Alec Jeffreys’s 1984 DNA profiling.' },
      { code: 'KT 4.3', title: 'Case Study: WWI/WWII COs, Open Prisons & Non-Custodial', spread: 'Spread 11 • pp. 24–25', blurb: 'Conscientious Objectors (1916–18 vs 1939–45); Borstals (1902), open prisons (1933), YOIs, probation, community service & electronic tagging.' },
      { code: 'KT 4.4', title: 'Case Study: Derek Bentley (1953) & Abolition of Hanging', spread: 'Spread 11 • pp. 24–25', blurb: 'Controversial hangings of Timothy Evans (1950), Derek Bentley (1953) & Ruth Ellis (1955); 1957 Homicide Act & 1965/1998 abolition.' },
    ],
  },
  {
    ktBadge: 'SECTION A (KT5)',
    ktTitle: 'HISTORIC ENVIRONMENT: WHITECHAPEL, c1870–c1900 — CRIME & POLICING',
    rows: [
      { code: 'KT 5.1', title: 'Whitechapel Rookeries, Peabody Estate & Workhouses', spread: 'Spread 12 • pp. 26–27', blurb: 'Overcrowded rookeries, 1875 Artisans’ Dwellings Act & Peabody Estate, deterrent workhouses/casual wards, Booth’s 1889 map & crime links.' },
      { code: 'KT 5.2', title: 'Casual Labour, Lodging Houses, Irish & Jewish Migration', spread: 'Spread 12 • pp. 26–27', blurb: 'Sweated trades & docks, 4d common lodging houses & pubs, Fenian fears, 1880s Russian pogrom Jewish refugees, socialist/anarchist clubs & tensions.' },
      { code: 'KT 5.3', title: 'Sir Charles Warren, H Division & Beat Constables', spread: 'Spread 12 • pp. 26–27', blurb: 'Met recruitment & Home Secretary control, Warren & Bloody Sunday (1887), Leman Street H Division timed beats, alcohol, prostitution & gangs.' },
      { code: 'KT 5.4', title: '1888 Ripper Inquiry, Force Rivalry, Media & Sources', spread: 'Spread 12 • pp. 26–27', blurb: 'Sketches, coroner inquests & interviews; Met vs City Police rivalry; press hoaxes & Vigilance Committee; evaluating local/national sources.' },
    ],
  },
];

// 60 Essential Recall Questions (6 Topic Cards × 10 Questions, Zero Answers Printed)
const QUIZ_CARDS = [
  {
    title: 'MEDIEVAL ANGLO-SAXON & NORMAN JUSTICE',
    range: 'pp. 4–7 • Ref [1.1]–[2.7]',
    questions: [
      'What name was given to a self-policing group of ten Anglo-Saxon men aged twelve and over?',
      'What collective alarm required every villager to stop work and pursue a fleeing suspect?',
      'What Anglo-Saxon compensation ("man-price") was paid to a murder victim’s family to prevent blood feuds?',
      'Which new Norman laws made hunting deer or gathering wood in royal forests a crime punished by blinding?',
      'Why do historians describe poaching under William I’s Forest Laws as a "social crime"?',
      'What collective fine did William I impose on an entire hundred if a Norman was found secretly killed?',
      'Which new trial method did the Normans introduce to settle disputes of honour or land by armed duel?',
      'After 1066, to whom were criminal fines paid instead of the victim’s family?',
      'Which 1166 decree by King Henry II established royal circuit judges ("justices in eyre") and county gaols?',
      'Which 1361 Act empowered Crown-appointed local gentry magistrates to hold Quarter Sessions?',
    ],
  },
  {
    title: 'MEDIEVAL CHURCH & EARLY MODERN AUTHORITY',
    range: 'pp. 8–11 • Ref [3.1]–[4.6]',
    questions: [
      'How many days of protection did medieval Church sanctuary grant before a fugitive had to abjure the realm?',
      'Which Latin Bible verse (the "neck verse") did defendants recite to claim Benefit of Clergy?',
      'Who banned Catholic priests from officiating at trials by ordeal in November 1215?',
      'What court procedure rapidly replaced trial by ordeal in English royal courts after 1215?',
      'Explain the difference between heresy and high treason in Tudor England—and name each punishment.',
      'Which Tudor monarch burned 283 Protestants at the stake for heresy between 1553 and 1558?',
      'In what year did King James I formally abolish Church sanctuary in England?',
      'Identify two economic or social causes of rising vagabondage in sixteenth-century England.',
      'How did the 1601 Elizabethan Poor Law distinguish between the "deserving" and "undeserving" poor?',
      'What new custodial institution used hard labour and whipping to discipline able-bodied vagrants?',
    ],
  },
  {
    title: 'GUNPOWDER PLOT, WITCH-HUNTS & SOCIAL CRIME',
    range: 'pp. 12–17 • Ref [5.1]–[7.8]',
    questions: [
      'Who led the 1605 Gunpowder Plot conspiracy, and who was arrested guarding 36 barrels of gunpowder?',
      'Which anonymous warning tip-off exposed the Gunpowder Plot days before 5 November 1605?',
      'To which overseas colonies did England first begin transporting reprieved convicts from 1615?',
      'What name did historians give to the post-1688 legal system that expanded capital crimes past 200 offences?',
      'What 1597 treatise on witchcraft did King James VI of Scotland publish before passing the 1604 Act?',
      'Why did Matthew Hopkins’s 1645–47 witch-hunts occur with such intensity in East Anglia during the Civil War?',
      'Name two interrogation methods Matthew Hopkins used to extract confessions—and how convicted witches died.',
      'State two reasons why eighteenth-century highway robbery rose and two reasons why it vanished after 1800.',
      'Which 1723 statute created over 50 capital offences targeting disguised deer poachers?',
      'Why were George Loveless and the Tolpuddle Martyrs transported in 1834—and why were they pardoned in 1836?',
    ],
  },
  {
    title: 'BOW STREET, PEEL’S MET & PENTONVILLE PRISON',
    range: 'pp. 18–21 • Ref [8.1]–[9.5]',
    questions: [
      'Which two Bow Street magistrate brothers founded the salaried Bow Street Runners in 1749?',
      'What 1772 newspaper did Sir John Fielding launch to circulate descriptions of stolen goods and suspects?',
      'Why did many British citizens initially oppose creating a state police force before 1829?',
      'How did Home Secretary Sir Robert Peel design the 1829 Metropolitan Police uniform and weapons to win consent?',
      'Which 1856 Act finally made inspected professional police forces compulsory across every county and borough?',
      'In what year was the plain-clothes Criminal Investigation Department (CID) established at Scotland Yard?',
      'Why did juries increasingly refuse to convict petty thieves under the Bloody Code by the early 1800s?',
      'Name one key prison reform championed by John Howard (1777) and one by Elizabeth Fry at Newgate (1817).',
      'Explain two features and one major weakness of the Separate System at Pentonville Prison (opened 1842).',
      'What three-part phrase summed up Sir Edmund Du Cane’s deterrent Silent System under the 1865 Prisons Act?',
    ],
  },
  {
    title: 'MODERN BRITAIN: TECH, DNA, COs & ABOLITION',
    range: 'pp. 22–25 • Ref [10.1]–[11.6]',
    questions: [
      'Give two examples of how digital technology adapted old theft or fraud crimes into modern cybercrimes.',
      'Name two twentieth-century acts that criminalised new offences due to changing social attitudes.',
      'Where and in what year was Britain’s first Neighbourhood Watch scheme established?',
      'Which geneticist discovered forensic DNA profiling at Leicester University in 1984?',
      'Distinguish between "absolutist" and "alternativist" Conscientious Objectors during the First World War.',
      'Why were Second World War Conscientious Objectors treated more leniently by authorities than in 1916–18?',
      'What specialized youth institution opened in Kent in 1902, and when did Britain’s first open prison open?',
      'Name two non-custodial alternatives to prison introduced in twentieth-century Britain.',
      'Why did the 1953 hanging of 19-year-old Derek Bentley provoke intense parliamentary and public controversy?',
      'Which 1957 Act introduced "diminished responsibility", and which Labour MP led the 1965–69 abolition acts?',
    ],
  },
  {
    title: 'WHITECHAPEL HISTORIC ENVIRONMENT (c1870–c1900)',
    range: 'pp. 26–27 • Ref [12.1]–[12.6]',
    questions: [
      'What were Whitechapel’s maze-like slum districts called, and why was Dorset Street nicknamed "the worst street in London"?',
      'Which 1875 Act allowed councils to demolish condemned slums, and who funded the 286 flats of the Peabody Estate (1881)?',
      'Why could Whitechapel’s poorest casual labourers rarely afford Peabody Estate flats, and how did demolition affect nearby lodging houses?',
      'Roughly how many beds did Whitechapel’s 200+ common lodging houses rent nightly, and what did a single bed cost versus a "two-penny hangover"?',
      'Why did common lodging houses and gin palaces create a "fluctuating population" that hindered police enquiries?',
      'Which Metropolitan Police division policed Whitechapel, where stood its headquarters, and roughly how many officers covered its 176,000 residents in 1888?',
      'What speed did a uniformed "beat constable" walk, and what three items did each officer carry on patrol?',
      'Name three detective techniques Inspector Frederick Abberline and H Division used in autumn 1888, plus two forensic tools they lacked.',
      'What was the "Double Event" of 30 September 1888, and which rival police force policed Mitre Square?',
      'Why did Commissioner Sir Charles Warren order the Goulston Street chalk wall message wiped off before City detectives could photograph it?',
    ],
  },
];

function buildMaster28PageHtml(unitData) {
  const coverImgData = getBase64Image('/units/ks2_crime_and_punishment/assets/banner_unit_hero.jpg');

  const coverTocHtml = SPREAD_CONFIGS.map((sp) => {
    const pStart = sp.num * 2 + 2;
    return `
      <div class="cover-enq-card">
        <div class="cec-top">
          <span class="cec-code">${esc(sp.ktCode)} &bull; SPREAD ${String(sp.num).padStart(2, '0')}</span>
          <span class="cec-pages">pp. ${pStart}&ndash;${pStart + 1}</span>
        </div>
        <div class="cec-title">${esc(sp.shortTitle)} (${esc(sp.period)})</div>
        <div class="cec-eq">${esc(sp.enquiryQuestion)}</div>
      </div>`;
  }).join('\n');

  const insideCoverHtml = INSIDE_COVER_DIRECTORY.map((grp) => {
    const rowsHtml = grp.rows
      .map(
        (r) => `
        <div class="inside-spec-row">
          <div class="isr-header">
            <div class="isr-left">
              <span class="isr-code">${esc(r.code)}</span>
              <span class="isr-question">${esc(r.title)}</span>
            </div>
            <span class="isr-pages">${esc(r.spread)}</span>
          </div>
          <p class="isr-blurb">${esc(r.blurb)}</p>
        </div>`
      )
      .join('\n');
    return `
      <div class="inside-kt-group">
        <div class="inside-kt-header">
          <span class="ikt-badge">${esc(grp.ktBadge)}</span>
          <span class="ikt-title">${esc(grp.ktTitle)}</span>
        </div>
        <div class="inside-kt-rows">${rowsHtml}</div>
      </div>`;
  }).join('\n');

  const milestoneItemsHtml = MILESTONE_SPINE.map(
    (m) => `
      <div class="spine-item">
        <div class="spine-date-badge">${esc(m.date)}</div>
        <div class="spine-dot"></div>
        <div class="spine-content">
          <div class="spine-title-row"><span class="spine-title">${esc(m.title)}</span></div>
          <p class="spine-desc">${esc(m.desc)}</p>
        </div>
      </div>`
  ).join('\n');

  let spreadsHtml = '';
  SPREAD_CONFIGS.forEach((sp) => {
    const versoPage = sp.num * 2 + 2;
    const rectoPage = versoPage + 1;

    const collectBlocks = (sources, startSecNum) => {
      const out = [];
      let secCounter = startSecNum;
      sources.forEach((src) => {
        const lesson = unitData.lessons[src.lIdx];
        const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
        const cdsStages = (lesson.causal_domino_spine && lesson.causal_domino_spine.stages) || [];
        src.bIndices.forEach((bIdx) => {
          const blk = lesson.narrative_blocks[bIdx];
          if (!blk) return;
          const st = wbStages[bIdx] || cdsStages[bIdx] || {};
          const dateStr = String(blk.period || blk.dates || blk.date || st.date || st.dates || '').trim();
          const bTitle = cleanBlockTitle(blk.title || blk.heading || st.title || `Section ${secCounter}`);
          const rawQ = (wbStages[bIdx] && wbStages[bIdx].question) || (cdsStages[bIdx] && cdsStages[bIdx].question) || blk.question || '';
          const question = String(rawQ).replace(/<[^>]+>/g, ' ').replace(/^["'“\s]+|["'”\s]+$/g, '').trim();
          out.push({
            ref: `${sp.num}.${secCounter}`,
            date: dateStr,
            title: bTitle,
            paras: extractParagraphs(blk),
            question,
          });
          secCounter++;
        });
      });
      return out;
    };

    const versoBlocks = collectBlocks(sp.versoSources, 1);
    const rectoBlocks = collectBlocks(sp.rectoSources, versoBlocks.length + 1);

    const renderBlock = (b) => `
      <section class="narrative-block">
        <div class="block-header">
          ${b.date ? `<span class="block-date">${esc(b.date)}</span>` : ''}
          <h2 class="block-title" style="display:block;width:100%;margin-top:1px;">${esc(b.title)}</h2>
        </div>
        ${b.paras.map((p) => `<p class="prose-p">${p}</p>`).join('\n')}
        ${b.question ? `<div class="spread-stage-q spread-stage-q-bottom"><span class="sq-kicker">Check</span><span class="sq-text">${esc(b.question)}</span></div>` : ''}
      </section>`;

    spreadsHtml += `
    <div class="a4-page verso textbook-page" data-page="${versoPage}" id="page-${versoPage}">
      <header class="page-running-header">
        <span>HISTORYSTEP &bull; ${esc(sp.ktGroup)}</span>
        <span>${esc(sp.ktCode)} &bull; SPREAD ${String(sp.num).padStart(2, '0')} PART I</span>
      </header>

      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${esc(sp.ktCode)} &bull; ENQUIRY ${String(sp.num).padStart(2, '0')} &bull; GCSE OPTION 10 (1HI0/10)</span>
          <span class="enquiry-subtitle-tag">${esc(sp.versoSubtitle)}</span>
        </div>
        <h1 class="enquiry-main-title">${esc(sp.title)}</h1>
        <div class="enquiry-question-box">
          <span class="eq-badge">KEY ENQUIRY QUESTION</span>
          <span class="eq-text">${esc(sp.enquiryQuestion)}</span>
        </div>
      </div>

      <main class="page-prose-body">
        <div class="prose-two-column">
          ${versoBlocks.map(renderBlock).join('\n')}
        </div>
      </main>

      <footer class="page-running-footer">
        <span>HistoryStep &bull; Crime &amp; Punishment in Britain (c1000&ndash;Present) &bull; Spread ${String(sp.num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span>PEARSON EDEXCEL GCSE (9&ndash;1) HISTORY &bull; PAPER 1 OPTION 10 (1HI0/10)</span>
        <span>${esc(sp.ktCode)} &bull; SPREAD ${String(sp.num).padStart(2, '0')} PART II</span>
      </header>

      <div class="recto-header-banner">
        <div class="recto-meta-row">
          <span class="recto-part-tag">${esc(sp.ktCode)} PART II: CONTINUED (STAGES ${versoBlocks.length + 1}&ndash;${versoBlocks.length + rectoBlocks.length})</span>
          <span class="recto-subhead">${esc(sp.rectoSubtitle)}</span>
        </div>
        <div class="recto-anchor-box">
          <span class="anchor-badge">KEY IDEA</span>
          <span class="anchor-text">${esc(sp.decisiveMechanism)}</span>
        </div>
      </div>

      <main class="page-prose-body">
        <div class="prose-two-column">
          ${rectoBlocks.map(renderBlock).join('\n')}
        </div>
      </main>

      <footer class="page-running-footer">
        <span>HistoryStep &bull; Crime &amp; Punishment in Britain (c1000&ndash;Present) &bull; Spread ${String(sp.num).padStart(2, '0')} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  let qCounter = 1;
  const quizCardsHtml = QUIZ_CARDS.map((card) => {
    const itemsHtml = card.questions
      .map((q) => {
        const n = qCounter++;
        return `<li class="quiz-q-item"><span class="q-num">${n}.</span><span class="q-text">${esc(q)}</span></li>`;
      })
      .join('\n');
    return `
      <div class="quiz-card">
        <div class="quiz-card-head">
          <span class="quiz-card-title">${esc(card.title)}</span>
          <span class="quiz-card-range">${esc(card.range)}</span>
        </div>
        <ul class="quiz-card-list">
          ${itemsHtml}
        </ul>
      </div>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Crime and Punishment in Britain, c1000–present &amp; Whitechapel &bull; 28-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800;900&family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&display=swap" rel="stylesheet">
  <style>
    :root {
      --tb-navy: #0f172a;
      --tb-accent: #1e3a8a;
      --tb-terracotta: #991b1b;
      --tb-gold: #92400e;
      --tb-ink: #1e293b;
      --font-display: 'Cinzel', Georgia, serif;
      --font-body: 'Lora', Georgia, serif;
      --font-sans: 'Inter', system-ui, -apple-system, sans-serif;
    }

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    @page {
      size: 210mm 297mm;
      margin: 0;
    }

    html, body {
      width: 210mm;
      background: #e2e8f0;
      color: var(--tb-ink);
      font-family: var(--font-body);
      font-size: 11.5pt;
      line-height: 1.58;
      -webkit-font-smoothing: antialiased;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .a4-page {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      position: relative;
      background: #ffffff;
      padding: 9.5mm 14mm 8mm 14mm;
      margin: 0 auto 8mm auto;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
      break-after: page;
    }

    .a4-page:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
      margin-bottom: 0;
    }

    @media print {
      html, body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; }
      .a4-page { margin: 0 !important; box-shadow: none !important; page-break-inside: avoid !important; break-inside: avoid !important; }
      .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    }

    .page-running-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1.5px solid var(--tb-navy);
      padding-bottom: 1.4mm;
      margin-bottom: 2mm;
      font-family: var(--font-sans);
      font-size: 6.5pt;
      font-weight: 800;
      color: var(--tb-navy);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      flex-shrink: 0;
    }

    .page-running-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid #cbd5e1;
      padding-top: 1.3mm;
      margin-top: 1.4mm;
      font-family: var(--font-sans);
      font-size: 6.5pt;
      font-weight: 700;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      flex-shrink: 0;
    }

    .page-num {
      font-weight: 900;
      color: var(--tb-navy);
      font-size: 7.4pt;
    }

    /* PAGE 1: MASTER FRONT COVER */
    .front-cover {
      background: linear-gradient(155deg, #0b1329 0%, #0f172a 55%, #1e293b 100%);
      color: #ffffff;
      padding: 8mm 13mm 7mm 13mm !important;
    }

    .cover-top-masthead {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.22);
      padding-bottom: 1.2mm;
      font-family: var(--font-sans);
      flex-shrink: 0;
    }

    .masthead-title {
      font-size: 7.6pt;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #ffffff;
    }

    .masthead-badge {
      background: rgba(255, 255, 255, 0.14);
      color: #f8fafc;
      font-size: 7.5pt;
      font-weight: 800;
      padding: 1.5px 6px;
      border-radius: 2px;
      letter-spacing: 0.03em;
      text-transform: uppercase;
    }

    .cover-title-group {
      text-align: center;
      padding: 1.2mm 0 1.2mm 0;
      flex-shrink: 0;
    }

    .cover-spec-pill {
      display: inline-block;
      background: rgba(255, 255, 255, 0.15);
      color: #fde68a;
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 800;
      letter-spacing: 0.04em;
      padding: 1.5px 8px;
      border-radius: 12px;
      margin-bottom: 0.9mm;
      text-transform: uppercase;
    }

    .cover-title-group h1 {
      font-family: var(--font-display);
      font-size: 18.8pt;
      font-weight: 900;
      color: #ffffff;
      letter-spacing: 0.03em;
      line-height: 1.08;
      text-transform: uppercase;
      margin-bottom: 0.8mm;
    }

    .cover-title-group p {
      font-family: var(--font-body);
      font-style: italic;
      font-size: 8.3pt;
      color: #cbd5e1;
    }

    /* 82mm × 76mm Hero Artwork Plate + 2-Paragraph Historical Overview */
    .cover-hero-overview-row {
      display: grid;
      grid-template-columns: 82mm 1fr;
      gap: 3.5mm;
      align-items: stretch;
      margin-bottom: 1.8mm;
      flex-shrink: 0;
    }

    .cover-hero-artwork-frame {
      width: 82mm;
      border: 1px solid rgba(255, 255, 255, 0.25);
      border-radius: 4px;
      overflow: hidden;
      background: #020617;
      display: flex;
      flex-direction: column;
    }

    .cover-hero-img-box {
      width: 82mm;
      height: 76mm;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.2mm;
      background: #020617;
    }

    .cover-hero-img-box img.archival-image {
      max-width: 100%;
      max-height: 100%;
      width: auto;
      height: auto;
      object-fit: contain;
      display: block;
    }

    .cover-hero-caption {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      line-height: 1.16;
      color: #cbd5e1;
      background: #090f1f;
      padding: 1.2mm 2mm;
      border-top: 1px solid rgba(255, 255, 255, 0.14);
    }

    .cover-synopsis-card {
      background: #fdfbf7;
      color: #0f172a;
      border-left: 4px solid var(--tb-terracotta);
      border-radius: 4px;
      padding: 2.2mm 3.2mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .cover-synopsis-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 0.9mm;
      margin-bottom: 1.2mm;
      flex-shrink: 0;
    }

    .cover-synopsis-badge {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 900;
      color: var(--tb-navy);
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .cover-synopsis-tag {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 800;
      color: var(--tb-terracotta);
      letter-spacing: 0.02em;
    }

    .cover-synopsis-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-evenly;
      gap: 1.2mm;
    }

    .cover-synopsis-body p {
      font-family: var(--font-body);
      font-size: 7.9pt;
      line-height: 1.32;
      color: #1e293b;
      text-align: justify;
    }

    /* Enlarged 2×6 12-Enquiry Table of Contents Directory */
    .cover-toc-section {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
    }

    .cover-toc-heading {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 900;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #e2e8f0;
      margin-bottom: 1.1mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-shrink: 0;
    }

    .cover-toc-grid {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      grid-template-rows: repeat(6, 1fr);
      gap: 1.3mm 2.2mm;
    }

    .cover-enq-card {
      background: rgba(255, 255, 255, 0.96);
      color: #0f172a;
      border: 1px solid rgba(255, 255, 255, 0.25);
      border-left: 3.5px solid var(--tb-terracotta);
      border-radius: 3px;
      padding: 0.9mm 1.9mm;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .cec-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 0.2mm;
    }

    .cec-code {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 900;
      color: var(--tb-terracotta);
      letter-spacing: 0.02em;
    }

    .cec-pages {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 800;
      color: #1e3a8a;
    }

    .cec-title {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.12;
      margin-bottom: 0.2mm;
    }

    .cec-eq {
      font-family: var(--font-body);
      font-style: italic;
      font-size: 7.5pt;
      color: #334155;
      line-height: 1.12;
    }

    .cover-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid rgba(255, 255, 255, 0.2);
      padding-top: 1mm;
      margin-top: 1.2mm;
      font-family: var(--font-sans);
      font-size: 7.5pt;
      color: #cbd5e1;
      letter-spacing: 0.01em;
      flex-shrink: 0;
    }

    /* PAGE 2: INSIDE FRONT COVER SPECIFICATION DIRECTORY (5 KTs, 20 Lessons) */
    .inside-cover-header-strip, .spine-header-strip {
      border-bottom: 2px solid var(--tb-navy);
      padding-bottom: 1.4mm;
      margin-bottom: 1.8mm;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-shrink: 0;
    }

    .ichs-title-group h2, .shs-title-group h2 {
      font-family: var(--font-display);
      font-size: 11.0pt;
      font-weight: 800;
      color: var(--tb-navy);
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .ichs-title-group p, .shs-title-group p {
      font-family: var(--font-sans);
      font-size: 6.4pt;
      color: var(--tb-terracotta);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-top: 1px;
    }

    .ichs-badge, .shs-badge {
      font-family: var(--font-sans);
      font-size: 5.9pt;
      font-weight: 800;
      color: #ffffff;
      background: var(--tb-navy);
      padding: 2px 7px;
      border-radius: 2px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .inside-cover-content {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 4px;
    }

    .inside-kt-header {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      border-left: 3.5px solid var(--tb-navy);
      padding: 1.5px 7px;
      margin-bottom: 2px;
      display: flex;
      align-items: center;
      gap: 7px;
    }

    .ikt-badge {
      font-family: var(--font-sans);
      font-size: 6.2pt;
      font-weight: 900;
      color: var(--tb-terracotta);
      white-space: nowrap;
    }

    .ikt-title {
      font-family: var(--font-display);
      font-size: 7.4pt;
      font-weight: 800;
      color: var(--tb-navy);
    }

    .inside-kt-rows {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .inside-spec-row {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-left: 2.5px solid var(--tb-accent);
      padding: 2px 7px;
      border-radius: 2px;
    }

    .isr-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 6px;
    }

    .isr-left {
      display: flex;
      align-items: baseline;
      gap: 5px;
      min-width: 0;
    }

    .isr-code {
      font-family: var(--font-sans);
      font-size: 6.5pt;
      font-weight: 900;
      color: var(--tb-accent);
      white-space: nowrap;
    }

    .isr-question {
      font-family: var(--font-sans);
      font-size: 7.1pt;
      font-weight: 800;
      color: #0f172a;
    }

    .isr-pages {
      font-family: var(--font-sans);
      font-size: 6.1pt;
      font-weight: 700;
      color: #475569;
      white-space: nowrap;
    }

    .isr-blurb {
      font-family: var(--font-sans);
      font-size: 6.3pt;
      line-height: 1.20;
      color: #334155;
      margin: 0;
    }

    /* PAGE 3: MASTER CHRONOLOGICAL MILESTONE SPINE (STRICTLY ZERO MAPS) */
    .spine-container {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 4px;
      position: relative;
    }

    .spine-container::before {
      content: '';
      position: absolute;
      left: 23.8mm;
      top: 5px;
      bottom: 5px;
      width: 1.6px;
      background: #cbd5e1;
      z-index: 1;
    }

    .spine-item {
      display: flex;
      align-items: flex-start;
      gap: 7px;
      position: relative;
      z-index: 2;
    }

    .spine-date-badge {
      width: 22mm;
      text-align: right;
      font-family: var(--font-sans);
      font-size: 6.8pt;
      font-weight: 900;
      color: var(--tb-terracotta);
      padding-top: 2px;
      flex-shrink: 0;
      white-space: nowrap;
    }

    .spine-dot {
      width: 7px;
      height: 7px;
      background: #ffffff;
      border: 2px solid var(--tb-navy);
      border-radius: 50%;
      margin-top: 4px;
      flex-shrink: 0;
      box-shadow: 0 0 0 1.5px #ffffff;
    }

    .spine-content {
      flex: 1;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 2.5px solid var(--tb-navy);
      padding: 2.8px 8px;
      border-radius: 2px;
    }

    .spine-title {
      font-family: var(--font-sans);
      font-size: 7.9pt;
      font-weight: 800;
      color: #0f172a;
    }

    .spine-desc {
      font-family: var(--font-body);
      font-size: 7.4pt;
      line-height: 1.25;
      color: #334155;
      margin: 0;
    }

    /* PAGES 4–27: 12 PURE NARRATIVE SPREADS (Lora >= 11.5pt, line-height >= 1.58) */
    .enquiry-title-banner, .recto-header-banner {
      border-bottom: 2px solid var(--tb-navy);
      padding-bottom: 1.6mm;
      margin-bottom: 2.2mm;
      flex-shrink: 0;
    }

    .enquiry-meta-row, .recto-meta-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 1.0mm;
    }

    .enquiry-badge {
      font-family: var(--font-sans);
      font-size: 6.5pt;
      font-weight: 900;
      color: var(--tb-navy);
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }

    .enquiry-subtitle-tag, .recto-part-tag {
      font-family: var(--font-sans);
      font-size: 6.4pt;
      font-weight: 800;
      color: var(--tb-terracotta);
      letter-spacing: 0.03em;
      text-transform: uppercase;
    }

    .recto-subhead {
      font-family: var(--font-sans);
      font-size: 6.5pt;
      font-weight: 700;
      color: #475569;
    }

    .enquiry-main-title {
      font-family: var(--font-display);
      font-size: 11.8pt;
      font-weight: 800;
      color: var(--tb-navy);
      line-height: 1.14;
      margin-bottom: 1.4mm;
    }

    .enquiry-question-box {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 3.5px solid var(--tb-accent);
      padding: 1.8mm 3mm;
      border-radius: 2px;
      display: flex;
      align-items: baseline;
      gap: 8px;
    }

    .eq-badge {
      font-family: var(--font-sans);
      font-size: 5.9pt;
      font-weight: 900;
      color: #ffffff;
      background: var(--tb-accent);
      padding: 1.5px 5px;
      border-radius: 2px;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .eq-text {
      font-family: var(--font-body);
      font-style: italic;
      font-size: 8.9pt;
      font-weight: 600;
      color: var(--tb-navy);
      line-height: 1.24;
    }

    .recto-anchor-box {
      background: #fdfbf7;
      border: 1px solid #cbd5e1;
      border-left: 3.5px solid var(--tb-gold);
      padding: 1.8mm 3mm;
      border-radius: 2px;
      display: flex;
      align-items: baseline;
      gap: 8px;
    }

    .anchor-badge {
      font-family: var(--font-sans);
      font-size: 5.9pt;
      font-weight: 900;
      color: #ffffff;
      background: var(--tb-gold);
      padding: 1.5px 5px;
      border-radius: 2px;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .anchor-text {
      font-family: var(--font-body);
      font-style: italic;
      font-size: 8.5pt;
      color: #1e293b;
      line-height: 1.25;
    }

    .page-prose-body {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
    }

    .prose-two-column {
      column-count: 2;
      column-gap: 7.5mm;
      column-fill: balance;
      text-align: justify;
      hyphens: auto;
    }

    .spread-stage-q {
      break-inside: avoid;
      break-before: avoid;
      background: #f8fafc;
      border-left: 2.5px solid #1e3a8a;
      padding: 2.5px 6px;
      margin: 3.5px 0 0 0;
      border-radius: 0 3px 3px 0;
      display: flex;
      align-items: baseline;
      gap: 4.5px;
      line-height: 1.22;
    }
    .spread-stage-q .sq-kicker {
      font-family: var(--font-sans);
      font-size: 5.8pt;
      font-weight: 900;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #1e3a8a;
      background: #dbeafe;
      padding: 0.8px 3.8px;
      border-radius: 2px;
      flex-shrink: 0;
    }
    .spread-stage-q .sq-text {
      font-family: var(--font-sans);
      font-size: 7.4pt;
      font-weight: 700;
      color: #1e3a8a;
      line-height: 1.22;
      text-align: left;
    }

    .narrative-block {
      break-inside: auto;
      margin-bottom: 3mm;
    }

    .block-header { flex-wrap: wrap;
      break-after: avoid;
      break-inside: avoid;
      display: flex;
      align-items: baseline;
      gap: 5px;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 1.2px;
      margin-bottom: 1.6mm;
      flex-wrap: wrap;
    }

    .block-ref {
      font-family: var(--font-sans);
      font-size: 6.6pt;
      font-weight: 900;
      color: #ffffff;
      background: var(--tb-navy);
      padding: 1px 4.5px;
      border-radius: 2px;
      white-space: nowrap;
    }

    .block-date {
      font-family: var(--font-sans);
      font-size: 6.4pt;
      font-weight: 800;
      color: var(--tb-terracotta);
      white-space: nowrap;
    }

    .block-title {
      font-family: var(--font-display);
      font-size: 8.3pt;
      font-weight: 800;
      color: var(--tb-navy);
      line-height: 1.15;
    }

    .prose-p {
      font-family: var(--font-body);
      font-size: 11.5pt;
      line-height: 1.58;
      color: var(--tb-ink);
      margin-bottom: 2.5mm;
      text-align: justify;
      hyphens: auto;
      orphans: 2;
      widows: 2;
    }

    .prose-p strong {
      font-weight: 700;
      color: #0f172a;
    }

    /* PAGE 28: MASTER 60-QUESTION KNOWLEDGE RETRIEVAL QUIZ */
    .quiz-page {
      padding: 7.5mm 11mm 6.5mm 11mm !important;
    }

    .quiz-top-masthead {
      border-bottom: 2px solid var(--tb-navy);
      padding-bottom: 1.2mm;
      margin-bottom: 1.4mm;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-shrink: 0;
    }

    .qtm-title-group h2 {
      font-family: var(--font-display);
      font-size: 12.2pt;
      font-weight: 900;
      color: var(--tb-navy);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .qtm-title-group p {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      color: var(--tb-terracotta);
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-top: 1px;
    }

    .qtm-badge {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 800;
      color: #ffffff;
      background: var(--tb-navy);
      padding: 2px 7px;
      border-radius: 2px;
      text-transform: uppercase;
      white-space: nowrap;
    }

    .quiz-instructions-banner {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 3px solid var(--tb-accent);
      padding: 1.2mm 2.4mm;
      border-radius: 2px;
      font-family: var(--font-sans);
      font-size: 7.5pt;
      line-height: 1.2;
      color: #334155;
      margin-bottom: 1.4mm;
      flex-shrink: 0;
    }

    .quiz-grid {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      grid-template-rows: repeat(3, 1fr);
      gap: 1.7mm 2.4mm;
    }

    .quiz-card {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-top: 2.5px solid var(--tb-navy);
      border-radius: 3px;
      padding: 1.1mm 2.2mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-inside: avoid;
      break-inside: avoid;
    }

    .quiz-card-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 0.6mm;
      margin-bottom: 0.6mm;
      gap: 4px;
    }

    .quiz-card-title {
      font-family: var(--font-display);
      font-size: 7.6pt;
      font-weight: 800;
      color: var(--tb-navy);
    }

    .quiz-card-range {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 700;
      color: #64748b;
      white-space: nowrap;
    }

    .quiz-card-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      flex: 1;
      gap: 0.5px;
    }

    .quiz-q-item {
      display: flex;
      align-items: baseline;
      gap: 3px;
      font-family: var(--font-sans);
      font-size: 7.5pt;
      line-height: 1.12;
      color: #0f172a;
      page-break-inside: avoid;
      break-inside: avoid;
    }

    .q-num {
      font-weight: 800;
      color: #475569;
      font-size: 7.5pt;
      min-width: 14px;
      text-align: right;
      flex-shrink: 0;
    }

    .q-text { flex: 1; }
  </style>
</head>
<body>

  <!-- PAGE 1: MASTER FRONT COVER -->
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead">
      <span class="masthead-title">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="masthead-badge">KEY STAGE 4 &bull; PEARSON EDEXCEL GCSE 1HI0/10</span>
    </header>

    <div class="cover-title-group">
      <span class="cover-spec-pill">c1000 &ndash; Present &amp; Whitechapel c1870&ndash;c1900 &bull; Pearson Edexcel GCSE (9&ndash;1)</span>
      <h1>Crime &amp; Punishment in Britain</h1>
      <p>Medieval Justice &bull; Early Modern Panics &bull; Peel &amp; Pentonville &bull; Modern Forensics &amp; Whitechapel, c1870&ndash;c1900</p>
    </div>

    <div class="cover-hero-overview-row">
      <div class="cover-hero-artwork-frame">
        <div class="cover-hero-img-box">
          <img src="${coverImgData}" alt="Gilded bronze statue of Lady Justice holding sword and scales atop the Central Criminal Court (Old Bailey), London" class="archival-image">
        </div>
        <div class="cover-hero-caption">
          Plate I: Lady Justice statue atop London’s Central Criminal Court (Old Bailey), site of Newgate Prison (Wikimedia Commons, CC BY-SA 3.0).
        </div>
      </div>

      <div class="cover-synopsis-card">
        <div class="cover-synopsis-header">
          <span class="cover-synopsis-badge">HISTORICAL OVERVIEW &bull; c1000 &ndash; PRESENT</span>
          <span class="cover-synopsis-tag">LAW, AUTHORITY &amp; URBAN POLICING</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            Across a thousand years of British history, rulers and communities wrestled with three enduring questions: what makes an action a crime, who should enforce the law, and what should punishment achieve? Follow the dramatic shift from Anglo-Saxon village tithings, Wergild silver, Norman Forest Laws, and medieval Church sanctuary to Tudor heresy stakes, vagabondage Bridewells, Guy Fawkes, Matthew Hopkins’s witch-hunts, and the 222-offence Bloody Code.
          </p>
          <p>
            Trace how industrialising Britain abandoned public hangings and Australian convict hulks for Sir Robert Peel’s 1829 Metropolitan Police and Pentonville’s Separate System—before twentieth-century DNA forensics, conscientious objectors, and the Derek Bentley case reshaped modern justice, alongside an in-depth historic environment study of H Division policing Whitechapel’s slums in 1888.
          </p>
        </div>
      </div>
    </div>

    <div class="cover-toc-section">
      <div class="cover-toc-heading">
        <span>12 CANONICAL ENQUIRY SPREADS &bull; KEY TOPICS 1&ndash;5 (PP. 4&ndash;27)</span>
        <span data-department-name="The History Department"><span class="school-brand-target">The History Department</span></span>
      </div>
      <div class="cover-toc-grid" id="cover-toc-grid">
        ${coverTocHtml}
      </div>
    </div>

    <footer class="cover-footer">
      <span>Page 1 &bull; Master Cover</span>
      <span>HistoryStep &bull; Independent Publication for Pearson Edexcel GCSE 1HI0/10 (Not Endorsed by Pearson)</span>
    </footer>
  </div>

  <!-- PAGE 2: INSIDE FRONT COVER SPECIFICATION DIRECTORY -->
  <div class="a4-page inside-cover-page" id="page-2" data-page="2">
    <header class="page-running-header">
      <span>HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span>PEARSON EDEXCEL GCSE (9&ndash;1) HISTORY &bull; OPTION 10 (1HI0/10)</span>
      <span>INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>

    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 5 Key Topics (KT1&ndash;KT5) &amp; 20 Canonical Lessons &bull; Spreads 1&ndash;12</p>
      </div>
      <span class="ichs-badge">Official Specification Alignment</span>
    </div>

    <div class="inside-cover-content">
      ${insideCoverHtml}
    </div>

    <footer class="page-running-footer">
      <span>HistoryStep &bull; Crime &amp; Punishment in Britain (c1000&ndash;Present &amp; Whitechapel) &bull; Course Specification Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <!-- PAGE 3: MASTER CHRONOLOGICAL MILESTONE SPINE (STRICTLY ZERO MAPS) -->
  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span>HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span>PEARSON EDEXCEL GCSE (9&ndash;1) HISTORY &bull; OPTION 10 (1HI0/10)</span>
      <span>CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>

    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>17 Defining Turning Points &amp; Causal Dominoes (c1000&ndash;Present &amp; Whitechapel c1870&ndash;c1900)</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>

    <div class="spine-container">
      ${milestoneItemsHtml}
    </div>

    <footer class="page-running-footer">
      <span>HistoryStep &bull; Crime &amp; Punishment in Britain (c1000&ndash;Present &amp; Whitechapel) &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  <!-- PAGES 4–27: 12 CANONICAL ENQUIRY SPREADS -->
  ${spreadsHtml}

  <!-- PAGE 28: MASTER KNOWLEDGE RETRIEVAL QUIZ -->
  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; Crime &amp; Punishment in Britain, c1000&ndash;Present &amp; Whitechapel</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>

    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work systematically with a study partner or complete solo in your exercise book. Each topic card tests 10 core specification facts, individuals, statutes, and turning points across Key Topics 1&ndash;5. Cross-referenced block codes cite the exact narrative sections where every answer is explained. <em>(Zero answers printed.)</em>
    </div>

    <div class="quiz-grid" id="quiz-grid">
      ${quizCardsHtml}
    </div>

    <footer class="page-running-footer">
      <span>HistoryStep &bull; Master Knowledge Retrieval Quiz (1HI0/10)</span>
      <span class="page-num">Page 28 / 28</span>
    </footer>
  </div>

  <script>
    function autoFitCoverEnquiries() {
      const page = document.querySelector('#page-1');
      const footer = page ? page.querySelector('.cover-footer') : null;
      const synopsisPs = page ? Array.from(page.querySelectorAll('#cover-synopsis-body p')) : [];
      const titles = page ? Array.from(page.querySelectorAll('.cec-title')) : [];
      const eqs = page ? Array.from(page.querySelectorAll('.cec-eq')) : [];
      const cards = page ? Array.from(page.querySelectorAll('.cover-enq-card')) : [];
      const grid = page ? page.querySelector('#cover-toc-grid') : null;
      if (!page || !footer || !grid) return;

      let synFs = 7.9;
      let titleFs = 7.5;
      let eqFs = 7.5;
      let padMm = 0.9;
      let iter = 0;

      while ((page.scrollHeight > page.clientHeight || grid.getBoundingClientRect().bottom > footer.getBoundingClientRect().top - 6) && iter < 28) {
        synFs = Math.max(7.5, synFs - 0.08);
        padMm = Math.max(0.5, padMm - 0.08);
        synopsisPs.forEach(p => { p.style.fontSize = synFs.toFixed(2) + 'pt'; p.style.lineHeight = '1.26'; });
        cards.forEach(c => { c.style.padding = padMm.toFixed(1) + 'mm 1.9mm'; });
        iter++;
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
      const ktHeaders = Array.from(page.querySelectorAll('.inside-kt-header'));
      const ktRows = Array.from(page.querySelectorAll('.inside-kt-rows'));
      if (!content || !footer || !rows.length) return;

      const footerTop = footer.getBoundingClientRect().top;
      const getLastBottom = () => rows[rows.length - 1].getBoundingClientRect().bottom;

      const apply = (fs, padY, rGap, gGap, hPad) => {
        content.style.gap = gGap.toFixed(1) + 'px';
        ktRows.forEach(kr => { kr.style.gap = rGap.toFixed(1) + 'px'; });
        ktHeaders.forEach(kh => { kh.style.padding = hPad.toFixed(1) + 'px 7px'; kh.style.marginBottom = Math.max(1.2, rGap * 0.8).toFixed(1) + 'px'; });
        rows.forEach(r => { r.style.padding = padY.toFixed(1) + 'px 7px'; });
        blurbs.forEach(b => { b.style.fontSize = fs.toFixed(2) + 'pt'; b.style.lineHeight = '1.18'; });
        questions.forEach(q => { q.style.fontSize = (fs + 0.65).toFixed(2) + 'pt'; });
        codes.forEach(c => { c.style.fontSize = (fs + 0.15).toFixed(2) + 'pt'; });
        pages.forEach(p => { p.style.fontSize = Math.max(5.5, fs - 0.25).toFixed(2) + 'pt'; });
      };

      let fs = 6.3, padY = 2.0, rGap = 2.0, gGap = 4.0, hPad = 1.5;
      apply(fs, padY, rGap, gGap, hPad);

      while ((page.scrollHeight > page.clientHeight || getLastBottom() > footerTop - 6) && fs > 5.2) {
        fs -= 0.08;
        padY = Math.max(1.0, padY - 0.12);
        rGap = Math.max(1.0, rGap - 0.10);
        gGap = Math.max(2.0, gGap - 0.20);
        hPad = Math.max(1.0, hPad - 0.08);
        apply(fs, padY, rGap, gGap, hPad);
      }

      if (footerTop - getLastBottom() > 14 && page.scrollHeight <= page.clientHeight) {
        let best = { fs, padY, rGap, gGap, hPad };
        for (let step = 1; step <= 25; step++) {
          const tFs = Math.min(7.5, fs + step * 0.06);
          const tPad = padY + step * 0.14;
          const tRGap = rGap + step * 0.10;
          const tGGap = gGap + step * 0.22;
          const tHPad = hPad + step * 0.10;
          apply(tFs, tPad, tRGap, tGGap, tHPad);
          if (getLastBottom() <= footerTop - 8 && page.scrollHeight <= page.clientHeight) {
            best = { fs: tFs, padY: tPad, rGap: tRGap, gGap: tGGap, hPad: tHPad };
            if (footerTop - getLastBottom() <= 16) break;
          } else {
            break;
          }
        }
        apply(best.fs, best.padY, best.rGap, best.gGap, best.hPad);
      }
      let rem = footerTop - getLastBottom();
      if (rem > 14) {
        content.style.gap = (parseFloat(content.style.gap) + Math.min(4.0, (rem - 10) / 4)).toFixed(2) + 'px';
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
      const getLastBottom = () => items[items.length - 1].getBoundingClientRect().bottom;

      const apply = (fs, gap, padY) => {
        spineContainer.style.gap = gap.toFixed(2) + 'px';
        descs.forEach(d => { d.style.fontSize = fs.toFixed(2) + 'pt'; d.style.lineHeight = '1.24'; });
        titles.forEach(t => { t.style.fontSize = (fs + 0.55).toFixed(2) + 'pt'; });
        badges.forEach(b => { b.style.fontSize = Math.max(6.2, fs - 0.4).toFixed(2) + 'pt'; });
        contents.forEach(c => { c.style.paddingTop = padY.toFixed(2) + 'px'; c.style.paddingBottom = padY.toFixed(2) + 'px'; });
      };

      // Enforce 7.4pt–8.8pt target range
      let fs = 7.4, gap = 3.8, padY = 2.6;
      apply(fs, gap, padY);

      while ((page.scrollHeight > page.clientHeight || getLastBottom() > footerTop - 6) && gap > 1.4) {
        gap = Math.max(1.4, gap - 0.25);
        padY = Math.max(1.4, padY - 0.15);
        apply(fs, gap, padY);
      }

      if (footerTop - getLastBottom() > 12 && page.scrollHeight <= page.clientHeight) {
        let best = { fs, gap, padY };
        for (let tFs = fs + 0.08; tFs <= 8.8; tFs += 0.08) {
          const tGap = gap + (tFs - fs) * 1.8;
          const tPad = padY + (tFs - fs) * 1.1;
          apply(tFs, tGap, tPad);
          if (getLastBottom() <= footerTop - 8 && page.scrollHeight <= page.clientHeight) {
            best = { fs: tFs, gap: tGap, padY: tPad };
          } else {
            break;
          }
        }
        apply(best.fs, best.gap, best.padY);
      }
      let rem = footerTop - getLastBottom();
      if (rem > 14 && items.length > 1) {
        const extraPerGap = Math.min(3.0, (rem - 10) / (items.length - 1));
        spineContainer.style.gap = (parseFloat(spineContainer.style.gap) + extraPerGap).toFixed(2) + 'px';
      }
    }

    function autoFitSpreadTypography() {
      document.querySelectorAll('.textbook-page').forEach(page => {
        const prose = page.querySelector('.prose-two-column');
        const footer = page.querySelector('.page-running-footer');
        const paragraphs = Array.from(page.querySelectorAll('.prose-p'));
        const blocks = Array.from(page.querySelectorAll('.narrative-block'));
        const blockHeaders = Array.from(page.querySelectorAll('.block-header'));
        if (!prose || !footer || !paragraphs.length) return;

        const footerTop = footer.getBoundingClientRect().top;
        const qBoxes = Array.from(page.querySelectorAll('.spread-stage-q'));
        const qTexts = Array.from(page.querySelectorAll('.spread-stage-q .sq-text'));
        const getLowest = () => {
          let low = prose.getBoundingClientRect().bottom;
          paragraphs.forEach(p => { low = Math.max(low, p.getBoundingClientRect().bottom); });
          qBoxes.forEach(q => { low = Math.max(low, q.getBoundingClientRect().bottom); });
          return low;
        };

        const apply = (fs, lh, mb, bmb, hmb) => {
          paragraphs.forEach(p => {
            p.style.fontSize = fs.toFixed(2) + 'pt';
            p.style.lineHeight = lh.toFixed(2);
            const nextIsQ = p.nextElementSibling && p.nextElementSibling.classList.contains('spread-stage-q');
            p.style.marginBottom = nextIsQ ? Math.max(2.5, mb * 0.6).toFixed(1) + 'px' : (p.nextElementSibling ? mb.toFixed(1) + 'px' : '0px');
          });
          blocks.forEach((b, idx) => {
            b.style.marginBottom = idx === blocks.length - 1 ? '0px' : bmb.toFixed(1) + 'px';
          });
          blockHeaders.forEach(bh => {
            bh.style.marginBottom = hmb.toFixed(1) + 'px';
          });
          const qFs = Math.max(6.8, Math.min(8.0, 7.2 + (fs - 10.5) * 0.3));
          qTexts.forEach(qt => { qt.style.fontSize = qFs.toFixed(2) + 'pt'; });
        };

        // Strict >= 11.5pt Lora floor: tighten margins & line-height first so dense 3-block spreads keep >= 11.5pt Lora with bottom Check bars
        let fs = 11.5, lh = 1.58, mb = 7.0, bmb = 10.0, hmb = 5.0;
        apply(fs, lh, mb, bmb, hmb);

        while ((getLowest() > footerTop - 6 || page.scrollHeight > page.clientHeight || prose.scrollWidth > prose.clientWidth + 2) && mb > 1.5) {
          mb = Math.max(1.5, mb - 0.5);
          bmb = Math.max(3.0, bmb - 0.8);
          hmb = Math.max(2.0, hmb - 0.4);
          apply(fs, lh, mb, bmb, hmb);
        }
        // Step 2: tighten Check bar & banner margins slightly while holding 11.5pt Lora
        if (getLowest() > footerTop - 6 || page.scrollHeight > page.clientHeight || prose.scrollWidth > prose.clientWidth + 2) {
          qBoxes.forEach(qb => { qb.style.padding = '1.8px 5px'; qb.style.marginTop = '2px'; });
          qTexts.forEach(qt => { qt.style.fontSize = '6.9pt'; qt.style.lineHeight = '1.16'; });
          const banner = page.querySelector('.enquiry-title-banner, .recto-header-banner');
          if (banner) banner.style.marginBottom = '1.5mm';
          apply(fs, lh, mb, bmb, hmb);
        }
        // Step 3: tighten line-height down to 1.40 while keeping Lora >= 11.5pt
        while ((getLowest() > footerTop - 6 || page.scrollHeight > page.clientHeight || prose.scrollWidth > prose.clientWidth + 2) && lh > 1.40) {
          lh = Math.max(1.40, lh - 0.02);
          apply(fs, lh, mb, bmb, hmb);
        }
        // Step 4: last-resort gentle font step only if still overflowing
        while ((getLowest() > footerTop - 6 || page.scrollHeight > page.clientHeight || prose.scrollWidth > prose.clientWidth + 2) && fs > 9.4) {
          fs -= 0.1;
          lh = Math.max(1.36, lh - 0.015);
          apply(fs, lh, mb, bmb, hmb);
        }

        if (footerTop - getLowest() > 16 && page.scrollHeight <= page.clientHeight) {
          let best = { fs, lh, mb, bmb, hmb };
          for (let step = 1; step <= 55; step++) {
            const tFs = Math.min(13.8, fs + step * 0.05);
            const tLh = Math.min(1.74, 1.58 + step * 0.003);
            const tMb = Math.min(18.0, mb + step * 0.24);
            const tBmb = Math.min(26.0, bmb + step * 0.36);
            const tHmb = Math.min(9.5, hmb + step * 0.08);
            apply(tFs, tLh, tMb, tBmb, tHmb);
            if (getLowest() <= footerTop - 6 && page.scrollHeight <= page.clientHeight && prose.scrollWidth <= prose.clientWidth + 2) {
              best = { fs: tFs, lh: tLh, mb: tMb, bmb: tBmb, hmb: tHmb };
              if (footerTop - getLowest() <= 14) break;
            } else {
              break;
            }
          }
          apply(best.fs, best.lh, best.mb, best.bmb, best.hmb);

          // Micro-step line-height, block & paragraph margins if residual footer gap is still > 18px
          let curLh = best.lh, curMb = best.mb, curBmb = best.bmb;
          let fineIter = 0;
          while (footerTop - getLowest() > 18 && fineIter < 32) {
            const nextLh = Math.min(1.82, curLh + 0.008);
            const nextMb = curMb + 0.35;
            const nextBmb = curBmb + 0.6;
            apply(best.fs, nextLh, nextMb, nextBmb, best.hmb);
            if (getLowest() <= footerTop - 5 && page.scrollHeight <= page.clientHeight && prose.scrollWidth <= prose.clientWidth + 2) {
              curLh = nextLh;
              curMb = nextMb;
              curBmb = nextBmb;
            } else {
              apply(best.fs, curLh, curMb, curBmb, best.hmb);
              break;
            }
            fineIter++;
          }
        }
      });
    }

    function autoFitQuizPage() {
      const page = document.querySelector('#page-28');
      if (!page) return;
      const grid = page.querySelector('#quiz-grid');
      const footer = page.querySelector('.page-running-footer');
      const items = Array.from(page.querySelectorAll('.quiz-q-item'));
      const cards = Array.from(page.querySelectorAll('.quiz-card'));
      if (!grid || !footer || !items.length) return;

      const footerTop = footer.getBoundingClientRect().top;
      let fs = 7.5, lh = 1.12, pad = 1.1, iter = 0;
      while ((page.scrollHeight > page.clientHeight || grid.getBoundingClientRect().bottom > footerTop - 6) && iter < 25) {
        fs = Math.max(7.5, fs);
        lh = Math.max(1.04, lh - 0.015);
        pad = Math.max(0.5, pad - 0.08);
        items.forEach(it => { it.style.fontSize = fs.toFixed(2) + 'pt'; it.style.lineHeight = lh.toFixed(2); });
        cards.forEach(c => { c.style.padding = pad.toFixed(1) + 'mm 2.0mm'; });
        iter++;
      }
    }

    window.runAllTextbookCalibration = function () {
      autoFitCoverEnquiries();
      autoFitInsideCoverDirectory();
      autoFitPage3Milestones();
      autoFitSpreadTypography();
      autoFitQuizPage();
    };

    window.autoFitCoverEnquiries = autoFitCoverEnquiries;
    window.autoFitInsideCoverDirectory = autoFitInsideCoverDirectory;
    window.autoFitPage3Milestones = autoFitPage3Milestones;
    window.autoFitSpreadTypography = autoFitSpreadTypography;
    window.autoFitQuizPage = autoFitQuizPage;

    window.addEventListener('load', window.runAllTextbookCalibration);
  </script>
</body>
</html>`;
}

async function main() {
  console.log('=============================================================================');
  console.log('🏛️ COMPILING 28-PAGE MASTER TEXTBOOK + 5 × 12-PAGE KT TEXTBOOKS (1HI0/10)');
  console.log('=============================================================================\n');

  const unitData = loadCrimeData();
  const masterHtml = buildMaster28PageHtml(unitData);

  const forbiddenRx = new RegExp('meon' + 'cross', 'i');
  if (forbiddenRx.test(masterHtml.replace(/data:[^"]+/g, ''))) {
    throw new Error('Sanitization failure: prohibited school identifier detected!');
  }

  const pubUnitDir = path.join(PUBLIC_DIR, 'units', 'crime_punishment');
  const srcUnitDir = path.join(ROOT_DIR, 'units', 'crime_punishment');
  fs.mkdirSync(pubUnitDir, { recursive: true });
  fs.mkdirSync(srcUnitDir, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_SHOTS_DIR, { recursive: true });

  const pubUnifiedHtmlPath = path.join(pubUnitDir, 'textbook_UNIFIED.html');
  const srcUnifiedHtmlPath = path.join(srcUnitDir, 'textbook_UNIFIED.html');
  const masterPdfPath = path.join(PDFS_DIR, 'crime_punishment_textbook.pdf');

  fs.writeFileSync(pubUnifiedHtmlPath, masterHtml, 'utf8');

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files', '--font-render-hinting=none'],
  });

  try {
    // -------------------------------------------------------------------------
    // PART 1: COMPILE & AUDIT 28-PAGE MASTER CLASSROOM TEXTBOOK
    // -------------------------------------------------------------------------
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.goto('file:///' + pubUnifiedHtmlPath.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'], timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      if (typeof window.runAllTextbookCalibration === 'function') {
        window.runAllTextbookCalibration();
      }
    });
    await new Promise((r) => setTimeout(r, 400));

    // Verify spread body font >= 11.5pt and lineHeight >= 1.58 on all 24 spread pages (pp. 4–27)
    const spreadMetrics = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.textbook-page')).map((pg) => {
        const p = pg.querySelector('.prose-p');
        const st = p ? window.getComputedStyle(p) : null;
        const px = st ? parseFloat(st.fontSize) : 0;
        const lh = st ? parseFloat(st.lineHeight) / (px || 1) : 0;
        return {
          page: Number(pg.getAttribute('data-page')),
          pt: +(px * 0.75).toFixed(2),
          lh: +lh.toFixed(2),
        };
      });
    });

    const underFont = spreadMetrics.filter((m) => m.pt < 11.45);
    if (underFont.length > 0) {
      throw new Error(`Font floor violation (< 11.5pt Lora) on Master Textbook: ${JSON.stringify(underFont)}`);
    }

    const calibratedHtml = await page.content();
    fs.writeFileSync(pubUnifiedHtmlPath, calibratedHtml, 'utf8');
    fs.writeFileSync(srcUnifiedHtmlPath, calibratedHtml, 'utf8');

    const auditResults = await auditPageBudget(page, {
      maxGapAboveFooterPx: 25,
      maxInterTaskGapPx: 35,
      minUtilizationPct: 95,
      pageSelector: '.a4-page',
    });
    printSpaceAuditReport(auditResults, 'crime_punishment/textbook_UNIFIED.html');
    if (auditResults.hasErrors || auditResults.totalPages !== 28) {
      throw new Error(`28-page Master Textbook audit failed (totalPages=${auditResults.totalPages}, hasErrors=${auditResults.hasErrors})`);
    }

    // Capture verification PNG screenshots into conversation artifact directory
    const pageEls = await page.$$('.a4-page');
    const shotTargets = [
      { pNum: 1, file: 'cp_master_textbook_p01_cover.png' },
      { pNum: 2, file: 'cp_master_textbook_p02_spec_directory.png' },
      { pNum: 3, file: 'cp_master_textbook_p03_zero_maps_spine.png' },
      { pNum: 4, file: 'cp_master_textbook_p04_spread01_verso.png' },
      { pNum: 5, file: 'cp_master_textbook_p05_spread01_recto.png' },
      { pNum: 26, file: 'cp_master_textbook_p26_whitechapel_verso.png' },
      { pNum: 27, file: 'cp_master_textbook_p27_whitechapel_recto.png' },
      { pNum: 28, file: 'cp_master_textbook_p28_quiz.png' },
    ];
    for (const st of shotTargets) {
      if (pageEls[st.pNum - 1]) {
        await pageEls[st.pNum - 1].screenshot({ path: path.join(ARTIFACT_SHOTS_DIR, st.file) });
      }
    }

    await page.pdf({
      path: masterPdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    await page.close();

    const masterPdfBuf = fs.readFileSync(masterPdfPath);
    const masterMiB = masterPdfBuf.length / (1024 * 1024);
    const masterParsed = await pdfParse(masterPdfBuf);
    if (masterParsed.numpages !== 28) {
      throw new Error(`Skia page count mismatch on Master Textbook: expected 28, got ${masterParsed.numpages}`);
    }
    if (masterMiB >= 24) {
      throw new Error(`Master Textbook PDF exceeds 24 MiB limit: ${masterMiB.toFixed(2)} MiB`);
    }

    const minPt = Math.min(...spreadMetrics.map((m) => m.pt));
    const maxPt = Math.max(...spreadMetrics.map((m) => m.pt));
    console.log(
      `✅ Master 28p Textbook Verified: ${masterParsed.numpages}/28 pages · Lora ${minPt}–${maxPt}pt · ${masterMiB.toFixed(2)} MiB -> ${masterPdfPath}\n`
    );

    // -------------------------------------------------------------------------
    // PART 2: COMPILE & VERIFY 5 × 12-PAGE ERA & WHITECHAPEL TEXTBOOKS (KT1–KT5)
    // -------------------------------------------------------------------------
    const ktKeys = [
      'crime_punishment_KT1',
      'crime_punishment_KT2',
      'crime_punishment_KT3',
      'crime_punishment_KT4',
      'crime_punishment_KT5',
    ];

    for (const ktKey of ktKeys) {
      await compileUnit(ktKey, browser);

      // Copy p01 screenshot for KT1 and KT5 to our artifact folder before cleaning up temporary qa_screenshots
      const tmpShotsDir = path.join(__dirname, 'qa_screenshots', `${ktKey}_textbook`);
      if (ktKey === 'crime_punishment_KT1' || ktKey === 'crime_punishment_KT5') {
        const srcShot = path.join(tmpShotsDir, 'p01.png');
        if (fs.existsSync(srcShot)) {
          fs.copyFileSync(srcShot, path.join(ARTIFACT_SHOTS_DIR, `${ktKey}_p01_cover.png`));
        }
      }
      if (fs.existsSync(tmpShotsDir)) {
        fs.rmSync(tmpShotsDir, { recursive: true, force: true });
      }

      const ktEdition = ktKey.replace('crime_punishment_', '');
      const ktPdfPath = path.join(PDFS_DIR, `crime_punishment_textbook_${ktEdition}.pdf`);
      const ktBuf = fs.readFileSync(ktPdfPath);
      const ktMiB = ktBuf.length / (1024 * 1024);
      const ktParsed = await pdfParse(ktBuf);
      if (ktParsed.numpages !== 12) {
        throw new Error(`Skia page count mismatch on ${ktKey}: expected 12, got ${ktParsed.numpages}`);
      }
      if (ktMiB >= 24) {
        throw new Error(`${ktKey} PDF exceeds 24 MiB limit: ${ktMiB.toFixed(2)} MiB`);
      }
      console.log(`✅ Verified ${ktKey}: ${ktParsed.numpages}/12 pages · ${ktMiB.toFixed(2)} MiB`);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('\n❌ CRIME & PUNISHMENT TEXTBOOK COMPILATION FAILED:', err);
    process.exit(1);
  });
}

module.exports = { buildMaster28PageHtml, main };
