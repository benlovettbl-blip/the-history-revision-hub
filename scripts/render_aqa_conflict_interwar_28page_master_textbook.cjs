/**
 * scripts/render_aqa_conflict_interwar_28page_master_textbook.cjs
 *
 * Compiles BOTH:
 *  1. Unified 28-Page Master Classroom Textbook -> `public/pdfs/aqa_conflict_interwar_textbook.pdf`
 *     (Page 1 Cover, Page 2 Spec Directory, Page 3 Zero-Maps 16-Milestone Spine,
 *      Pages 4–27 12 Pure Narrative Spreads, Page 28 60-Q Retrieval Quiz)
 *  2. 3 x 12-Page Slim Part/Key Topic Textbooks -> `public/pdfs/aqa_conflict_interwar_textbook_KT1..KT3.pdf`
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
      'HistoryStep · Independent Publication for AQA GCSE 8145/1B/B (Not Endorsed by AQA)',
    );
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', '__dirname', '__filename', src);
  fn(require, mod, mod.exports, __dirname, cmtPath);
  return mod.exports.compileUnit;
}
const compileUnit = loadAqaPatchedCompileUnit();

const ROOT_DIR = path.resolve(__dirname, '..');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\5fd903ed-8895-405e-897d-dbb2f9a1bb1b\\scratch\\print_previews';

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
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'aqa_conflict_interwar.json'), 'utf8'));
}

const MILESTONE_SPINE = [
  { date: '11 Nov 1918', title: 'The Compiègne Armistice & Collapse of Four Empires', desc: 'Fighting stops at 11 a.m. across a devastated Europe; German, Austro-Hungarian, Russian, and Ottoman empires have collapsed, leaving hungry borders.' },
  { date: 'Jan–Jun 1919', title: 'Paris Peace Conference & Clashes of the Big Three', desc: 'Clemenceau demands French security, Wilson champions his Fourteen Points and League, while Lloyd George seeks a middle ground for British trade.' },
  { date: '28 Jun 1919', title: 'Signing of the Treaty of Versailles in the Hall of Mirrors', desc: 'Germany signs a Diktat: Article 231 War Guilt, £6.6bn reparations, 100,000-man army, demilitarised Rhineland, 13% land lost, and ban on Anschluss.' },
  { date: '1919–1923', title: 'St Germain, Trianon, Neuilly, Sèvres, Lausanne & Ruhr Crisis', desc: 'Four wider treaties redraw Central Europe and Ottoman lands; German fury feeds the Dolchstoss myth and culminates in the 1923 French Ruhr occupation.' },
  { date: '10 Jan 1920', title: 'Birth of the League of Nations & US Senate Refusal', desc: 'The League opens in Geneva under its Covenant, yet US isolationism leaves it without America, Germany, or the USSR, and with no standing army.' },
  { date: '1920–1925', title: 'Early 1920s Successes (Aaland, Silesia, Bulgaria) & Corfu Blow', desc: 'The League settles small-nation disputes and Nansen aids 400,000 refugees, yet Mussolini’s 1923 Corfu bombardment exposes great-power hypocrisy.' },
  { date: '1925–1928', title: 'Locarno Treaties, Germany Joins League & Kellogg-Briand Pact', desc: 'Stresemann and Briand guarantee western borders at Locarno (1925) and sixty-five nations renounce war (1928)—yet both treaties bypass Geneva.' },
  { date: 'Oct 1929', title: 'The Wall Street Crash & Global Great Depression', desc: 'Collapsing world trade ruins jobs and tariffs soar; governments cut defence budgets and abandon costly sanctions while extremist dictators gain power.' },
  { date: '1931–1933', title: 'Japanese Invasion of Manchuria & the Lytton Report', desc: 'After the Mukden Incident, Japan conquers Manchuria; the League takes a year to publish the Lytton Report, imposes zero sanctions, and Japan walks out.' },
  { date: '1935–1936', title: 'Italian Invasion of Abyssinia & the Hoare-Laval Pact', desc: 'Mussolini uses mustard gas against Ethiopia; Britain and France keep the Suez Canal open, leak the secret Hoare-Laval carve-up, and kill the League.' },
  { date: '1933–1936', title: 'Hitler’s Rearmament, Saar Plebiscite & Rhineland Gamble', desc: 'Hitler quits Geneva, wins 90% in the Saar, signs the Anglo-German Naval Agreement, and marches 22,000 troops into the Rhineland on 7 March 1936 unopposed.' },
  { date: '1936–1937', title: 'Rome-Berlin Axis, Anti-Comintern Pact & Spanish Civil War', desc: 'Germany and Italy test Blitzkrieg tactics at Guernica in Spain and forge an anti-Communist Axis with Japan while Britain and France stay neutral.' },
  { date: 'Mar 1938', title: 'Anschluss with Austria & the 99.7% Rigged Plebiscite', desc: 'Hitler bullies Austrian Chancellor Schuschnigg, marches German troops into Vienna unopposed, and stages a heavily policed vote to annex Austria.' },
  { date: 'Sep 1938', title: 'Sudetenland Crisis & the Munich Agreement', desc: 'Chamberlain flies three times to Germany; at Munich, Britain, France, Italy, and Germany hand the Czech Sudetenland to Hitler without inviting Prague.' },
  { date: 'Mar 1939', title: 'Nazi Invasion of Prague & End of Appeasement', desc: 'Hitler shatters his Munich promise by occupying the non-German remainder of Czechoslovakia; Britain and France immediately guarantee Poland’s borders.' },
  { date: 'Aug–Sep 1939', title: 'Nazi-Soviet Pact, Invasion of Poland & Outbreak of WWII', desc: 'Ribbentrop and Molotov sign a secret pact to partition Poland (23 Aug); Hitler invades Poland on 1 September and Britain declares war on 3 September.' },
];

const ENQUIRY_EDITORIAL = [
  { num: 1, ktCode: 'Part 1.1', ktGroup: 'PART 1: PEACEMAKING (1918–1919)', title: 'The Armistice & Aims of the Big Three: Clemenceau, Lloyd George & Wilson', shortTitle: 'Armistice & the Big Three', enquiryQuestion: 'Why did the Big Three clash so sharply when peacemaking began in Paris in 1919?', versoSubtitle: 'Part I: Nov 1918 Armistice, Woodrow Wilson’s 14 Points & Clemenceau’s Security', rectoSubtitle: 'Part II: Lloyd George’s Realism, Compromises & Clashes in Paris', rectoAnchor: 'Incompatible war experiences trapped Wilson’s idealism, Clemenceau’s security demands, and Lloyd George’s trade realism into painful compromises.', densityClass: 'spread-density-medium' },
  { num: 2, ktCode: 'Part 1.2', ktGroup: 'PART 1: PEACEMAKING (1918–1919)', title: 'The Treaty of Versailles: Territorial Losses, War Guilt, Reparations & Disarmament', shortTitle: 'Terms of Versailles (1919)', enquiryQuestion: 'Why did the terms of the Treaty of Versailles shock Germany so profoundly in June 1919?', versoSubtitle: 'Part I: Article 231 War Guilt, £6.6bn Reparations & 100,000-Man Disarmament', rectoSubtitle: 'Part II: 13% Land Lost, Polish Corridor, Mandates & League Covenant', rectoAnchor: 'Combining moral blame (Article 231) with deep military cuts, £6.6bn reparations, and lost borders convinced Germans the treaty was a humiliating Diktat.', densityClass: 'spread-density-medium' },
  { num: 3, ktCode: 'Part 1.3', ktGroup: 'PART 1: PEACEMAKING (1918–1919)', title: 'Reactions to Versailles: German Outrage, Allied Disagreements & Wider Treaties', shortTitle: 'Reactions & Wider Treaties', enquiryQuestion: 'Why did the Treaty of Versailles and the wider peace settlements leave Europe bitterly divided?', versoSubtitle: 'Part I: German Diktat Rage, Dolchstoss Myth, Ruhr Crisis & Allied Splits', rectoSubtitle: 'Part II: St Germain, Trianon, Neuilly, Sèvres & Lausanne (1919–1923)', rectoAnchor: 'Germany resented a dictated peace, French and British publics disagreed on harshness, and wider treaties left millions inside unstable minority borders.', densityClass: 'spread-density-medium' },
  { num: 4, ktCode: 'Part 1.4', ktGroup: 'PART 1: PEACEMAKING (1918–1919)', title: 'Evaluating the Peacemakers: Was the Treaty of Versailles Fair, Flawed, or Inevitable?', shortTitle: 'Was Versailles Fair? (1919)', enquiryQuestion: 'Was the Treaty of Versailles a disastrous failure or the best workable peace possible in 1919?', versoSubtitle: 'Part I: Keynes’s Critique, 1918 Brest-Litovsk Benchmark & Self-Determination', rectoSubtitle: 'Part II: Dawes Recovery vs 1929 Crash & Historical Verdict on 1919', rectoAnchor: 'Judged against 1918 Brest-Litovsk and 1924–29 recovery, Versailles was flawed yet workable—until the 1929 Depression and Hitler weaponised old grievances.', densityClass: 'spread-density-medium' },
  { num: 5, ktCode: 'Part 2.1', ktGroup: 'PART 2: LEAGUE OF NATIONS (1920–1936)', title: 'Formation, Covenant, Structure & Weaknesses of the League of Nations', shortTitle: 'League Covenant & Structure', enquiryQuestion: 'Was the League of Nations fatally flawed in its membership and structure from the day it opened?', versoSubtitle: 'Part I: Covenant Aims, Assembly Unanimity, Council Vetoes & Secretariat', rectoSubtitle: 'Part II: US Senate Refusal, Missing Great Powers & Toothless Sanctions', rectoAnchor: 'Born without America, Russia, or Germany, and hampered by unanimity rules and zero army, the League relied entirely on British and French willpower.', densityClass: 'spread-density-medium' },
  { num: 6, ktCode: 'Part 2.2', ktGroup: 'PART 2: LEAGUE OF NATIONS (1920–1936)', title: 'Early 1920s Successes & Failures: Aaland, Silesia, Corfu & Commissions', shortTitle: '1920s Successes & Corfu', enquiryQuestion: 'How successful was the League of Nations in keeping peace and improving lives during the early 1920s?', versoSubtitle: 'Part I: Aaland Islands, Upper Silesia, Vilna Failure & Mussolini at Corfu', rectoSubtitle: 'Part II: Bulgaria (1925) & Nansen, Crowdy, Health, Slavery & ILO Triumphs', rectoAnchor: 'The League excelled in humanitarian commissions and small-state disputes—yet Vilna and Corfu proved big powers could bully Geneva with impunity.', densityClass: 'spread-density-medium' },
  { num: 7, ktCode: 'Part 2.3', ktGroup: 'PART 2: LEAGUE OF NATIONS (1920–1936)', title: 'Diplomacy Outside the League: Locarno, Kellogg-Briand & the Great Depression', shortTitle: 'Locarno & Great Depression', enquiryQuestion: 'Why did the hopeful diplomacy of the late 1920s collapse so quickly after the 1929 Great Depression?', versoSubtitle: 'Part I: 1925 Locarno Treaties, Germany Joins League & 1928 Kellogg-Briand', rectoSubtitle: 'Part II: 1929 Wall Street Crash, Rising Extremists & Disarmament Failure', rectoAnchor: 'Locarno and Kellogg-Briand fostered optimism outside Geneva, yet the 1929 Depression shattered trade, boosted dictators, and killed disarmament.', densityClass: 'spread-density-medium' },
  { num: 8, ktCode: 'Part 2.4', ktGroup: 'PART 2: LEAGUE OF NATIONS (1920–1936)', title: 'Collapse of Collective Security: Manchuria (1931–33) & Abyssinia (1935–36)', shortTitle: 'Manchuria & Abyssinia Crises', enquiryQuestion: 'Why did the Manchurian and Abyssinian Crises destroy the League of Nations as a peacekeeping body?', versoSubtitle: 'Part I: Mukden Incident, 12-Month Lytton Delay & Japanese Walkout (1933)', rectoSubtitle: 'Part II: Abyssinia, Suez Canal, Hoare-Laval Betrayal & Haile Selassie’s Warning', rectoAnchor: 'Slow enquiry in Manchuria and Anglo-French cynicism over Suez and the Hoare-Laval Pact in Abyssinia proved collective security was dead by 1936.', densityClass: 'spread-density-medium' },
  { num: 9, ktCode: 'Part 3.1', ktGroup: 'PART 3: ROAD TO WAR (1933–1939)', title: 'Hitler’s Foreign Policy Aims, Rearmament, Saar Plebiscite & Rhineland', shortTitle: 'Hitler’s Aims & Rhineland', enquiryQuestion: 'How did Adolf Hitler dismantle the military limits of Versailles between 1933 and March 1936 without triggering war?', versoSubtitle: 'Part I: Mein Kampf Aims (Lebensraum), Rearmament, Saar & Naval Pact', rectoSubtitle: 'Part II: 7 March 1936 Rhineland Gamble & Anglo-French Paralysis', rectoAnchor: 'Blending legal wins like the Saar with bold gambles like the Rhineland while Britain and France hesitated let Hitler smash Versailles without firing a shot.', densityClass: 'spread-density-medium' },
  { num: 10, ktCode: 'Part 3.2', ktGroup: 'PART 3: ROAD TO WAR (1933–1939)', title: 'Alliances, the Spanish Civil War, Anschluss & the Sudetenland Crisis', shortTitle: 'Axis, Spain & Anschluss', enquiryQuestion: 'How did fascist alliances, the Spanish Civil War, and the 1938 Anschluss bring Europe to the brink of war?', versoSubtitle: 'Part I: Rome-Berlin Axis, Anti-Comintern Pact & Guernica in Spain', rectoSubtitle: 'Part II: March 1938 Anschluss, Rigged 99.7% Vote & Sudetenland Demands', rectoAnchor: 'Forging the Axis, testing Blitzkrieg in Spain, and annexing Austria left democratic Czechoslovakia surrounded on three sides by summer 1938.', densityClass: 'spread-density-medium' },
  { num: 11, ktCode: 'Part 3.3', ktGroup: 'PART 3: ROAD TO WAR (1933–1939)', title: 'Appeasement & the Munich Agreement (1938): Arguments, Critics & Prague', shortTitle: 'Appeasement & Munich (1938)', enquiryQuestion: 'Was Neville Chamberlain’s policy of Appeasement at Munich a cowardly betrayal or a vital buy-time gamble?', versoSubtitle: 'Part I: Why Appease?, Three Flights to Germany & Munich Betrayal (Sep 1938)', rectoSubtitle: 'Part II: Churchill & Rathbone’s Critics vs Buying Time & Prague (Mar 1939)', rectoAnchor: 'Munich bought Britain a crucial year for radar and Spitfires—yet betrayed Czechoslovakia, alienated Stalin, and collapsed when Hitler seized Prague.', densityClass: 'spread-density-medium' },
  { num: 12, ktCode: 'Part 3.4', ktGroup: 'PART 3: ROAD TO WAR (1933–1939)', title: 'The Road to War: Nazi-Soviet Pact, Poland & Responsibility (1939)', shortTitle: 'Nazi-Soviet Pact & War (1939)', enquiryQuestion: 'Why did the Nazi-Soviet Pact trigger the Second World War in September 1939, and who bore the main responsibility?', versoSubtitle: 'Part I: Polish Guarantee, Stalin’s Fears & 23 August 1939 Nazi-Soviet Pact', rectoSubtitle: 'Part II: 1 Sept Invasion of Poland, 3 Sept War & Weighing Responsibility', rectoAnchor: 'The Nazi-Soviet Pact removed Hitler’s fear of a two-front war, unleashing the invasion of Poland while exposing decades of failed deterrence.', densityClass: 'spread-density-medium' },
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
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'aqa_8145_conflict_interwar.json'), 'utf8'),
  );
  const ktTitles = [
    'Peacemaking, 1918–1919',
    'The League of Nations and International Peace, 1920–1936',
    'The Origins and Outbreak of the Second World War, 1933–1939',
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
    .front-cover { background: linear-gradient(160deg, #0f172a 0%, #1e293b 55%, #1e3a5f 100%) !important; }
    .cover-spec-pill { background: #b45309 !important; color: #fff !important; }
    .inside-kt-header, .spine-header-strip, .quiz-top-masthead { border-color: #1e3a5f !important; }
    .ikt-badge, .isr-code, .block-ref, .eq-badge, .anchor-badge { background: #1e3a5f !important; color: #ffffff !important; border-radius: 3px; }
    .isr-code { padding: 1.5px 6px !important; font-weight: 800 !important; flex-shrink: 0; }
    .ikt-badge { padding: 2px 7px !important; font-weight: 800 !important; flex-shrink: 0; }
    .isr-header { gap: 8px !important; }
    .isr-left { min-width: 0 !important; flex: 1 !important; }
    .isr-pages { white-space: nowrap !important; flex-shrink: 0 !important; }
    .cover-synopsis-badge, .cover-synopsis-tag { white-space: nowrap !important; }
    .block-header, .block-header *, .sec-head, .sec-head *, .block-title { text-align: left !important; }
    .masthead-title, .masthead-badge, .cover-spec-pill, .cover-hero-caption, .cover-synopsis-badge, .cover-synopsis-tag { font-size: 7.6pt !important; }
    .cover-hero-caption { padding: 2.5px 7px !important; line-height: 1.2 !important; }
    .cover-synopsis-body p { font-size: 9.0pt !important; line-height: 1.32 !important; }
    .qtm-title-group p, .qtm-badge, .quiz-instructions-banner, .quiz-card-title, .quiz-card-range, .quiz-q-item { font-size: 7.5pt !important; }
    .quiz-instructions-banner { padding: 1.5mm 3mm !important; line-height: 1.24 !important; margin-bottom: 1.6mm !important; }
    .quiz-grid { gap: 2.2mm 10px !important; }
    .quiz-card { padding: 1.8mm 2.8mm !important; }
    .quiz-card-head { margin-bottom: 1mm !important; padding-bottom: 0.6mm !important; }
    .quiz-q-item { line-height: 1.14 !important; }
    .quiz-card-title { white-space: nowrap !important; }
    .quiz-card-range { white-space: nowrap !important; flex-shrink: 0 !important; }
    .page-running-header span { white-space: nowrap !important; }
    </style>`,
  );
  const tunedScript = scriptMatch[0]
    .replace(/let fs = 6\.5;\r?\n\s*let pad = 3\.5;\r?\n\s*let gap = 4\.0;/, 'let fs = 7.7;\n      let pad = 2.6;\n      let gap = 3.5;')
    .replace('qs.forEach(q => { q.style.fontSize = (f - 0.65).toFixed(2) + \'pt\'; });', 'qs.forEach(q => { q.style.fontSize = Math.max(7.5, f - 0.2).toFixed(2) + \'pt\'; });')
    .replace('&& fs > 5.0)', '&& fs > 7.5)')
    .replace(/let fs = 8\.8;\r?\n\s*while \(page\.scrollHeight > page\.clientHeight && fs > 6\.0\)/, 'let fs = 9.0;\n      while (page.scrollHeight > page.clientHeight && fs > 8.95)');
  return { styleBlock: themedStyle, scriptBlock: tunedScript };
}

function buildAqaConflictInterwarTextbookHtml() {
  const unitData = loadUnitData();
  const { styleBlock, scriptBlock } = extractTemplateParts();
  const coverImgData = getBase64Image('/images/aqa_conflict_interwar/unit_cover_versailles_hall_of_mirrors_1919.jpg');
  const insideCoverHtml = generateInsideFrontCover(unitData);
  const QUIZ_QUESTIONS = buildQuizQuestionsFromUnit(unitData);

  const coverTocHtml = ENQUIRY_EDITORIAL.map((ed, idx) => {
    const pStart = idx * 2 + 4;
    return `
      <div class="aw-cov-enq-card" style="background: rgba(255,255,255,0.97); color: #0f172a; border-radius: 4px; border-left: 3.5px solid #b45309; padding: 6px 8px; display: flex; flex-direction: column; justify-content: center;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 6px;">
          <span class="aw-cov-enq-title" style="font-family: var(--font-sans); font-size: 7.6pt; font-weight: 800; color: #0f172a;">${ed.ktCode}: ${esc(ed.shortTitle)}</span>
          <span style="font-family: var(--font-sans); font-size: 7.5pt; font-weight: 800; color: #1e3a5f; white-space: nowrap;">pp. ${pStart}–${pStart + 1}</span>
        </div>
        <div class="aw-cov-enq-q" style="font-family: var(--font-body); font-style: italic; font-size: 7.5pt; color: #334155; line-height: 1.18; margin-top: 1.5px;">${esc(ed.enquiryQuestion)}</div>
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
        <span class="rh-left">CONFLICT &amp; TENSION: THE INTER-WAR YEARS, 1918&ndash;1939 &bull; ${config.ktGroup}</span>
        <span class="rh-right">${config.ktCode} &bull; PART I</span>
      </header>
      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${config.ktCode} &bull; ENQUIRY ${String(num).padStart(2, '0')} &bull; AQA 8145/1B/B</span>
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
        <span>HistoryStep &bull; Conflict &amp; Tension, 1918&ndash;1939 (AQA 8145/1B/B) &bull; Enquiry ${String(num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page ${config.densityClass}" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span class="rh-left">CONFLICT &amp; TENSION: THE INTER-WAR YEARS, 1918&ndash;1939</span>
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
        <span>HistoryStep &bull; Conflict &amp; Tension, 1918&ndash;1939 (AQA 8145/1B/B) &bull; Enquiry ${String(num).padStart(2, '0')} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  const quizCardsConfig = [
    { num: 1, range: 'pp. 4–7 • Enq 01–02', title: 'BIG THREE & VERSAILLES TERMS', qKey: 'card1' },
    { num: 2, range: 'pp. 8–11 • Enq 03–04', title: 'REACTIONS & 1919 VERDICT', qKey: 'card2' },
    { num: 3, range: 'pp. 12–15 • Enq 05–06', title: 'LEAGUE STRUCTURE & 1920S', qKey: 'card3' },
    { num: 4, range: 'pp. 16–19 • Enq 07–08', title: 'LOCARNO, MANCHURIA & ABYSSINIA', qKey: 'card4' },
    { num: 5, range: 'pp. 20–23 • Enq 09–10', title: 'HITLER, RHINELAND & ANSCHLUSS', qKey: 'card5' },
    { num: 6, range: 'pp. 24–27 • Enq 11–12', title: 'MUNICH & NAZI-SOVIET PACT', qKey: 'card6' },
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
  <title>Conflict and Tension: The Inter-War Years, 1918–1939 &bull; 28-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  ${styleBlock}
</head>
<body>
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead" data-department-name="The History Department">
      <span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span>
      <span class="masthead-badge">KEY STAGE 4 &bull; AQA GCSE PAPER 1B (8145/1B/B)</span>
    </header>
    <div class="cover-title-group">
      <span class="cover-spec-pill">1918 – 1939 &bull; AQA GCSE (9–1) History Paper 1 Section B (8145/1B/B)</span>
      <h1>Conflict and Tension</h1>
      <p>The Inter-War Years, 1918–1939 &bull; Peacemaking &amp; Versailles &bull; The League of Nations &bull; Appeasement &amp; Road to War</p>
    </div>
    <div style="display: grid; grid-template-columns: 82mm 1fr; gap: 10px; align-items: stretch; margin-bottom: 3.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom: 0; display: flex; flex-direction: column;">
        <div class="cover-hero-img-box" style="height: 58mm; background: #0f172a; overflow: hidden;">
          <img src="${coverImgData}" alt="Delegates packed inside the Hall of Mirrors at the Palace of Versailles for the signing of the peace treaty on 28 June 1919" style="object-fit: cover; object-position: center 45%; width: 100%; height: 100%;">
        </div>
        <div class="cover-hero-caption" style="flex: 1; display: flex; align-items: center;">
          Plate I: Allied and German delegates packed inside the Hall of Mirrors at Versailles for the signing of the peace treaty on 28 June 1919 (Public Domain) — opening twenty-one fragile years between two world wars.
        </div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom: 0; justify-content: center;">
        <div class="cover-synopsis-header">
          <span class="cover-synopsis-badge">OVERVIEW &bull; 1918–1939</span>
          <span class="cover-synopsis-tag">PEACEMAKING &amp; ROAD TO WAR</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            Between November 1918 and September 1939, statesmen tried to build lasting international peace out of the rubble of the First World War. Clashing Allied aims in Paris produced the controversial Treaty of Versailles and a bold new League of Nations committed to collective security.
          </p>
          <p>
            Across twelve narrative enquiries, trace how 1920s humanitarian successes and Locarno optimism shattered under the 1929 Great Depression, how Manchuria and Abyssinia destroyed Geneva’s credibility, and how Hitler’s gambles, Munich Appeasement, and the Nazi-Soviet Pact plunged Europe back into global war.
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
      <span>Course Specification Directory &bull; Inside Front Cover (p. 2)</span>
    </footer>
  </div>

  <div class="a4-page inside-cover-page" id="page-2" data-page="2">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 1B (8145/1B/B)</span>
      <span class="header-right">INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>
    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 12 Canonical Enquiries (Parts 1–3) &bull; AQA 8145/1B/B</p>
      </div>
      <span class="ichs-badge">AQA Specification Word-Lock</span>
    </div>
    <div class="inside-cover-content">${insideCoverHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Conflict &amp; Tension, 1918&ndash;1939 (AQA 8145/1B/B) &bull; Course Specification Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 1B (8145/1B/B)</span>
      <span class="header-right">CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>
    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>16 Defining Turning Points &amp; Causal Dominoes (1918–1939) &bull; Advance Organiser</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>
    <div class="spine-container">${milestoneItemsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Conflict &amp; Tension, 1918&ndash;1939 (AQA 8145/1B/B) &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  ${spreadsHtml}

  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; Conflict and Tension: The Inter-War Years, 1918–1939</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>
    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work systematically with a study partner or complete solo in your revision notebook. Each topic card targets 10 core specification facts, individuals, and turning points explained across the 12 narrative spreads. <em>(Zero answers printed.)</em>
    </div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Conflict &amp; Tension, 1918&ndash;1939 (AQA 8145/1B/B) &bull; Master Knowledge Retrieval Quiz</span>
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
      key: 'aqa_conflict_interwar_KT1',
      editionId: 'KT1',
      lessonIndices: [0, 1, 2, 3],
      period: '1918–1923',
      accent: '#1d4ed8', accentDark: '#1e3a8a', accentSoft: '#dbeafe', accentTint: '#eff6ff', secondary: '#b45309',
      coverTitle: 'Peacemaking, 1918–1919',
      coverSubtitle: 'The Armistice, Aims of the Big Three, Treaty of Versailles, Reactions & Wider Treaties',
      heroImage: '/images/aqa_conflict_interwar/l01_banner_big_four_paris_1919.jpg',
      heroCaption: 'David Lloyd George, Vittorio Orlando, Georges Clemenceau, and Woodrow Wilson outside the Paris Peace Conference in 1919 (Public Domain).',
      synopsis: 'Examine the ruined Europe of November 1918, the clashing ambitions of Clemenceau, Lloyd George, and Wilson, the exact terms of the Treaty of Versailles, Allied and German reactions, the wider Paris treaties of 1919–1923, and the historical debate over whether Versailles was fair.',
      milestones: [
        MILESTONE_SPINE[0],
        MILESTONE_SPINE[1],
        MILESTONE_SPINE[2],
        MILESTONE_SPINE[3],
        { date: 'Mar 1919', title: 'Lloyd George’s Fontainebleau Memorandum', desc: 'Britain’s Prime Minister privately warns that an overly harsh peace will ruin European trade and spark another war within twenty years.' },
        { date: 'Dec 1919', title: 'Keynes Publishes Economic Consequences of the Peace', desc: 'Resigning from the British Treasury delegation, John Maynard Keynes denounces Versailles as a ruinous Carthaginian peace.' },
        { date: 'Jan 1923', title: 'French & Belgian Troops Occupy the Ruhr', desc: 'When Germany defaults on timber and coal reparations, French troops seize the Ruhr, triggering passive resistance and hyperinflation.' },
        { date: 'Jul 1923', title: 'Treaty of Lausanne Replaces Sèvres', desc: 'Mustafa Kemal’s Turkish nationalists overturn the harsh 1920 Treaty of Sèvres, securing modern Turkey’s borders at Lausanne.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [0, 1, 2, 3, 6, 7],
    },
    {
      key: 'aqa_conflict_interwar_KT2',
      editionId: 'KT2',
      lessonIndices: [4, 5, 6, 7],
      period: '1920–1936',
      accent: '#047857', accentDark: '#064e3b', accentSoft: '#d1fae5', accentTint: '#ecfdf5', secondary: '#b45309',
      coverTitle: 'The League of Nations',
      coverSubtitle: 'Covenant, Structure, 1920s Disputes, Commissions, Locarno, Depression, Manchuria & Abyssinia',
      heroImage: '/images/aqa_conflict_interwar/l05_banner_league_assembly_geneva_1920.jpg',
      heroCaption: 'Delegates gathered at the opening Assembly of the League of Nations in Geneva (Public Domain) — humanity’s first great experiment in collective security.',
      synopsis: 'Assess the Covenant, organs, and missing great powers of the League of Nations; weigh 1920s peacekeeping and humanitarian triumphs against Vilna and Corfu; trace Locarno, Kellogg-Briand, and the 1929 Depression; and explain how Manchuria and Abyssinia destroyed collective security.',
      milestones: [
        MILESTONE_SPINE[4],
        MILESTONE_SPINE[5],
        MILESTONE_SPINE[6],
        MILESTONE_SPINE[7],
        MILESTONE_SPINE[8],
        MILESTONE_SPINE[9],
        { date: '1921–1925', title: 'Nansen Passports, Crowdy & Humanitarian Commissions', desc: 'Fridtjof Nansen helps 400,000 refugees while Dame Rachel Crowdy and the Health, Slavery, and ILO bodies transform millions of lives.' },
        { date: '30 Jun 1936', title: 'Emperor Haile Selassie Addresses Geneva Assembly', desc: 'Standing before 52 nations after Italy’s mustard-gas conquest, Ethiopia’s Emperor warns: “It is us today. It will be you tomorrow.”' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [4, 5, 6, 7, 8, 9],
    },
    {
      key: 'aqa_conflict_interwar_KT3',
      editionId: 'KT3',
      lessonIndices: [8, 9, 10, 11],
      period: '1933–1939',
      accent: '#991b1b', accentDark: '#7f1d1d', accentSoft: '#fee2e2', accentTint: '#fef2f2', secondary: '#1e3a5f',
      coverTitle: 'Origins & Outbreak of WWII',
      coverSubtitle: 'Hitler’s Aims, Rearmament, Rhineland, Spain, Anschluss, Munich Appeasement & Nazi-Soviet Pact',
      heroImage: '/images/aqa_conflict_interwar/l11_banner_munich_conference_1938.jpg',
      heroCaption: 'Chamberlain, Daladier, Hitler, and Mussolini meeting at the Munich Conference on 29 September 1938 (Public Domain).',
      synopsis: 'Trace Adolf Hitler’s foreign policy aims through secret rearmament, the Saar, the 1936 Rhineland gamble, the Axis and Spanish Civil War, and the 1938 Anschluss; weigh the debate over Munich Appeasement; and evaluate how the Nazi-Soviet Pact triggered the Second World War.',
      milestones: [
        MILESTONE_SPINE[10],
        MILESTONE_SPINE[11],
        MILESTONE_SPINE[12],
        MILESTONE_SPINE[13],
        MILESTONE_SPINE[14],
        MILESTONE_SPINE[15],
        { date: '18 Jun 1935', title: 'Anglo-German Naval Agreement Signed', desc: 'Britain permits Hitler a surface fleet 35% of the Royal Navy without consulting France or the League, cracking the Stresa Front.' },
        { date: '26 Apr 1937', title: 'Condor Legion Bombs Guernica in Spain', desc: 'German and Italian aircraft flatten the Basque market town, terrifying British and French voters with fears of aerial Blitzkrieg.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [10, 11, 12, 13, 14, 15, 16, 17].slice(0, 6),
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
      unitId: 'aqa_conflict_interwar',
      editionId: kc.editionId,
      template: '12p_4spreads',
      lessonIndices: kc.lessonIndices,
      htmlNames: [`textbook_${kc.editionId}_PUBLISHER.html`, `textbook_${kc.editionId}.html`],
      pdfName: `aqa_conflict_interwar_textbook_${kc.editionId}.pdf`,
      seriesKicker: `AQA GCSE (9–1) HISTORY · PAPER 1B (8145/1B/B) · PART ${kc.editionId.slice(2)}`,
      unitKicker: `CONFLICT & TENSION, 1918–1939 · ${kc.editionId} (${kc.period})`,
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
  console.log('🏛️ COMPILING 28-PAGE MASTER TEXTBOOK + 3x 12p PART TEXTBOOKS (AQA 8145/1B/B)');
  console.log('======================================================================\n');

  const unitData = loadUnitData();
  const htmlContent = buildAqaConflictInterwarTextbookHtml();
  const htmlOutputDir = path.join(ROOT_DIR, 'public', 'units', 'aqa_conflict_interwar');
  const rootHtmlOutputDir = path.join(ROOT_DIR, 'units', 'aqa_conflict_interwar');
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
      if (typeof autoFitCoverEnquiries === 'function') autoFitCoverEnquiries();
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
    printSpaceAuditReport(auditResults, 'aqa_conflict_interwar/textbook_UNIFIED.html');
    if (auditResults.hasErrors) {
      throw new Error('AQA Conflict Inter-War 28-page Master Textbook reprographic audit failed');
    }

    for (const pNum of [1, 2, 3, 4, 28]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_conflict_interwar_tb_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }

    const pdfPath = path.join(pdfOutputDir, 'aqa_conflict_interwar_textbook.pdf');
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
      for (const ktKey of ['aqa_conflict_interwar_KT1', 'aqa_conflict_interwar_KT2', 'aqa_conflict_interwar_KT3']) {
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

module.exports = { buildAqaConflictInterwarTextbookHtml, main };
