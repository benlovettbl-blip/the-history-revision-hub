#!/usr/bin/env node
/**
 * scripts/render_usa_twopage_workbook.cjs
 *
 * HistoryStep — GCSE v3 12-Page Skills-First Classroom Workbook Engine
 * Target: Conflict at Home and Abroad: the USA, 1954–1975 (Edexcel Paper 3, 1HI0/33)
 *
 * Compiles FOUR 12-Page Colour-Cover Monochrome-Interior Booklets (KT1–KT4)
 * AND the 48-Page Combined Master Workbook (`usa_pupil_workbook_MASTER.pdf`):
 *   - p. 1: Split-Column Colour Front Cover + Untruncated 1HI0/33 PLC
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
  USA_FOOTERS,
  USA_KEY_TOPICS_METADATA,
} = require('./components/usa_workbook_metadata.cjs');
const { USA_ENQUIRY_CONFIGS } = require('./components/usa_enquiry_configs.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historystep.co.uk';

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'usa.json'), 'utf8'));
const LESSON_MAP = Object.fromEntries((UNIT_DATA.lessons || []).map((l) => [l.id, l]));

const cmeGoldenSrc = fs.readFileSync(path.join(__dirname, 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract CSS from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0];

const USA_EXTRA_STYLE = `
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

function getUsaVocab10(lessonId) {
  const lesson = LESSON_MAP[lessonId];
  if (!lesson) return [];
  const terms = [];
  const seen = new Set();
  const pushTerm = (raw) => {
    const t = String(raw || '').replace(/<[^>]+>/g, '').replace(/[.,;:!?]+$/g, '').trim();
    if (!t || t.length > 34) return;
    const key = t.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    terms.push(t);
  };
  (lesson.vocab || []).forEach((v) => pushTerm(v.term));
  (lesson.narrative_blocks || []).forEach((b) => {
    const matches = String(b.text || '').matchAll(/<strong>([\s\S]*?)<\/strong>/gi);
    for (const m of matches) pushTerm(m[1]);
  });
  const ten = terms.slice(0, 10);
  const order = [4, 1, 8, 2, 6, 0, 9, 3, 7, 5];
  return ten.length === 10 ? order.map((i) => ten[i]) : ten;
}

function getLessonSourceByLetter(lessonId, letter) {
  const l = LESSON_MAP[lessonId];
  if (!l) return {};
  return (l.sources || []).find((s) => String(s.letter || '').toUpperCase() === letter.toUpperCase()) || {};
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

const ATLAS_BY_KT = {
  KT1: {
    svgPath: '/images/usa/maps/usa_map_l1_jim_crow_segregation_1954.svg',
    caption: 'Cartographic Reference: Jim Crow Segregation Laws & School Rulings Across the USA (1954)',
  },
  KT2: {
    svgPath: '/images/usa/maps/usa_map_l8_civil_rights_triumphs_urban_riots_1963_68.svg',
    caption: 'Cartographic Reference: Major Civil Rights Campaigns & Northern Urban Rebellions (1963–68)',
  },
  KT3: {
    svgPath: '/images/usa/maps/usa_map_l10_divided_vietnam_tonkin_escalation_1954_65.svg',
    caption: 'Cartographic Reference: Divided Vietnam, Gulf of Tonkin & Early US Escalation (1954–65)',
  },
  KT4: {
    svgPath: '/images/usa/maps/usa_map_l16_peace_accords_fall_of_saigon_1972_75.svg',
    caption: 'Cartographic Reference: Paris Peace Accords, 1975 Spring Offensive & Fall of Saigon (1972–75)',
  },
};

const COVER_DETAILS = {
  KT1: {
    imgRel: '/units/usa/assets/sources/airborne-little-rock-patrol.jpg',
    isLandscape: true,
    alt: 'Soldiers of the 101st Airborne escorting the Little Rock Nine into Central High School, September 1957',
    title: '101st Airborne at Little Rock Central High',
    photographer: 'US Army Signal Corps',
    date: 'Sep 1957',
    repository: 'National Archives',
    heading: 'Breaking Legal Segregation Across the South',
    para1: 'After 1954, Black Americans challenged decades of Jim Crow laws through federal courts, grassroots boycotts, and sustained community organising—from Brown v. Topeka to the 381-day Montgomery Bus Boycott.',
    para2: 'Every legal win faced fierce resistance: White Citizens’ Councils, the 1956 Southern Manifesto, Emmett Till’s murder, and Governor Faubus’s blockade until federal troops escorted nine students into school.',
    discussionPrompt: 'How far did federal courts and protests actually change daily life for Black Southerners by 1960?',
  },
  KT2: {
    imgRel: '/units/usa/assets/sources/march-on-washington-crowd.jpg',
    isLandscape: true,
    alt: 'Mass civil rights assembly surrounding the Reflecting Pool at the Lincoln Memorial, 28 August 1963',
    title: 'March on Washington for Jobs and Freedom',
    photographer: 'USIA / National Archives',
    date: '28 Aug 1963',
    repository: 'National Archives',
    heading: 'From Non-Violent Protest to Black Power',
    para1: 'Student sit-ins, CORE Freedom Rides, Birmingham, and Selma broadcast Southern brutality into millions of homes, propelling the landmark Civil Rights Act (1964) and Voting Rights Act (1965).',
    para2: 'Yet deep northern poverty, housing bias, and police violence remained unresolved—fuelling urban rebellions in Watts and Detroit alongside the rise of Malcolm X, Black Power, and the Black Panthers.',
    discussionPrompt: 'Why did civil rights protests become more divided and radical after the Voting Rights Act of 1965?',
  },
  KT3: {
    imgRel: '/units/usa/assets/sources/huey_combat_landing_vietnam.jpg',
    isLandscape: true,
    alt: 'US Army Huey helicopter landing combat infantry in South Vietnam, 1966',
    title: 'US Army Air-Assault Landing, South Vietnam',
    photographer: 'US Army Signal Corps',
    date: '1966',
    repository: 'National Archives',
    heading: 'Cold War Fear to Full-Scale Ground War',
    para1: 'Driven by the Domino Theory, Washington backed Ngo Dinh Diem after the 1954 Geneva partition, escalated under Johnson after the 1964 Gulf of Tonkin incident, and landed Marines at Da Nang in 1965.',
    para2: 'Facing Vietcong tunnels, booby traps, and the Ho Chi Minh Trail, US search-and-destroy missions stalled. The January 1968 Tet Offensive shattered public confidence and pushed Nixon to try Vietnamisation.',
    discussionPrompt: 'Why could overwhelming US firepower not defeat the Vietcong between 1965 and 1968?',
  },
  KT4: {
    imgRel: '/units/usa/assets/sources/kent-state-protests-1970.jpg',
    isLandscape: true,
    alt: 'Ohio National Guardsmen confronting student protesters at Kent State University, 4 May 1970',
    title: 'Kent State University Anti-War Protest',
    photographer: 'Contemporary Press Photograph',
    date: '4 May 1970',
    repository: 'Library of Congress',
    heading: 'Domestic Division, Exit & Fall of Saigon',
    para1: 'Uncensored television coverage, the 1968 My Lai massacre, draft lottery anger, and the 1970 Kent State shootings widened opposition—even as President Nixon appealed to conservative ‘Silent Majority’ voters.',
    para2: 'Following the January 1973 Paris Peace Accords and complete US troop withdrawal, weakened South Vietnamese forces collapsed rapidly in April 1975 when North Vietnamese divisions captured Saigon.',
    discussionPrompt: 'Was US defeat in Vietnam caused mainly in the jungles of Southeast Asia or on the American home front?',
  },
};

const USA_SPINE_CANVAS = {
  KT1: {
    part1Range: '1950–1957',
    part1Heading: 'Jim Crow, NAACP &amp; CORE, Brown v. Topeka &amp; Little Rock',
    part1Cue: 'Segregation &amp; Legal Challenges left &bull; Rulings &amp; Enforcement right',
    part1Continue: 'Continues to Montgomery &amp; White Resistance (Page 3) &rarr;',
    spineLeft: [
      { date: 'EARLY 1950s', title: 'Jim Crow, Plessy &amp; Early Groups', kt: 'KT 1.1', leftCue: 'Plessy &amp; Southern Jim Crow', rightCue: 'Poll Taxes &amp; Literacy Tests' },
      { date: '1909–54', title: 'NAACP Legal &amp; CORE Action', kt: 'KT 1.1', leftCue: 'Marshall &amp; Legal Defense', rightCue: 'CORE Non-Violent Protests' },
      { date: 'MAY 1954', title: 'Brown v. Topeka Ruling', kt: 'KT 1.2', leftCue: 'Warren 9–0 Court Verdict', rightCue: '&lsquo;All Deliberate Speed&rsquo; Flaw' },
      { date: 'SEP 1957', title: 'Little Rock Nine Crisis', kt: 'KT 1.2', leftCue: 'Faubus &amp; Guard Blockade', rightCue: '101st Airborne &amp; Lost Year' },
    ],
    part2Range: '1954–1960',
    part2Heading: 'Montgomery Bus Boycott, SCLC &amp; Southern Massive Resistance',
    part2Cue: 'Grassroots Action left &bull; White Backlash &amp; Limits right',
    spineRight: [
      { date: '1955–56', title: 'Montgomery Bus Boycott', kt: 'KT 1.3', leftCue: 'Rosa Parks &amp; WPC Flyers', rightCue: 'MIA, MLK &amp; 381-Day Carpool' },
      { date: '1956–57', title: 'Browder v. Gayle &amp; SCLC', kt: 'KT 1.3', leftCue: 'Supreme Court Bus Ruling', rightCue: '1957 SCLC Church Network' },
      { date: '1954–55', title: 'White Citizens&rsquo; Councils &amp; Till', kt: 'KT 1.4', leftCue: 'Economic Firings &amp; KKK', rightCue: 'Emmett Till Murder &amp; Trial' },
      { date: '1956–57', title: 'Southern Manifesto &amp; 1957 Act', kt: 'KT 1.4', leftCue: '101 Dixiecrats Sign Pledge', rightCue: 'Thurmond &amp; Weak 1957 Act' },
    ],
  },
  KT2: {
    part1Range: '1960–1965',
    part1Heading: 'Sit-Ins, Freedom Rides, Birmingham, Selma &amp; Civil Rights Laws',
    part1Cue: 'Direct Action Campaigns left &bull; Backlash &amp; Federal Acts right',
    part1Continue: 'Continues to Black Power &amp; Urban Riots (Page 3) &rarr;',
    spineLeft: [
      { date: 'FEB–APR 1960', title: 'Greensboro Sit-Ins &amp; SNCC', kt: 'KT 2.1', leftCue: 'Woolworth Four &amp; Youths', rightCue: 'Ella Baker &amp; SNCC Founded' },
      { date: '1961–62', title: 'Freedom Rides &amp; Ole Miss', kt: 'KT 2.1', leftCue: 'Anniston Bomb &amp; ICC Order', rightCue: 'James Meredith Crisis (1962)' },
      { date: '1963–64', title: 'Birmingham, DC &amp; 1964 Act', kt: 'KT 2.2', leftCue: 'Bull Connor &amp; 250k March', rightCue: 'LBJ Signs 1964 Rights Act' },
      { date: '1964–65', title: 'Selma March &amp; 1965 Voting Act', kt: 'KT 2.2', leftCue: 'Freedom Summer &amp; Selma', rightCue: '1965 Voting Rights Enacted' },
    ],
    part2Range: '1964–1975',
    part2Heading: 'Malcolm X, Black Power, Urban Riots &amp; King&rsquo;s Assassination',
    part2Cue: 'Radical Ideology &amp; Poverty left &bull; Protests &amp; Reports right',
    spineRight: [
      { date: '1964–66', title: 'Malcolm X &amp; Black Power', kt: 'KT 2.3', leftCue: 'Nation of Islam &amp; Pride', rightCue: 'Carmichael &amp; Meredith Walk' },
      { date: '1966–68', title: 'Black Panthers &amp; 1968 Salute', kt: 'KT 2.3', leftCue: 'Ten-Point Plan &amp; Clinics', rightCue: 'Smith &amp; Carlos in Mexico' },
      { date: '1965–68', title: 'Urban Riots &amp; Kerner Report', kt: 'KT 2.4', leftCue: 'Watts, Newark &amp; Detroit', rightCue: 'Kerner Blames White Racism' },
      { date: '1966–75', title: 'Chicago, MLK Murder &amp; 1968 Act', kt: 'KT 2.4', leftCue: 'Chicago Housing &amp; Memphis', rightCue: '1968 Act &amp; Progress Limits' },
    ],
  },
  KT3: {
    part1Range: '1954–1965',
    part1Heading: 'Domino Theory, Diem Regime, Vietcong &amp; Johnson&rsquo;s Escalation',
    part1Cue: 'Cold War Fears &amp; Saigon left &bull; Military Escalation right',
    part1Continue: 'Continues to Guerrilla War, Tet &amp; Nixon (Page 3) &rarr;',
    spineLeft: [
      { date: '1954–56', title: 'Geneva Accords &amp; Diem Regime', kt: 'KT 3.1', leftCue: 'Dien Bien Phu &amp; Dominoes', rightCue: '17th Split &amp; Cancelled Vote' },
      { date: '1960–63', title: 'Vietcong &amp; Strategic Hamlets', kt: 'KT 3.1', leftCue: 'NLF Formed &amp; Green Berets', rightCue: 'Buddhist Crisis &amp; Diem Coup' },
      { date: 'AUG 1964', title: 'Gulf of Tonkin Resolution', kt: 'KT 3.2', leftCue: 'USS Maddox Torpedo Claim', rightCue: 'Congressional Blank Cheque' },
      { date: 'FEB–MAR 1965', title: 'Rolling Thunder &amp; Da Nang', kt: 'KT 3.2', leftCue: 'Pleiku Raid &amp; Air Bombing', rightCue: '3,500 Marines &amp; US Draft' },
    ],
    part2Range: '1965–1973',
    part2Heading: 'Guerrilla vs Conventional Tactics, Tet Offensive &amp; Vietnamisation',
    part2Cue: 'Tactics &amp; Surprise Assaults left &bull; Fallout &amp; Withdrawal right',
    spineRight: [
      { date: '1965–68', title: 'Vietcong Tunnels &amp; Guerrillas', kt: 'KT 3.3', leftCue: 'Cu Chi Tunnels &amp; Traps', rightCue: 'Ho Chi Minh Supply Trail' },
      { date: '1965–68', title: 'US Search &amp; Destroy &amp; Defoliants', kt: 'KT 3.3', leftCue: 'Zippo Raids &amp; Body Counts', rightCue: 'Napalm &amp; Agent Orange Cost' },
      { date: 'JAN–MAR 1968', title: '1968 Tet Offensive Shock', kt: 'KT 3.4', leftCue: 'Saigon Embassy Breached', rightCue: 'Cronkite &amp; LBJ Steps Down' },
      { date: '1969–72', title: 'Nixon &amp; Vietnamisation Policy', kt: 'KT 3.4', leftCue: 'Nixon Doctrine &amp; ARVN Aid', rightCue: 'Troop Cuts &amp; Low Morale' },
    ],
  },
  KT4: {
    part1Range: '1964–1972',
    part1Heading: 'Anti-War Movement, My Lai, Kent State &amp; The Silent Majority',
    part1Cue: 'Media, Protest &amp; Scandals left &bull; Conservative Support right',
    part1Continue: 'Continues to Paris Accords &amp; Fall of Saigon (Page 3) &rarr;',
    spineLeft: [
      { date: '1965–69', title: 'Media, Draft &amp; Anti-War Wave', kt: 'KT 4.1', leftCue: 'TV Footage &amp; Draft Bias', rightCue: 'SDS Marches &amp; Card Burnings' },
      { date: '1968–71', title: 'My Lai Massacre &amp; Kent State', kt: 'KT 4.1', leftCue: 'Lt Calley &amp; 500 Civilians', rightCue: '4 Dead at Kent &amp; Leaks' },
      { date: 'NOV 1969', title: 'Nixon&rsquo;s Silent Majority Speech', kt: 'KT 4.2', leftCue: 'Cold War Patriotism Appeal', rightCue: 'Peace with Honour Support' },
      { date: '1970–72', title: 'Hard Hat Riots &amp; War Hawks', kt: 'KT 4.2', leftCue: 'NYC Workers Clash Youths', rightCue: '49-State Nixon Landslide' },
    ],
    part2Range: '1970–1975',
    part2Heading: 'Paris Peace Accords, Fall of Saigon &amp; Reasons for US Failure',
    part2Cue: 'Diplomacy &amp; Withdrawal left &bull; Collapse &amp; Causes of Failure right',
    spineRight: [
      { date: '1970–72', title: 'Cambodia, Laos &amp; Linebacker II', kt: 'KT 4.3', leftCue: 'Secret Border Incursions', rightCue: '1972 Christmas B-52 Raids' },
      { date: 'JAN–NOV 1973', title: '1973 Paris Peace Accords', kt: 'KT 4.3', leftCue: 'Kissinger &amp; Le Duc Tho', rightCue: 'US Exit &amp; War Powers Act' },
      { date: 'APR 1975', title: 'Fall of Saigon (April 1975)', kt: 'KT 4.4', leftCue: 'NVA Spring Assault &amp; Cuts', rightCue: 'Embassy Rooftop Evacuation' },
      { date: '1954–75', title: 'Why the US Failed in Vietnam', kt: 'KT 4.4', leftCue: 'Guerrilla Will vs Tactics', rightCue: 'Saigon Corruption &amp; Home' },
    ],
  },
};

const USA_V3_LAB_CONFIGS = {
  // --- Q1 VISUAL SOURCE INFERENCE LABS (PAGE 5) ---
  lesson_1_1: {
    template: 'q1_source_lab',
    qIdx: 3,
    imgRel: '/units/usa/assets/sources/colored-waiting-room-sign.jpg',
    imgAlt: 'Photograph of a segregated waiting room sign reading COLORED with an arrow pointing left',
    imgCaption: 'Source A: Segregated Waiting Room Sign, American South (Early 1950s)',
    imgMaxH: '48mm',
    colW: '54mm',
    qrUrl: `${HUB_BASE}/?view=exam-trainer&unit=usa&lesson=lesson_1_1&eq=4`,
    qrLabel: 'EXAM<br>MODELS',
    scopeCue: 'Scan under Source A for Q1 Exam Models',
    notes: [
      ['1', 'Size &amp; Permanence', 'What does a bold overhead metal sign suggest about segregation?'],
      ['2', 'Direction Arrow', 'How does the arrow control where Black passengers may go?'],
      ['3', 'Public Setting', 'Why does placing this openly in public matter for daily life?'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },
  lesson_2_1: {
    template: 'q1_source_lab',
    qIdx: 0,
    imgRel: '/images/usa/kt2/usa_l2_1_s0_durham_woolworth_sitin_1960.jpg',
    imgAlt: 'Three Black college students seated calmly at a segregated Woolworth lunch counter during a 1960 sit-in',
    imgCaption: 'Source A: Woolworth Lunch Counter Sit-In, North Carolina (1960)',
    imgMaxH: '47mm',
    colW: '66mm',
    qrUrl: `${HUB_BASE}/?view=exam-trainer&unit=usa&lesson=lesson_2_1&eq=1`,
    qrLabel: 'EXAM<br>MODELS',
    scopeCue: 'Scan under Source A for Q1 Exam Models',
    notes: [
      ['1', 'Clothing &amp; Bearing', 'What do coats, collars, and calm posture suggest about discipline?'],
      ['2', 'Books &amp; Focus', 'Why are students reading or looking ahead rather than shouting?'],
      ['3', 'White Onlookers', 'Contrast the seated students with standing spectators behind them.'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },
  lesson_3_1: {
    template: 'q1_source_lab',
    qIdx: 3,
    imgRel: '/images/upgraded/gcse-p3/usa_l09_banner_ngo_dinh_diem_us_congress_1957.jpg',
    imgAlt: 'Ngo Dinh Diem addressing a joint session of the US Congress in May 1957 beneath a large American flag',
    imgCaption: 'Source A: South Vietnam&rsquo;s Leader Addressing US Congress (May 1957)',
    imgMaxH: '47mm',
    colW: '68mm',
    tourId: 'usa_l09_banner',
    notes: [
      ['1', 'Setting &amp; Flag', 'What does speaking beneath the US flag signal about status?'],
      ['2', 'Audience Size', 'Notice the packed rows of lawmakers listening from both floors.'],
      ['3', 'Top Leaders Behind', 'Who sits behind the speaker&rsquo;s podium during his address?'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },
  lesson_4_1: {
    template: 'q1_source_lab',
    qIdx: 0,
    imgRel: '/units/usa/assets/sources/vietnam-draft-lottery.jpg',
    imgAlt: 'Officials drawing birth-date capsules from a clear plastic drum during the 1969 US Vietnam draft lottery',
    imgCaption: 'Source A: US Selective Service Draft Lottery Drawing (Dec 1969)',
    imgMaxH: '47mm',
    colW: '66mm',
    qrUrl: `${HUB_BASE}/?view=exam-trainer&unit=usa&lesson=lesson_4_1&eq=1`,
    qrLabel: 'EXAM<br>MODELS',
    scopeCue: 'Scan under Source A for Q1 Exam Models',
    notes: [
      ['1', 'Glass Drum &amp; Capsules', 'What does drawing capsules from a clear drum suggest about process?'],
      ['2', 'Officials&rsquo; Expressions', 'Notice the serious formal suits and watchful panel behind the table.'],
      ['3', 'Microphone &amp; Flag', 'Why is this event broadcast with microphones beside the US flag?'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },

  // --- Q2 EXPLAIN WHY (12m) LABS (PAGE 7) ---
  lesson_1_2: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },
  lesson_2_2: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },
  lesson_3_2: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },
  lesson_4_2: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },

  // --- Q3(a) SINGLE-SOURCE UTILITY LABS (PAGE 9, 0% OVERLAP WITH SECTION B) ---
  lesson_1_3: {
    template: 'q3a_utility_lab',
    badgeRight: 'Montgomery Boycott, 1955–56',
    scopeCue: 'Scan under Source B for Q3(a) Exam Models',
    imgRel: '/images/usa/kt1/usa_l03_rosa_parks_police_report_1955_nara.jpg',
    imgAlt: 'Montgomery Police Department incident report recording the arrest of Rosa Parks on 1 December 1955',
    imgCaption: 'Source B: Rosa Parks Police Report (1 Dec 1955)',
    imgMaxH: '50mm',
    colW: '48mm',
    qrUrl: `${HUB_BASE}/?view=exam-trainer&unit=usa&lesson=lesson_1_3&eq=7`,
    qrLabel: 'EXAM<br>MODELS',
    srcBNotes: [
      ['1', 'Content &bull; What It Shows', 'What exact charge and law does the typed police form record?'],
      ['2', 'Context &bull; Own Knowledge', 'Link Parks&rsquo; arrest to the NAACP &amp; Browder v. Gayle (1956).'],
      ['3', 'Provenance &bull; Origin', 'Completed at 7:00 pm on arrest night &mdash; how reliable on basic facts?'],
      ['4', 'Provenance &bull; Limit', 'What deeper causes of protest does a routine police form leave out?'],
    ],
    srcCTitle: 'Step 2 &bull; Study Source C &amp; Complete the Three Quick Checks',
    srcCExcerptText: 'We had over three hundred cars running every morning from five o’clock until nine, and from four in the afternoon until eight at night. We established forty-eight dispatch stations all over Montgomery. The white police commissioner tried to break the car pools by arresting our drivers and insurers cancelled policies, but we kept rolling. (Rev. B.J. Simms, Oral History, 1972)',
    srcCTableHeaders: ['Content &bull; Carpool', 'Context &bull; 381 Days', 'Provenance &bull; 1972 Oral History'],
    step3Topic: 'the Montgomery Bus Boycott (1955–56)',
  },
  lesson_2_3: {
    template: 'q3a_utility_lab',
    badgeRight: 'Black Power &amp; Panthers, 1964–66',
    scopeCue: 'Scan under Source B for Q3(a) Exam Models',
    imgRel: '/units/usa/assets/sources/malcolm-x-newspaper.jpg',
    imgAlt: 'Malcolm X holding up Muhammad Speaks newspaper reading OUR FREEDOM CAN’T WAIT',
    imgCaption: 'Source B: Malcolm X &amp; Muhammad Speaks (c. 1963–64)',
    imgMaxH: '48mm',
    colW: '62mm',
    qrUrl: `${HUB_BASE}/?view=exam-trainer&unit=usa&lesson=lesson_2_3&eq=4`,
    qrLabel: 'EXAM<br>MODELS',
    srcBNotes: [
      ['1', 'Content &bull; Headline', 'What message does &ldquo;OUR FREEDOM CAN&rsquo;T WAIT!&rdquo; send?'],
      ['2', 'Context &bull; Own Knowledge', 'Why did northern urban youths respond to Malcolm X&rsquo;s tone?'],
      ['3', 'Provenance &bull; Purpose', 'Staged before microphones &mdash; built for publicity &amp; recruitment.'],
      ['4', 'Provenance &bull; Limit', 'What later shift (e.g. leaving Nation of Islam) is missing here?'],
    ],
    srcCTitle: 'Step 2 &bull; Study Source C &amp; Complete the Three Quick Checks',
    srcCExcerptText: '1. We want freedom. We want power to determine the destiny of our Black Community. 2. We want full employment for our people. 4. We want decent housing, fit for the shelter of human beings. 7. We want an immediate end to POLICE BRUTALITY and MURDER of Black people. (Black Panther Party Ten-Point Programme, 15 October 1966)',
    srcCTableHeaders: ['Content &bull; Demands', 'Context &bull; Oakland 1966', 'Provenance &bull; Party Platform'],
    step3Topic: 'the aims and methods of Malcolm X and the Black Power movement (1964–66)',
  },
  lesson_3_3: {
    template: 'q3a_utility_lab',
    badgeRight: 'Guerrilla War, 1965–68',
    scopeCue: 'Audio Tour under Source B covers this photo only',
    imgRel: '/units/usa/assets/sources/cu-chi-tunnel-rats-1967.jpg',
    imgAlt: 'US Army Tunnel Rats lowering demolition charges into a narrow Vietcong tunnel entrance near Cu Chi, 1967',
    imgCaption: 'Source B: US &lsquo;Tunnel Rats&rsquo;, Cu Chi (1967)',
    imgMaxH: '50mm',
    colW: '48mm',
    tourId: 'usa_l11_src',
    srcBNotes: [
      ['1', 'Content &bull; Risk Shown', 'What makes this tunnel entrance dangerous for the entering soldier?'],
      ['2', 'Context &bull; Own Knowledge', 'How big was the Cu Chi network &amp; how did it shield guerrillas?'],
      ['3', 'Provenance &bull; Origin', 'Official US Army photograph (1967) &mdash; reliable on gear &amp; conditions?'],
      ['4', 'Provenance &bull; Limit', 'Whose perspective and damage around the site is missing?'],
    ],
    srcCTitle: 'Step 2 &bull; Study Source C &amp; Complete the Three Quick Checks',
    srcCExcerptText: 'From MACV Field Manual (FM 5-31, 1967): The Viet Cong employ simple, highly lethal booby traps constructed from local bamboo, barbed wire, and unexploded American ordnance. The punji stake pit consists of sharpened bamboo sticks hardened over fire and smeared with waste to cause rapid infection along jungle tracks.',
    srcCTableHeaders: ['Content &bull; Booby Traps', 'Context &bull; Casualties/Morale', 'Provenance &bull; Training Manual'],
    step3Topic: 'the nature of fighting in Vietnam between 1965 and 1968',
  },
  lesson_4_3: {
    template: 'q3a_utility_lab',
    badgeRight: 'Paris Peace Accords, 1973',
    scopeCue: 'Audio Tour under Source B covers this photo only',
    imgRel: '/images/usa/kt4/usa_kt4_l15_s0_paris_peace_accords_rogers_1973.jpg',
    imgAlt: 'Formal signing of the Paris Peace Accords on 27 January 1973',
    imgCaption: 'Source B: Signing the Paris Peace Accords (27 Jan 1973)',
    imgMaxH: '46mm',
    colW: '66mm',
    tourId: 'usa_l15_src',
    srcBNotes: [
      ['1', 'Content &bull; Formality', 'What do the long table, pens, and watching diplomats suggest?'],
      ['2', 'Context &bull; Own Knowledge', 'Why did Nixon sign in Jan 1973 after the 1972 Christmas Bombings?'],
      ['3', 'Provenance &bull; Origin', 'Official diplomatic photograph &mdash; reliable on who attended?'],
      ['4', 'Provenance &bull; Limit', 'What hidden tensions over South Vietnam&rsquo;s survival are missing?'],
    ],
    srcCTitle: 'Step 2 &bull; Study Source C &amp; Complete the Three Quick Checks',
    srcCExcerptText: 'Article 2: A cease-fire shall be observed throughout South Viet-Nam as of 24:00 hours G.M.T. on January 27, 1973. Article 3: The United States will stop all its military activities against North Viet-Nam. Article 5: Within sixty days of signing, there will be a complete withdrawal of US troops. (Paris Peace Agreement, 27 Jan 1973)',
    srcCTableHeaders: ['Content &bull; Key Terms', 'Context &bull; 60-Day Exit', 'Provenance &bull; Formal Treaty'],
    step3Topic: 'how the USA withdrew from Vietnam under the Paris Peace Agreement (1973)',
  },

  // --- INTERPRETATIONS LABS (PAGE 11, ROTATING Q3b / Q3c / Q3d) ---
  lesson_1_4: {
    mode: 'q3b',
    qIdx: 3,
    eqIdx: 4,
    notesPage: 10,
    enquiryHeading: 'Enquiry Focus: Why Opposition Slowed Civil Rights Progress (1954–59)',
    q3bRow2Prompt: 'Which resistance methods back this view &mdash; and what is missed?',
  },
  lesson_2_4: {
    mode: 'q3c',
    qIdx: 6,
    eqIdx: 7,
    notesPage: 10,
    enquiryHeading: 'Enquiry Focus: Differing Views on Civil Rights Progress by 1975',
    srcBShortLabel: 'Source B &bull; Fair Housing Act (11 April 1968)',
    srcBShortText: '&ldquo;Section 804: It shall be unlawful to refuse to sell or rent a dwelling to any person because of race, colour, religion, or national origin.&rdquo;',
    srcCShortLabel: 'Source C &bull; Watts Organiser Statement (August 1965)',
    srcCShortText: '&ldquo;We didn&rsquo;t burn our own community; we burned the property of white slumlords and merchants who bled our people dry. People felt trapped without fair jobs or decent housing.&rdquo;',
  },
  lesson_3_4: {
    mode: 'q3d_micro',
    qIdx: 5,
    eqIdx: 6,
    notesPage: 10,
    supportInterpNum: 2,
    enquiryHeading: 'Enquiry Focus: Why Nixon&rsquo;s Vietnamisation Failed (1969–72)',
    criteriaHint: 'What best explains failure: ARVN weakness or domestic US limits?',
  },
  lesson_4_4: {
    mode: 'q3d_micro',
    qIdx: 5,
    eqIdx: 6,
    notesPage: 10,
    supportInterpNum: 2,
    enquiryHeading: 'Enquiry Focus: Main Reasons the USA Failed to Win the Vietnam War',
    criteriaHint: 'Weigh battlefield/guerrilla strength against loss of home support.',
  },
};

function collectRequiredImages(targets) {
  const list = [];
  for (const kt of targets) {
    if (COVER_DETAILS[kt]) list.push(COVER_DETAILS[kt].imgRel);
    if (ATLAS_BY_KT[kt]) list.push(ATLAS_BY_KT[kt].svgPath);
    for (const cfg of USA_ENQUIRY_CONFIGS[kt] || []) {
      const lab = USA_V3_LAB_CONFIGS[cfg.id];
      if (lab && lab.imgRel) list.push(lab.imgRel);
    }
  }
  return Array.from(new Set(list));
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
      .resize({ width: 960, height: 960, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
    map[rel] = `data:image/jpeg;base64,${buf.toString('base64')}`;
  }
  return map;
}

function renderUsaFrontCover(ktId, ktMeta, footerText, imgMap) {
  const ktNum = ktMeta.keyTopicNum;
  const c = COVER_DETAILS[ktId];
  const coverB64 = imgMap[c.imgRel];
  const specBox = ktMeta.specBox;
  const specCount = (specBox.subtopics || []).reduce((acc, st) => acc + (st.items || []).length, 0);

  const specRowsHtml = (specBox.subtopics || [])
    .map((sub, sIdx) => {
      const cleanSubTitle = String(sub.title || '').replace(/<[^>]+>/g, '').replace(/^\d+\.\s*/, '').trim();
      const hdr = `
        <tr class="spec-chk-subrow" style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1; border-top: ${sIdx > 0 ? '1.1px solid #0f284e' : 'none'};">
          <td colspan="3" class="spec-chk-subhdr" style="padding: 2.5px 8px; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; color: #0f284e;">
            ${ktNum}.${sIdx + 1} &bull; ${esc(cleanSubTitle)}
          </td>
        </tr>`;
      const items = (sub.items || [])
        .map(
          (pt) => `
        <tr style="border-bottom: 0.75px solid #e2e8f0; background: #ffffff;">
          <td class="spec-chk-item" style="padding: 2.5px 8px; font-family: 'Inter', sans-serif; font-size: 8.5pt; line-height: 1.2; color: #0f172a; border-right: 1px solid #cbd5e1;">${esc(String(pt || '').replace(/<[^>]+>/g, '').trim())}</td>
          <td style="width: 46px; text-align: center; vertical-align: middle; border-right: 1px solid #cbd5e1;"><div class="spec-chk-box" style="width: 11px; height: 11px; border: 1.3px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
          <td style="width: 46px; text-align: center; vertical-align: middle;"><div class="spec-chk-box" style="width: 11px; height: 11px; border: 1.3px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
        </tr>`,
        )
        .join('');
      return hdr + items;
    })
    .join('');

  const imgColW = '80mm';
  const heroBoxH = specCount >= 10 ? '64mm' : '70mm';
  const fullTitle = `Key Topic ${ktNum}: ${ktMeta.title}`;
  const titlePt = fullTitle.length > 56 ? '16.0pt' : fullTitle.length > 48 ? '17.0pt' : '18.2pt';

  return `
  <div class="page page-container recto-page" id="page-1">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; gap: 3.5px;">

      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; flex-shrink: 0;">
        <span data-department-name="The History Department" style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; color: #0f284e;">
          <span class="school-brand-target">The History Department</span> &bull; HistoryStep
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #0f284e;">
          For Edexcel GCSE (1HI0/33) &bull; Paper 3: Modern Depth Study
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
                  The USA 1954&ndash;1975 Overview
                </span>
                <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px; border-radius: 2px;">
                  ${esc(ktMeta.dateRange)}
                </span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.8pt; font-weight: 900; color: #0f284e; margin: 0 0 3px 0; line-height: 1.12;">
                ${esc(c.heading)}
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.8pt; line-height: 1.38; color: #1e293b; margin: 0 0 3.5px 0;">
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
            For Edexcel 1HI0/33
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
                ${esc(specBox.title || `Pearson Edexcel 1HI0/33 • Key Topic ${ktNum} Specification Checklist`)}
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
  const spineCfg = USA_SPINE_CANVAS[ktId];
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
            <div style="background: #000000; color: #ffffff; padding: 4px 10px; border-radius: 18px; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; box-shadow: 0 0 0 4px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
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
  const lessonId = cfg.id;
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
    ? `data-worked-cue="Q1 &bull; 1896" data-worked-margin="${marginMm}" data-worked-note="[MODELLED Q1 NOTE] Plessy v. Ferguson (1896) upheld &lsquo;separate but equal&rsquo; &rarr; legal basis for Jim Crow"`
    : '';

  const vocabTerms = getUsaVocab10(lessonId);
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
              Edexcel GCSE (1HI0/33) &bull; Paper 3 &bull; pp. ${startPage}&ndash;${endPage}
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
            unitId: 'usa',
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

function renderUsaBackCover(ktId, ktMeta, cfgs, footerText) {
  const ktNum = ktMeta.keyTopicNum;
  return renderGcseEditorialBackCover({
    unitId: 'usa',
    examCode: 'Edexcel GCSE (1HI0/33)',
    keyTopicNum: ktNum,
    title: ktMeta.title,
    examGuideKey: 'edexcel_p3',
    lessons: (cfgs || []).map((cfg, idx) => ({
      ...cfg,
      code: `KT${ktNum}.${cfg.lessonNum}`,
      enquiryQuestion: (LESSON_MAP[cfg.id] && LESSON_MAP[cfg.id].enquiry) || cfg.enquiryQuestion || '',
      startPage: 4 + idx * 2,
      endPage: 5 + idx * 2,
    })),
    anchorDates: (ktMeta.milestones || []).map((m) => ({
      date: m.date,
      event: m.title,
    })),
    totalPages: 12,
    footerHtml: renderClassicFooter(12, footerText, 12),
  });
}

function buildUsaKeyTopicWorkbook(ktId, imgMap = {}) {
  const ktMeta = USA_KEY_TOPICS_METADATA[ktId];
  if (!ktMeta) throw new Error(`Unknown Key Topic ID: ${ktId}`);
  const totalPages = 12;
  const footers = USA_FOOTERS[ktId];
  const ktNum = ktMeta.keyTopicNum;
  const enquiryConfigs = USA_ENQUIRY_CONFIGS[ktId] || [];

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Key Topic ${ktNum}: ${esc(ktMeta.title)} — Pupil Workbook (12-Page Skills Edition, 1HI0/33)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700;1,800&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
  ${USA_EXTRA_STYLE}
</head>
<body>
`;

  html += renderUsaFrontCover(ktId, ktMeta, footers[0], imgMap);
  html += renderTimelineSpread(ktId, ktNum, footers, imgMap);

  enquiryConfigs.forEach((cfg, idx) => {
    const spinePageNum = 4 + idx * 2;
    const labPageNum = spinePageNum + 1;
    const lessonData = LESSON_MAP[cfg.id];
    if (!lessonData) throw new Error(`Missing lesson data for ${cfg.id}`);
    html += renderEnquirySpinePage(cfg, lessonData, ktNum, spinePageNum, footers[spinePageNum - 1]);
    html += renderPaper3V3SkillLabRecto({
      unitId: 'usa',
      hubBase: HUB_BASE,
      cfg,
      lessonData,
      ktNum,
      pageNum: labPageNum,
      footerText: footers[labPageNum - 1],
      imgMap,
      lab: USA_V3_LAB_CONFIGS[cfg.id],
      totalPages,
      renderFooter: renderClassicFooter,
    });
  });

  html += renderUsaBackCover(ktId, ktMeta, enquiryConfigs, footers[totalPages - 1]);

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
  const arg = process.argv[2] || 'all';
  const targets = arg.toLowerCase() === 'all' ? ['KT1', 'KT2', 'KT3', 'KT4'] : [arg.toUpperCase()];
  const imgMap = await buildCompressedImageMap(collectRequiredImages(targets));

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
      const html = buildUsaKeyTopicWorkbook(kt, imgMap);
      const pubHtml = path.join(ROOT, 'public', 'units', 'usa', `pupil_workbook_${kt}.html`);
      const unitHtml = path.join(ROOT, 'units', 'usa', `pupil_workbook_${kt}.html`);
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

      const pdfPath = path.join(ROOT, 'public', 'pdfs', `usa_pupil_workbook_${kt}.pdf`);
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

      fs.mkdirSync(path.join(ROOT, 'public', 'pdfs', 'usa'), { recursive: true });
      fs.copyFileSync(pdfPath, path.join(ROOT, 'public', 'pdfs', 'usa', `usa_pupil_workbook_${kt}.pdf`));
      fs.copyFileSync(pdfPath, path.join(ROOT, 'public', 'units', 'usa', `workbook_${kt}.pdf`));

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== 12) {
        throw new Error(`Skia page count mismatch for ${kt}: expected 12, got ${parsed.numpages}`);
      }
      const mb = fs.statSync(pdfPath).size / (1024 * 1024);
      if (mb >= 24) throw new Error(`${kt} PDF exceeded 24 MiB threshold (${mb.toFixed(2)} MiB)`);
      console.log(`✅ Compiled USA ${kt}: exact ${parsed.numpages}/12 pages (${mb.toFixed(2)} MiB)`);
      compiledPdfs.push(pdfPath);
    }

    if (targets.length === 4) {
      const masterHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>The USA, 1954–1975 — Complete 48-Page Pupil Workbook (KT1–KT4 • 1HI0/33)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700;1,800&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
  ${USA_EXTRA_STYLE}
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

      fs.writeFileSync(path.join(ROOT, 'public', 'units', 'usa', 'pupil_workbook.html'), masterHtml, 'utf8');
      fs.writeFileSync(path.join(ROOT, 'units', 'usa', 'pupil_workbook.html'), masterHtml, 'utf8');

      const mergedDoc = await PDFDocument.create();
      for (const pdfPath of compiledPdfs) {
        const subDoc = await PDFDocument.load(fs.readFileSync(pdfPath));
        const copied = await mergedDoc.copyPages(subDoc, subDoc.getPageIndices());
        copied.forEach((p) => mergedDoc.addPage(p));
      }
      const masterPdfBytes = await mergedDoc.save({ useObjectStreams: true });
      const masterPdfPath = path.join(ROOT, 'public', 'pdfs', 'usa_pupil_workbook_MASTER.pdf');
      const canonicalPdf = path.join(ROOT, 'public', 'pdfs', 'usa_pupil_workbook.pdf');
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
      console.log(`✅ Compiled USA MASTER Workbook: ${masterParsed.numpages}/48 pages (${masterMb.toFixed(2)} MiB)`);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  compileAll().catch((err) => {
    console.error('❌ USA workbook compile failed:', err);
    process.exit(1);
  });
}

module.exports = {
  COVER_DETAILS,
  USA_SPINE_CANVAS,
  USA_V3_LAB_CONFIGS,
  renderUsaBackCover,
  buildUsaKeyTopicWorkbook,
};
