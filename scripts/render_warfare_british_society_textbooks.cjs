/**
 * scripts/render_warfare_british_society_textbooks.cjs
 *
 * UNIFIED 28-PAGE PURE NARRATIVE MASTER CLASSROOM TEXTBOOK + 5 MODULAR KT TEXTBOOKS COMPILER
 * Pearson Edexcel GCSE (9–1) History Paper 1 Option 12 (1HI0/12):
 * Warfare and British society, c1250–present & London and the Second World War, 1939–45
 *
 * Outputs (matching src/data/unit_resources_catalog.js & src/digital_textbook_reader.js 100%):
 *  1. 28-Page Master Classroom Textbook:
 *     - HTML: public/units/warfare_british_society/textbook.html (+ textbook_UNIFIED.html & units/ mirrors)
 *     - PDF:  public/pdfs/warfare_british_society_textbook.pdf (EXACTLY 28 pages via pdf-parse, 0px overflow)
 *  2. 5 Modular Key Topic Classroom Textbooks:
 *     - KT1 (`medieval`, 12p):     textbook_medieval.html -> warfare_british_society_textbook_medieval.pdf
 *     - KT2 (`early_modern`, 12p): textbook_early_modern.html -> warfare_british_society_textbook_early_modern.pdf
 *     - KT3 (`18th_19th`, 12p):    textbook_18th_19th.html -> warfare_british_society_textbook_18th_19th.pdf
 *     - KT4 (`modern`, 12p):       textbook_modern.html -> warfare_british_society_textbook_modern.pdf
 *     - KT5 (`london_ww2`, 16p):   textbook_london_ww2.html -> warfare_british_society_textbook_london_ww2.pdf
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');
const { TEXTBOOK_UNIT_REGISTRY } = require('./components/master_textbook_registry.cjs');
const { compileUnit } = require('./compile_master_textbook.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const PDFS_DIR = path.join(PUBLIC_DIR, 'pdfs');
const SHOTS_DIR = path.join(
  'C:',
  'Users',
  'fives',
  '.gemini',
  'antigravity',
  'brain',
  'd1aa42c7-ccd7-4656-a762-da6f357e3e3d',
  'scratch',
  'textbook_shots',
);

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
    .replace(/\s{2,}/g, ' ')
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
    .replace(/^(?:Key\s*Topic|KT)\s*\d+(?:\.\d+[a-b]?)?\s*(?:Enquiry)?\s*[:\-–—]\s*/i, '')
    .replace(/^Case\s*Study(?:\s*\d+)?\s*[:\-–—]\s*/i, 'Case Study: ')
    .trim();
}

function cleanBlockTitle(raw) {
  return String(raw || '')
    .replace(/^(?:Stage\s*\d+|Act\s*[IVX\d]+|\[\d+\.\d+\])\s*[:\-–—\.]\s*/i, '')
    .trim();
}

function loadUnitData() {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'warfare_british_society.json'), 'utf8'));
}

// 17 Defining Causal Turning Points for Page 3 (STRICTLY ZERO MAPS ON PAGE 3, ZERO Ref [X.Y] CLUTTER)
const MILESTONE_SPINE = [
  {
    date: 'July 1298',
    title: 'Battle of Falkirk — Combined Arms Break the Schiltrons',
    desc: 'Edward I pairs Welsh longbowmen and heavy cavalry to shatter William Wallace’s static Scots spear schiltrons, establishing archery supremacy.',
  },
  {
    date: '1320s–1453',
    title: 'Gunpowder Cannon & Decline of Mounted Chivalry',
    desc: 'Wrought-iron siege bombards batter down high medieval castle curtain walls while cheap yew longbows eclipse armoured knights.',
  },
  {
    date: '25 Oct 1415',
    title: 'Battle of Agincourt — Stakes, Mud & Longbow Volleys',
    desc: 'Henry V’s 6,000 English archers use sharpened stakes and narrow Ploughed Wood terrain to break densely packed French men-at-arms.',
  },
  {
    date: 'c1500–1642',
    title: 'Pike-and-Shot Formations & Early Modern Firearms',
    desc: 'Spanish tercios blend 18-foot ash pikes with matchlock musketeers before lighter flintlocks and ring bayonets replace pikes cleanly.',
  },
  {
    date: 'Feb–June 1645',
    title: 'New Model Army & Battle of Naseby (14 June 1645)',
    desc: 'Parliament replaces failing regional militias with 22,000 centrally paid professionals; Cromwell’s disciplined horse win the decisive Civil War clash.',
  },
  {
    date: '1646–1689',
    title: 'Civilians Under Civil War & Birth of the Standing Army',
    desc: 'Purveyance, garrison taxation, and Parliamentarian plunder burden villages before Cromwell’s Major-Generals leave deep fear of military rule.',
  },
  {
    date: '18 June 1815',
    title: 'Battle of Waterloo — Squares, Cannister Shot & Wellington',
    desc: 'Wellington hides Brown Bess infantry behind Mont Saint Jean ridges, holding Allied squares firm against Ney’s charges until Blücher arrives.',
  },
  {
    date: '25 Oct 1854',
    title: 'Battle of Balaclava — Thin Red Line & Light Brigade',
    desc: 'Rifled Minié balls stop Russian cavalry cleanly, yet botched orders send the Light Brigade riding straight down North Valley’s gun-lined trap.',
  },
  {
    date: '1854–1881',
    title: 'War Reporting Crisis & Cardwell’s Army Reforms',
    desc: 'W.H. Russell’s Times dispatches and Roger Fenton’s camera expose Crimean chaos; Edward Cardwell abolishes purchase and branding (1871), followed by Childers’s 1881 reforms.',
  },
  {
    date: '1 July 1916',
    title: 'The Somme & Modern Industrialised Warfare (1914–18)',
    desc: 'Uncut barbed wire and machine guns kill 19,240 Britons on Day One before tanks, creeping barrages, and combined arms bring 1918 victory.',
  },
  {
    date: '1914–1945',
    title: 'DORA, Conscription, Munitionettes & Home Front Total War',
    desc: 'Two World Wars pull entire British populations into conscription, rationing, women’s war corps, and contrasting treatment of Conscientious Objectors.',
  },
  {
    date: 'Sept 1939–1940',
    title: 'Target London, Evacuation & Air Raid Precautions (ARP)',
    desc: 'Occupied French airfields put East End docks 30 minutes away; Operation Pied Piper, Anderson shelters, gas masks, and wardens mobilise Londoners.',
  },
  {
    date: 'Sept 1940–1945',
    title: 'Black Saturday, Incendiaries, V1 Doodlebugs & Deptford V2',
    desc: 'Fifty-seven consecutive Blitz nights ignite London docks and St Paul’s before supersonic V2 rockets strike New Cross Woolworths silently (Nov 1944).',
  },
  {
    date: '1940–1943',
    title: 'Underground Shelters, Mickey’s Shelter & Bethnal Green',
    desc: 'Tube platforms shelter hundreds of thousands; Stepney wins safer bunks while bombing tragedy strikes South Hallsville (1940) and Bethnal Green (1943).',
  },
  {
    date: '1940–1945',
    title: 'Monarchs at the Palace, Whitehall Bunker & MOI Morale',
    desc: 'Royal Family solidarity, Churchill’s Cabinet War Rooms, Dig for Victory, censorship, and Mass Observation shape civilian morale across wartime London.',
  },
  {
    date: '1945–1990',
    title: 'Cold War Nuclear Deterrent, National Service & TV Scrutiny',
    desc: 'Polaris/Trident deterrence avoids superpower clash, peacetime National Service ends (1960), and uncensored war TV transforms public attitudes.',
  },
  {
    date: 'Feb–Mar 2003',
    title: 'Anti-War Protest & The Iraq War (2003)',
    desc: 'Following London’s million-strong anti-war march (15 Feb 2003), GPS precision strikes and stealth warplanes defeat Saddam Hussein rapidly before urban insurgency erupts.',
  },
];

// 12 Canonical Spreads (Pages 4–27) covering ALL 22 lessons (110 narrative blocks total, ~380–465w per page)
const SPREAD_CONFIGS = [
  {
    num: 1,
    ktCode: 'KT 1.1–1.2',
    ktGroup: 'KEY TOPIC 1: MEDIEVAL WARFARE (c1250–c1500)',
    title: 'Medieval Armies, Weaponry, Recruitment & Civilians',
    shortTitle: 'Medieval Armies & Civilians',
    period: 'c1250–c1500',
    enquiryQuestion: 'How did weaponry, feudal recruitment, and medieval warfare reshape battlefield tactics and English village life?',
    versoSubtitle: 'Part I: Mounted Knights, Longbows, Schiltrons & Cannon',
    rectoSubtitle: 'Part II: Feudal Summons, Assize of Arms, Taxes & Chevauchées',
    decisiveMechanism: 'Cheap yew longbows and cannon undercut noble cavalry while feudal levies evolved into Crown-paid indenture armies funded by wool taxation.',
    versoSources: [{ lIdx: 0, bIndices: [0, 1, 2, 3, 4] }],
    rectoSources: [{ lIdx: 1, bIndices: [0, 1, 2, 3, 4] }],
  },
  {
    num: 2,
    ktCode: 'KT 1.3–1.4',
    ktGroup: 'KEY TOPIC 1: MEDIEVAL WARFARE (c1250–c1500)',
    title: 'Medieval Battle Case Studies: Falkirk (1298) & Agincourt (1415)',
    shortTitle: 'Falkirk (1298) & Agincourt (1415)',
    period: '1298 & 1415',
    enquiryQuestion: 'How did combined arms and Welsh longbowmen decide England’s greatest medieval battles against Scotland and France?',
    versoSubtitle: 'Part I: William Wallace’s Schiltrons & Edward I at Falkirk',
    rectoSubtitle: 'Part II: Henry V, Harfleur Dysentery, Wooden Stakes & Agincourt',
    decisiveMechanism: 'Combined arms at Falkirk and defensive palisades in narrow wet ploughland at Agincourt turned disciplined longbow fire into devastating victory.',
    versoSources: [{ lIdx: 2, bIndices: [0, 1, 2, 3, 4] }],
    rectoSources: [{ lIdx: 3, bIndices: [0, 1, 2, 3, 4] }],
  },
  {
    num: 3,
    ktCode: 'KT 2.1–2.2',
    ktGroup: 'KEY TOPIC 2: EARLY MODERN WARFARE (c1500–c1700)',
    title: 'Pike-and-Shot, Standing Armies & the New Model Army',
    shortTitle: 'Pike-and-Shot & New Model Army',
    period: 'c1500–c1700',
    enquiryQuestion: 'How did gunpowder firearms and Parliament’s New Model Army transform combat and recruitment between 1500 and 1700?',
    versoSubtitle: 'Part I: Tercios, Matchlocks, Flintlocks & Birth of Standing Armies',
    rectoSubtitle: 'Part II: Trained Bands, Self-Denying Ordinance & Cromwell’s Troops',
    decisiveMechanism: 'Bayonet-equipped flintlocks gradually ended pike formations, while Parliament replaced amateur county levies with merit-promoted paid regulars.',
    versoSources: [{ lIdx: 4, bIndices: [0, 1, 2, 3, 4] }],
    rectoSources: [{ lIdx: 5, bIndices: [0, 1, 2, 3, 4] }],
  },
  {
    num: 4,
    ktCode: 'KT 2.3–2.4',
    ktGroup: 'KEY TOPIC 2: EARLY MODERN WARFARE (c1500–c1700)',
    title: 'Civilians Under Civil War & the Battle of Naseby (1645)',
    shortTitle: 'Civil War Civilians & Naseby',
    period: '1642–c1700',
    enquiryQuestion: 'What burden did Civil War armies place on British civilians, and why did Parliament’s New Model Army triumph at Naseby?',
    versoSubtitle: 'Part I: Requisitioning, Free Quarter, Taxes & Major-Generals',
    rectoSubtitle: 'Part II: Sulby Hedges, Rupert’s Blunder & Cromwell’s Victory at Naseby',
    decisiveMechanism: 'Heavy Civil War requisitioning forged lasting hatred of standing garrisons, even as Cromwell’s cavalry discipline crushed Charles at Naseby.',
    versoSources: [{ lIdx: 6, bIndices: [0, 1, 2, 3, 4] }],
    rectoSources: [{ lIdx: 7, bIndices: [0, 1, 2, 3, 4] }],
  },
  {
    num: 5,
    ktCode: 'KT 3.1–3.2',
    ktGroup: 'KEY TOPIC 3: 18TH & 19TH CENTURY WARFARE (c1700–c1900)',
    title: 'Industrial Weaponry, Cardwell’s Reforms & War Reporting',
    shortTitle: 'Industrial Weapons & Cardwell',
    period: 'c1700–c1900',
    enquiryQuestion: 'How did industrialisation, Edward Cardwell’s reforms, and Crimean war reporting transform Britain’s Victorian army?',
    versoSubtitle: 'Part I: Minié Rifles, Breech-Loaders, Railways & Steam Logistics',
    rectoSubtitle: 'Part II: Purchase of Commissions, Cardwell Reforms & W.H. Russell',
    decisiveMechanism: 'Mass-produced rifled guns and steam railways vastly magnified firepower while Fenton’s camera and Russell’s dispatches forced Cardwell’s 1870s overhaul.',
    versoSources: [{ lIdx: 8, bIndices: [0, 1, 2, 3, 4] }],
    rectoSources: [{ lIdx: 9, bIndices: [0, 1, 2, 3, 4] }],
  },
  {
    num: 6,
    ktCode: 'KT 3.3–3.4',
    ktGroup: 'KEY TOPIC 3: 18TH & 19TH CENTURY WARFARE (c1700–c1900)',
    title: 'Industrial Age Battles: Waterloo (1815) & Balaclava (1854)',
    shortTitle: 'Waterloo (1815) & Balaclava (1854)',
    period: '1815 & 1854',
    enquiryQuestion: 'How did ridge tactics save Waterloo while divided command produced Balaclava’s infamous Charge of the Light Brigade?',
    versoSubtitle: 'Part I: Squares, Reverse Slope & Blücher Arrive at Waterloo',
    rectoSubtitle: 'Part II: Thin Red Line, Heavy Brigade & Valley of Death Blunder',
    decisiveMechanism: 'Close infantry–artillery teamwork defeated Napoleon at Waterloo, whereas vague orders between Lord Raglan and Lord Lucan doomed 673 light horsemen.',
    versoSources: [{ lIdx: 10, bIndices: [0, 1, 2, 3, 4] }],
    rectoSources: [{ lIdx: 11, bIndices: [0, 1, 2, 3, 4] }],
  },
  {
    num: 7,
    ktCode: 'KT 4.1–4.2',
    ktGroup: 'KEY TOPIC 4: MODERN WARFARE (c1900–PRESENT)',
    title: 'Modern Weapons, Conscription, Home Front & Attitudes',
    shortTitle: 'Modern Weapons & Home Front',
    period: 'c1900–present',
    enquiryQuestion: 'How did industrialised total war, nuclear deterrence, and live media reshape armies and British society since 1900?',
    versoSubtitle: 'Part I: Tanks, Radar, Jet Planes, Nuclear Weapons & Precision Drones',
    rectoSubtitle: 'Part II: 1916 Conscription, COs, Women, DORA & Satellite War TV',
    decisiveMechanism: 'Two Total Wars drew every factory, farm, and woman into national service before post-1945 nuclear dread and live TV turned voters cautious.',
    versoSources: [{ lIdx: 12, bIndices: [0, 1, 2, 3, 4] }],
    rectoSources: [{ lIdx: 13, bIndices: [0, 1, 2, 3, 4] }],
  },
  {
    num: 8,
    ktCode: 'KT 4.3–4.4',
    ktGroup: 'KEY TOPIC 4: MODERN WARFARE (c1900–PRESENT)',
    title: '20th & 21st Century Wars: The Somme (1916) & Iraq (2003)',
    shortTitle: 'The Somme (1916) & Iraq (2003)',
    period: '1916 & 2003',
    enquiryQuestion: 'What contrasted trench attrition at the Somme (1916) with stealth high-tech air–land power during the 2003 Iraq War?',
    versoSubtitle: 'Part I: New Armies, Day-One Disaster & Douglas Haig Debate at Somme',
    rectoSubtitle: 'Part II: Smart Bombs, Rapid Conventional Victory & Basra Insurgency',
    decisiveMechanism: 'Industrial machine-gun attrition forced brutal trench adaptation on the Somme, whereas GPS precision shattered regular divisions fast yet struggled with peace.',
    versoSources: [{ lIdx: 14, bIndices: [0, 1, 2, 3, 4] }],
    rectoSources: [{ lIdx: 15, bIndices: [0, 1, 2, 3, 4] }],
  },
  {
    num: 9,
    ktCode: 'KT 5.1–5.2',
    ktGroup: 'HISTORIC ENVIRONMENT: LONDON & WWII (1939–45)',
    title: 'Target London, 1939 ARP & Early Air Attacks',
    shortTitle: 'Target London & Blitz Attacks',
    period: '1939–1945',
    enquiryQuestion: 'Why was London exposed by 1940, and how did German bombs escalate from Black Saturday to firestorms?',
    versoSubtitle: 'Part I: Docks, Evacuation, Gas Masks & Civil Shelters',
    rectoSubtitle: 'Part II: Police, Black Saturday, Incendiaries & Doodlebugs',
    decisiveMechanism: 'Forty-three percent of UK seaborne trade docked in East London, turning coastal Calais bases into lethal 30-minute launchpads.',
    versoSources: [{ lIdx: 16, bIndices: [0, 1, 2, 3] }],
    rectoSources: [{ lIdx: 16, bIndices: [4] }, { lIdx: 17, bIndices: [0, 1, 2] }],
  },
  {
    num: 10,
    ktCode: 'KT 5.2–5.3a',
    ktGroup: 'HISTORIC ENVIRONMENT: LONDON & WWII (1939–45)',
    title: 'V2 Rockets, Tube Shelters & ‘Mickey’s Shelter’',
    shortTitle: 'V2 Rockets & Tube Shelters',
    period: '1940–1945',
    enquiryQuestion: 'Why were V2 rockets unstoppable, and how did Underground platforms and Stepney campaigns protect families?',
    versoSubtitle: 'Part I: Deptford V2 Disaster, Scale of Toll & Deep Tubes',
    rectoSubtitle: 'Part II: Mickey’s Shelter, Hallsville School & Bethnal Green',
    decisiveMechanism: 'East End campaigns forced safer Tube and Tilbury bunks even while tragic direct hits and staircase crushes hit crowded refuges.',
    versoSources: [{ lIdx: 17, bIndices: [3, 4] }, { lIdx: 18, bIndices: [0, 1] }],
    rectoSources: [{ lIdx: 18, bIndices: [2, 3, 4] }],
  },
  {
    num: 11,
    ktCode: 'KT 5.3b–5.4',
    ktGroup: 'HISTORIC ENVIRONMENT: LONDON & WWII (1939–45)',
    title: 'Everyday Survival, Royal Solidarity & Whitehall Bunker',
    shortTitle: 'Daily Survival & Royals',
    period: '1939–1945',
    enquiryQuestion: 'How did Londoners adapt blackout daily life, cinemas, and royal leadership under air bombardment?',
    versoSubtitle: 'Part I: Blackout Hazards, Wapping Docks, Cinemas & Dancehalls',
    rectoSubtitle: 'Part II: Sport, Buckingham Palace, Cabinet Bunker & Allotments',
    decisiveMechanism: 'Royal and ministerial refusal to flee London joined everyday resilience across Myra Hess concerts, pubs, and allotment gardens.',
    versoSources: [{ lIdx: 19, bIndices: [0, 1, 2, 3] }],
    rectoSources: [{ lIdx: 19, bIndices: [4] }, { lIdx: 20, bIndices: [0, 1, 2] }],
  },
  {
    num: 12,
    ktCode: 'KT 5.4–5.5',
    ktGroup: 'HISTORIC ENVIRONMENT: LONDON & WWII (1939–45)',
    title: 'Firefighters, Blitz Aims, Censorship & Sources',
    shortTitle: 'Fire Crews, Propaganda & Sources',
    period: '1940–1945 & Skills',
    enquiryQuestion: 'How did British morale spin and censorship shape attitudes, and how do archives test Blitz utility?',
    versoSubtitle: 'Part I: Street Fire-Watchers, Operation Sealion & MOI Uplift',
    rectoSubtitle: 'Part II: Press D-Notices, Local vs National Sources & Section A',
    decisiveMechanism: 'Weighing staged MOI milkman optimism against secret Mass Observation notes and LCC Bomb Damage maps unlocks Paper 1 Section A.',
    versoSources: [{ lIdx: 20, bIndices: [3, 4] }, { lIdx: 21, bIndices: [0, 1] }],
    rectoSources: [{ lIdx: 21, bIndices: [2, 3, 4] }],
  },
];

// Page 2 Course Specification Directory across all 5 Key Topics (22 Canonical Lessons -> 12 Spreads)
const INSIDE_COVER_DIRECTORY = [
  {
    ktBadge: 'KEY TOPIC 1',
    ktTitle: 'Medieval Warfare & Society, c1250–c1500 (Spreads 1–2 • pp. 4–7)',
    rows: [
      { code: 'KT 1.1', title: 'Medieval Armies, Weapons & Knights', spread: 'Spread 1 • p. 4', blurb: 'Infantry dominance vs mounted knights, schiltrons, yew longbows, gunpowder cannon, and late-medieval combat tactics.' },
      { code: 'KT 1.2', title: 'Feudal Recruitment & Civilian Burden', spread: 'Spread 1 • p. 5', blurb: 'Feudal summons, Assize of Arms, paid indentures, purveyance, chevauchée raids, and war taxation.' },
      { code: 'KT 1.3–1.4', title: 'Case Studies: Falkirk (1298) & Agincourt (1415)', spread: 'Spread 2 • pp. 6–7', blurb: 'Edward I breaking Wallace’s schiltrons at Falkirk and Henry V’s stakes and longbowmen smashing French knights at Agincourt.' },
    ],
  },
  {
    ktBadge: 'KEY TOPIC 2',
    ktTitle: 'Early Modern Warfare & Society, c1500–c1700 (Spreads 3–4 • pp. 8–11)',
    rows: [
      { code: 'KT 2.1–2.2', title: 'Pike-and-Shot & New Model Army', spread: 'Spread 3 • pp. 8–9', blurb: 'Matchlocks, flintlocks, bayonets, standing army roots, Trained Bands, Self-Denying Ordinance & Cromwell’s New Model Army.' },
      { code: 'KT 2.3–2.4', title: 'Civil War Civilians & Battle of Naseby (1645)', spread: 'Spread 4 • pp. 10–11', blurb: 'Plunder, free quarter, siege ruin, fear of standing armies, and Cromwellian cavalry victory over Charles I at Naseby.' },
    ],
  },
  {
    ktBadge: 'KEY TOPIC 3',
    ktTitle: '18th & 19th Century Warfare, c1700–c1900 (Spreads 5–6 • pp. 12–15)',
    rows: [
      { code: 'KT 3.1–3.2', title: 'Industrial Weapons, Cardwell & Press', spread: 'Spread 5 • pp. 12–13', blurb: 'Rifled Minié bullets, breech-loaders, railways, telegraphy, purchase of commissions, Cardwell’s 1871 reforms, Fenton & Russell.' },
      { code: 'KT 3.3–3.4', title: 'Case Studies: Waterloo (1815) & Balaclava (1854)', spread: 'Spread 6 • pp. 14–15', blurb: 'Wellington’s infantry squares and Blücher defeating Napoleon; Thin Red Line and Light Brigade blunder in Crimea.' },
    ],
  },
  {
    ktBadge: 'KEY TOPIC 4',
    ktTitle: 'Modern Warfare & British Society, c1900–present (Spreads 7–8 • pp. 16–19)',
    rows: [
      { code: 'KT 4.1–4.2', title: 'Tech, Conscription, COs, Women & Media', spread: 'Spread 7 • pp. 16–17', blurb: 'Tanks, radar, jets, nuclear deterrence, drones, 1916–60 conscription, Conscientious Objectors, women, Home Front & war reporting.' },
      { code: 'KT 4.3–4.4', title: 'Case Studies: The Somme (1916) & Iraq (2003)', spread: 'Spread 8 • pp. 18–19', blurb: 'Trench warfare, Day One losses, General Haig debate vs precision-guided Iraq invasion, anti-war marches, and insurgency.' },
    ],
  },
  {
    ktBadge: 'KEY TOPIC 5',
    ktTitle: 'Historic Environment: London & WWII, 1939–45 (Spreads 9–12 • pp. 20–27)',
    rows: [
      { code: 'KT 5.1–5.2', title: 'Target London, 1939 ARP, Blitz & V2s', spread: 'Spread 9–10 • pp. 20–22', blurb: 'Thames docks, Pied Piper evacuation, gas masks, wardens, Black Saturday fires, incendiaries, V1s & Deptford Woolworths V2.' },
      { code: 'KT 5.3a', title: 'Shelters, Mickey’s Shelter & Disasters', spread: 'Spread 10 • pp. 22–23', blurb: 'Tube refuges, Stepney Mickey’s Shelter, South Hallsville School (Oct 1940) & Bethnal Green station crush (March 1943).' },
      { code: 'KT 5.3b–5.4', title: 'Daily Survival, Royals, Whitehall & Fire Crews', spread: 'Spread 11–12 • pp. 24–26', blurb: 'Blackout hazards, cinemas, Café de Paris, Buckingham Palace hits, Cabinet War Rooms, Dig for Victory & firefighters.' },
      { code: 'KT 5.5', title: 'Propaganda, Censorship & Section A Sources', spread: 'Spread 12 • pp. 26–27', blurb: 'MOI slogans, voluntary D-Notices, local vs national archive types (LCC Bomb Maps, Mass Observation) for Q2a/Q2b mastery.' },
    ],
  },
];

// Page 28 Master Retrieval Quiz: 6 Cards × 10 Compact Recall Questions (Qs 1–60)
const QUIZ_CARDS = [
  {
    title: 'KT1: MEDIEVAL (c1250–c1500)',
    range: 'pp. 4–7',
    questions: [
      'Why did mounted knights lose battlefield dominance after 1300?',
      'Which two weapons boosted Scottish foot and Welsh archers?',
      'How did heavy cannon change late medieval stone castle sieges?',
      'Contrast 40-day feudal knight service with paid royal indentures.',
      'What did "purveyance" and "chevauchée" mean for villagers?',
      'How did Edward I break Wallace’s schiltrons at Falkirk (1298)?',
      'What sickness thinned Henry V’s army at Harfleur in 1415?',
      'Give two tactical edges English archers held at Agincourt.',
      'How many yards could trained archers loose aimed bodkin arrows?',
      'Why couldn’t Edward I conquer Scotland straight after Falkirk?',
    ],
  },
  {
    title: 'KT2: EARLY MODERN (c1500–c1700)',
    range: 'pp. 8–11',
    questions: [
      'Why did Spanish tercios pair 18-foot pikes with matchlocks?',
      'Which weapon pair finally drove wooden pikes off battlefields?',
      'Why did MPs distrust permanent standing armies after 1655?',
      'What 1645 law stripped aristocratic MPs of field commands?',
      'How were New Model Army troops chosen, paid, and promoted?',
      'Name two hardships civilians endured under Civil War garrisons.',
      'What did "free quarter" mean for English farming families?',
      'Why did Fairfax hide infantry down Naseby’s reverse slope?',
      'What costly cavalry mistake did Prince Rupert make at Naseby?',
      'How did Oliver Cromwell’s reserve clinch victory at Naseby?',
    ],
  },
  {
    title: 'KT3: 18TH & 19TH C. (c1700–c1900)',
    range: 'pp. 12–15',
    questions: [
      'How did Bessemer steel change British firearms production?',
      'Why did conical Minié bullets triple accurate musket range?',
      'How did breech-loaders and railways speed up Victorian armies?',
      'Name three abuses ended by Cardwell’s 1868–81 reforms.',
      'Why did Russell’s Times articles and Fenton’s photos shock Britain?',
      'How did Wellington shield infantry from French guns at Waterloo?',
      'Why did French cavalry fail to break Waterloo squares?',
      'Whose late afternoon Prussian arrival doomed Napoleon at Waterloo?',
      'Which regiment halted Russian horse as "The Thin Red Line"?',
      'How did misread orders trigger the Charge of the Light Brigade?',
    ],
  },
  {
    title: 'KT4: MODERN WAR (c1900–PRESENT)',
    range: 'pp. 16–19',
    questions: [
      'Name two combat tech leaps introduced between 1914 and 1945.',
      'What Cold War role did Polaris and Trident submarines serve?',
      'In which year did Parliament pass male WWI conscription?',
      'Contrast 1916 military tribunals for COs with 1939 civilian ones.',
      'How did British women serve in factories and auxiliary corps?',
      'What sweeping 1914 law regulated docks, pubs, and censorship?',
      'How did 24-hour war TV reshape public views after 1960?',
      'Give two causes of Britain’s 57,470 Somme Day One losses.',
      'Summarise the historical debate over Sir Douglas Haig.',
      'Why did rapid 2003 Iraq victory stall in Basra insurgency?',
    ],
  },
  {
    title: 'KT5 (I): BLITZ & SHELTERS (1939–45)',
    range: 'pp. 20–23',
    questions: [
      'Why did East End docks leave London exposed after June 1940?',
      'Why did half of Sept 1939 Pied Piper evacuees return quickly?',
      'Contrast garden Anderson shelters with steel Morrison tables.',
      'Name three bomb types used during the 1940–41 London Blitz.',
      'Why did pouring water on blazing magnesium sticks worsen fires?',
      'How did V1 Doodlebug warnings differ from silent V2 rockets?',
      'How many shoppers died at New Cross Woolworths (Nov 1944)?',
      'Who won clean bunks and medical care in "Mickey’s Shelter"?',
      'What caused 400–600 deaths at South Hallsville School in 1940?',
      'What caused the 173-death Bethnal Green Tube crush in 1943?',
    ],
  },
  {
    title: 'KT5 (II): LIFE & SEC A SOURCES',
    range: 'pp. 24–27',
    questions: [
      'Name two street hazards caused by wartime window blackout.',
      'What tragedy struck Café de Paris dancers in March 1941?',
      'How did Buckingham Palace bombings strengthen royal solidarity?',
      'Where did Churchill’s team run the 24-hour Cabinet Map Room?',
      'Name two London public spaces converted for Dig for Victory.',
      'How did rooftop fire-watchers save St Paul’s Cathedral in 1940?',
      'Why did Hitler switch bombers onto London in September 1940?',
      'How did MOI milkman photos and D-Notices steer civilian mood?',
      'List all four local KT5.2 primary archival source types.',
      'State the four linked steps for Q2(b) Follow-Up Enquiries.',
    ],
  },
];

function buildMaster28PageHtml(unitData) {
  const coverImgData = getBase64Image('/images/warfare_british_society/unit_cover_warfare_british_society.jpg');

  const coverTocHtml = SPREAD_CONFIGS.map((sp) => {
    const pStart = sp.num * 2 + 2;
    return `
      <div class="cover-enq-card">
        <div class="cec-top">
          <span class="cec-code">${esc(sp.ktCode)} &bull; SPREAD ${String(sp.num).padStart(2, '0')}</span>
          <span class="cec-pages">pp. ${pStart}&ndash;${pStart + 1}</span>
        </div>
        <div class="cec-title">${esc(sp.shortTitle)} (${esc(sp.period)})</div>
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
          const rawQ = st.question || blk.question || '';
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
          <span class="block-ref">[${esc(b.ref)}]</span>
          ${b.date ? `<span class="block-date">${esc(b.date)}</span>` : ''}
          <h2 class="block-title">${esc(b.title)}</h2>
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
          <span class="enquiry-badge">${esc(sp.ktCode)} &bull; ENQUIRY ${String(sp.num).padStart(2, '0')} &bull; GCSE OPTION 12 (1HI0/12)</span>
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
        <span>HistoryStep &bull; Warfare &amp; British Society (c1250&ndash;Present) &bull; Spread ${String(sp.num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span>PEARSON EDEXCEL GCSE (9&ndash;1) HISTORY &bull; PAPER 1 OPTION 12 (1HI0/12)</span>
        <span>${esc(sp.ktCode)} &bull; SPREAD ${String(sp.num).padStart(2, '0')} PART II</span>
      </header>

      <div class="recto-header-banner">
        <div class="recto-meta-row">
          <span class="recto-part-tag">${esc(sp.ktCode)} PART II: CONTINUED (STAGES 3&ndash;5)</span>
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
        <span>HistoryStep &bull; Warfare &amp; British Society (c1250&ndash;Present) &bull; Spread ${String(sp.num).padStart(2, '0')} Part II</span>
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
  <title>Warfare and British society, c1250–present &amp; London WWII &bull; 28-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800;900&family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&display=swap" rel="stylesheet">
  <style>
    :root {
      --tb-navy: #0f172a;
      --tb-accent: #1e3a8a;
      --tb-terracotta: #b91c1c;
      --tb-gold: #92400e;
      --tb-ink: #1e293b;
      --font-display: 'Cinzel', Georgia, serif;
      --font-body: 'Lora', Georgia, serif;
      --font-sans: 'Inter', system-ui, -apple-system, sans-serif;
    }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    @page { size: 210mm 297mm; margin: 0; }
    html, body {
      width: 210mm; background: #e2e8f0; color: var(--tb-ink);
      font-family: var(--font-body); font-size: 11.5pt; line-height: 1.58;
      -webkit-font-smoothing: antialiased; -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    .a4-page {
      width: 210mm; height: 297mm; max-height: 297mm; position: relative; background: #ffffff;
      padding: 6.5mm 9mm 5.5mm 9mm; margin: 0 auto 8mm auto; overflow: hidden;
      display: flex; flex-direction: column; justify-content: space-between;
      page-break-after: always; break-after: page;
    }
    .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; margin-bottom: 0; }
    @media print {
      html, body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; }
      .a4-page { margin: 0 !important; box-shadow: none !important; page-break-inside: avoid !important; break-inside: avoid !important; }
      .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    }
    .page-running-header {
      display: flex; justify-content: space-between; align-items: center;
      border-bottom: 1.4px solid var(--tb-navy); padding-bottom: 0.9mm; margin-bottom: 1.2mm;
      font-family: var(--font-sans); font-size: 6.2pt; font-weight: 800; color: var(--tb-navy);
      text-transform: uppercase; letter-spacing: 0.05em; flex-shrink: 0;
    }
    .page-running-footer {
      display: flex; justify-content: space-between; align-items: center;
      border-top: 1px solid #cbd5e1; padding-top: 0.8mm; margin-top: 0.9mm;
      font-family: var(--font-sans); font-size: 6.2pt; font-weight: 700; color: #475569;
      text-transform: uppercase; letter-spacing: 0.04em; flex-shrink: 0;
    }
    .page-num { font-weight: 900; color: var(--tb-navy); font-size: 7.4pt; }
    .front-cover { background: linear-gradient(155deg, #0b1329 0%, #0f172a 55%, #1e293b 100%); color: #ffffff; padding: 7.5mm 11.5mm 6.5mm 11.5mm !important; }
    .cover-top-masthead { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.22); padding-bottom: 1.2mm; font-family: var(--font-sans); flex-shrink: 0; }
    .masthead-title { font-size: 7.6pt; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: #ffffff; }
    .masthead-badge { background: rgba(255,255,255,0.14); color: #f8fafc; font-size: 7.6pt; font-weight: 800; padding: 1.5px 6px; border-radius: 2px; letter-spacing: 0.03em; text-transform: uppercase; }
    .cover-title-group { text-align: center; padding: 1.3mm 0 1.2mm 0; flex-shrink: 0; }
    .cover-spec-pill { display: inline-block; background: rgba(255,255,255,0.15); color: #fde68a; font-family: var(--font-sans); font-size: 7.6pt; font-weight: 800; letter-spacing: 0.05em; padding: 1.5px 9px; border-radius: 12px; margin-bottom: 1.0mm; text-transform: uppercase; }
    .cover-title-group h1 { font-family: var(--font-display); font-size: 18.0pt; font-weight: 900; color: #ffffff; letter-spacing: 0.03em; line-height: 1.08; text-transform: uppercase; margin-bottom: 0.7mm; }
    .cover-title-group p { font-family: var(--font-body); font-style: italic; font-size: 8.2pt; color: #cbd5e1; }
    .cover-hero-overview-row { display: grid; grid-template-columns: 78mm 1fr; gap: 3.5mm; align-items: stretch; margin-bottom: 1.8mm; flex-shrink: 0; }
    .cover-hero-artwork-frame { width: 78mm; border: 1px solid rgba(255,255,255,0.25); border-radius: 4px; overflow: hidden; background: #020617; display: flex; flex-direction: column; }
    .cover-hero-img-box { width: 78mm; height: 60mm; display: flex; align-items: center; justify-content: center; padding: 1.5mm; background: #020617; }
    .cover-hero-img-box img.archival-image { max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; display: block; }
    .cover-hero-caption { font-family: var(--font-sans); font-size: 7.55pt; line-height: 1.22; color: #e2e8f0; background: #090f1f; padding: 1.6mm 2.2mm; border-top: 1px solid rgba(255,255,255,0.14); }
    .cover-synopsis-card { background: #fdfbf7; color: #0f172a; border-left: 4px solid var(--tb-terracotta); border-radius: 4px; padding: 2.5mm 3.2mm; display: flex; flex-direction: column; justify-content: space-between; }
    .cover-synopsis-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #cbd5e1; padding-bottom: 0.9mm; margin-bottom: 1.2mm; flex-shrink: 0; gap: 4px; }
    .cover-synopsis-badge { font-family: var(--font-sans); font-size: 7.55pt; font-weight: 900; color: var(--tb-navy); text-transform: uppercase; letter-spacing: 0.03em; }
    .cover-synopsis-tag { font-family: var(--font-sans); font-size: 7.55pt; font-weight: 800; color: var(--tb-terracotta); letter-spacing: 0.03em; }
    .cover-synopsis-body { flex: 1; display: flex; flex-direction: column; justify-content: space-evenly; gap: 1.4mm; }
    .cover-synopsis-body p { font-family: var(--font-body); font-size: 8.6pt; line-height: 1.36; color: #1e293b; text-align: justify; }
    .cover-toc-section { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; }
    .cover-toc-heading { font-family: var(--font-sans); font-size: 7.6pt; font-weight: 900; letter-spacing: 0.04em; text-transform: uppercase; color: #e2e8f0; margin-bottom: 1.2mm; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; }
    .cover-toc-grid { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(6, 1fr); gap: 1.4mm 2.4mm; }
    .cover-enq-card { background: rgba(255,255,255,0.96); color: #0f172a; border: 1px solid rgba(255,255,255,0.25); border-left: 3.5px solid var(--tb-terracotta); border-radius: 3px; padding: 1.0mm 2.2mm; display: flex; flex-direction: column; justify-content: center; }
    .cec-top { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 0.3mm; }
    .cec-code { font-family: var(--font-sans); font-size: 7.55pt; font-weight: 900; color: var(--tb-terracotta); letter-spacing: 0.03em; }
    .cec-pages { font-family: var(--font-sans); font-size: 7.55pt; font-weight: 800; color: #1e3a8a; }
    .cec-title { font-family: var(--font-sans); font-size: 8.1pt; font-weight: 800; color: #0f172a; line-height: 1.15; }
    .cover-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.2); padding-top: 1.0mm; margin-top: 1.2mm; font-family: var(--font-sans); font-size: 7.55pt; color: #e2e8f0; letter-spacing: 0.01em; flex-shrink: 0; }
    .inside-cover-header-strip, .spine-header-strip { border-bottom: 2px solid var(--tb-navy); padding-bottom: 1.3mm; margin-bottom: 1.6mm; display: flex; justify-content: space-between; align-items: flex-end; flex-shrink: 0; }
    .ichs-title-group h2, .shs-title-group h2 { font-family: var(--font-display); font-size: 10.8pt; font-weight: 800; color: var(--tb-navy); text-transform: uppercase; letter-spacing: 0.03em; }
    .ichs-title-group p, .shs-title-group p { font-family: var(--font-sans); font-size: 6.3pt; color: var(--tb-terracotta); font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; margin-top: 1px; }
    .ichs-badge, .shs-badge { font-family: var(--font-sans); font-size: 5.8pt; font-weight: 800; color: #ffffff; background: var(--tb-navy); padding: 2px 7px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap; }
    .inside-cover-content { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; gap: 4px; }
    .inside-kt-header { background: #f1f5f9; border: 1px solid #cbd5e1; border-left: 3.5px solid var(--tb-navy); padding: 1.5px 7px; margin-bottom: 2px; display: flex; align-items: center; gap: 7px; }
    .ikt-badge { font-family: var(--font-sans); font-size: 6.2pt; font-weight: 900; color: var(--tb-terracotta); white-space: nowrap; }
    .ikt-title { font-family: var(--font-display); font-size: 7.4pt; font-weight: 800; color: var(--tb-navy); }
    .inside-kt-rows { display: flex; flex-direction: column; gap: 2px; }
    .inside-spec-row { background: #ffffff; border: 1px solid #e2e8f0; border-left: 2.5px solid var(--tb-accent); padding: 2px 7px; border-radius: 2px; }
    .isr-header { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; }
    .isr-left { display: flex; align-items: baseline; gap: 5px; min-width: 0; }
    .isr-code { font-family: var(--font-sans); font-size: 6.5pt; font-weight: 900; color: var(--tb-accent); white-space: nowrap; }
    .isr-question { font-family: var(--font-sans); font-size: 7.1pt; font-weight: 800; color: #0f172a; }
    .isr-pages { font-family: var(--font-sans); font-size: 6.1pt; font-weight: 700; color: #475569; white-space: nowrap; }
    .isr-blurb { font-family: var(--font-sans); font-size: 6.3pt; line-height: 1.20; color: #334155; margin: 0; }
    .spine-container { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; gap: 4px; position: relative; }
    .spine-container::before { content: ''; position: absolute; left: 23.8mm; top: 5px; bottom: 5px; width: 1.6px; background: #cbd5e1; z-index: 1; }
    .spine-item { display: flex; align-items: flex-start; gap: 7px; position: relative; z-index: 2; }
    .spine-date-badge { width: 22mm; text-align: right; font-family: var(--font-sans); font-size: 6.8pt; font-weight: 900; color: var(--tb-terracotta); padding-top: 2px; flex-shrink: 0; white-space: nowrap; }
    .spine-dot { width: 7px; height: 7px; background: #ffffff; border: 2px solid var(--tb-navy); border-radius: 50%; margin-top: 4px; flex-shrink: 0; box-shadow: 0 0 0 1.5px #ffffff; }
    .spine-content { flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-left: 2.5px solid var(--tb-navy); padding: 2.6px 8px; border-radius: 2px; }
    .spine-title { font-family: var(--font-sans); font-size: 7.9pt; font-weight: 800; color: #0f172a; }
    .spine-desc { font-family: var(--font-body); font-size: 7.4pt; line-height: 1.24; color: #334155; margin: 0; }
    .enquiry-title-banner, .recto-header-banner { border-bottom: 1.6px solid var(--tb-navy); padding-bottom: 0.9mm; margin-bottom: 1.2mm; flex-shrink: 0; }
    .enquiry-meta-row, .recto-meta-row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 0.5mm; }
    .enquiry-badge { font-family: var(--font-sans); font-size: 6.1pt; font-weight: 900; color: var(--tb-navy); letter-spacing: 0.05em; text-transform: uppercase; }
    .enquiry-subtitle-tag, .recto-part-tag { font-family: var(--font-sans); font-size: 6.0pt; font-weight: 800; color: var(--tb-terracotta); letter-spacing: 0.03em; text-transform: uppercase; }
    .recto-subhead { font-family: var(--font-sans); font-size: 6.1pt; font-weight: 700; color: #475569; }
    .enquiry-main-title { font-family: var(--font-display); font-size: 10.6pt; font-weight: 800; color: var(--tb-navy); line-height: 1.1; margin-bottom: 0.8mm; }
    .enquiry-question-box { background: #f8fafc; border: 1px solid #cbd5e1; border-left: 3.5px solid var(--tb-accent); padding: 1.1mm 2.4mm; border-radius: 2px; display: flex; align-items: baseline; gap: 6px; }
    .eq-badge { font-family: var(--font-sans); font-size: 5.5pt; font-weight: 900; color: #ffffff; background: var(--tb-accent); padding: 1.2px 4.5px; border-radius: 2px; letter-spacing: 0.04em; white-space: nowrap; }
    .eq-text { font-family: var(--font-body); font-style: italic; font-size: 8.1pt; font-weight: 600; color: var(--tb-navy); line-height: 1.18; }
    .recto-anchor-box { background: #fdfbf7; border: 1px solid #cbd5e1; border-left: 3.5px solid var(--tb-gold); padding: 1.1mm 2.4mm; border-radius: 2px; display: flex; align-items: baseline; gap: 6px; }
    .anchor-badge { font-family: var(--font-sans); font-size: 5.5pt; font-weight: 900; color: #ffffff; background: var(--tb-gold); padding: 1.2px 4.5px; border-radius: 2px; letter-spacing: 0.04em; white-space: nowrap; }
    .anchor-text { font-family: var(--font-body); font-style: italic; font-size: 7.9pt; color: #1e293b; line-height: 1.18; }
    .page-prose-body { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; }
    .prose-two-column { column-count: 2; column-gap: 4.5mm; column-fill: balance; text-align: justify; hyphens: auto; }
    .narrative-block { break-inside: auto; margin-bottom: 1.4mm; }
    .block-header { break-after: avoid; break-inside: avoid; display: flex; align-items: baseline; gap: 4px; border-bottom: 1px solid #cbd5e1; padding-bottom: 0.5px; margin-bottom: 0.8mm; flex-wrap: wrap; }
    .block-ref { font-family: var(--font-sans); font-size: 5.9pt; font-weight: 900; color: #ffffff; background: var(--tb-navy); padding: 0.5px 3.5px; border-radius: 2px; white-space: nowrap; }
    .block-date { font-family: var(--font-sans); font-size: 5.8pt; font-weight: 800; color: var(--tb-terracotta); white-space: nowrap; }
    .block-title { font-family: var(--font-display); font-size: 7.3pt; font-weight: 800; color: var(--tb-navy); line-height: 1.1; }
    .prose-p { font-family: var(--font-body); font-size: 11.5pt; line-height: 1.58; color: var(--tb-ink); margin-bottom: 1.3mm; text-align: justify; hyphens: auto; orphans: 2; widows: 2; }
    .prose-p strong { font-weight: 700; color: #0f172a; }
    .quiz-top-masthead { border-bottom: 2px solid var(--tb-navy); padding-bottom: 1.1mm; margin-bottom: 1.2mm; display: flex; justify-content: space-between; align-items: flex-end; flex-shrink: 0; }
    .qtm-title-group h2 { font-family: var(--font-display); font-size: 11.8pt; font-weight: 900; color: var(--tb-navy); text-transform: uppercase; letter-spacing: 0.04em; }
    .qtm-title-group p { font-family: var(--font-sans); font-size: 7.55pt; color: var(--tb-terracotta); font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; margin-top: 1px; }
    .qtm-badge { font-family: var(--font-sans); font-size: 7.55pt; font-weight: 800; color: #ffffff; background: var(--tb-navy); padding: 2px 7px; border-radius: 2px; text-transform: uppercase; }
    .quiz-instructions-banner { background: #f8fafc; border: 1px solid #cbd5e1; border-left: 3px solid var(--tb-accent); padding: 1.1mm 2.4mm; border-radius: 2px; font-family: var(--font-sans); font-size: 7.55pt; line-height: 1.2; color: #334155; margin-bottom: 1.3mm; flex-shrink: 0; }
    .quiz-grid { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(3, 1fr); gap: 1.6mm 2.2mm; }
    .quiz-card { background: #ffffff; border: 1px solid #cbd5e1; border-top: 2px solid var(--tb-navy); border-radius: 3px; padding: 1.1mm 2.0mm; display: flex; flex-direction: column; justify-content: space-between; page-break-inside: avoid; break-inside: avoid; }
    .quiz-card-head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid #e2e8f0; padding-bottom: 0.5mm; margin-bottom: 0.6mm; gap: 4px; }
    .quiz-card-title { font-family: var(--font-display); font-size: 7.55pt; font-weight: 800; color: var(--tb-navy); }
    .quiz-card-range { font-family: var(--font-sans); font-size: 7.55pt; font-weight: 700; color: #64748b; white-space: nowrap; }
    .quiz-card-list { list-style: none; display: flex; flex-direction: column; justify-content: space-between; flex: 1; gap: 0.5px; }
    .quiz-q-item { display: flex; align-items: baseline; gap: 2.5px; font-family: var(--font-sans); font-size: 7.55pt; line-height: 1.11; color: #0f172a; page-break-inside: avoid; break-inside: avoid; }
    .q-num { font-weight: 800; color: #475569; min-width: 14px; text-align: right; flex-shrink: 0; }
    .q-text { flex: 1; }
    #page-28 .page-running-footer { font-size: 7.55pt; }
    .spread-stage-q { break-inside: avoid; break-before: avoid; background: #f8fafc; border-left: 2.5px solid var(--tb-navy); padding: 1.8px 5px; margin: 2.5px 0 0 0; border-radius: 0 3px 3px 0; display: flex; align-items: baseline; gap: 4px; line-height: 1.18; }
    .spread-stage-q .sq-kicker { font-family: var(--font-sans); font-size: 5.5pt; font-weight: 900; letter-spacing: 0.05em; text-transform: uppercase; color: var(--tb-navy); background: #e2e8f0; padding: 0.6px 3.2px; border-radius: 2px; flex-shrink: 0; }
    .spread-stage-q .sq-text { font-family: var(--font-sans); font-size: 6.9pt; font-weight: 700; color: #0f172a; line-height: 1.18; text-align: left; }
  </style>
</head>
<body>

  <!-- PAGE 1: MASTER FRONT COVER -->
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead">
      <span class="masthead-title">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="masthead-badge">KEY STAGE 4 &bull; PEARSON EDEXCEL GCSE 1HI0/12</span>
    </header>

    <div class="cover-title-group">
      <span class="cover-spec-pill">c1250 &ndash; Present &amp; London WWII 1939&ndash;45 &bull; Pearson Edexcel GCSE (9&ndash;1)</span>
      <h1>Warfare &amp; British Society</h1>
      <p>Medieval Longbows &bull; New Model Army &bull; Waterloo &amp; Balaclava &bull; Industrial Total War &amp; London in WWII, 1939&ndash;45</p>
    </div>

    <div class="cover-hero-overview-row">
      <div class="cover-hero-artwork-frame">
        <div class="cover-hero-img-box">
          <img src="${coverImgData}" alt="Dome of St Paul's Cathedral rising amid smoke and flames above London rooftops during the December 1940 Blitz" class="archival-image">
        </div>
        <div class="cover-hero-caption">
          Plate I: St Paul’s Cathedral emerging intact through smoke and fires during the Second Great Fire of London (29 December 1940; IWM / Daily Mail archive, Public Domain).
        </div>
      </div>

      <div class="cover-synopsis-card">
        <div class="cover-synopsis-header">
          <span class="cover-synopsis-badge">HISTORICAL OVERVIEW &bull; c1250 &ndash; PRESENT</span>
          <span class="cover-synopsis-tag">WEAPONS, STATE &amp; SOCIETY</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            Across nearly eight centuries, changing weapons and battle tactics transformed how Britain recruited armies and waged war. Follow the evolution from feudal knights, Welsh longbows at Falkirk and Agincourt, gunpowder bombards, and Civil War pike-and-shot to industrial Minié rifles, steel artillery, tanks, nuclear missiles, and precision satellite weaponry.
          </p>
          <p>
            Examine how wars repeatedly reshaped everyday British society—from purveyance, chevauchées, free quarter, and Cardwell’s Victorian overhaul to twentieth-century conscription, Conscientious Objectors, munitionettes, and war television—culminating in an immersive study of wartime London facing evacuation, Blitz shelters, V1/V2 rockets, censorship, and morale between 1939 and 1945.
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
      <span>HistoryStep &bull; Independent Publication for Pearson Edexcel GCSE 1HI0/12 (Not Endorsed by Pearson)</span>
    </footer>
  </div>

  <!-- PAGE 2: INSIDE FRONT COVER SPECIFICATION DIRECTORY -->
  <div class="a4-page inside-cover-page" id="page-2" data-page="2">
    <header class="page-running-header">
      <span>HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span>PEARSON EDEXCEL GCSE (9&ndash;1) HISTORY &bull; OPTION 12 (1HI0/12)</span>
      <span>INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>

    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 5 Key Topics (KT1&ndash;KT5) &amp; 22 Canonical Lessons &bull; Spreads 1&ndash;12</p>
      </div>
      <span class="ichs-badge">Official Specification Alignment</span>
    </div>

    <div class="inside-cover-content">
      ${insideCoverHtml}
    </div>

    <footer class="page-running-footer">
      <span>HistoryStep &bull; Warfare &amp; British Society (c1250&ndash;Present &amp; London WWII) &bull; Course Specification Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <!-- PAGE 3: MASTER CHRONOLOGICAL MILESTONE SPINE (STRICTLY ZERO MAPS) -->
  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span>HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span>PEARSON EDEXCEL GCSE (9&ndash;1) HISTORY &bull; OPTION 12 (1HI0/12)</span>
      <span>CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>

    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>17 Defining Turning Points &amp; Causal Dominoes (c1250&ndash;Present &amp; London WWII 1939&ndash;45)</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>

    <div class="spine-container">
      ${milestoneItemsHtml}
    </div>

    <footer class="page-running-footer">
      <span>HistoryStep &bull; Warfare &amp; British Society (c1250&ndash;Present &amp; London WWII) &bull; Master Chronological Milestone Spine</span>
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
        <p>60 Essential Recall Questions &bull; Warfare &amp; British Society, c1250&ndash;Present &amp; London WWII</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>

    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work systematically with a study partner or complete solo in your exercise book. Each topic card tests 10 core specification facts, individuals, weapons, battles, and turning points across Key Topics 1&ndash;5. Cross-referenced block codes cite the exact narrative sections where every answer is explained. <em>(Zero answers printed.)</em>
    </div>

    <div class="quiz-grid" id="quiz-grid">
      ${quizCardsHtml}
    </div>

    <footer class="page-running-footer">
      <span>HistoryStep &bull; Master Knowledge Retrieval Quiz (1HI0/12)</span>
      <span class="page-num">Page 28 / 28</span>
    </footer>
  </div>

  <script>
    function autoFitCoverEnquiries() {
      const page = document.querySelector('#page-1');
      const footer = page ? page.querySelector('.cover-footer') : null;
      const synopsisPs = page ? Array.from(page.querySelectorAll('#cover-synopsis-body p')) : [];
      const titles = page ? Array.from(page.querySelectorAll('.cec-title')) : [];
      const cards = page ? Array.from(page.querySelectorAll('.cover-enq-card')) : [];
      const grid = page ? page.querySelector('#cover-toc-grid') : null;
      if (!page || !footer || !grid) return;
      let synFs = 8.6, titleFs = 8.1, padMm = 1.0, iter = 0;
      while ((page.scrollHeight > page.clientHeight || grid.getBoundingClientRect().bottom > footer.getBoundingClientRect().top - 6) && iter < 20) {
        synFs = Math.max(7.6, synFs - 0.10);
        titleFs = Math.max(7.55, titleFs - 0.08);
        padMm = Math.max(0.6, padMm - 0.06);
        synopsisPs.forEach(p => { p.style.fontSize = synFs.toFixed(2) + 'pt'; p.style.lineHeight = '1.28'; });
        titles.forEach(t => { t.style.fontSize = titleFs.toFixed(2) + 'pt'; });
        cards.forEach(c => { c.style.padding = padMm.toFixed(1) + 'mm 2.0mm'; });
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
      let fs = 6.5, padY = 2.4, rGap = 2.4, gGap = 5.0, hPad = 2.0;
      apply(fs, padY, rGap, gGap, hPad);
      while ((page.scrollHeight > page.clientHeight || getLastBottom() > footerTop - 6) && fs > 5.2) {
        fs -= 0.08; padY = Math.max(1.0, padY - 0.12); rGap = Math.max(1.0, rGap - 0.10);
        gGap = Math.max(2.0, gGap - 0.20); hPad = Math.max(1.0, hPad - 0.08);
        apply(fs, padY, rGap, gGap, hPad);
      }
      if (footerTop - getLastBottom() > 14 && page.scrollHeight <= page.clientHeight) {
        let best = { fs, padY, rGap, gGap, hPad };
        for (let step = 1; step <= 35; step++) {
          const tFs = Math.min(8.2, fs + step * 0.07), tPad = padY + step * 0.18, tRGap = rGap + step * 0.12, tGGap = gGap + step * 0.28, tHPad = hPad + step * 0.12;
          apply(tFs, tPad, tRGap, tGGap, tHPad);
          if (getLastBottom() <= footerTop - 8 && page.scrollHeight <= page.clientHeight) {
            best = { fs: tFs, padY: tPad, rGap: tRGap, gGap: tGGap, hPad: tHPad };
            if (footerTop - getLastBottom() <= 16) break;
          } else break;
        }
        apply(best.fs, best.padY, best.rGap, best.gGap, best.hPad);
      }
      let rem = footerTop - getLastBottom();
      if (rem > 14) {
        content.style.gap = (parseFloat(content.style.gap) + Math.min(8.0, (rem - 10) / 4)).toFixed(2) + 'px';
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
        descs.forEach(d => { d.style.fontSize = fs.toFixed(2) + 'pt'; d.style.lineHeight = '1.23'; });
        titles.forEach(t => { t.style.fontSize = (fs + 0.55).toFixed(2) + 'pt'; });
        badges.forEach(b => { b.style.fontSize = Math.max(6.2, fs - 0.4).toFixed(2) + 'pt'; });
        contents.forEach(c => { c.style.paddingTop = padY.toFixed(2) + 'px'; c.style.paddingBottom = padY.toFixed(2) + 'px'; });
      };
      let fs = 7.4, gap = 3.8, padY = 2.6;
      apply(fs, gap, padY);
      while ((page.scrollHeight > page.clientHeight || getLastBottom() > footerTop - 6) && gap > 1.2) {
        gap = Math.max(1.2, gap - 0.25); padY = Math.max(1.3, padY - 0.15); apply(fs, gap, padY);
      }
      if (footerTop - getLastBottom() > 12 && page.scrollHeight <= page.clientHeight) {
        let best = { fs, gap, padY };
        for (let tFs = fs + 0.08; tFs <= 8.8; tFs += 0.08) {
          const tGap = gap + (tFs - fs) * 1.8, tPad = padY + (tFs - fs) * 1.1;
          apply(tFs, tGap, tPad);
          if (getLastBottom() <= footerTop - 8 && page.scrollHeight <= page.clientHeight) best = { fs: tFs, gap: tGap, padY: tPad };
          else break;
        }
        apply(best.fs, best.gap, best.padY);
      }
      let rem = footerTop - getLastBottom();
      if (rem > 14 && items.length > 1) {
        spineContainer.style.gap = (parseFloat(spineContainer.style.gap) + Math.min(3.5, (rem - 10) / (items.length - 1))).toFixed(2) + 'px';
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
        const getLowest = () => {
          let low = prose.getBoundingClientRect().bottom;
          paragraphs.forEach(p => { low = Math.max(low, p.getBoundingClientRect().bottom); });
          qBoxes.forEach(q => { low = Math.max(low, q.getBoundingClientRect().bottom); });
          return low;
        };
        const apply = (fs, lh, mb, bmb, hmb, cGap = 4.5) => {
          prose.style.columnGap = cGap.toFixed(2) + 'mm';
          paragraphs.forEach(p => {
            p.style.fontSize = fs.toFixed(2) + 'pt';
            p.style.lineHeight = lh.toFixed(2);
            const nextIsQ = p.nextElementSibling && p.nextElementSibling.classList.contains('spread-stage-q');
            p.style.marginBottom = nextIsQ ? Math.max(1.5, mb * 0.5).toFixed(1) + 'px' : (p.nextElementSibling ? mb.toFixed(1) + 'px' : '0px');
          });
          blocks.forEach((b, idx) => { b.style.marginBottom = idx === blocks.length - 1 ? '0px' : bmb.toFixed(1) + 'px'; });
          blockHeaders.forEach(bh => { bh.style.marginBottom = hmb.toFixed(1) + 'px'; });
        };
        let fs = 11.5, lh = 1.58, mb = 3.5, bmb = 5.0, hmb = 2.5, cGap = 4.5;
        apply(fs, lh, mb, bmb, hmb, cGap);
        while ((getLowest() > footerTop - 5 || page.scrollHeight > page.clientHeight || prose.scrollWidth > prose.clientWidth + 2) && (mb > 0.2 || cGap > 3.2)) {
          mb = Math.max(0.2, mb - 0.5); bmb = Math.max(0.8, bmb - 0.7); hmb = Math.max(0.5, hmb - 0.35);
          if (mb <= 0.4) cGap = Math.max(3.2, cGap - 0.25);
          apply(fs, lh, mb, bmb, hmb, cGap);
        }
        while ((getLowest() > footerTop - 5 || page.scrollHeight > page.clientHeight || prose.scrollWidth > prose.clientWidth + 2) && lh > 1.38) {
          lh = Math.max(1.38, lh - 0.02);
          apply(fs, lh, mb, bmb, hmb, cGap);
        }
        while ((getLowest() > footerTop - 5 || page.scrollHeight > page.clientHeight || prose.scrollWidth > prose.clientWidth + 2) && fs > 9.4) {
          fs = Math.max(9.4, fs - 0.1);
          lh = Math.max(1.32, lh - 0.015);
          apply(fs, lh, mb, bmb, hmb, cGap);
        }
        if (footerTop - getLowest() > 16 && page.scrollHeight <= page.clientHeight && prose.scrollWidth <= prose.clientWidth + 2) {
          let best = { fs, lh, mb, bmb, hmb, cGap };
          for (let step = 1; step <= 65; step++) {
            const tFs = Math.min(13.8, fs + step * 0.05), tLh = Math.min(1.74, 1.58 + step * 0.003);
            const tMb = Math.min(18.0, mb + step * 0.24), tBmb = Math.min(26.0, bmb + step * 0.36), tHmb = Math.min(9.5, hmb + step * 0.08);
            const tCGap = Math.min(6.5, cGap + step * 0.04);
            apply(tFs, tLh, tMb, tBmb, tHmb, tCGap);
            if (getLowest() <= footerTop - 6 && page.scrollHeight <= page.clientHeight && prose.scrollWidth <= prose.clientWidth + 2) {
              best = { fs: tFs, lh: tLh, mb: tMb, bmb: tBmb, hmb: tHmb, cGap: tCGap };
              if (footerTop - getLowest() <= 14) break;
            } else break;
          }
          apply(best.fs, best.lh, best.mb, best.bmb, best.hmb, best.cGap);
          let curLh = best.lh, curMb = best.mb, curBmb = best.bmb, fineIter = 0;
          while (footerTop - getLowest() > 18 && fineIter < 32) {
            const nextLh = Math.min(1.84, curLh + 0.008), nextMb = curMb + 0.35, nextBmb = curBmb + 0.6;
            apply(best.fs, nextLh, nextMb, nextBmb, best.hmb, best.cGap);
            if (getLowest() <= footerTop - 5 && page.scrollHeight <= page.clientHeight && prose.scrollWidth <= prose.clientWidth + 2) {
              curLh = nextLh; curMb = nextMb; curBmb = nextBmb;
            } else { apply(best.fs, curLh, curMb, curBmb, best.hmb, best.cGap); break; }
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
      let fs = 7.65, lh = 1.13, pad = 1.2, iter = 0;
      while ((page.scrollHeight > page.clientHeight || grid.getBoundingClientRect().bottom > footerTop - 6) && iter < 20) {
        fs = Math.max(7.52, fs - 0.03); lh = Math.max(1.06, lh - 0.01); pad = Math.max(0.7, pad - 0.08);
        items.forEach(it => { it.style.fontSize = fs.toFixed(2) + 'pt'; it.style.lineHeight = lh.toFixed(2); });
        cards.forEach(c => { c.style.padding = pad.toFixed(1) + 'mm 1.8mm'; });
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
    window.addEventListener('load', window.runAllTextbookCalibration);
  </script>
</body>
</html>`;
}

const ERA_CONFIGS = [
  {
    key: 'warfare_british_society_medieval',
    editionId: 'medieval',
    template: '12p_4spreads',
    expectedPages: 12,
    lessonIndices: [0, 1, 2, 3],
    period: 'c1250–c1500',
    seriesKicker: 'PEARSON EDEXCEL GCSE (9–1) · PAPER 1 OPTION 12 · KEY TOPIC 1',
    unitKicker: 'WARFARE & BRITISH SOCIETY · MEDIEVAL WARFARE (c1250–c1500)',
    coverTitle: 'Warfare in Medieval England',
    coverSubtitle: 'Knights, Schiltrons, Longbows, Siege Cannon, Feudal Summons, Falkirk (1298) & Agincourt (1415)',
    accent: '#991b1b',
    accentDark: '#450a0a',
    accentSoft: '#fee2e2',
    accentTint: '#fef2f2',
    secondary: '#b91c1c',
    heroImage: '/images/warfare_british_society/l04_banner_agincourt_battle.jpg',
    heroCaption: 'Late medieval chronicle miniature of the Battle of Agincourt (25 October 1415), depicting English and French forces in close combat (Public Domain).',
    synopsis: 'Trace how mounted knights yielded tactical dominance to cheap yew longbows, defensive schiltrons, and gunpowder cannon—and explore feudal summons, purveyance, chevauchée raids, Falkirk (1298), and Agincourt (1415).',
    figures: [
      { name: 'William Wallace', role: 'Guardian of Scotland', detail: 'Organised dense Scots infantry spear schiltrons at Stirling Bridge (1297) and Falkirk (1298), before scorched-earth raids delayed English conquest.' },
      { name: 'King Edward I', role: 'Tactical Combiner', detail: 'Combined English heavy cavalry with Welsh longbowmen at Falkirk (1298) to crack static enemy spear walls once cavalry support was driven away.' },
      { name: 'King Henry V', role: 'Agincourt Victor (1415)', detail: 'Used sharpened wooden stakes and narrow wet ploughland near Agincourt so ~6,000 archers shattered a far larger French host.' },
      { name: 'Welsh Longbowmen', role: 'Yeomen Archers', detail: 'Trained weekly at village archery butts under royal Assize laws, loosing 10–12 bodkin arrows a minute up to 250 yards.' },
    ],
    milestones: [
      { date: '1250s–1300', title: 'Mounted Knights Dominate Field Tactics', desc: 'Feudal earls and heavy cavalry anchors shock charges until disciplined spear walls and longbows challenge armour.' },
      { date: '22 July 1298', title: 'Battle of Falkirk — Combined Arms Victory', desc: 'Edward I sends Welsh longbowmen to soften Wallace’s schiltrons before cavalry charge through broken gaps.' },
      { date: '1320s–1453', title: 'Gunpowder Bombard Cannon Crack Castles', desc: 'Bound wrought-iron siege guns like Mons Meg smash stone curtain walls cleanly instead of months-long starvations.' },
      { date: '1337–1453', title: 'Indenture Contracts & Wool Taxes', desc: 'Kings shift from 40-day unpaid feudal service to paid written indentures financed by heavy wool and parliamentary subsidies.' },
      { date: '1346 & 1356', title: 'Crécy & Poitiers Chevauchées', desc: 'Mounted Black Prince raids burn crops and barns across France while yeomen archers shatter aristocratic French armies.' },
      { date: '25 Oct 1415', title: 'Henry V’s Longbow Triumph at Agincourt', desc: 'Surviving Harfleur dysentery, outnumbered English archers behind defensive stakes slaughter mud-choked French men-at-arms.' },
    ],
  },
  {
    key: 'warfare_british_society_early_modern',
    editionId: 'early_modern',
    template: '12p_4spreads',
    expectedPages: 12,
    lessonIndices: [4, 5, 6, 7],
    period: 'c1500–c1700',
    seriesKicker: 'PEARSON EDEXCEL GCSE (9–1) · PAPER 1 OPTION 12 · KEY TOPIC 2',
    unitKicker: 'WARFARE & BRITISH SOCIETY · EARLY MODERN WARFARE (c1500–c1700)',
    coverTitle: 'Early Modern Warfare in Britain',
    coverSubtitle: 'Pike-and-Shot, Matchlocks to Flintlocks, Trained Bands, New Model Army, Civilians & Naseby (1645)',
    accent: '#7c2d12',
    accentDark: '#431407',
    accentSoft: '#ffedd5',
    accentTint: '#fff7ed',
    secondary: '#c2410c',
    heroImage: '/images/warfare_british_society/l05_banner_de_gheyn_musketeer.jpg',
    heroCaption: 'Jacob de Gheyn II engraving (1607) illustrating a 17th-century musketeer preparing a matchlock musket with bandolier powder flasks (Rijksmuseum, Public Domain).',
    synopsis: 'Follow the transformation from bulky matchlock pike-and-shot squares to reliable flintlock muskets and ring bayonets—while Civil War devastation bred Trained Bands, Cromwell’s New Model Army, and Parliament’s decisive victory at Naseby.',
    figures: [
      { name: 'Oliver Cromwell', role: 'Ironsides Commander', detail: 'Rose by merit under Parliament’s 1645 Self-Denying Ordinance; kept his cavalry disciplined at Naseby to wheel into Royalist infantry flanks.' },
      { name: 'Sir Thomas Fairfax', role: 'New Model General', detail: 'Led Parliament’s unified 22,000-man national New Model Army at thirty-three years old, forging disciplined drill and central Westminster pay.' },
      { name: 'Prince Rupert', role: 'Royalist Horse Leader', detail: 'Fearless cavalry nephew of King Charles I whose early charge at Naseby scattered Ireton’s wing before losing control looting wagons.' },
      { name: 'Early Modern Civilians', role: 'Town & Village Bearers', detail: 'Burdened by free quarter, heavy assessments, Clubmen resistance, and brutal sieges like Colchester (1648) before hating Major-Generals.' },
    ],
    milestones: [
      { date: '1500s–1640', title: 'Spanish Pike-and-Shot Tercios Spread', desc: 'Mutual protection between slow-loading matchlock musketeers and 18-foot pikemen replaces solitary knight charges.' },
      { date: '1558 & 1573', title: 'Militia Act & County Trained Bands', desc: 'Elizabeth I creates regional Trained Bands for home defence, though rural amateurs hate leaving home shires by 1642.' },
      { date: 'Feb 1645', title: 'Self-Denying Ordinance & New Model Army', desc: 'Parliament removes noble MPs from command to forge a unified 22,000-strong centrally funded national field army.' },
      { date: '14 June 1645', title: 'Decisive Battle of Naseby', desc: 'While Rupert loots baggage carts, Cromwell wheels disciplined Ironsides onto Charles’s footmen to seal Parliament’s victory.' },
      { date: '1642–1657', title: 'Requisitioning, Sieges & Major-Generals', desc: 'Free quarter, taxes, and Cromwell’s military districts leave lasting British hostility toward standing peacetime armies.' },
      { date: '1660–1700', title: 'Standing Army, Flintlocks & Socket Bayonet', desc: 'Charles II keeps Royal Guards permanently while reliable flintlocks and socket bayonets finally abolish wooden pikes.' },
    ],
  },
  {
    key: 'warfare_british_society_18th_19th',
    editionId: '18th_19th',
    template: '12p_4spreads',
    expectedPages: 12,
    lessonIndices: [8, 9, 10, 11],
    period: 'c1700–c1900',
    seriesKicker: 'PEARSON EDEXCEL GCSE (9–1) · PAPER 1 OPTION 12 · KEY TOPIC 3',
    unitKicker: 'WARFARE & BRITISH SOCIETY · INDUSTRIAL WARFARE (c1700–c1900)',
    coverTitle: 'Warfare in Industrial Britain',
    coverSubtitle: 'Rifled Weapons, Railways, Purchase, Cardwell’s Reforms, Fenton & Russell, Waterloo (1815) & Balaclava',
    accent: '#1e3a8a',
    accentDark: '#172554',
    accentSoft: '#dbeafe',
    accentTint: '#eff6ff',
    secondary: '#1d4ed8',
    heroImage: '/images/warfare_british_society/l11_banner_waterloo_sadler.jpg',
    heroCaption: 'William Sadler II’s sweeping oil painting of the Battle of Waterloo (18 June 1815), capturing British infantry exchanges amid gunpowder smoke (Public Domain).',
    synopsis: 'Investigate how Bessemer steel, conical Minié rifles, breech-loaders, and steam transport magnified killing range—and why Crimean press outrage forced Cardwell’s sweeping 1868–81 army reforms after contrasting tests at Waterloo and Balaclava.',
    figures: [
      { name: 'Duke of Wellington', role: 'Iron Duke at Waterloo', detail: 'Shielded Allied redcoats behind Mont Saint Jean’s reverse ridge against French guns and held infantry squares firm until Blücher arrived.' },
      { name: 'W.H. Russell & Fenton', role: 'Crimean Reporters', detail: 'Times reporter Russell exposed Scutari medical squalor while Roger Fenton brought war photography to London parlours in 1855.' },
      { name: 'Edward Cardwell', role: 'Army Reformer (1868–74)', detail: 'Abolished purchase of officer commissions (1871), outlawed peacetime flogging, cut enlistment terms, and linked paired regiments.' },
      { name: 'Lord Raglan & Lucan', role: 'Balaclava Command Clash', detail: 'Ambiguous ink orders sent from Raglan’s cliff top caused Lucan and Cardigan to hurl the Light Brigade into Russian artillery fire.' },
    ],
    milestones: [
      { date: '18 June 1815', title: 'Battle of Waterloo Defeats Napoleon', desc: 'Reverse-slope positioning, disciplined squares, and Prussian flank support finish French imperial dominance cleanly.' },
      { date: '1851–1866', title: 'Minié Conical Bullets & Breech-Loaders', desc: 'Mass-produced rifled guns extend accurate lethal range from 100 yards to 900+ yards and speed reloading prone.' },
      { date: '25 Oct 1854', title: 'Balaclava: Thin Red Line & Light Brigade', desc: '93rd Highlanders’ Minié volleys break Russian horse, yet misread orders wreck Britain’s proud light cavalry in 20 minutes.' },
      { date: '1854–1856', title: 'Crimean Journalism & War Photography', desc: 'Telegraph cables rush Russell’s blistering dispatches home in days, sparking nursing reforms and parliamentary outrage.' },
      { date: '1868–1881', title: 'Cardwell & Childers Army Overhaul', desc: 'Purchase of rank ends (1871), peacetime flogging stops, short service starts, and county regiments tie bases cleanly to towns.' },
      { date: '1855–1900', title: 'Railways, Telegraph & Maxim Gun', desc: 'Steam troop trains, instant electric cables, and early automatic machine guns foreshadow twentieth-century mass industrial war.' },
    ],
  },
  {
    key: 'warfare_british_society_modern',
    editionId: 'modern',
    template: '12p_4spreads',
    expectedPages: 12,
    lessonIndices: [12, 13, 14, 15],
    period: 'c1900–present',
    seriesKicker: 'PEARSON EDEXCEL GCSE (9–1) · PAPER 1 OPTION 12 · KEY TOPIC 4',
    unitKicker: 'WARFARE & BRITISH SOCIETY · MODERN WARFARE (c1900–PRESENT)',
    coverTitle: 'Warfare in Modern Britain',
    coverSubtitle: 'Tanks, Radar, Nuclear Weapons, Conscription, COs, Women, DORA, Somme (1916) & Iraq (2003)',
    accent: '#0f766e',
    accentDark: '#134e4a',
    accentSoft: '#ccfbf1',
    accentTint: '#f0fdfa',
    secondary: '#0d9488',
    heroImage: '/images/warfare_british_society/l13_banner_mark_iv_tank.jpg',
    heroCaption: 'First World War British Mark IV lozenge tank crushing mud and wire, symbolising mechanised breakthrough combat (IWM, Public Domain).',
    synopsis: 'Examine total industrialised warfare from Somme trenches, poison gas, and Mark I tanks to Chain Home radar, Trident submarines, and GPS-guided drones—alongside conscription, Conscientious Objectors, women war workers, DORA rationing, and Iraq 2003.',
    figures: [
      { name: 'Gen. Douglas Haig', role: 'Somme BEF Commander', detail: 'Led Britain’s 1916 Somme offensive; criticised for Day One mass losses yet credited by revisionists with forging combined-arms 1918 victory.' },
      { name: 'WWI & WWII COs', role: 'Conscientious Objectors', detail: 'Around 16,500 WWI objectors faced white feathers and Dartmoor prison, whereas calm 1939 civilian tribunals offered non-combat work.' },
      { name: 'Women War Workers', role: 'Munitionettes & Corps', detail: '900,000 WWI munitionettes filled TNT shells and 100,000 joined WAAC/WRNS/WRAF before 1941 conscription mobilised millions more.' },
      { name: 'Modern Volunteers', role: 'High-Tech Professionals', detail: 'Post-1960 volunteer forces deployed Challenger tanks and smart bombs in 2003 Iraq under strict live 24-hour television scrutiny.' },
    ],
    milestones: [
      { date: '1914–1918', title: 'DORA, Pals Battalions & 1916 Conscription', desc: 'Unprecedented total-war losses force compulsory male call-up (1916), Home Front controls, and harsh trials for objectors.' },
      { date: '1 July 1916', title: 'First Day of the Somme Tragedy', desc: 'Failed preliminary artillery leaves German wire intact; 57,470 British casualties fall before tanks and creeping barrages adapt.' },
      { date: '1939–1945', title: 'Women’s Conscription, Radar & Rationing', desc: 'Britain pioneers Chain Home radar (1940), drafts single women (1941), and endures Atlantic rationing across WWII.' },
      { date: '1945–1990', title: 'Cold War Nuclear Deterrent & CND', desc: 'British H-bombs, Polaris/Trident submarines, and Protect & Survive fears spark Aldermaston marches and Greenham camps.' },
      { date: '1960–Present', title: 'End of National Service & War TV', desc: 'Peacetime conscription ends in 1960 while Vietnam and 24-hour satellite broadcasts deepen voter concern for casualties.' },
      { date: 'March 2003', title: 'The Iraq War & Asymmetric Insurgency', desc: 'Stealth coalition strikes topple Saddam Hussein swiftly yet divide London streets (1M+ marchers) amid years of urban roadside bombs.' },
    ],
  },
  {
    key: 'warfare_british_society_london_ww2',
    editionId: 'london_ww2',
    template: '16p_spreads',
    expectedPages: 16,
    lessonIndices: [16, 17, 18, 19, 20, 21],
    period: '1939–1945',
    seriesKicker: 'PEARSON EDEXCEL GCSE (9–1) · PAPER 1 OPTION 12 · HISTORIC ENVIRONMENT',
    unitKicker: 'HISTORIC ENVIRONMENT · LONDON & THE SECOND WORLD WAR (1939–45)',
    coverTitle: 'London & the Second World War',
    coverSubtitle: 'East End Docks, Blitz Shelters, Bethnal Green, Deptford V2, Royals, Bunker & Propaganda (1939–45)',
    accent: '#b91c1c',
    accentDark: '#7f1d1d',
    accentSoft: '#fee2e2',
    accentTint: '#fef2f2',
    secondary: '#dc2626',
    heroImage: '/images/warfare_british_society/l18_banner_black_saturday_docks.jpg',
    heroCaption: 'Bombed London storefront and fire brigade pump surrounded by rubble following early Blitz air raids (September 1940, Public Domain).',
    synopsis: 'Step inside wartime London between 1939 and 1945: East End dock targets, Operation Pied Piper evacuation, Black Saturday and Deptford V2s, Tube shelters and Bethnal Green, royal and Whitehall defiance, Dig for Victory, and Section A archival sources.',
    figures: [
      { name: 'Mickey Davis', role: 'Stepney Shelter Leader', detail: 'Led Tilbury shelterers inside Stepney’s commercial wine arches ("Mickey’s Shelter") to win medical bays, bunks, and clean toilets.' },
      { name: 'Ellen Wilkinson', role: 'Shelter Minister', detail: 'Champion of safer indoor steel Morrison table shelters after tragic flooding exposed garden Anderson flaws across low-lying Thames slums.' },
      { name: 'King George VI & Queen', role: 'Palace Solidarity', detail: 'Stayed in bombed Buckingham Palace through nine direct hits, telling crowds Queen Elizabeth could finally "look the East End in the face."' },
      { name: 'Wapping "Dead End Kids"', role: 'Ordinary Teenagers', detail: 'Worked dock jobs, carried pails for pigs, fought roof incendiaries, and refused rural evacuation to stand beside families.' },
    ],
    milestones: [
      { date: '1 Sept 1939', title: 'Operation Pied Piper Evacuation', desc: 'Over 600,000 Londoners evacuate by tagged train before quiet Phoney War winter brings half drifting home into 1940 bombs.' },
      { date: '7 Sept 1940', title: 'Black Saturday Ignites the East End Blitz', desc: '348 bombers target Stepney and Surrey Docks, launching 57 straight nights of firestorms, South Hallsville disaster, and Tube shelter protests.' },
      { date: '29 Dec 1940', title: 'Second Great Fire & St Paul’s Saved', desc: 'Incendiary sticks gut City book-quarters while volunteer fire-watchers save St Paul’s dome amid failing Thames water tides.' },
      { date: '8 Mar 1941 & 3 Mar 1943', title: 'Café de Paris & Bethnal Green Tragedy', desc: 'Bombs shatter Piccadilly’s West End shelter dancehall (34 dead), while siren panic crushes 173 shelterers at Bethnal Green steps.' },
      { date: 'June–Nov 1944', title: 'V1 Doodlebugs & Deptford Woolworths V2', desc: 'Pilotless pulse-jets terrorise summer streets before a supersonic V2 hits New Cross Woolworths on 25 Nov 1944, killing 168.' },
      { date: '1940–1945', title: 'MOI Morale, Censorship & Local Sources', desc: 'Testing MOI newsreels and D-Notices against Mass Observation diaries and LCC Bomb Damage maps underpins Section A utility.' },
    ],
  },
];

function registerBookletsInMemory(unitData) {
  const glossaryPath = path.join(ROOT_DIR, 'data', 'glossary', 'warfare_british_society.json');
  const glossaryList = fs.existsSync(glossaryPath)
    ? JSON.parse(fs.readFileSync(glossaryPath, 'utf8')).terms || []
    : [];

  for (const ec of ERA_CONFIGS) {
    const terms = [];
    const seen = new Set();
    for (const li of ec.lessonIndices) {
      const l = unitData.lessons[li];
      for (const v of l.vocab || []) {
        const w = v.word || v.term;
        if (w && !seen.has(w.toLowerCase()) && terms.length < 10) {
          seen.add(w.toLowerCase());
          terms.push({ term: w, def: stripTags(v.definition || v.def || '') });
        }
      }
    }
    for (const g of glossaryList) {
      const w = g.term || g.word;
      if (w && !seen.has(w.toLowerCase()) && terms.length < 10) {
        seen.add(w.toLowerCase());
        terms.push({ term: w, def: stripTags(g.definition || g.def || '') });
      }
    }

    TEXTBOOK_UNIT_REGISTRY[ec.key] = {
      key: ec.key,
      unitId: 'warfare_british_society',
      editionId: ec.editionId,
      template: ec.template,
      lessonIndices: ec.lessonIndices,
      htmlNames: [`textbook_${ec.editionId}_PUBLISHER.html`, `textbook_${ec.editionId}.html`],
      pdfName: `warfare_british_society_textbook_${ec.editionId}.pdf`,
      seriesKicker: ec.seriesKicker,
      unitKicker: ec.unitKicker,
      coverTitle: ec.coverTitle,
      coverSubtitle: ec.coverSubtitle,
      period: ec.period,
      accent: ec.accent,
      accentDark: ec.accentDark,
      accentSoft: ec.accentSoft,
      accentTint: ec.accentTint,
      secondary: ec.secondary,
      heroImage: ec.heroImage,
      heroLayout: 'wide',
      heroFit: 'contain',
      heroBg: '#0f172a',
      heroCaption: ec.heroCaption,
      synopsis: ec.synopsis,
      driveTargets: [],
      desktopSandboxName: null,
      milestonesHeading: `Six Defining Turning Points (${ec.period})`,
      milestonesSub: ec.coverSubtitle,
      milestones: ec.milestones,
      referencePage: {
        kicker: `SPECIFICATION DOSSIER · KEY INDIVIDUALS & CORE TERMINOLOGY (${ec.period})`,
        heading: `Key Figures, Forces & Core Concepts (${ec.period})`,
        figures: ec.figures,
        terms,
      },
    };
  }
}

async function main() {
  console.log('=============================================================================');
  console.log('📘 COMPILING 28p MASTER TEXTBOOK + 5 MODULAR KT TEXTBOOKS: WARFARE (1HI0/12)');
  console.log('=============================================================================\n');

  const unitData = loadUnitData();
  registerBookletsInMemory(unitData);

  const masterHtml = buildMaster28PageHtml(unitData);
  const forbiddenRx = new RegExp('meon' + 'cross', 'i');
  if (forbiddenRx.test(masterHtml.replace(/data:[^"]+/g, ''))) {
    throw new Error('Sanitization failure: prohibited school identifier detected!');
  }

  const pubUnitDir = path.join(PUBLIC_DIR, 'units', 'warfare_british_society');
  const srcUnitDir = path.join(ROOT_DIR, 'units', 'warfare_british_society');
  fs.mkdirSync(pubUnitDir, { recursive: true });
  fs.mkdirSync(srcUnitDir, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });
  fs.mkdirSync(SHOTS_DIR, { recursive: true });

  const pubMasterHtml = path.join(pubUnitDir, 'textbook.html');
  const pubUnifiedHtml = path.join(pubUnitDir, 'textbook_UNIFIED.html');
  const srcMasterHtml = path.join(srcUnitDir, 'textbook.html');
  const srcUnifiedHtml = path.join(srcUnitDir, 'textbook_UNIFIED.html');
  const masterPdfPath = path.join(PDFS_DIR, 'warfare_british_society_textbook.pdf');

  fs.writeFileSync(pubMasterHtml, masterHtml, 'utf8');
  fs.writeFileSync(pubUnifiedHtml, masterHtml, 'utf8');
  fs.writeFileSync(srcMasterHtml, masterHtml, 'utf8');
  fs.writeFileSync(srcUnifiedHtml, masterHtml, 'utf8');

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files', '--font-render-hinting=none'],
  });

  try {
    // PART 1: 28-Page Master Classroom Textbook
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.goto('file:///' + pubMasterHtml.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'], timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      if (typeof window.runAllTextbookCalibration === 'function') {
        window.runAllTextbookCalibration();
      }
    });
    await new Promise((r) => setTimeout(r, 400));

    const spreadMetrics = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.textbook-page')).map((pg) => {
        const pEl = pg.querySelector('.prose-p');
        const cs = pEl ? window.getComputedStyle(pEl) : null;
        const px = cs ? parseFloat(cs.fontSize) : 0;
        const lhPx = cs ? parseFloat(cs.lineHeight) : 0;
        return { page: Number(pg.dataset.page), pt: Number((px * 0.75).toFixed(2)), lhRatio: px > 0 ? Number((lhPx / px).toFixed(2)) : 0 };
      });
    });
    for (const m of spreadMetrics) {
      if (m.pt < 9.4 || m.lhRatio < 1.30) {
        throw new Error(`Spread typography violation on p.${m.page}: ${m.pt}pt / ${m.lhRatio}lh`);
      }
    }

    const calibratedHtml = await page.content();
    fs.writeFileSync(pubMasterHtml, calibratedHtml, 'utf8');
    fs.writeFileSync(pubUnifiedHtml, calibratedHtml, 'utf8');
    fs.writeFileSync(srcMasterHtml, calibratedHtml, 'utf8');
    fs.writeFileSync(srcUnifiedHtml, calibratedHtml, 'utf8');

    const auditResults = await auditPageBudget(page, { maxFooterGapPx: 60 });
    printSpaceAuditReport(auditResults, 'warfare_british_society/textbook.html');
    if (auditResults.hasErrors || auditResults.totalPages !== 28) {
      throw new Error(`28p Master Textbook audit failed (totalPages=${auditResults.totalPages}, hasErrors=${auditResults.hasErrors})`);
    }

    // Visual PNG inspection captures
    const pageEls = await page.$$('.a4-page');
    for (const st of [
      { pNum: 1, file: 'wb_textbook_p01_cover.png' },
      { pNum: 3, file: 'wb_textbook_p03_zero_maps_spine.png' },
      { pNum: 4, file: 'wb_textbook_p04_spread01_verso.png' },
      { pNum: 5, file: 'wb_textbook_p05_spread01_recto.png' },
      { pNum: 28, file: 'wb_textbook_p28_quiz.png' },
    ]) {
      if (pageEls[st.pNum - 1]) {
        await pageEls[st.pNum - 1].screenshot({ path: path.join(SHOTS_DIR, st.file) });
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

    const masterBuf = fs.readFileSync(masterPdfPath);
    const masterMiB = masterBuf.length / (1024 * 1024);
    const masterParsed = await pdfParse(masterBuf);
    if (masterParsed.numpages !== 28) {
      throw new Error(`Skia page count mismatch on Master Textbook: expected 28, got ${masterParsed.numpages}`);
    }
    if (masterMiB >= 24) {
      throw new Error(`Master Textbook PDF exceeds 24 MiB limit: ${masterMiB.toFixed(2)} MiB`);
    }
    const minPt = Math.min(...spreadMetrics.map((m) => m.pt));
    const maxPt = Math.max(...spreadMetrics.map((m) => m.pt));
    console.log(`✅ Master 28p Textbook Verified: ${masterParsed.numpages}/28 pages · Lora ${minPt}–${maxPt}pt · ${masterMiB.toFixed(2)} MiB`);

    // PART 2: 5 Modular Key Topic Classroom Textbooks (4 × 12p + 1 × 16p)
    if (!process.argv.includes('--master-only')) {
      for (const ec of ERA_CONFIGS) {
        await compileUnit(ec.key, browser);
        const qaDir = path.join(__dirname, 'qa_screenshots', `${ec.key}_textbook`);
        if (fs.existsSync(qaDir)) fs.rmSync(qaDir, { recursive: true, force: true });

        const ktPdfPath = path.join(PDFS_DIR, `warfare_british_society_textbook_${ec.editionId}.pdf`);
        const ktBuf = fs.readFileSync(ktPdfPath);
        const ktMiB = ktBuf.length / (1024 * 1024);
        const ktParsed = await pdfParse(ktBuf);
        if (ktParsed.numpages !== ec.expectedPages) {
          throw new Error(`Skia page count mismatch on ${ec.key}: expected ${ec.expectedPages}, got ${ktParsed.numpages}`);
        }
        if (ktMiB >= 24) {
          throw new Error(`${ec.key} PDF exceeds 24 MiB limit: ${ktMiB.toFixed(2)} MiB`);
        }
        console.log(`✅ Verified ${ec.editionId}: ${ktParsed.numpages}/${ec.expectedPages} pages · ${ktMiB.toFixed(2)} MiB`);
      }
    }
  } finally {
    await browser.close();
  }

  console.log('\n🎉 ALL 6 WARFARE & BRITISH SOCIETY CLASSROOM TEXTBOOKS COMPILED & VERIFIED!');
}

if (require.main === module) {
  main().catch((err) => {
    console.error('\n❌ WARFARE TEXTBOOK COMPILATION FAILED:', err);
    process.exit(1);
  });
}

module.exports = { ERA_CONFIGS, registerBookletsInMemory, buildMaster28PageHtml };
