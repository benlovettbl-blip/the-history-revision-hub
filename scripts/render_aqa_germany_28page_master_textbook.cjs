/**
 * scripts/render_aqa_germany_28page_master_textbook.cjs
 *
 * Compiles BOTH:
 *  1. Unified 28-Page Master Classroom Textbook -> `public/pdfs/aqa_germany_textbook.pdf`
 *     (Page 1 Cover, Page 2 Spec Directory, Page 3 Zero-Maps 16-Milestone Spine,
 *      Pages 4–27 12 Pure Narrative Spreads, Page 28 60-Q Retrieval Quiz)
 *  2. 3 x 12-Page Slim Part/Key Topic Textbooks -> `public/pdfs/aqa_germany_textbook_KT1..KT3.pdf`
 *     via `compile_master_textbook.cjs` (`12p_4spreads`, in-memory registry only — ZERO shared file edits)
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');
const { TEXTBOOK_UNIT_REGISTRY } = require('./components/master_textbook_registry.cjs');
const { compileUnit } = require('./compile_master_textbook.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\2d8e810b-9545-4e6c-bda0-73ffc9339b60\\scratch\\print_previews';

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
    .replace(/\btoward\b/g, 'towards').replace(/\bToward\b/g, 'Towards').replace(/\s{2,}/g, ' ')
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
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'aqa_germany.json'), 'utf8'));
}

const MILESTONE_SPINE = [
  { date: '1890–1912', title: 'Kaiser Wilhelm II’s Personal Rule, Industrial Boom & SPD Rise', desc: 'Dismissing Bismarck in 1890, Wilhelm II governs personally while Ruhr steel overtakes Britain and the SPD wins 110 Reichstag seats in 1912.' },
  { date: '1898–1912', title: 'Weltpolitik, Admiral Tirpitz’s Five Navy Laws & Encirclement', desc: 'Five Navy Laws ignite an Anglo-German dreadnought race, pushing imperial debt to 5 billion marks and driving Britain into the Triple Entente.' },
  { date: 'Oct–Nov 1918', title: 'British Blockade, Kiel Mutiny, Abdication & November Armistice', desc: 'Over 400,000 blockade deaths and the Kiel Mutiny topple Wilhelm II (9 Nov); civilians sign the 11 Nov armistice, fuelling the false Dolchstoss myth.' },
  { date: 'Jan–Aug 1919', title: 'Weimar National Assembly, Constitution & Treaty of Versailles', desc: 'Women vote nationally for the first time, yet Proportional Representation, Article 48, and Versailles’s £6.6bn reparations handicap democracy.' },
  { date: '1919–1923', title: 'Spartacists, Kapp Putsch, Ruhr Crisis, Hyperinflation & Munich', desc: 'Freikorps crush Rosa Luxemburg (1919) and back Kapp (1920); 1923 French Ruhr occupation triggers 200-billion-mark bread and Hitler’s failed putsch.' },
  { date: '1923–1929', title: 'Stresemann’s Rentenmark, Dawes, Locarno, League & Culture', desc: 'US loans, Locarno (1925), League entry (1926), Young Plan (1929), and Bauhaus arts bring calm—yet Stresemann warns Germany dances on a volcano.' },
  { date: 'Oct 1929–32', title: 'Wall Street Crash, 6 Million Jobless & Brüning’s Article 48', desc: 'Recalled US loans trigger 1931 bank runs and 6 million unemployed; Müller’s coalition collapses as Brüning governs by 66 presidential decrees.' },
  { date: '1930–Nov 32', title: 'Goebbels’s Propaganda, 400,000 SA, KPD Surge & 230-Seat Peak', desc: 'Hitler’s appeal, SA violence, and middle-class fear of a 100-seat KPD push Nazis to 230 seats in July 1932 before dipping to 196 in November.' },
  { date: '4–30 Jan 1933', title: 'Cologne Backstairs Intrigue & Hitler Appointed Chancellor', desc: 'Ousted Franz von Papen plots with Hitler in Cologne and persuades President Hindenburg conservatives can box Hitler in; sworn in 30 January.' },
  { date: 'Feb–Jul 1933', title: 'Reichstag Fire Decree, Enabling Act & Gleichschaltung Bans', desc: 'Exploiting the 27 Feb fire, Hitler suspends freedoms, passes the Enabling Act (444–94), and outlaws trade unions and all rival parties by July.' },
  { date: 'Jun–Aug 1934', title: 'Night of the Long Knives, Hindenburg’s Death & Army Oath', desc: 'SS squads execute SA chief Ernst Röhm (30 June); Hindenburg dies on 2 August, making Hitler Führer with soldiers swearing personal obedience.' },
  { date: '1933–1939', title: 'Autobahns, Schacht’s New Plan, Göring’s Four-Year Plan & DAF', desc: 'Public works, RAD camps, and rearmament slash joblessness while the DAF replaces unions and KdF offers leisure—yet rearmament strains food.' },
  { date: '1933–1939', title: 'Women, Schools, Compulsory Hitler Youth & Church Struggle', desc: 'Marriage loans push Kinder, Küche, Kirche; 8 million youths drill in HJ and BDM while Pastor Niemöller’s Confessional Church defies Nazi control.' },
  { date: '1933–1942', title: 'Eugenics, Nuremberg Laws, Kristallnacht, Ghettos & Wannsee', desc: 'T4 murders, 1935 citizenship bans, and 1938 Kristallnacht escalate in wartime to Polish ghettos, Einsatzgruppen, Wannsee, and extermination camps.' },
  { date: '1933–1944', title: 'SS, Gestapo, 1936 Olympics, White Rose & July Bomb Plot', desc: 'Police terror and Goebbels’s radios enforce obedience, yet Edelweiss Pirates, Bonhoeffer, Sophie Scholl (1943), and Stauffenberg (1944) resist.' },
  { date: '1943–May 45', title: 'Stalingrad, 1943 Total War, Allied Bombing & Unconditional Ruin', desc: 'Goebbels declares Total War using 7 million forced workers; Allied firestorms flatten Hamburg and Dresden as millions of refugees flee before May 1945.' },
];

const ENQUIRY_EDITORIAL = [
  { num: 1, ktCode: 'Part 1.1', ktGroup: 'PART 1: DEMOCRACY (1890–1929)', title: 'Kaiser Wilhelm II, Rapid Industrialisation, Socialism & the Navy Laws', shortTitle: 'Kaiser Wilhelm II & Navy Laws', enquiryQuestion: 'Why did Kaiser Wilhelm II find Imperial Germany increasingly difficult to govern between 1890 and 1914?', versoSubtitle: 'Part I: Imperial Constitution, Rapid Industrialisation & Social Tensions', rectoSubtitle: 'Part II: Weltpolitik, Five Navy Laws (1898–1912) & Pre-War Debt', rectoAnchor: 'Rapid urban industrialisation grew a 110-seat SPD challenging royal autocracy while Tirpitz’s five Navy Laws bankrupted and encircled the Reich.', densityClass: 'spread-density-medium' },
  { num: 2, ktCode: 'Part 1.2', ktGroup: 'PART 1: DEMOCRACY (1890–1929)', title: 'The First World War, Kiel Mutiny, Abdication & Birth of Weimar', shortTitle: 'WWI Collapse & Birth of Weimar', enquiryQuestion: 'How did the First World War destroy the Kaiser’s empire and shape the fragile birth of the Weimar Republic?', versoSubtitle: 'Part I: War Exhaustion, British Blockade (400k Deaths) & Kiel Mutiny', rectoSubtitle: 'Part II: Abdication (9 Nov), Armistice, Dolchstoss Myth & 1919 Assembly', rectoAnchor: 'Generals shifted defeat onto civilians signing the November 1918 armistice, saddling Germany’s new democracy with the false stab-in-the-back myth.', densityClass: 'spread-density-medium' },
  { num: 3, ktCode: 'Part 1.3', ktGroup: 'PART 1: DEMOCRACY (1890–1929)', title: 'Weimar Democracy, Versailles, Uprisings & the 1923 Crisis', shortTitle: 'Versailles, Revolts & 1923 Crisis', enquiryQuestion: 'Why did the Weimar Republic come so close to collapse between 1919 and November 1923?', versoSubtitle: 'Part I: Weimar Constitution (PR/Art. 48) & Treaty of Versailles', rectoSubtitle: 'Part II: Ruhr Occupation, 200bn-Mark Hyperinflation & Munich Putsch', rectoAnchor: 'Printing paper marks during the 1923 Ruhr crisis wiped out middle-class savings and handed Adolf Hitler national publicity at his 1924 treason trial.', densityClass: 'spread-density-medium' },
  { num: 4, ktCode: 'Part 1.4', ktGroup: 'PART 1: DEMOCRACY (1890–1929)', title: 'Stresemann’s Recovery, Dawes & Young Plans, Diplomacy & Culture', shortTitle: 'Stresemann’s Recovery & Culture', enquiryQuestion: 'Were the years 1924 to 1929 truly a ‘Golden Age’ of recovery for the Weimar Republic?', versoSubtitle: 'Part I: Rentenmark, Dawes US Loans (1924), Young Plan & Locarno Pact', rectoSubtitle: 'Part II: League of Nations, Bauhaus Culture & ‘Dancing on a Volcano’', rectoAnchor: 'Stresemann restored currency, trade, and European standing—yet underlying reliance on recalled American credit left Weimar dancing on a volcano.', densityClass: 'spread-density-medium' },
  { num: 5, ktCode: 'Part 2.1', ktGroup: 'PART 2: DEPRESSION (1929–1934)', title: 'The Wall Street Crash, Mass Unemployment & Collapse of Weimar', shortTitle: 'Wall Street Crash & Article 48', enquiryQuestion: 'How did the Great Depression shatter Weimar democracy between October 1929 and 1932?', versoSubtitle: 'Part I: Oct 1929 Crash, US Loan Recalls, 1931 Bank Runs & 6m Jobless', rectoSubtitle: 'Part II: Fall of Müller, Brüning’s Cuts & Government by Article 48', rectoAnchor: 'Recalled American credit threw six million out of work; unable to agree welfare funding, democratic coalitions gave way to 66 presidential decrees.', densityClass: 'spread-density-medium' },
  { num: 6, ktCode: 'Part 2.2', ktGroup: 'PART 2: DEPRESSION (1929–1934)', title: 'Hitler’s Appeal, Nazi Propaganda, SA Violence & Fear of Communism', shortTitle: 'Hitler’s Appeal, SA & KPD Fear', enquiryQuestion: 'Why did millions of ordinary Germans vote for the Nazi Party between 1930 and 1932?', versoSubtitle: 'Part I: Hitler’s Oratory, Goebbels’s Modern Campaigns & 400,000 SA Men', rectoSubtitle: 'Part II: Cross-Class Voters, Big Business Funding & Fear of the KPD', rectoAnchor: 'Flexible promises, modern flights, and brownshirt parades united Protestant middle classes, indebted farmers, and tycoons terrified of a 100-seat KPD.', densityClass: 'spread-density-medium' },
  { num: 7, ktCode: 'Part 2.3', ktGroup: 'PART 2: DEPRESSION (1929–1934)', title: 'Backstairs Intrigue — Von Papen, Hindenburg & Hitler as Chancellor', shortTitle: 'Backstairs Intrigue (Jan 1933)', enquiryQuestion: 'Why was Adolf Hitler appointed Chancellor on 30 January 1933 when Nazi votes had just fallen?', versoSubtitle: 'Part I: July 1932 Peak (230), Papen Deadlock & November Dip (196 Seats)', rectoSubtitle: 'Part II: Schleicher’s Failure, Cologne Deal & 30 January 1933 Cabinet', rectoAnchor: 'Stalled short of a majority and broke after November 1932, Hitler entered office only because vengeful Franz von Papen fooled Hindenburg.', densityClass: 'spread-density-medium' },
  { num: 8, ktCode: 'Part 2.4', ktGroup: 'PART 2: DEPRESSION (1929–1934)', title: 'Establishing Dictatorship — Fire, Enabling Act & Long Knives', shortTitle: 'Enabling Act & Long Knives', enquiryQuestion: 'How did Adolf Hitler convert a weak coalition Chancellorship into absolute dictatorship in eighteen months?', versoSubtitle: 'Part I: Reichstag Fire Decree, Enabling Act (444–94) & Gleichschaltung', rectoSubtitle: 'Part II: Night of the Long Knives (June 1934), Führer & Army Oath', rectoAnchor: 'Combining emergency decrees, one-party Gleichschaltung, and the June 1934 SS purge of Röhm’s SA secured total military loyalty as Führer.', densityClass: 'spread-density-medium' },
  { num: 9, ktCode: 'Part 3.1', ktGroup: 'PART 3: NAZI GERMANY (1933–1945)', title: 'Economic Changes, Living Standards & Impact of the Second World War', shortTitle: 'Nazi Economy & Total War', enquiryQuestion: 'Did Nazi economic policies genuinely improve German lives between 1933 and May 1945?', versoSubtitle: 'Part I: Autobahns, RAD, Schacht, Four-Year Plan & DAF / KdF Workers', rectoSubtitle: 'Part II: Wartime Rationing, 1943 Total War, Bombing & Eastern Refugees', rectoAnchor: 'Pre-war rearmament and KdF perks won real gratitude before 1939—until Hitler’s war brought rationing, 7m forced workers, firestorms, and ruin.', densityClass: 'spread-density-medium' },
  { num: 10, ktCode: 'Part 3.2', ktGroup: 'PART 3: NAZI GERMANY (1933–1945)', title: 'Social Policy — Women, Youth, Education & Christian Churches', shortTitle: 'Women, Youth & Churches', enquiryQuestion: 'How completely did the Nazis reshape women’s lives, youth, schools, and Christian churches?', versoSubtitle: 'Part I: Kinder, Küche, Kirche, Wartime Reversal, Curriculum & HJ / BDM', rectoSubtitle: 'Part II: 1933 Concordat, Reich Church & Niemöller’s Confessional Church', rectoAnchor: 'War needs overturned early gender rules while bored teenagers and brave churchmen like Niemöller and Galen proved Nazi control had real limits.', densityClass: 'spread-density-medium' },
  { num: 11, ktCode: 'Part 3.3', ktGroup: 'PART 3: NAZI GERMANY (1933–1945)', title: 'Racial Policy & Persecution — Eugenics, Nuremberg & Final Solution', shortTitle: 'Persecution & Final Solution', enquiryQuestion: 'How did Nazi racial policies escalate from 1933 boycotts into the wartime Final Solution?', versoSubtitle: 'Part I: Eugenics/T4, Minorities, 1933 Boycotts, Nuremberg & Kristallnacht', rectoSubtitle: 'Part II: Polish Ghettos, Einsatzgruppen, Wannsee (1942) & Death Camps', rectoAnchor: 'State-backed discrimination and November 1938 violence widened during wartime conquest into Wannsee’s industrial murder of six million Jews.', densityClass: 'spread-density-medium' },
  { num: 12, ktCode: 'Part 3.4', ktGroup: 'PART 3: NAZI GERMANY (1933–1945)', title: 'Control, Propaganda, the Police State & German Opposition', shortTitle: 'Police State & Resistance', enquiryQuestion: 'How did terror and propaganda enforce Nazi rule, and why did German opposition fail to topple Hitler?', versoSubtitle: 'Part I: Himmler’s SS, Gestapo Informers, Goebbels’s Radio & 1936 Olympics', rectoSubtitle: 'Part II: Edelweiss Pirates, Swing Youth, Bonhoeffer, White Rose & July Plot', rectoAnchor: 'Fear of Gestapo informers and seductive propaganda isolated brave resisters from Sophie Scholl to Stauffenberg until Allied victory in May 1945.', densityClass: 'spread-density-medium' },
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
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'aqa_8145_germany.json'), 'utf8'),
  );
  const ktTitles = [
    'Germany and the Growth of Democracy, 1890–1929',
    'Germany and the Depression, 1929–1934',
    'The Experiences of Germans under the Nazis, 1933–1945',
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
  // Refine accent palette to deep slate-navy + crimson-gold for AQA Germany 1890-1945
  const themedStyle = styleMatch[0].replace(
    '</style>',
    `
    :root { --accent-primary: #1e3a5f; --accent-dark: #0f172a; --accent-gold: #b45309; }
    .front-cover { background: linear-gradient(160deg, #0f172a 0%, #1e293b 55%, #1e3a5f 100%) !important; }
    .cover-spec-pill { background: #b45309 !important; color: #fff !important; }
    .inside-kt-header, .spine-header-strip, .quiz-top-masthead { border-color: #1e3a5f !important; }
    .ikt-badge, .isr-code, .block-ref, .eq-badge, .anchor-badge { background: #1e3a5f !important; color: #ffffff !important; border-radius: 3px; }
    .isr-code { padding: 1.5px 6px !important; font-weight: 800 !important; }
    .ikt-badge { padding: 2px 7px !important; font-weight: 800 !important; }
    .block-header, .block-header *, .sec-head, .sec-head *, .block-title { text-align: left !important; }
    .masthead-title, .masthead-badge, .cover-spec-pill, .cover-hero-caption, .cover-synopsis-badge, .cover-synopsis-tag { font-size: 7.6pt !important; }
    .cover-hero-caption { padding: 2.5px 7px !important; line-height: 1.2 !important; }
    .cover-synopsis-body p { font-size: 9.0pt !important; line-height: 1.32 !important; }
    .qtm-title-group p, .qtm-badge, .quiz-instructions-banner, .quiz-card-title, .quiz-card-range, .quiz-q-item { font-size: 7.5pt !important; }
    .quiz-instructions-banner { padding: 1.5mm 3mm !important; line-height: 1.24 !important; margin-bottom: 1.6mm !important; }
    .quiz-grid { gap: 2.2mm 10px !important; }
    .quiz-card { padding: 1.8mm 2.8mm !important; }
    .quiz-card-head { margin-bottom: 1mm !important; padding-bottom: 0.6mm !important; gap: 6px !important; }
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

function buildAqaGermanyTextbookHtml() {
  const unitData = loadUnitData();
  const { styleBlock, scriptBlock } = extractTemplateParts();
  const coverImgData = getBase64Image('/images/aqa_germany/unit_cover_germany_democracy_dictatorship.jpg');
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
      const rawTitle = String(b.heading || b.theme_heading || b.title || (spStages[bIdx] && spStages[bIdx].title) || 'Section')
        .replace(/^\d+\.\s*/, '')
        .trim();
      const date = b.period || (spStages[bIdx] && spStages[bIdx].date) || '';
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
        <span class="rh-left">GERMANY, 1890&ndash;1945: DEMOCRACY &amp; DICTATORSHIP &bull; ${config.ktGroup}</span>
        <span class="rh-right">${config.ktCode} &bull; PART I</span>
      </header>
      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${config.ktCode} &bull; ENQUIRY ${String(num).padStart(2, '0')} &bull; AQA 8145/1A/B</span>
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
        <span>HistoryStep &bull; Germany, 1890&ndash;1945 (AQA 8145/1A/B) &bull; Enquiry ${String(num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page ${config.densityClass}" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span class="rh-left">GERMANY, 1890&ndash;1945: DEMOCRACY &amp; DICTATORSHIP</span>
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
        <span>HistoryStep &bull; Germany, 1890&ndash;1945 (AQA 8145/1A/B) &bull; Enquiry ${String(num).padStart(2, '0')} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  const quizCardsConfig = [
    { num: 1, range: 'pp. 4–7 • Enq 01–02', title: 'KAISER, NAVY LAWS & 1918', qKey: 'card1' },
    { num: 2, range: 'pp. 8–11 • Enq 03–04', title: 'VERSAILLES, 1923 & STRESEMANN', qKey: 'card2' },
    { num: 3, range: 'pp. 12–15 • Enq 05–06', title: 'DEPRESSION & HITLER’S APPEAL', qKey: 'card3' },
    { num: 4, range: 'pp. 16–19 • Enq 07–08', title: 'ENABLING ACT & LONG KNIVES', qKey: 'card4' },
    { num: 5, range: 'pp. 20–23 • Enq 09–10', title: 'ECONOMY, WOMEN & YOUTH', qKey: 'card5' },
    { num: 6, range: 'pp. 24–27 • Enq 11–12', title: 'TERROR & RESISTANCE', qKey: 'card6' },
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
  <title>Germany, 1890–1945: Democracy and Dictatorship &bull; 28-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  ${styleBlock}
</head>
<body>
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead" data-department-name="The History Department">
      <span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span>
      <span class="masthead-badge">KEY STAGE 4 &bull; AQA GCSE PAPER 1A (8145/1A/B)</span>
    </header>
    <div class="cover-title-group">
      <span class="cover-spec-pill">1890 – 1945 &bull; AQA GCSE (9–1) History Paper 1 Section A (8145/1A/B)</span>
      <h1>Germany, 1890–1945</h1>
      <p>Democracy and Dictatorship &bull; Kaiser Wilhelm II &bull; Weimar Republic &bull; Great Depression &bull; Nazi Rule, War &amp; Resistance</p>
    </div>
    <div style="display: grid; grid-template-columns: 82mm 1fr; gap: 10px; align-items: stretch; margin-bottom: 3.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom: 0; display: flex; flex-direction: column;">
        <div class="cover-hero-img-box" style="height: 58mm; background: #0f172a; overflow: hidden;">
          <img src="${coverImgData}" alt="Ordinary German citizens demonstrating in Berlin in December 1918 beneath a banner supporting the new Ebert-Scheidemann republic against political terror" style="object-fit: cover; object-position: center 38%; width: 100%; height: 100%;">
        </div>
        <div class="cover-hero-caption" style="flex: 1; display: flex; align-items: center;">
          Plate I: Berlin citizens rally in December 1918 beneath a banner reading “For the Ebert-Scheidemann Government, Against Terror!” (Public Domain) — ordinary Germans navigating fifty-five years between democracy and dictatorship.
        </div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom: 0; justify-content: center;">
        <div class="cover-synopsis-header">
          <span class="cover-synopsis-badge">HISTORICAL OVERVIEW &bull; 1890–1945</span>
          <span class="cover-synopsis-tag">EMPIRE, DEMOCRACY &amp; DICTATORSHIP</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            Between 1890 and 1945, ordinary Germans lived through three radically different states: Kaiser Wilhelm II’s industrial empire of Prussian militarism and naval rivalry, the bold democratic experiment of the Weimar Republic born amid 1918 defeat and hyperinflation, and Adolf Hitler’s violent twelve-year Third Reich.
          </p>
          <p>
            Across twelve narrative enquiries, trace how Stresemann’s fragile recovery shattered after the 1929 Wall Street Crash, how conservative backstairs intrigue made Hitler Chancellor in January 1933, and how Nazi economic control, propaganda, racial genocide, Total War, and courageous German resistance unfolded up to surrender in May 1945.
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
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 1A (8145/1A/B)</span>
      <span class="header-right">INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>
    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 12 Canonical Enquiries (Parts 1–3) &bull; AQA 8145/1A/B</p>
      </div>
      <span class="ichs-badge">AQA Specification Word-Lock</span>
    </div>
    <div class="inside-cover-content">${insideCoverHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Germany, 1890&ndash;1945 (AQA 8145/1A/B) &bull; Course Specification Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 1A (8145/1A/B)</span>
      <span class="header-right">CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>
    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>16 Defining Turning Points &amp; Causal Dominoes (1890–1945) &bull; Advance Organiser</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>
    <div class="spine-container">${milestoneItemsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Germany, 1890&ndash;1945 (AQA 8145/1A/B) &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  ${spreadsHtml}

  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; Germany, 1890–1945: Democracy and Dictatorship</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>
    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work systematically with a study partner or complete solo in your revision notebook. Each topic card targets 10 core specification facts, individuals, and turning points explained across the 12 narrative spreads. <em>(Zero answers printed.)</em>
    </div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Germany, 1890&ndash;1945 (AQA 8145/1A/B) &bull; Master Knowledge Retrieval Quiz</span>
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
      key: 'aqa_germany_KT1',
      editionId: 'KT1',
      lessonIndices: [0, 1, 2, 3],
      period: '1890–1929',
      accent: '#0369a1', accentDark: '#0c4a6e', accentSoft: '#e0f2fe', accentTint: '#f0f9ff', secondary: '#b45309',
      coverTitle: 'Growth of Democracy',
      coverSubtitle: 'Kaiser Wilhelm II, WWI Collapse, Versailles, 1923 Hyperinflation & Stresemann',
      heroImage: '/images/aqa_germany/l01_banner_imperial_reichstag_1900.jpg',
      heroCaption: 'The Berlin Reichstag Parliament and Brandenburg Gate on an 1898 colour postcard (Public Domain) — focal point of Germany’s struggle for democracy.',
      synopsis: 'Examine Kaiser Wilhelm II’s imperial rule, industrialisation, rising SPD socialism, and five Navy Laws before tracing how First World War collapse, the Kiel Mutiny, Versailles, 1923 hyperinflation, and Gustav Stresemann’s Dawes and Locarno diplomacy shaped Weimar democracy.',
      milestones: MILESTONE_SPINE.slice(0, 6).concat([
        { date: 'Nov 1923', title: 'Rentenmark Stabilises Currency & Munich Putsch Fails', desc: 'Stresemann and Schacht end hyperinflation with the Rentenmark while Bavarian police crush Hitler’s Beer Hall Putsch.' },
        { date: '1925–1929', title: 'Locarno Pact, League of Nations & Bauhaus Modernism', desc: 'Cooperative diplomacy wins international respect and Berlin leads European arts, yet farmers struggle and Hindenburg sits as President.' },
      ]).map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [0, 1, 2, 3, 4, 5],
    },
    {
      key: 'aqa_germany_KT2',
      editionId: 'KT2',
      lessonIndices: [4, 5, 6, 7],
      period: '1929–1934',
      accent: '#b45309', accentDark: '#78350f', accentSoft: '#fef3c7', accentTint: '#fffbeb', secondary: '#1e3a5f',
      coverTitle: 'Germany & the Depression',
      coverSubtitle: 'Wall Street Crash, 6 Million Jobless, Hitler’s Appeal, Backstairs Intrigue & Dictatorship',
      heroImage: '/images/aqa_germany/l05_banner_berlin_bank_run_1931.jpg',
      heroCaption: 'Anxious Berlin depositors crowd outside a savings bank during the July 1931 banking collapse (Bundesarchiv, CC BY-SA 3.0 DE).',
      synopsis: 'Trace how the 1929 Wall Street Crash triggered six million jobless and government by Article 48, why voters backed Hitler and feared the KPD, how Papen’s January 1933 backstairs deal appointed Hitler Chancellor, and how the Fire Decree, Enabling Act, and Night of the Long Knives ended democracy.',
      milestones: [
        MILESTONE_SPINE[6],
        MILESTONE_SPINE[7],
        MILESTONE_SPINE[8],
        MILESTONE_SPINE[9],
        MILESTONE_SPINE[10],
        { date: 'July 1931', title: 'Danat Bank Collapse & Banking Crisis', desc: 'Major German banks shut their doors as recalled American credit wipes out savings and boosts extremist votes.' },
        { date: 'Nov 1932', title: 'Nazi Seat Dip to 196 & Party Financial Crisis', desc: 'Nazis lose two million votes and face bankruptcy—proving Hitler did not win power solely through the ballot box.' },
        { date: '2 Aug 1934', title: 'Death of Hindenburg & Personal Army Oath to Führer', desc: 'Merging Chancellor and President, Hitler receives the personal oath of obedience from every German soldier.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [6, 7, 8, 9, 10, 11],
    },
    {
      key: 'aqa_germany_KT3',
      editionId: 'KT3',
      lessonIndices: [8, 9, 10, 11],
      period: '1933–1945',
      accent: '#991b1b', accentDark: '#7f1d1d', accentSoft: '#fee2e2', accentTint: '#fef2f2', secondary: '#1e3a5f',
      coverTitle: 'Life Under the Nazis',
      coverSubtitle: 'Economy & Total War, Women & Youth, Racial Persecution, Police State & Resistance',
      heroImage: '/images/aqa_germany/l12_banner_august_landmesser_1936.jpg',
      heroCaption: 'Hamburg shipyard workers in June 1936: amid mass salutes, a solitary worker crosses his arms in silent refusal (Public Domain).',
      synopsis: 'Evaluate Nazi economic recovery alongside wartime rationing, bombing, and forced labour; examine changing policies toward women, youth, and churches; trace racial persecution from eugenics and Kristallnacht to the Final Solution; and weigh police terror against German resistance.',
      milestones: [
        MILESTONE_SPINE[11],
        MILESTONE_SPINE[12],
        MILESTONE_SPINE[13],
        MILESTONE_SPINE[14],
        MILESTONE_SPINE[15],
        { date: '9–10 Nov 1938', title: 'Kristallnacht Pogrom & 30,000 Jewish Men Jailed', desc: 'SA and SS squads burn over 250 synagogues and wreck 7,500 shops; 10,000 Jewish children escape via the Kindertransport.' },
        { date: 'Feb 1943', title: 'White Rose Leaflets & Execution of Sophie & Hans Scholl', desc: 'Munich university students distribute anti-Nazi leaflets exposing mass murder before execution by the People’s Court.' },
        { date: '20 Jul 1944', title: 'Colonel Stauffenberg’s July Bomb Plot Fails', desc: 'A briefcase bomb at Wolf’s Lair fails to kill Hitler; Gestapo reprisals execute around 5,000 suspected plotters.' },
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
      unitId: 'aqa_germany',
      editionId: kc.editionId,
      template: '12p_4spreads',
      lessonIndices: kc.lessonIndices,
      htmlNames: [`textbook_${kc.editionId}_PUBLISHER.html`, `textbook_${kc.editionId}.html`],
      pdfName: `aqa_germany_textbook_${kc.editionId}.pdf`,
      seriesKicker: `AQA GCSE (9–1) HISTORY · PAPER 1A (8145/1A/B) · PART ${kc.editionId.slice(2)}`,
      unitKicker: `GERMANY, 1890–1945 · ${kc.editionId} (${kc.period})`,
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
  console.log('🏛️ COMPILING 28-PAGE MASTER TEXTBOOK + 3x 12p PART TEXTBOOKS (AQA 8145/1A/B)');
  console.log('======================================================================\n');

  const unitData = loadUnitData();
  const htmlContent = buildAqaGermanyTextbookHtml();
  const htmlOutputDir = path.join(ROOT_DIR, 'public', 'units', 'aqa_germany');
  const rootHtmlOutputDir = path.join(ROOT_DIR, 'units', 'aqa_germany');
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
    printSpaceAuditReport(auditResults, 'aqa_germany/textbook_UNIFIED.html');
    if (auditResults.hasErrors) {
      throw new Error('AQA Germany 28-page Master Textbook reprographic audit failed');
    }

    for (const pNum of [1, 2, 3, 4, 28]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_germany_tb_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }

    const pdfPath = path.join(pdfOutputDir, 'aqa_germany_textbook.pdf');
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
      for (const ktKey of ['aqa_germany_KT1', 'aqa_germany_KT2', 'aqa_germany_KT3']) {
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

module.exports = { buildAqaGermanyTextbookHtml, main };
