/**
 * scripts/render_aqa_conflict_asia_28page_master_textbook.cjs
 *
 * Compiles BOTH:
 *  1. Unified 28-Page Master Classroom Textbook -> `public/pdfs/aqa_conflict_asia_textbook.pdf`
 *     (Page 1 Cover, Page 2 Spec Directory, Page 3 Zero-Maps 16-Milestone Spine,
 *      Pages 4–27 12 Pure Narrative Spreads, Page 28 60-Q Retrieval Quiz)
 *  2. 3 × 12-Page Slim Part/Key Topic Textbooks -> `public/pdfs/aqa_conflict_asia_textbook_KT1..KT3.pdf`
 *     via `compile_master_textbook.cjs` (`12p_4spreads`, in-memory registry only — ZERO shared file edits)
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');
const { TEXTBOOK_UNIT_REGISTRY } = require('./components/master_textbook_registry.cjs');

function loadAqaPatchedCompileUnit() {
  const cmtPath = path.join(__dirname, 'compile_master_textbook.cjs');
  const src = fs
    .readFileSync(cmtPath, 'utf8')
    .replace(
      'HistoryStep · Independent Publication for Pearson Edexcel GCSE (Not Endorsed by Pearson)',
      'HistoryStep · Independent Publication for AQA GCSE 8145/1B/D (Not Endorsed by AQA)',
    );
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', '__dirname', '__filename', src);
  fn(require, mod, mod.exports, __dirname, cmtPath);
  return mod.exports.compileUnit;
}
const compileUnit = loadAqaPatchedCompileUnit();

const ROOT_DIR = path.resolve(__dirname, '..');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\9b29d654-fd9b-436e-8b10-5432515114a0\\scratch\\print_previews';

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

function loadUnitData() {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'aqa_conflict_asia.json'), 'utf8'));
}

const MILESTONE_SPINE = [
  { date: '1945–1949', title: '38th Parallel Partition & China Revolution Alarm USA', desc: 'Japan’s defeat splits Korea along the 38th parallel; Mao Zedong’s 1949 Chinese Communist victory and Moscow’s atomic bomb drive US Domino Theory and containment.' },
  { date: '25 Jun 1950', title: '90,000 North Korean Troops Smash Into South Korea', desc: 'Backed with Soviet T-34 tanks and Mao’s support after Acheson omits Korea from US lines, Kim Il Sung invades across the 38th parallel and seizes Seoul.' },
  { date: 'Jun–Aug 1950', title: 'UN Resolution 83 & Pusan Perimeter Defence Hold South', desc: 'During Moscow’s UN boycott, Truman passes Resolution 83 for a 16-nation coalition that holds Pusan using sea port supplies and US air superiority.' },
  { date: 'Sep–Oct 1950', title: 'Inchon Landings Free Seoul Before Rollback to the Yalu', desc: 'MacArthur’s amphibious surprise at Inchon cuts enemy supply lines, tempting Truman to push across the 38th parallel right up to China’s Yalu River border.' },
  { date: 'Nov 50–Apr 51', title: 'China Encircles Chosin; Truman Fires MacArthur', desc: '300,000 Chinese soldiers under Peng Dehuai trap Marines at Chosin and retake Seoul; clashes over limited war and atomic bombs force MacArthur’s April 1951 dismissal.' },
  { date: '1951–Jul 1953', title: 'Panmunjom Deadlock, Stalin’s Death & July 1953 DMZ', desc: 'Hilltop trenches and POW repatriation disputes stall peace until Eisenhower’s election and Stalin’s March 1953 death unlock the 27 July Armistice along the DMZ.' },
  { date: 'May–Jul 1954', title: 'Dien Bien Phu Crushes France & Geneva Splits Vietnam', desc: 'Vo Nguyen Giap defeats French forces at Dien Bien Phu; Geneva divides Vietnam temporarily at the 17th parallel with national unity elections set for July 1956.' },
  { date: '1955–1960', title: 'Diem Cancels 1956 Polls & Vietcong Forms in 1960', desc: 'Backed by Eisenhower under Domino Theory, Ngo Dinh Diem blocks 1956 votes, favours rich landlords over Buddhists, and provokes the National Liberation Front (Vietcong).' },
  { date: '1961–1963', title: 'JFK Expands Advisers & Buddhist Crisis Topples Diem', desc: 'Kennedy lifts US advisers to 16,000 and backs forced Strategic Hamlets; pagoda raids and monk protests trigger US Cable 243 and Diem’s November 1963 overthrow.' },
  { date: '1964–Mar 65', title: 'Gulf of Tonkin Resolution Gives LBJ Blank Cheque', desc: 'Clashes around USS Maddox pass the Tonkin Resolution 88–2, letting Johnson launch Operation Rolling Thunder bombing and land US combat Marines at Da Nang.' },
  { date: '1965–1968', title: 'Guerrilla Tunnels & Ho Chi Minh Trail Defy US Firepower', desc: 'Cu Chi tunnels, bamboo punji traps and Trail bicycles endure Search and Destroy Zippo raids, napalm, Agent Orange and Dr Đặng Thùy Trâm’s trail clinics.' },
  { date: 'Jan–Mar 1968', title: 'Tet Offensive Breaks US Credibility & LBJ Exits', desc: 'Despite ~40,000 NLF losses, live TV inside Saigon’s US Embassy prompts Walter Cronkite to call stalemate and pushes President Johnson out of re-election.' },
  { date: '1968–1971', title: 'My Lai, Cambodia Raids, Kent State & Pentagon Papers', desc: 'Hugh Thompson halts My Lai before 1969 exposure; secret Cambodia raids spark May 1970 Kent State shootings before Daniel Ellsberg leaks the Pentagon Papers.' },
  { date: '1969–1972', title: 'Vietnamisation, Beijing Summits & Linebacker II', desc: 'Nixon cuts US troops under 30,000, sends ARVN into a failed 1971 Laos raid, visits China and Moscow, and orders Christmas Bombing to force Paris talks.' },
  { date: 'Jan–Nov 1973', title: 'Paris Peace Accords Exit Troops Amid Watergate Limits', desc: 'Kissinger, Le Duc Tho and Nguyễn Thị Bình free 591 POWs in Operation Homecoming, yet leave NVA troops south while Watergate and the 1973 War Powers Act tie Ford’s hands.' },
  { date: 'Mar–Apr 1975', title: '1975 Spring Offensive & Operation Frequent Wind', desc: 'After aid cuts leave ARVN short of fuel and shells, Hanoi sweeps south in 55 days before helicopters lift 7,000 evacuees and NVA tanks capture Saigon.' },
];

const ENQUIRY_EDITORIAL = [
  { num: 1, ktCode: 'Part 1.1', ktGroup: 'PART 1: CONFLICT IN KOREA (1950–53)', title: 'Origins of the Korean War: Division, Containment & 1950 Invasion', shortTitle: 'Origins & 1950 Invasion', enquiryQuestion: 'Why did North Korea invade South Korea in June 1950?', versoSubtitle: 'Part I: 38th Parallel Partition, Kim Il Sung & Syngman Rhee (1945–1949)', rectoSubtitle: 'Part II: Mao’s Victory, NSC-68, Stalin’s T-34 Tanks & 25 June Attack', rectoAnchor: 'Superpower containment fears and rival Korean dictators combined once Moscow and Beijing backed Kim’s June 1950 strike.', densityClass: 'spread-density-medium' },
  { num: 2, ktCode: 'Part 1.2', ktGroup: 'PART 1: CONFLICT IN KOREA (1950–53)', title: 'UN Intervention, Pusan Defence, Inchon Landings & Yalu Push', shortTitle: 'UN Intervention & Inchon', enquiryQuestion: 'How did UN Resolution 83 and Inchon reshape the war in 1950?', versoSubtitle: 'Part I: Soviet UN Boycott, Resolution 83 & Pusan Perimeter Defence', rectoSubtitle: 'Part II: Inchon Surprise, Civilian Hardship & Rollback to the Yalu River', rectoAnchor: 'Triumph at Inchon freed Seoul, yet pushing toward China’s Yalu River provoked Chinese intervention and mass hardship.', densityClass: 'spread-density-medium' },
  { num: 3, ktCode: 'Part 1.3', ktGroup: 'PART 1: CONFLICT IN KOREA (1950–53)', title: 'China Enters the War & the Dismissal of General MacArthur', shortTitle: 'China & MacArthur Fired', enquiryQuestion: 'Why did China enter at Chosin and why did Truman fire MacArthur?', versoSubtitle: 'Part I: Peng Dehuai’s PVA Crosses Yalu & Chosin Reservoir Encirclement', rectoSubtitle: 'Part II: Limited War Versus Atomic Escalation & April 1951 Dismissal', rectoAnchor: 'Defending limited war against MacArthur’s calls to bomb China preserved civilian supremacy and avoided a nuclear war.', densityClass: 'spread-density-medium' },
  { num: 4, ktCode: 'Part 1.4', ktGroup: 'PART 1: CONFLICT IN KOREA (1950–53)', title: 'Trench Stalemate, Peace Talks & the 1953 Armistice', shortTitle: 'Panmunjom & 1953 Truce', enquiryQuestion: 'How did stalemate and 1953 politics produce the Korean Armistice?', versoSubtitle: 'Part I: Hilltop Trenches, Heavy Bombing & Panmunjom POW Deadlock', rectoSubtitle: 'Part II: Eisenhower, Stalin’s Death, July 1953 DMZ & Lasting Impact', rectoAnchor: 'Eisenhower’s pressure and Stalin’s March 1953 death broke the POW deadlock, preserving South Korea at steep human cost.', densityClass: 'spread-density-medium' },
  { num: 5, ktCode: 'Part 2.1', ktGroup: 'PART 2: ESCALATION IN VIETNAM (1954–68)', title: 'Dien Bien Phu, the Geneva Accords & Diem’s Regime', shortTitle: 'Dien Bien Phu & Diem', enquiryQuestion: 'How did Dien Bien Phu and broken 1956 votes spark the Vietcong?', versoSubtitle: 'Part I: End of French Rule (1954), 17th Parallel & Cancelled 1956 Polls', rectoSubtitle: 'Part II: Diem’s Unpopular Catholic Rule & Birth of the Vietcong (1960)', rectoAnchor: 'Blocking promised 1956 unity elections alongside landlord oppression in Saigon fuelled armed NLF insurgency.', densityClass: 'spread-density-medium' },
  { num: 6, ktCode: 'Part 2.2', ktGroup: 'PART 2: ESCALATION IN VIETNAM (1954–68)', title: 'Kennedy, Strategic Hamlets & the Gulf of Tonkin Escalation', shortTitle: 'JFK & Tonkin Escalation', enquiryQuestion: 'How did US policy escalate from 16,000 advisers to combat troops?', versoSubtitle: 'Part I: JFK’s 16,000 Advisers, Strategic Hamlets & 1963 Buddhist Crisis', rectoSubtitle: 'Part II: 1964 Gulf of Tonkin Resolution, Rolling Thunder & Da Nang Marines', rectoAnchor: 'Diem’s 1963 murder left fragile coups before unverified Tonkin claims handed LBJ blank-cheque war powers.', densityClass: 'spread-density-medium' },
  { num: 7, ktCode: 'Part 2.3', ktGroup: 'PART 2: ESCALATION IN VIETNAM (1954–68)', title: 'Vietcong Guerrilla Tactics Versus US High-Tech Firepower', shortTitle: 'Guerrillas vs US Tactics', enquiryQuestion: 'Why did Vietcong guerrilla methods defeat Search and Destroy?', versoSubtitle: 'Part I: Cu Chi Tunnels, Booby Traps, Village Codes & Ho Chi Minh Trail', rectoSubtitle: 'Part II: Search and Destroy, Napalm, Agent Orange & Dr Trâm’s Diary', rectoAnchor: 'Brutal sweeps, Zippo raids and chemical weapons drove villagers to the NLF while bicycle logistics held.', densityClass: 'spread-density-medium' },
  { num: 8, ktCode: 'Part 2.4', ktGroup: 'PART 2: ESCALATION IN VIETNAM (1954–68)', title: 'The Tet Offensive & the My Lai Massacre (1968–1969)', shortTitle: 'Tet & My Lai Massacre', enquiryQuestion: 'How did Tet and My Lai shatter US public faith in 1968–1969?', versoSubtitle: 'Part I: January 1968 Tet Offensive, Saigon Embassy TV & Walter Cronkite', rectoSubtitle: 'Part II: LBJ Exits, 16 March My Lai Massacre & 1969 Cover-Up Exposure', rectoAnchor: 'Live Embassy raids shattered White House boasts, while My Lai’s cover-up left US moral claims broken.', densityClass: 'spread-density-medium' },
  { num: 9, ktCode: 'Part 3.1', ktGroup: 'PART 3: ENDING CONFLICT (1969–75)', title: 'Nixon, Vietnamisation & Expansion Into Cambodia and Laos', shortTitle: 'Nixon & Vietnamisation', enquiryQuestion: 'Why did Vietnamisation widen fighting into Cambodia and Laos?', versoSubtitle: 'Part I: Peace with Honour, ARVN Buildup & Troop Drawdown (1969–72)', rectoSubtitle: 'Part II: Secret Cambodia Raids, Failed 1971 Laos Incursion & Linebacker', rectoAnchor: 'Withdrawing US infantry forced Nixon to rely on secret border bombing, superpower summits and 1972 Christmas raids.', densityClass: 'spread-density-medium' },
  { num: 10, ktCode: 'Part 3.2', ktGroup: 'PART 3: ENDING CONFLICT (1969–75)', title: 'US Media Coverage, the Anti-War Movement & Kent State', shortTitle: 'Media, Protests & Kent State', enquiryQuestion: 'How did US TV, protests and leaks reshape Washington politics?', versoSubtitle: 'Part I: Living-Room TV, Fulbright Hearings, Draft Inequality & Ali/MLK', rectoSubtitle: 'Part II: May 1970 Kent State Shootings, Pentagon Papers & Silent Majority', rectoAnchor: 'Campus bloodshed and leaked deceit stripped congressional consent even after Nixon swept the 1972 vote.', densityClass: 'spread-density-medium' },
  { num: 11, ktCode: 'Part 3.3', ktGroup: 'PART 3: ENDING CONFLICT (1969–75)', title: 'The Paris Peace Accords & the Fall of Saigon (1973–1975)', shortTitle: 'Paris Accords & Saigon', enquiryQuestion: 'Why did South Vietnam fall so fast after the 1973 Paris treaty?', versoSubtitle: 'Part I: Paris Talks, Operation Homecoming & Watergate War Powers Limits', rectoSubtitle: 'Part II: Aid Cuts, 1975 Spring Offensive, Frequent Wind & 30 April Collapse', rectoAnchor: 'Leaving NVA armies in the South while Watergate and Congress cut aid doomed Saigon in 55 days.', densityClass: 'spread-density-medium' },
  { num: 12, ktCode: 'Part 3.4', ktGroup: 'PART 3: ENDING CONFLICT (1969–75)', title: 'Why the USA Failed in Vietnam: Factors & Human Legacy', shortTitle: 'Reasons for US Failure', enquiryQuestion: 'Why did US policy fail in Vietnam and what legacy remained?', versoSubtitle: 'Part I: 30-Year Nationalism, US Tactical Errors, Corrupt Saigon & $168bn Strain', rectoSubtitle: 'Part II: McNamara’s Regret, 2–3m Indochinese Dead & Vietnam Syndrome', rectoAnchor: 'Thirty-year Vietnamese nationalism outlasted 12-month US tours, hollow Saigon rule and fractured home support.', densityClass: 'spread-density-medium' },
];

function buildQuizQuestionsFromUnit(unitData) {
  const out = {};
  for (let c = 0; c < 6; c++) {
    const lA = unitData.lessons[c * 2];
    const lB = unitData.lessons[c * 2 + 1];
    const pick5 = (l) => (l.quiz || []).slice(0, 5).map((q) => String(q.question || q.q || '').trim());
    out['card' + (c + 1)] = [...pick5(lA), ...pick5(lB)];
  }
  return out;
}

function generateInsideFrontCover(unitData) {
  const specData = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'aqa_8145_conflict_asia.json'), 'utf8'),
  );
  const ktTitles = [
    'Conflict in Korea, 1950–1953',
    'Escalation of Conflict in Vietnam, 1954–1968',
    'The Ending of Conflict in Vietnam, 1969–1975',
  ];
  let html = '';
  for (let ktIdx = 0; ktIdx < 3; ktIdx++) {
    const ktNum = ktIdx + 1;
    const ktLessons = unitData.lessons.slice(ktIdx * 4, ktIdx * 4 + 4);
    const topics = (specData.sections[ktIdx] && specData.sections[ktIdx].topics) || [];
    const rowsHtml = ktLessons
      .map((l, idx) => {
        const globalIdx = ktIdx * 4 + idx;
        const ed = ENQUIRY_EDITORIAL[globalIdx];
        const startP = globalIdx * 2 + 4;
        const pages = 'Spread ' + (globalIdx + 1) + ' &bull; pp. ' + startP + '–' + (startP + 1);
        const topObj = topics[idx];
        const specPoint = topObj ? topObj.points.join(' • ') : l.specification_anchor;
        return `
        <div class="inside-spec-row">
          <div class="isr-header">
            <div class="isr-left">
              <span class="isr-code">${ed.ktCode}</span>
              <span class="isr-question">${esc(ed.title)}</span>
            </div>
            <span class="isr-pages">${pages}</span>
          </div>
          <p class="isr-blurb">${esc(specPoint)}</p>
        </div>`;
      })
      .join('');
    html += `
      <div class="inside-kt-group">
        <div class="inside-kt-header">
          <span class="ikt-badge">PART ${ktNum}</span>
          <span class="ikt-title">${ktTitles[ktIdx].toUpperCase()}</span>
        </div>
        <div class="inside-kt-rows">${rowsHtml}</div>
      </div>`;
  }
  return html;
}

function extractTemplateParts() {
  const awSrc = fs.readFileSync(path.join(__dirname, 'render_american_west_28page_master_textbook.cjs'), 'utf8');
  const styleMatch = awSrc.match(/<style>[\s\S]*?<\/style>/);
  const scriptMatch = awSrc.match(/<script>[\s\S]*?<\/script>/);
  if (!styleMatch || !scriptMatch) throw new Error('Could not extract CSS/JS from 28p master textbook template');
  const themedStyle = styleMatch[0].replace(
    '</style>',
    `
    :root { --accent-primary: #1e3a5f; --accent-dark: #0f172a; --accent-gold: #b45309; }
    .front-cover { background: linear-gradient(160deg, #0f172a 0%, #1e293b 55%, #1e3a5f 100%) !important; padding: 8mm 13mm 7mm 13mm !important; }
    .aw-cov-enq-card { min-width: 0 !important; overflow: hidden !important; }
    .aw-cov-enq-title { font-size: 7.7pt !important; line-height: 1.15 !important; }
    .aw-cov-enq-q { font-size: 7.5pt !important; line-height: 1.18 !important; }
    .cover-top-masthead, .cover-footer-meta { gap: 8px !important; }
    .masthead-title, .masthead-badge { font-size: 7.5pt !important; letter-spacing: 0.04em !important; }
    .cover-spec-pill { background: #b45309 !important; color: #fff !important; font-size: 7.5pt !important; padding: 2px 9px !important; letter-spacing: 0.05em !important; }
    .cover-title-group h1 { font-size: 18pt !important; }
    .cover-title-group p { font-size: 8.6pt !important; }
    .cover-hero-caption { font-size: 7.5pt !important; line-height: 1.22 !important; padding: 3px 7px !important; }
    .cover-synopsis-badge, .cover-synopsis-tag { font-size: 7.5pt !important; }
    .cover-synopsis-body p { font-size: 9.0pt !important; line-height: 1.42 !important; }
    .cover-footer-meta { font-size: 5.8pt !important; white-space: nowrap !important; }
    .quiz-page { padding: 8mm 12mm 7mm 12mm !important; }
    .quiz-top-masthead { margin-bottom: 1.4mm !important; padding-bottom: 1.2mm !important; }
    .qtm-title-group h2 { font-size: 12.2pt !important; }
    .qtm-title-group p { font-size: 7.6pt !important; }
    .qtm-badge { font-size: 7.5pt !important; padding: 2px 8px !important; }
    .quiz-instructions-banner { font-size: 7.5pt !important; line-height: 1.25 !important; padding: 1.4mm 3mm !important; margin-bottom: 1.6mm !important; }
    .quiz-grid { gap: 2mm 8px !important; }
    .quiz-card { padding: 1.6mm 2.6mm !important; }
    .quiz-card-head { padding-bottom: 0.7mm !important; margin-bottom: 1mm !important; }
    .quiz-card-title { font-size: 7.6pt !important; }
    .quiz-card-range { font-size: 7.5pt !important; }
    .quiz-card-list { gap: 0.5px !important; }
    .quiz-q-item { font-size: 7.5pt !important; line-height: 1.15 !important; }
    .inside-kt-header, .spine-header-strip, .quiz-top-masthead { border-color: #1e3a5f !important; }
    .ikt-badge, .isr-code, .block-ref, .eq-badge, .anchor-badge { background: #1e3a5f !important; color: #ffffff !important; border-radius: 3px; }
    .isr-code { padding: 1.5px 6px !important; font-weight: 800 !important; flex-shrink: 0; }
    .ikt-badge { padding: 2px 7px !important; font-weight: 800 !important; flex-shrink: 0; }
    .isr-header { gap: 8px !important; }
    .isr-left { min-width: 0 !important; flex: 1 !important; }
    .isr-pages { white-space: nowrap !important; flex-shrink: 0 !important; }
    .cover-synopsis-badge, .cover-synopsis-tag { white-space: nowrap !important; }
    .block-header, .block-header *, .sec-head, .sec-head *, .block-title { text-align: left !important; }
    </style>`,
  );
  return { styleBlock: themedStyle, scriptBlock: scriptMatch[0] };
}

function buildAqaConflictAsiaTextbookHtml() {
  const unitData = loadUnitData();
  const { styleBlock, scriptBlock } = extractTemplateParts();
  const coverImgData = getBase64Image('/images/aqa_conflict_asia/unit_cover_conflict_asia.jpg');
  const insideCoverHtml = generateInsideFrontCover(unitData);
  const QUIZ_QUESTIONS = buildQuizQuestionsFromUnit(unitData);

  const coverTocHtml = ENQUIRY_EDITORIAL.map((ed, idx) => {
    const pStart = idx * 2 + 4;
    return `
      <div class="aw-cov-enq-card" style="background: rgba(255,255,255,0.97); color: #0f172a; border-radius: 4px; border-left: 3.5px solid #b45309; padding: 4px 7px; display: flex; flex-direction: column; justify-content: center;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 6px;">
          <span class="aw-cov-enq-title" style="font-family: var(--font-sans); font-size: 7.7pt; font-weight: 800; color: #0f172a;">${ed.ktCode}: ${esc(ed.shortTitle)}</span>
          <span style="font-family: var(--font-sans); font-size: 7.5pt; font-weight: 800; color: #1e3a5f; white-space: nowrap;">pp. ${pStart}–${pStart + 1}</span>
        </div>
        <div class="aw-cov-enq-q" style="font-family: var(--font-body); font-style: italic; font-size: 7.5pt; color: #334155; line-height: 1.20; margin-top: 1.5px;">${esc(ed.enquiryQuestion)}</div>
      </div>`;
  }).join('');

  const milestoneItemsHtml = MILESTONE_SPINE.map((m) => `
      <div class="spine-item">
        <div class="spine-date-badge">${m.date}</div>
        <div class="spine-dot"></div>
        <div class="spine-content">
          <div class="spine-title-row"><span class="spine-title">${esc(m.title)}</span></div>
          <p class="spine-desc">${esc(m.desc)}</p>
        </div>
      </div>`).join('');

  let spreadsHtml = '';
  ENQUIRY_EDITORIAL.forEach((config, idx) => {
    const lesson = unitData.lessons[idx];
    const num = config.num;
    const versoPage = num * 2 + 2;
    const rectoPage = versoPage + 1;
    const spStages = (lesson.causal_domino_spine && lesson.causal_domino_spine.stages) || [];
    const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
    const rawBlocks = (lesson.narrative_blocks || []).filter((b) => b.text && b.text.trim());
    const parsedBlocks = rawBlocks.map((b, bIdx) => {
      const date = b.period || (spStages[bIdx] && spStages[bIdx].date) || '';
      let rawTitle = String((spStages[bIdx] && spStages[bIdx].title) || b.heading || b.theme_heading || b.title || 'Section')
        .replace(/^\d+\.\s*/, '')
        .trim();
      if (date && rawTitle.toLowerCase().startsWith(date.toLowerCase() + ':')) {
        rawTitle = rawTitle.slice(date.length + 1).trim();
      }
      const rawQ = (wbStages[bIdx] && wbStages[bIdx].question) || (spStages[bIdx] && spStages[bIdx].question) || b.question || '';
      const question = String(rawQ).replace(/<[^>]+>/g, ' ').replace(/^["'“\s]+|["'”\s]+$/g, '').trim();
      return {
        stageBadge: `Stage ${bIdx + 1}`,
        date,
        title: rawTitle,
        paras: extractParagraphs(b.text),
        question,
      };
    });

    const renderBlock = (b) => `
      <section class="narrative-block">
        <div class="block-header">
          <span class="block-ref">${b.stageBadge}</span>
          ${b.date ? '<span class="block-date">' + esc(b.date) + '</span>' : ''}
          <h2 class="block-title">${esc(b.title)}</h2>
        </div>
        ${b.paras.map((p) => '<p class="prose-p">' + formatMarkdown(p) + '</p>').join('')}
        ${b.question ? '<div class="spread-stage-q spread-stage-q-bottom"><span class="sq-kicker">Check</span><span class="sq-text">' + esc(b.question) + '</span></div>' : ''}
      </section>`;

    spreadsHtml += `
    <div class="a4-page verso textbook-page ${config.densityClass}" data-page="${versoPage}" id="page-${versoPage}">
      <header class="page-running-header">
        <span class="rh-left">CONFLICT &amp; TENSION IN ASIA, 1950&ndash;1975 &bull; ${config.ktGroup}</span>
        <span class="rh-right">${config.ktCode} &bull; PART I</span>
      </header>
      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${config.ktCode} &bull; ENQUIRY ${String(num).padStart(2, '0')} &bull; AQA 8145/1B/D</span>
          <span class="enquiry-subtitle-tag">${esc(config.versoSubtitle)}</span>
        </div>
        <h1 class="enquiry-main-title">${esc(config.title)}</h1>
        <div class="enquiry-question-box">
          <span class="eq-badge">KEY ENQUIRY QUESTION</span>
          <span class="eq-text">${esc(config.enquiryQuestion)}</span>
        </div>
      </div>
      <div class="prose-body"><div class="prose-columns">${parsedBlocks.slice(0, 2).map(renderBlock).join('')}</div></div>
      <footer class="page-running-footer">
        <span>HistoryStep &bull; Conflict &amp; Tension in Asia, 1950&ndash;1975 (AQA 8145/1B/D) &bull; Enquiry ${String(num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page ${config.densityClass}" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span class="rh-left">CONFLICT &amp; TENSION IN ASIA, 1950&ndash;1975</span>
        <span class="rh-right">${config.ktCode} &bull; PART II</span>
      </header>
      <div class="recto-header-banner">
        <div class="recto-meta-row">
          <span class="recto-part-tag">${config.ktCode} PART II: CONTINUED (STAGES 3&ndash;5)</span>
          <span class="recto-subhead">${esc(config.rectoSubtitle)}</span>
        </div>
        <div class="recto-anchor-box">
          <span class="anchor-badge">KEY IDEA</span>
          <span class="anchor-text">${esc(config.rectoAnchor)}</span>
        </div>
      </div>
      <div class="prose-body"><div class="prose-columns">${parsedBlocks.slice(2, 5).map(renderBlock).join('')}</div></div>
      <footer class="page-running-footer">
        <span>HistoryStep &bull; Conflict &amp; Tension in Asia, 1950&ndash;1975 (AQA 8145/1B/D) &bull; Enquiry ${String(num).padStart(2, '0')} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  const quizCardsConfig = [
    { num: 1, range: 'pp. 4–7 • Enquiries 01–02', title: '38TH PARALLEL, UN RESOLUTION 83, PUSAN & INCHON', qKey: 'card1' },
    { num: 2, range: 'pp. 8–11 • Enquiries 03–04', title: 'CHINA AT CHOSIN, MACARTHUR DISMISSAL & 1953 TRUCE', qKey: 'card2' },
    { num: 3, range: 'pp. 12–15 • Enquiries 05–06', title: 'DIEN BIEN PHU, GENEVA, DIEM, JFK & GULF OF TONKIN', qKey: 'card3' },
    { num: 4, range: 'pp. 16–19 • Enquiries 07–08', title: 'GUERRILLA WARFARE, CHEMICALS, TET & MY LAI', qKey: 'card4' },
    { num: 5, range: 'pp. 20–23 • Enquiries 09–10', title: 'VIETNAMISATION, CAMBODIA, KENT STATE & PENTAGON PAPERS', qKey: 'card5' },
    { num: 6, range: 'pp. 24–27 • Enquiries 11–12', title: 'PARIS ACCORDS, WATERGATE, SAIGON FALL & FAILURE CAUSES', qKey: 'card6' },
  ];

  const quizCardsHtml = quizCardsConfig
    .map((c) => {
      const baseNum = (c.num - 1) * 10;
      const qList = (QUIZ_QUESTIONS[c.qKey] || [])
        .map((q, qIdx) => `<li class="quiz-q-item"><span class="q-num">${baseNum + qIdx + 1}.</span><span class="q-text">${esc(q)}</span></li>`)
        .join('');
      return `<div class="quiz-card"><div class="quiz-card-head"><span class="quiz-card-title">${c.title}</span><span class="quiz-card-range">${c.range}</span></div><ol class="quiz-card-list">${qList}</ol></div>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Conflict and Tension in Asia, 1950–1975 &bull; 28-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  ${styleBlock}
</head>
<body>
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead" data-department-name="The History Department">
      <span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span>
      <span class="masthead-badge">AQA 8145/1B/D &bull; KS4</span>
    </header>
    <div class="cover-title-group">
      <span class="cover-spec-pill">1950–1975 &bull; AQA GCSE PAPER 1B (8145/1B/D)</span>
      <h1>Conflict and Tension in Asia</h1>
      <p>Korea &amp; Containment (1950–53) &bull; Escalation in Vietnam (1954–68) &bull; Protests &amp; Fall of Saigon (1969–75)</p>
    </div>
    <div style="display: grid; grid-template-columns: 82mm 1fr; gap: 10px; align-items: stretch; margin-bottom: 3.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom: 0; display: flex; flex-direction: column;">
        <div class="cover-hero-img-box" style="height: 48mm; background: #0f172a; overflow: hidden;">
          <img src="${coverImgData}" alt="US Marines scaling Inchon seawall on wooden ladder during the 15 September 1950 landings" style="object-fit: cover; object-position: center 40%; width: 100%; height: 100%;">
        </div>
        <div class="cover-hero-caption" style="flex: 1; display: flex; align-items: center;">
          Plate I: US Marines scaling the Inchon seawall on 15 September 1950 (NARA Public Domain) — opening 25 years of Asian Cold War crises.
        </div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom: 0; justify-content: center;">
        <div class="cover-synopsis-header">
          <span class="cover-synopsis-badge">OVERVIEW &bull; 1950–1975</span>
          <span class="cover-synopsis-tag">KOREA, VIETNAM &amp; HOME FRONT</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            From Korea’s 1945 division along the 38th parallel and China’s intervention at Chosin to the 1953 Armistice, examine why superpower containment held in Korea at devastating human cost.
          </p>
          <p>
            Across Parts 2 and 3, trace how Dien Bien Phu, broken 1956 votes, Gulf of Tonkin powers, Vietcong tunnels, Tet, My Lai, Kent State, the Pentagon Papers, and Congress aid cuts ended with the 1975 Fall of Saigon.
          </p>
        </div>
      </div>
    </div>
    <div id="cover-enquiries-grid" style="display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; gap: 6px 8px; flex: 1; min-height: 0; align-content: stretch; margin-bottom: 2.5mm;">
      ${coverTocHtml}
    </div>
    <footer class="cover-footer-meta">
      <span>Page 1 &bull; Master Cover</span>
      <span>HistoryStep &bull; Independent Publication (Not Endorsed by AQA)</span>
      <span>Course Directory &bull; Inside Front Cover (p. 2)</span>
    </footer>
  </div>

  <div class="a4-page inside-cover-page" id="page-2" data-page="2">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 1B (8145/1B/D)</span>
      <span class="header-right">INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>
    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 12 Canonical Enquiries (Parts 1–3) &bull; AQA 8145/1B/D</p>
      </div>
      <span class="ichs-badge">AQA Specification Word-Lock</span>
    </div>
    <div class="inside-cover-content">${insideCoverHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Conflict &amp; Tension in Asia, 1950&ndash;1975 (AQA 8145/1B/D) &bull; Course Specification Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 1B (8145/1B/D)</span>
      <span class="header-right">CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>
    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>16 Defining Turning Points &amp; Causal Dominoes (1945–1975) &bull; Advance Organiser</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>
    <div class="spine-container">${milestoneItemsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Conflict &amp; Tension in Asia, 1950&ndash;1975 (AQA 8145/1B/D) &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  ${spreadsHtml}

  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; Conflict and Tension in Asia, 1950–1975</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>
    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work systematically with a study partner or complete solo in your revision notebook. Each topic card targets 10 core specification facts, individuals, and turning points explained across the 12 narrative spreads. <em>(Zero answers printed.)</em>
    </div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Conflict &amp; Tension in Asia, 1950&ndash;1975 (AQA 8145/1B/D) &bull; Master Knowledge Retrieval Quiz</span>
      <span class="page-num">Page 28 / 28</span>
    </footer>
  </div>
  ${scriptBlock}
</body>
</html>`;
}

function registerKtBookletsInMemory(unitData) {
  const ktConfigs = [
    {
      key: 'aqa_conflict_asia_KT1',
      editionId: 'KT1',
      lessonIndices: [0, 1, 2, 3],
      period: '1950–1953',
      accent: '#1d4ed8', accentDark: '#1e3a8a', accentSoft: '#dbeafe', accentTint: '#eff6ff', secondary: '#b45309',
      coverTitle: 'Conflict in Korea, 1950–1953',
      coverSubtitle: '38th Parallel, UN Resolution 83, Inchon Landings, Chinese Entry, MacArthur Dismissal & 1953 Truce',
      heroImage: '/images/aqa_conflict_asia/l02_banner_inchon_landing_1950.jpg',
      heroCaption: 'US Marines climbing the Inchon seawall on 15 September 1950 during General MacArthur’s surprise amphibious counter-stroke (NARA Public Domain).',
      synopsis: 'Trace how Cold War partition along the 38th parallel ignited the June 1950 invasion, how UN Resolution 83 and Inchon shifted containment toward rollback, how China intervened at Chosin, why Truman sacked MacArthur, and how Stalin’s death unlocked the July 1953 Armistice.',
      milestones: [
        MILESTONE_SPINE[0],
        MILESTONE_SPINE[1],
        MILESTONE_SPINE[2],
        MILESTONE_SPINE[3],
        MILESTONE_SPINE[4],
        MILESTONE_SPINE[5],
        { date: '11 Apr 1951', title: 'Truman Upholds Civilian Supremacy', desc: 'After MacArthur publicly undermines truce offers and demands atomic strikes on China, President Truman dismisses him to keep limited war.' },
        { date: '27 Jul 1953', title: 'Panmunjom Armistice Sets DMZ', desc: 'After two years of stalemate and voluntary repatriation talks, UN, North Korean and Chinese commanders halt fighting without a peace treaty.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [0, 1, 2, 3, 4, 5],
    },
    {
      key: 'aqa_conflict_asia_KT2',
      editionId: 'KT2',
      lessonIndices: [4, 5, 6, 7],
      period: '1954–1968',
      accent: '#991b1b', accentDark: '#7f1d1d', accentSoft: '#fee2e2', accentTint: '#fef2f2', secondary: '#b45309',
      coverTitle: 'Escalation of Conflict in Vietnam',
      coverSubtitle: 'Dien Bien Phu, Geneva, Diem’s Fall, Gulf of Tonkin, Guerrilla Warfare, Tet Offensive & My Lai',
      heroImage: '/images/aqa_conflict_asia/l07_b1_cu_chi_tunnel_1967.jpg',
      heroCaption: 'US tunnel rat soldier peering down into a concealed Vietcong tunnel entrance near Cu Chi during field operations (NARA Public Domain).',
      synopsis: 'Explain how French defeat at Dien Bien Phu and cancelled 1956 votes led to the Vietcong, how Kennedy and Johnson escalated from 16,000 advisers via the Tonkin Resolution, why guerrillas defied Search and Destroy, and how Tet and My Lai broke home-front faith.',
      milestones: [
        MILESTONE_SPINE[6],
        MILESTONE_SPINE[7],
        MILESTONE_SPINE[8],
        MILESTONE_SPINE[9],
        MILESTONE_SPINE[10],
        MILESTONE_SPINE[11],
        { date: '16 Mar 1968', title: 'Hugh Thompson Halts Killings at My Lai', desc: 'US Warrant Officer Hugh Thompson lands between Charlie Company and civilians, rescuing ten survivors before 1969 exposure shocks the world.' },
        { date: '31 Mar 1968', title: 'Cronkite & Credibility Gap Force LBJ Out', desc: 'After Tet scenes inside Saigon’s US Embassy and Walter Cronkite’s stalemate verdict, President Johnson announces peace talks and bows out.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [6, 7, 8, 9, 10, 11],
    },
    {
      key: 'aqa_conflict_asia_KT3',
      editionId: 'KT3',
      lessonIndices: [8, 9, 10, 11],
      period: '1969–1975',
      accent: '#047857', accentDark: '#064e3b', accentSoft: '#d1fae5', accentTint: '#ecfdf5', secondary: '#1e3a5f',
      coverTitle: 'The Ending of Conflict in Vietnam',
      coverSubtitle: 'Vietnamisation, Cambodia & Laos, Kent State, Pentagon Papers, Paris Accords & Fall of Saigon',
      heroImage: '/images/aqa_conflict_asia/l11_banner_frequent_wind_1975.jpg',
      heroCaption: 'Operation Frequent Wind helicopter evacuating fleeing families onto fleet carriers off South Vietnam in April 1975 (US Navy Public Domain).',
      synopsis: 'Assess how Nixon’s Vietnamisation widened war into Cambodia and Laos, how TV coverage, draft protest, Kent State and the Pentagon Papers split Americans, how Watergate and the War Powers Act preceded Saigon’s April 1975 collapse, and why US policy failed.',
      milestones: [
        MILESTONE_SPINE[12],
        MILESTONE_SPINE[13],
        MILESTONE_SPINE[14],
        MILESTONE_SPINE[15],
        { date: '4 May 1970', title: 'Kent State Shootings Close 400 Colleges', desc: 'Protesting Nixon’s Cambodia incursion, four unarmed students are killed by National Guardsmen in Ohio, deeply dividing US public opinion.' },
        { date: 'Jun 1971', title: 'Ellsberg Leaks Secret Pentagon Papers', desc: 'Revealing four presidents misled voters over Vietnam escalation drives Congress to cancel the 1964 Gulf of Tonkin Resolution.' },
        { date: 'Nov 1973', title: 'War Powers Act & Aid Cuts Tie Washington', desc: 'Passed over Nixon’s veto amidst Watergate, strict 60-day limits and funding cuts leave ARVN short of fuel and ammunition.' },
        { date: '1975 Legacy', title: '2–3m Indochinese Dead & Vietnam Syndrome', desc: 'Nationalist resolve, Agent Orange devastation and 58,000 US dead leave deep American caution against foreign ground wars.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [12, 13, 14, 15, 16, 17],
    },
  ];

  for (const kc of ktConfigs) {
    const terms = kc.lessonIndices.flatMap((li) => unitData.lessons[li].vocab.slice(0, 2)).map((v) => ({
      term: v.term,
      def: v.definition,
    }));
    const figures = kc.figIdx.map((fi) => {
      const f = unitData.key_individuals[fi];
      const shortRole = String(f.role || '').slice(0, 26).trim();
      return { name: f.name, role: shortRole, detail: f.significance };
    });

    TEXTBOOK_UNIT_REGISTRY[kc.key] = {
      key: kc.key,
      unitId: 'aqa_conflict_asia',
      editionId: kc.editionId,
      template: '12p_4spreads',
      lessonIndices: kc.lessonIndices,
      htmlNames: [`textbook_${kc.editionId}_PUBLISHER.html`, `textbook_${kc.editionId}.html`],
      pdfName: `aqa_conflict_asia_textbook_${kc.editionId}.pdf`,
      seriesKicker: `AQA GCSE (9–1) HISTORY · PAPER 1B (8145/1B/D) · PART ${kc.editionId.slice(2)}`,
      unitKicker: `CONFLICT & TENSION IN ASIA, 1950–1975 · ${kc.editionId} (${kc.period})`,
      coverTitle: kc.coverTitle,
      coverSubtitle: kc.coverSubtitle,
      period: kc.period,
      accent: kc.accent,
      accentDark: kc.accentDark,
      accentSoft: kc.accentSoft,
      accentTint: kc.accentTint,
      secondary: kc.secondary,
      heroImage: kc.heroImage,
      heroLayout: 'wide',
      heroFit: 'contain',
      heroBg: '#0f172a',
      heroCaption: kc.heroCaption,
      synopsis: kc.synopsis,
      driveTargets: [],
      desktopSandboxName: null,
      milestonesHeading: `Eight Defining Turning Points of Part ${kc.editionId.slice(2)} (${kc.period})`,
      milestonesSub: kc.coverSubtitle,
      milestones: kc.milestones,
      referencePage: {
        kicker: `SPECIFICATION DOSSIER · KEY INDIVIDUALS & CORE TERMINOLOGY (${kc.editionId})`,
        heading: `Key Historical Figures & Core Concepts (${kc.period})`,
        figures,
        terms,
      },
    };
  }
}

async function main() {
  console.log('======================================================================');
  console.log('🏛️ COMPILING 28-PAGE MASTER TEXTBOOK + 3x 12p PART TEXTBOOKS (AQA 8145/1B/D)');
  console.log('======================================================================\n');

  const unitData = loadUnitData();
  const htmlContent = buildAqaConflictAsiaTextbookHtml();
  const htmlOutputDir = path.join(ROOT_DIR, 'public', 'units', 'aqa_conflict_asia');
  const rootHtmlOutputDir = path.join(ROOT_DIR, 'units', 'aqa_conflict_asia');
  const pdfOutputDir = path.join(ROOT_DIR, 'public', 'pdfs');

  fs.mkdirSync(htmlOutputDir, { recursive: true });
  fs.mkdirSync(rootHtmlOutputDir, { recursive: true });
  fs.mkdirSync(pdfOutputDir, { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

  const htmlPath = path.join(htmlOutputDir, 'textbook_UNIFIED.html');
  const rootHtmlPath = path.join(rootHtmlOutputDir, 'textbook_UNIFIED.html');
  fs.writeFileSync(htmlPath, htmlContent, 'utf8');
  fs.writeFileSync(rootHtmlPath, htmlContent, 'utf8');
  fs.writeFileSync(path.join(htmlOutputDir, 'textbook.html'), htmlContent, 'utf8');
  fs.writeFileSync(path.join(rootHtmlOutputDir, 'textbook.html'), htmlContent, 'utf8');

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files', '--font-render-hinting=none'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 1697, deviceScaleFactor: 2 });
    await page.goto('file://' + htmlPath.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'] });
    await page.evaluateHandle('document.fonts.ready');

    await page.evaluate(() => {
      if (typeof autoFitCoverBlurb === 'function') autoFitCoverBlurb();
      if (typeof autoFitInsideCoverDirectory === 'function') autoFitInsideCoverDirectory();
      if (typeof autoFitPage3Milestones === 'function') autoFitPage3Milestones();
      if (typeof autoFitSpreadTypography === 'function') autoFitSpreadTypography();
    });

    await new Promise((r) => setTimeout(r, 800));
    const calibratedHtml = await page.content();
    fs.writeFileSync(htmlPath, calibratedHtml, 'utf8');
    fs.writeFileSync(rootHtmlPath, calibratedHtml, 'utf8');
    fs.writeFileSync(path.join(htmlOutputDir, 'textbook.html'), calibratedHtml, 'utf8');
    fs.writeFileSync(path.join(rootHtmlOutputDir, 'textbook.html'), calibratedHtml, 'utf8');

    const auditResults = await auditPageBudget(page, {
      maxPages: 28,
      exactPageCount: 28,
      footerVoidWarningThresholdPx: 45,
      pageSelector: '.a4-page',
    });
    printSpaceAuditReport(auditResults, 'aqa_conflict_asia/textbook_UNIFIED.html');
    if (auditResults.hasErrors) {
      throw new Error('AQA Conflict Asia 28-page Master Textbook reprographic audit failed');
    }

    for (const pNum of [1, 2, 3, 4, 28]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_conflict_asia_tb_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }

    const pdfPath = path.join(pdfOutputDir, 'aqa_conflict_asia_textbook.pdf');
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    await page.close();

    const parsed = await pdfParse(fs.readFileSync(pdfPath));
    if (parsed.numpages !== 28) {
      throw new Error('Skia page count mismatch on 28p Master Textbook: expected 28, got ' + parsed.numpages);
    }
    const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
    console.log(`✅ Compiled & Verified 28-Page Master Textbook (${parsed.numpages}/28p, ${mb} MB) -> ${pdfPath}`);

    if (!process.argv.includes('--master-only')) {
      registerKtBookletsInMemory(unitData);
      for (const ktKey of ['aqa_conflict_asia_KT1', 'aqa_conflict_asia_KT2', 'aqa_conflict_asia_KT3']) {
        await compileUnit(ktKey, browser);
        const qaDir = path.join(__dirname, 'qa_screenshots', ktKey);
        if (fs.existsSync(qaDir)) fs.rmSync(qaDir, { recursive: true, force: true });
      }
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { buildAqaConflictAsiaTextbookHtml, main };
