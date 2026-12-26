/**
 * scripts/render_aqa_conflict_ww1_28page_master_textbook.cjs
 *
 * Compiles BOTH:
 *  1. Unified 28-Page Master Classroom Textbook -> `public/pdfs/aqa_conflict_ww1_textbook.pdf`
 *     (Page 1 Cover, Page 2 Spec Directory, Page 3 Zero-Maps 16-Milestone Spine,
 *      Pages 4–27 12 Pure Narrative Spreads, Page 28 60-Q Retrieval Quiz)
 *  2. 3 x 12-Page Slim Part/Key Topic Textbooks -> `public/pdfs/aqa_conflict_ww1_textbook_KT1..KT3.pdf`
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
      'HistoryStep · Independent Publication for AQA GCSE 8145/1B/A (Not Endorsed by AQA)',
    );
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', '__dirname', '__filename', src);
  fn(require, mod, mod.exports, __dirname, cmtPath);
  return mod.exports.compileUnit;
}
const compileUnit = loadAqaPatchedCompileUnit();

const ROOT_DIR = path.resolve(__dirname, '..');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\8225f17c-28b2-4961-9ed8-3501badd57e4\\scratch\\print_previews';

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
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'aqa_conflict_ww1.json'), 'utf8'));
}

const MILESTONE_SPINE = [
  { date: '1882–1894', title: 'Triple Alliance & Franco-Russian Alliance Split Europe', desc: 'Bismarck creates the 1882 Triple Alliance linking Germany, Austria-Hungary, and Italy; France and Russia sign their 1894 defensive pact, boxing Germany in.' },
  { date: '1904–1907', title: 'Britain Ends Splendid Isolation via Triple Entente', desc: 'Alarmed by German hostility, Britain settles colonial disputes with France (1904 Entente Cordiale) and Russia (1907 Triple Entente), forming two armed camps.' },
  { date: '1898–1906', title: 'Weltpolitik, German Navy Laws & HMS Dreadnought', desc: 'Kaiser Wilhelm II and Tirpitz build a North Sea battlefleet; Britain launches HMS Dreadnought (1906), igniting an intense 29-to-17 warship race by 1914.' },
  { date: '1905 & 1911', title: 'Tangier & Agadir Gunboat Moroccan Crises', desc: 'Germany twice tries to break Anglo-French ties in Morocco (Algeciras 1906 and Panther at Agadir 1911), instead cementing secret British-French naval talks.' },
  { date: '1908–1913', title: 'Bosnian Annexation Crisis & the Balkan Wars', desc: 'Austria-Hungary annexes Bosnia (1908) and humiliates Russia; after the 1912–13 Balkan Wars double Serbia’s size, Vienna vows to crush Slav nationalism.' },
  { date: '28 Jun 1914', title: 'Assassination of Archduke Franz Ferdinand at Sarajevo', desc: 'Bosnian Serb Black Hand militant Gavrilo Princip shoots Austria-Hungary’s heir; Germany issues Vienna a Blank Cheque on 5 July.' },
  { date: '28 Jul–4 Aug', title: 'July Crisis Mobilisations & Invasion of Belgium', desc: 'Austria shells Belgrade, Russia mobilises, Germany declares war on Russia and France, and Germany invades Belgium—bringing Britain into war on 4 August.' },
  { date: 'Aug–Nov 1914', title: 'Schlieffen Failure, Marne Counter-Attack & Race to the Sea', desc: 'Belgian delays at Liège, BEF fire at Mons, rapid Russian mobilisation, the Battle of the Marne, and First Ypres lock a 475-mile trench wall.' },
  { date: '1914–1917', title: 'Trench Warfare, Machine Guns & New Technology', desc: 'Barbed wire and machine guns defeat infantry waves amid mud, lice, and shell shock; armies deploy poison gas, creeping barrages, tanks, and spotter aircraft.' },
  { date: 'Feb–Nov 1916', title: 'Verdun Attrition & the Battle of the Somme', desc: 'Falkenhayn tries to bleed France white at Verdun; Haig suffers 57,470 British day-one casualties on 1 July 1916 during 420,000 Somme losses.' },
  { date: '1915–1917', title: 'Gallipoli Failure, Battle of Jutland & Atlantic Convoys', desc: 'Mustafa Kemal halts ANZAC forces at Gallipoli; Jutland pens Germany’s surface fleet while May 1917 armed convoys defeat Germany’s unrestricted U-boat campaign.' },
  { date: 'Jul–Nov 1917', title: 'Passchendaele (Third Ypres) & Liquid Flanders Mud', desc: 'Heavy shelling shatters Flemish drainage before record rain turns craters into swamps, costing 250,000 Allied casualties for Passchendaele ridge.' },
  { date: '1917–Mar 1918', title: 'Bolshevik Exit (Brest-Litovsk) & Entry of the USA', desc: 'Lenin exits via Brest-Litovsk freeing fifty German divisions, yet U-boats and the Zimmermann Telegram bring US credit and two million fresh doughboys.' },
  { date: 'Mar–Jul 1918', title: 'Ludendorff’s Spring Offensive & Second Battle of the Marne', desc: 'Stormtroopers advance forty miles across the Somme before outrunning supplies and losing 800,000 men; Foch’s Allied armies smash them at the Marne.' },
  { date: 'Aug–Oct 1918', title: 'Amiens, Hundred Days & Breaking the Hindenburg Line', desc: 'Haig and Foch use silent creeping barrages, 500 tanks, and RAF planes at Amiens (8 Aug), then breach the Hindenburg Line as Germany’s allies surrender.' },
  { date: 'Oct–11 Nov 1918', title: 'Blockade Famine, Kiel Mutiny, Abdication & Armistice', desc: 'Blockade starvation sparks the Kiel Mutiny and Berlin Revolution; Kaiser Wilhelm II abdicates on 9 November and Germany signs the Armistice on 11 November.' },
];

const ENQUIRY_EDITORIAL = [
  { num: 1, ktCode: 'Part 1.1', ktGroup: 'PART 1: CAUSES OF WWI (1894–1914)', title: 'The Alliance System: Triple Alliance, Franco-Russian Pact & Triple Entente', shortTitle: 'The Alliance System', enquiryQuestion: 'Why did two rival European alliance blocs form (1882–1907)?', versoSubtitle: 'Part I: 1882 Triple Alliance, Franco-Russian Pact & Ending Splendid Isolation', rectoSubtitle: 'Part II: Entente Cordiale, Triple Entente (1907) & Encirclement Fears', rectoAnchor: 'Dividing Europe into rival blocs turned local border quarrels into potential continental chain reactions.', densityClass: 'spread-density-medium' },
  { num: 2, ktCode: 'Part 1.2', ktGroup: 'PART 1: CAUSES OF WWI (1894–1914)', title: 'Anglo-German Rivalry: Weltpolitik, Colonial Tensions & the Naval Race', shortTitle: 'Weltpolitik & Naval Race', enquiryQuestion: 'Why did Anglo-German naval and colonial rivalry grow before 1914?', versoSubtitle: 'Part I: Kaiser’s Weltpolitik, Colonial Tensions & Tirpitz’s Navy Laws', rectoSubtitle: 'Part II: HMS Dreadnought (1906), Press Panic & Military War Plans', rectoAnchor: 'Kaiser Wilhelm II’s naval challenge threatened Britain’s Two-Power Standard while rigid army timetables removed diplomatic flexibility.', densityClass: 'spread-density-medium' },
  { num: 3, ktCode: 'Part 1.3', ktGroup: 'PART 1: CAUSES OF WWI (1894–1914)', title: 'International Crises: Morocco (1905 & 1911) and the Balkans (1908–1913)', shortTitle: 'Morocco & Balkan Crises', enquiryQuestion: 'How did Moroccan and Balkan crises bring Europe close to war?', versoSubtitle: 'Part I: Tangier (1905), Algeciras & Gunboat Panther at Agadir (1911)', rectoSubtitle: 'Part II: 1908 Bosnian Crisis, 1912–13 Balkan Wars & Slav Nationalism', rectoAnchor: 'Morocco solidified Anglo-French defence ties while Bosnia and the Balkan Wars left Austria-Hungary and Russia primed for collision.', densityClass: 'spread-density-medium' },
  { num: 4, ktCode: 'Part 1.4', ktGroup: 'PART 1: CAUSES OF WWI (1894–1914)', title: 'Outbreak of War: Sarajevo, the July Crisis & the Invasion of Belgium (1914)', shortTitle: 'Sarajevo & July Crisis', enquiryQuestion: 'Why did Sarajevo spark European war by 4 August 1914?', versoSubtitle: 'Part I: 28 June Sarajevo Shooting, German Blank Cheque & Serbian Ultimatum', rectoSubtitle: 'Part II: Secret Mobilisations, Schlieffen Plan Through Belgium & Britain Enters', rectoAnchor: 'Germany’s Blank Cheque, rapid military mobilisations, and the invasion of neutral Belgium locked Britain and Europe into general war.', densityClass: 'spread-density-medium' },
  { num: 5, ktCode: 'Part 2.1', ktGroup: 'PART 2: STALEMATE (1914–1917)', title: 'The Schlieffen Plan: Failure, the Marne & the Race to the Sea (1914)', shortTitle: 'Failure of Schlieffen Plan', enquiryQuestion: 'Why did Germany’s Schlieffen Plan fail and lock into stalemate?', versoSubtitle: 'Part I: Pre-War Design, Moltke’s Cuts, Belgian Liège Resistance & Mons', rectoSubtitle: 'Part II: 10-Day Russian Speed, Miracle of the Marne & First Ypres Trenches', rectoAnchor: 'Belgian demolition, Moltke’s troop cuts, rapid Russian speed, and Allied counter-attacks at the Marne turned mobile war into 475 miles of trenches.', densityClass: 'spread-density-medium' },
  { num: 6, ktCode: 'Part 2.2', ktGroup: 'PART 2: STALEMATE (1914–1917)', title: 'The Western Front: Trench Warfare, Attrition & New Military Technology', shortTitle: 'Trench Warfare & Tech', enquiryQuestion: 'How did trenches, wire, and weapons create a war of attrition?', versoSubtitle: 'Part I: Three-Line Trenches, Daily Misery & Defensive Machine Guns/Wire', rectoSubtitle: 'Part II: Creeping Barrages, Poison Gas, Early Tanks & Spotter Aircraft', rectoAnchor: 'Barbed wire and machine guns gave defenders dominance while artillery, gas, early tanks, and aircraft forged costly lessons.', densityClass: 'spread-density-medium' },
  { num: 7, ktCode: 'Part 2.3', ktGroup: 'PART 2: STALEMATE (1914–1917)', title: 'Key Battles on the Western Front: Verdun, the Somme & Passchendaele', shortTitle: 'Verdun, Somme & Ypres', enquiryQuestion: 'What do Verdun, Somme, and Passchendaele reveal about attrition?', versoSubtitle: 'Part I: Verdun Bleeding France White & Day One Disaster on the Somme', rectoSubtitle: 'Part II: Somme Attrition Debate & Drowning Flanders Mud at Passchendaele', rectoAnchor: 'Huge industrial offensives killed hundreds of thousands for miles of mud while steadily grinding down Germany’s veteran field army.', densityClass: 'spread-density-medium' },
  { num: 8, ktCode: 'Part 2.4', ktGroup: 'PART 2: STALEMATE (1914–1917)', title: 'The Wider War: Gallipoli (1915), Global Fronts & the War at Sea', shortTitle: 'Gallipoli & War at Sea', enquiryQuestion: 'How decisive were Gallipoli, global fronts, and the War at Sea?', versoSubtitle: 'Part I: Gallipoli Disaster (ANZAC & Mustafa Kemal) & Global Theatres', rectoSubtitle: 'Part II: Jutland (1916), Lusitania, Unrestricted U-Boats & Convoys', rectoAnchor: 'Gallipoli failed to knock out Turkey, yet Jutland preserved Britain’s starving blockade while 1917 convoys conquered U-boats.', densityClass: 'spread-density-medium' },
  { num: 9, ktCode: 'Part 3.1', ktGroup: 'PART 3: ENDING THE WAR (1917–1918)', title: 'Changes in the Allied Forces: Bolshevik Revolution & Entry of the USA (1917)', shortTitle: 'Russia Exit & US Entry', enquiryQuestion: 'How did Russia’s exit and US entry transform the war in 1917?', versoSubtitle: 'Part I: Bolshevik Revolution, Peace Promise & Treaty of Brest-Litovsk', rectoSubtitle: 'Part II: Zimmermann Telegram, $7bn US Loans & Two Million Doughboys', rectoAnchor: 'Brest-Litovsk bought Germany one spring window, while unrestricted U-boats brought crushing American finance and two million fresh troops.', densityClass: 'spread-density-medium' },
  { num: 10, ktCode: 'Part 3.2', ktGroup: 'PART 3: ENDING THE WAR (1917–1918)', title: 'Military Developments in 1918: Ludendorff’s Spring Offensive', shortTitle: '1918 Spring Offensive', enquiryQuestion: 'Why did Ludendorff’s 1918 Spring Offensive stall by July?', versoSubtitle: 'Part I: Eastern Divisions, Stormtroopers & Operation Michael (Mar 1918)', rectoSubtitle: 'Part II: Supply Exhaustion, 800k Losses, Unified Foch & Second Marne', rectoAnchor: 'Stormtrooper infiltration broke trenches temporarily before starving German units bled out against unified Allied counter-attacks.', densityClass: 'spread-density-medium' },
  { num: 11, ktCode: 'Part 3.3', ktGroup: 'PART 3: ENDING THE WAR (1917–1918)', title: 'The Allied Advance: Battle of Amiens & the Hundred Days Offensive (1918)', shortTitle: 'Amiens & Hundred Days', enquiryQuestion: 'How did combined arms break the German army in late 1918?', versoSubtitle: 'Part I: 8 August Amiens Surprise & Mature Combined-Arms Machine', rectoSubtitle: 'Part II: Rolling Hundred Days, St Quentin Canal & Collapse of Allies', rectoAnchor: 'Synchronised sound-ranging, 500 tanks, RAF aircraft, and relentless supply breached the Hindenburg Line as Germany’s allies surrendered.', densityClass: 'spread-density-medium' },
  { num: 12, ktCode: 'Part 3.4', ktGroup: 'PART 3: ENDING THE WAR (1917–1918)', title: 'Germany Surrenders: Blockade, Kiel Mutiny, Abdication & Armistice (1918)', shortTitle: 'Blockade, Mutiny & Armistice', enquiryQuestion: 'Why did Germany collapse and sign the Armistice on 11 Nov 1918?', versoSubtitle: 'Part I: Blockade Famine, Turnip Winter, Kiel Mutiny & German Revolution', rectoSubtitle: 'Part II: 9 Nov Abdication, 11 Nov Compiègne Armistice & Evaluation', rectoAnchor: 'Four years of naval blockade starvation, Hindenburg’s military collapse, and US entry converged in revolution and the 11 November Armistice.', densityClass: 'spread-density-medium' },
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
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'aqa_8145_conflict_ww1.json'), 'utf8'),
  );
  const ktTitles = [
    'The Causes of the First World War, 1894–1914',
    'The First World War: Stalemate, 1914–1917',
    'Ending the War, 1917–1918',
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
    :root { --accent-primary: #7f1d1d; --accent-dark: #0f172a; --accent-gold: #b45309; }
    .front-cover { background: linear-gradient(160deg, #0f172a 0%, #1e293b 55%, #7f1d1d 100%) !important; padding: 8mm 13mm 7mm 13mm !important; }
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
    .inside-kt-header, .spine-header-strip, .quiz-top-masthead { border-color: #7f1d1d !important; }
    .ikt-badge, .isr-code, .block-ref, .eq-badge, .anchor-badge { background: #7f1d1d !important; color: #ffffff !important; border-radius: 3px; }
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

function buildAqaConflictWw1TextbookHtml() {
  const unitData = loadUnitData();
  const { styleBlock, scriptBlock } = extractTemplateParts();
  const coverImgData = getBase64Image('/images/aqa_conflict_ww1/unit_cover_chain_of_friendship_1914.jpg');
  const insideCoverHtml = generateInsideFrontCover(unitData);
  const QUIZ_QUESTIONS = buildQuizQuestionsFromUnit(unitData);

  const coverTocHtml = ENQUIRY_EDITORIAL.map((ed, idx) => {
    const pStart = idx * 2 + 4;
    return `
      <div class="aw-cov-enq-card" style="background: rgba(255,255,255,0.97); color: #0f172a; border-radius: 4px; border-left: 3.5px solid #b45309; padding: 4px 7px; display: flex; flex-direction: column; justify-content: center;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 6px;">
          <span class="aw-cov-enq-title" style="font-family: var(--font-sans); font-size: 7.7pt; font-weight: 800; color: #0f172a;">${ed.ktCode}: ${esc(ed.shortTitle)}</span>
          <span style="font-family: var(--font-sans); font-size: 7.5pt; font-weight: 800; color: #7f1d1d; white-space: nowrap;">pp. ${pStart}–${pStart + 1}</span>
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
        <span class="rh-left">CONFLICT &amp; TENSION: THE FIRST WORLD WAR, 1894&ndash;1918 &bull; ${config.ktGroup}</span>
        <span class="rh-right">${config.ktCode} &bull; PART I</span>
      </header>
      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${config.ktCode} &bull; ENQUIRY ${String(num).padStart(2, '0')} &bull; AQA 8145/1B/A</span>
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
        <span>HistoryStep &bull; Conflict &amp; Tension, 1894&ndash;1918 (AQA 8145/1B/A) &bull; Enquiry ${String(num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page ${config.densityClass}" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span class="rh-left">CONFLICT &amp; TENSION: THE FIRST WORLD WAR, 1894&ndash;1918</span>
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
        <span>HistoryStep &bull; Conflict &amp; Tension, 1894&ndash;1918 (AQA 8145/1B/A) &bull; Enquiry ${String(num).padStart(2, '0')} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  const quizCardsConfig = [
    { num: 1, range: 'pp. 4–7 • Enquiries 01–02', title: 'ALLIANCE SYSTEM, WELTPOLITIK & NAVAL RACE', qKey: 'card1' },
    { num: 2, range: 'pp. 8–11 • Enquiries 03–04', title: 'MOROCCO, BALKANS, SARAJEVO & JULY CRISIS', qKey: 'card2' },
    { num: 3, range: 'pp. 12–15 • Enquiries 05–06', title: 'SCHLIEFFEN PLAN, TRENCHES & NEW TECHNOLOGY', qKey: 'card3' },
    { num: 4, range: 'pp. 16–19 • Enquiries 07–08', title: 'VERDUN, SOMME, PASSCHENDAELE, GALLIPOLI & SEA', qKey: 'card4' },
    { num: 5, range: 'pp. 20–23 • Enquiries 09–10', title: 'RUSSIA EXIT, US ENTRY & 1918 SPRING OFFENSIVE', qKey: 'card5' },
    { num: 6, range: 'pp. 24–27 • Enquiries 11–12', title: 'AMIENS, HUNDRED DAYS, KIEL MUTINY & ARMISTICE', qKey: 'card6' },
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
  <title>Conflict and Tension: The First World War, 1894–1918 &bull; 28-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  ${styleBlock}
</head>
<body>
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead" data-department-name="The History Department">
      <span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span>
      <span class="masthead-badge">AQA 8145/1B/A &bull; KS4</span>
    </header>
    <div class="cover-title-group">
      <span class="cover-spec-pill">1894–1918 &bull; AQA GCSE PAPER 1B (8145/1B/A)</span>
      <h1>Conflict and Tension</h1>
      <p>The First World War, 1894–1918 &bull; Causes &amp; Crises &bull; Trench Stalemate &bull; 1918 Victory &amp; Armistice</p>
    </div>
    <div style="display: grid; grid-template-columns: 82mm 1fr; gap: 10px; align-items: stretch; margin-bottom: 3.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom: 0; display: flex; flex-direction: column;">
        <div class="cover-hero-img-box" style="height: 48mm; background: #0f172a; overflow: hidden;">
          <img src="${coverImgData}" alt="1914 political cartoon A Threatening Situation or Chain of Friendship depicting rival alliances" style="object-fit: cover; object-position: center 40%; width: 100%; height: 100%;">
        </div>
        <div class="cover-hero-caption" style="flex: 1; display: flex; align-items: center;">
          Plate I: Nelson Harding’s July 1914 political cartoon “The Chain of Friendship” (Public Domain) — tracing how rival European alliances turned a regional Balkan spark into world war.
        </div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom: 0; justify-content: center;">
        <div class="cover-synopsis-header">
          <span class="cover-synopsis-badge">OVERVIEW &bull; 1894–1918</span>
          <span class="cover-synopsis-tag">CAUSES, STALEMATE &amp; ARMISTICE</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            Between 1894 and 1918, rival European alliance blocs, Kaiser Wilhelm II’s naval race, and crises in Morocco and the Balkans pushed the great powers into catastrophe after the 1914 Sarajevo shooting.
          </p>
          <p>
            Across twelve narrative enquiries, follow how the Schlieffen Plan collapsed into four years of trench attrition at Verdun, the Somme, Passchendaele, and Gallipoli—until sea power, American entry, and 1918 combined-arms offensives forced the November Armistice.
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
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 1B (8145/1B/A)</span>
      <span class="header-right">INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>
    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 12 Canonical Enquiries (Parts 1–3) &bull; AQA 8145/1B/A</p>
      </div>
      <span class="ichs-badge">AQA Specification Word-Lock</span>
    </div>
    <div class="inside-cover-content">${insideCoverHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Conflict &amp; Tension, 1894&ndash;1918 (AQA 8145/1B/A) &bull; Course Specification Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 1B (8145/1B/A)</span>
      <span class="header-right">CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>
    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>16 Defining Turning Points &amp; Causal Dominoes (1882–1918) &bull; Advance Organiser</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>
    <div class="spine-container">${milestoneItemsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Conflict &amp; Tension, 1894&ndash;1918 (AQA 8145/1B/A) &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  ${spreadsHtml}

  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; Conflict and Tension: The First World War, 1894–1918</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>
    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work systematically with a study partner or complete solo in your revision notebook. Each topic card targets 10 core specification facts, individuals, and turning points explained across the 12 narrative spreads. <em>(Zero answers printed.)</em>
    </div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Conflict &amp; Tension, 1894&ndash;1918 (AQA 8145/1B/A) &bull; Master Knowledge Retrieval Quiz</span>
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
      key: 'aqa_conflict_ww1_KT1',
      editionId: 'KT1',
      lessonIndices: [0, 1, 2, 3],
      period: '1894–1914',
      accent: '#1d4ed8', accentDark: '#1e3a8a', accentSoft: '#dbeafe', accentTint: '#eff6ff', secondary: '#b45309',
      coverTitle: 'Causes of World War I',
      coverSubtitle: 'The Alliance System, Weltpolitik & Naval Race, Moroccan & Balkan Crises, Sarajevo & July Crisis',
      heroImage: '/images/aqa_conflict_ww1/l04_banner_sarajevo_arrest_1914.jpg',
      heroCaption: 'Bosnian Serb Black Hand assassin Gavrilo Princip arrested in Sarajevo immediately after shooting Archduke Franz Ferdinand on 28 June 1914 (Public Domain).',
      synopsis: 'Trace how the Triple Alliance and Triple Entente divided Europe, how Weltpolitik and HMS Dreadnought sharpened Anglo-German rivalry, how Moroccan and Balkan crises heightened tension, and how Sarajevo triggered general war in August 1914.',
      milestones: [
        MILESTONE_SPINE[0],
        MILESTONE_SPINE[1],
        MILESTONE_SPINE[2],
        MILESTONE_SPINE[3],
        MILESTONE_SPINE[4],
        MILESTONE_SPINE[5],
        MILESTONE_SPINE[6],
        { date: '4 Aug 1914', title: 'Britain Honours 1839 Treaty & Enters War', desc: 'When Germany invades neutral Belgium to execute the Schlieffen Plan, Britain declares war on Germany at 11:00 p.m. on 4 August 1914.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [0, 1, 2, 3, 4, 7],
    },
    {
      key: 'aqa_conflict_ww1_KT2',
      editionId: 'KT2',
      lessonIndices: [4, 5, 6, 7],
      period: '1914–1917',
      accent: '#991b1b', accentDark: '#7f1d1d', accentSoft: '#fee2e2', accentTint: '#fef2f2', secondary: '#b45309',
      coverTitle: 'The First World War: Stalemate',
      coverSubtitle: 'Failure of the Schlieffen Plan, Trench Warfare & Weapons, Verdun, Somme, Passchendaele & War at Sea',
      heroImage: '/images/aqa_conflict_ww1/l06_banner_aerial_trenches_loos_1917.jpg',
      heroCaption: 'Vertical Royal Flying Corps reconnaissance photograph (1917) showing British and German zig-zagging trenches separated by shell-torn no man’s land near Loos (Public Domain).',
      synopsis: 'Explain how the failure of the Schlieffen Plan locked a 475-mile trench wall from Belgium to Switzerland; examine trench conditions, gas, creeping barrages, tanks, and aircraft; evaluate Verdun, the Somme, and Passchendaele; and assess Gallipoli, Jutland, and Atlantic convoys.',
      milestones: [
        MILESTONE_SPINE[7],
        MILESTONE_SPINE[8],
        MILESTONE_SPINE[9],
        MILESTONE_SPINE[10],
        MILESTONE_SPINE[11],
        { date: '25 Apr 1915', title: 'British & ANZAC Forces Land at Gallipoli', desc: 'Mustafa Kemal’s Turkish defenders pin Allied landings beneath steep cliffs until complete Allied evacuation in January 1916.' },
        { date: '31 May 1916', title: 'Battle of Jutland Keeps Blockade Intact', desc: 'Germany’s High Seas Fleet inflicts heavier ship losses yet retreats to port and never risks a fleet battle again.' },
        { date: 'May 1917', title: 'Lloyd George Launches Armed Convoys', desc: 'Destroyers and depth charges slash U-boat sinkings under 1%, defeating Germany’s starvation campaign.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [5, 6, 8, 9, 10, 11],
    },
    {
      key: 'aqa_conflict_ww1_KT3',
      editionId: 'KT3',
      lessonIndices: [8, 9, 10, 11],
      period: '1917–1918',
      accent: '#047857', accentDark: '#064e3b', accentSoft: '#d1fae5', accentTint: '#ecfdf5', secondary: '#7f1d1d',
      coverTitle: 'Ending the War, 1917–1918',
      coverSubtitle: 'Bolshevik Exit, US Entry, 1918 Spring Offensive, Amiens, Hundred Days, Kiel Mutiny & Armistice',
      heroImage: '/images/aqa_conflict_ww1/l12_banner_kiel_mutiny_1918.jpg',
      heroCaption: 'German sailors rallying during the November 1918 Kiel Mutiny, igniting the German Revolution that forced Kaiser Wilhelm II’s abdication (Public Domain).',
      synopsis: 'Assess how Russia’s Bolshevik Revolution contrasted with US entry in 1917; explain why Ludendorff’s 1918 Spring Offensive stalled at the Second Marne; trace how combined-arms tactics at Amiens and the Hundred Days shattered Germany’s army; and evaluate why Germany signed the Armistice.',
      milestones: [
        MILESTONE_SPINE[12],
        MILESTONE_SPINE[13],
        MILESTONE_SPINE[14],
        MILESTONE_SPINE[15],
        { date: '16 Jan 1917', title: 'Zimmermann Telegram Spurs US War Entry', desc: 'Decoded German plot urging Mexico to attack the USA unites Congress behind Woodrow Wilson’s April 1917 war declaration.' },
        { date: '29 Sep 1918', title: 'Allied Troops Breach the Hindenburg Line', desc: 'British and Australian forces swim and bridge the St Quentin Canal as Bulgaria surrenders and Hindenburg warns defeat is near.' },
        { date: '9 Nov 1918', title: 'Kaiser Wilhelm II Abdicates & Republic Declared', desc: 'With Kiel mutineers and strikers across Berlin, Wilhelm II flees to Holland as Philipp Scheidemann proclaims a republic.' },
        { date: '11 Nov 1918', title: 'Guns Fall Silent at Compiègne', desc: 'German delegate Matthias Erzberger signs Foch’s Armistice terms inside a railway carriage, ending fighting at 11:00 a.m.' },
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
      unitId: 'aqa_conflict_ww1',
      editionId: kc.editionId,
      template: '12p_4spreads',
      lessonIndices: kc.lessonIndices,
      htmlNames: [`textbook_${kc.editionId}_PUBLISHER.html`, `textbook_${kc.editionId}.html`],
      pdfName: `aqa_conflict_ww1_textbook_${kc.editionId}.pdf`,
      seriesKicker: `AQA GCSE (9–1) HISTORY · PAPER 1B (8145/1B/A) · PART ${kc.editionId.slice(2)}`,
      unitKicker: `THE FIRST WORLD WAR, 1894–1918 · ${kc.editionId} (${kc.period})`,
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
  console.log('🏛️ COMPILING 28-PAGE MASTER TEXTBOOK + 3x 12p PART TEXTBOOKS (AQA 8145/1B/A)');
  console.log('======================================================================\n');

  const unitData = loadUnitData();
  const htmlContent = buildAqaConflictWw1TextbookHtml();
  const htmlOutputDir = path.join(ROOT_DIR, 'public', 'units', 'aqa_conflict_ww1');
  const rootHtmlOutputDir = path.join(ROOT_DIR, 'units', 'aqa_conflict_ww1');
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
    printSpaceAuditReport(auditResults, 'aqa_conflict_ww1/textbook_UNIFIED.html');
    if (auditResults.hasErrors) {
      throw new Error('AQA Conflict WWI 28-page Master Textbook reprographic audit failed');
    }

    for (const pNum of [1, 2, 3, 4, 28]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_conflict_ww1_tb_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }

    const pdfPath = path.join(pdfOutputDir, 'aqa_conflict_ww1_textbook.pdf');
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
      for (const ktKey of ['aqa_conflict_ww1_KT1', 'aqa_conflict_ww1_KT2', 'aqa_conflict_ww1_KT3']) {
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

module.exports = { buildAqaConflictWw1TextbookHtml, main };
