/**
 * scripts/render_cie_20c_core_28page_master_textbook.cjs
 *
 * Compiles BOTH:
 *  1. Unified 28-Page Master Classroom Textbook -> `public/pdfs/cie_20c_core_textbook.pdf`
 *     (Page 1 Cover, Page 2 Spec Directory, Page 3 Zero-Maps 16-Milestone Spine,
 *      Pages 4–27 12 Pure Narrative Spreads, Page 28 60-Q Retrieval Quiz)
 *  2. 3 x 12-Page Slim Booklet Textbooks -> `public/pdfs/cie_20c_core_textbook_KT1..KT3.pdf`
 *     via `compile_master_textbook.cjs` (`12p_4spreads`, in-memory registry)
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');
const { TEXTBOOK_UNIT_REGISTRY } = require('./components/master_textbook_registry.cjs');

function loadCiePatchedCompileUnit() {
  const cmtPath = path.join(__dirname, 'compile_master_textbook.cjs');
  const src = fs
    .readFileSync(cmtPath, 'utf8')
    .replace(
      'HistoryStep · Independent Publication for Pearson Edexcel GCSE (Not Endorsed by Pearson)',
      'HistoryStep · Independent Publication for Cambridge IGCSE 0470/0977 (Not Endorsed by Cambridge)',
    );
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', '__dirname', '__filename', src);
  fn(require, mod, mod.exports, __dirname, cmtPath);
  return mod.exports.compileUnit;
}
const compileUnit = loadCiePatchedCompileUnit();

const ROOT_DIR = path.resolve(__dirname, '..');
const UNIT_ID = 'cie_20c_core';
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\fc0eacf3-170c-4629-8dd7-1e7f0c9e55c8\\scratch\\print_previews';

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

const MILESTONE_SPINE = [
  { date: 'Jan–Jun 1919', title: 'Paris Peace Conference & Big Three Motives', desc: 'Wilson’s Fourteen Points, Clemenceau’s security demands, and Lloyd George’s trading realism collide without defeated Germany in the room.' },
  { date: '28 Jun 1919', title: 'Signing of the Treaty of Versailles', desc: 'Germany accepts Article 231 War Guilt, £6.6bn reparations, a 100,000-man army, demilitarised Rhineland, 13% land loss, and banned Anschluss.' },
  { date: '1920–1923', title: 'Kapp Putsch, Ruhr Crisis & Hyperinflation', desc: 'Missed reparations trigger French and Belgian entry into the Ruhr; passive resistance and printing money collapse the mark until Stresemann acts.' },
  { date: '10 Jan 1920', title: 'League of Nations Opens Without the USA', desc: 'Hampered by unanimity rules, zero standing army, and absent great powers, Geneva combines humanitarian triumphs with fragile peacekeeping.' },
  { date: '1920–1925', title: 'Vilna, Aaland Islands, Corfu & Bulgaria', desc: 'The League settles Sweden–Finland and Bulgaria–Greece swiftly, yet fails over Vilna (1920) and Mussolini’s 1923 Corfu bombardment.' },
  { date: '1929–1936', title: 'Great Depression, Manchuria & Abyssinia', desc: 'Economic collapse cripples sanctions; slow Lytton enquiry and the leaked Hoare-Laval Pact destroy collective security as Italy joins Hitler.' },
  { date: '1933–1936', title: 'Rearmament, Saar Vote & Rhineland Gamble', desc: 'Hitler unveils the Luftwaffe, wins the Saar plebiscite, signs the Naval Agreement, and re-enters the Rhineland unopposed in March 1936.' },
  { date: '1936–1938', title: 'Axis, Spanish Civil War & Austrian Anschluss', desc: 'Germany backs Franco at Guernica, builds the Axis with Italy and Japan, and absorbs Austria via a rigged 99.7% plebiscite in March 1938.' },
  { date: 'Sep 1938', title: 'Munich Agreement & Sudetenland Handover', desc: 'Chamberlain pursues appeasement, handing Czech border forts and Skoda factories to Hitler without inviting Prague or Moscow.' },
  { date: 'Aug–Sep 1939', title: 'Prague, Nazi–Soviet Pact & Outbreak of War', desc: 'Seizing non-German Czechoslovakia ends appeasement; the secret Hitler–Stalin pact clears the invasion of Poland on 1 September 1939.' },
  { date: '1945–1946', title: 'Yalta, Potsdam & the Iron Curtain', desc: 'Victory removes the shared enemy; atomic secrecy, Polish borders, salami tactics, and Churchill’s Fulton speech fracture the Grand Alliance.' },
  { date: '1947–1949', title: 'Marshall Plan, Berlin Airlift & NATO', desc: 'Truman launches containment and $13bn Marshall Aid; 324 days of Berlin flights beat Stalin’s blockade before FRG, GDR, and NATO form.' },
  { date: '1950–1953', title: 'Korean War & UN Containment in Asia', desc: 'With Moscow boycotting the UN, Truman defends South Korea; China intervenes, MacArthur is fired, and Korea remains split at the 38th Parallel.' },
  { date: 'Oct 1962', title: 'Cuban Missile Crisis: 13 Days on the Brink', desc: 'After the Bay of Pigs, U-2 photos expose Soviet missiles; Kennedy’s quarantine secures withdrawal alongside a hotline and Test Ban Treaty.' },
  { date: '1965–1975', title: 'Vietnam War, Tet Offensive & US Withdrawal', desc: 'Guerrilla warfare, Agent Orange backlash, Tet television shock, Kent State protests, and Vietnamisation end direct US combat by 1973.' },
  { date: '1956–1989', title: 'Hungary, Berlin Wall, Prague & Solidarity', desc: 'Tanks crush Nagy (1956) and Dubček (1968), yet Walesa’s Solidarity and Gorbachev’s Sinatra Doctrine clear the peaceful fall of the Wall in 1989.' },
];

function buildQuizQuestionsFromUnit(unitData) {
  const out = {};
  for (let c = 0; c < 6; c++) {
    const lA = unitData.lessons[c * 2];
    const lB = unitData.lessons[c * 2 + 1];
    const pick5 = (l) => (l.quiz || []).slice(0, 5).map((q) => String(q.question || '').trim());
    out['card' + (c + 1)] = [...pick5(lA), ...pick5(lB)];
  }
  return out;
}

function generateInsideFrontCover(unitData) {
  const specData = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'cie_0470_20c_core.json'), 'utf8'),
  );
  let html = '';
  for (let ktIdx = 0; ktIdx < 6; ktIdx++) {
    const sec = specData.sections[ktIdx];
    const pairLessons = unitData.lessons.slice(ktIdx * 2, ktIdx * 2 + 2);
    const rowsHtml = pairLessons
      .map((l, idx) => {
        const globalIdx = ktIdx * 2 + idx;
        const startP = globalIdx * 2 + 4;
        const pages = `Spread ${globalIdx + 1} &bull; pp. ${startP}–${startP + 1}`;
        const topObj = sec.topics[idx];
        const specPoint = topObj ? topObj.points.join(' • ') : l.specification_anchor;
        return `
        <div class="inside-spec-row">
          <div class="isr-header">
            <div class="isr-left">
              <span class="isr-code">${esc(l.prefix)}</span>
              <span class="isr-question">${esc(l.title.replace(/^KT\s*\d+\.\d+:\s*/, ''))}</span>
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
          <span class="ikt-badge">KT${ktIdx + 1}</span>
          <span class="ikt-title">${esc(sec.title.replace(/^Topic\s*\d+:\s*/, '').toUpperCase())}</span>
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
    :root { --accent-primary: #0f766e; --accent-dark: #0f172a; --accent-gold: #b45309; }
    .front-cover { background: linear-gradient(160deg, #0f172a 0%, #134e4a 58%, #0f766e 100%) !important; }
    .cover-spec-pill { background: #b45309 !important; color: #fff !important; }
    .inside-kt-header, .spine-header-strip, .quiz-top-masthead { border-color: #0f766e !important; }
    .ikt-badge, .qtm-badge, .shs-badge { background: #0f766e !important; color: #fff !important; }
    .spine-dot { background: #b45309 !important; border-color: #0f766e !important; }
    .spine-date { background: #0f172a !important; color: #fbbf24 !important; }
    .ikt-badge, .isr-code, .block-ref, .eq-badge, .anchor-badge { background: #0f766e !important; color: #ffffff !important; border-radius: 3px; }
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
    .inside-spec-row { padding: 3px 6px !important; }
    .inside-kt-group { margin-bottom: 4px !important; }
    .isr-blurb { font-size: 7.4pt !important; line-height: 1.24 !important; }
    .spread-stage-q { break-inside: avoid; break-before: avoid; background: #f8fafc; border-left: 2.5px solid #0f766e; padding: 3px 6.5px; margin: 4px 0 0 0; border-radius: 0 3px 3px 0; display: flex; align-items: baseline; gap: 5px; line-height: 1.24; }
    .spread-stage-q .sq-kicker { font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; letter-spacing: 0.05em; text-transform: uppercase; color: #0f766e; background: #ccfbf1; padding: 1px 4px; border-radius: 2px; flex-shrink: 0; }
    .spread-stage-q .sq-text { font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 700; color: #0f172a; line-height: 1.24; text-align: left; }
    </style>`,
  );
  const tunedScript = scriptMatch[0]
    .replace('let fs = 6.5;\n      let pad = 3.5;\n      let gap = 4.0;', 'let fs = 7.7;\n      let pad = 2.6;\n      let gap = 3.5;')
    .replace("qs.forEach(q => { q.style.fontSize = (f - 0.65).toFixed(2) + 'pt'; });", "qs.forEach(q => { q.style.fontSize = Math.max(7.5, f - 0.2).toFixed(2) + 'pt'; });")
    .replace('&& fs > 5.0)', '&& fs > 7.5)')
    .replace('let fs = 8.8;\n      while (page.scrollHeight > page.clientHeight && fs > 6.0)', 'let fs = 9.0;\n      while (page.scrollHeight > page.clientHeight && fs > 8.95)')
    .replace("'p, h2, h3, h4, .block-header, .sec-head, .block-hdr, li'", "'p, h2, h3, h4, .block-header, .sec-head, .block-hdr, .spread-stage-q, li'");
  return { styleBlock: themedStyle, scriptBlock: tunedScript };
}

function buildCie20cCoreTextbookHtml() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', `${UNIT_ID}.json`), 'utf8'));
  const { styleBlock, scriptBlock } = extractTemplateParts();
  const coverImgData = getBase64Image(unitData.cover_image);

  const coverTocHtml = unitData.lessons
    .map((l, idx) => {
      const startP = idx * 2 + 4;
      const cleanT = l.title
        .replace(/^KT\s*\d+\.\d+:\s*/, '')
        .replace(/\s*\(\d{4}(?:[–-]\d{2,4})?\)\s*$/, '');
      const eq = String(l.enquiry || l.enquiryQuestion || '').trim();
      return `
      <div class="aw-cov-enq-card" style="background: rgba(255,255,255,0.97); color: #0f172a; border-radius: 5px; border-left: 4px solid #f59e0b; padding: 6px 9px; box-shadow: 0 2px 6px rgba(0,0,0,0.22); display: flex; flex-direction: column; justify-content: center;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
          <div style="display:flex; align-items:flex-start; gap:5px; min-width:0; flex:1;">
            <span style="background:#0f766e; color:#ffffff; font-family:var(--font-sans); font-size:7.6pt; font-weight:800; padding:1.5px 5px; border-radius:3px; letter-spacing:0.3px; white-space:nowrap; flex-shrink:0; margin-top:1px;">${esc(l.prefix)}</span>
            <span class="aw-cov-enq-title" style="font-family:var(--font-sans); font-size:9.1pt; font-weight:800; color:#0f172a; line-height:1.18;">${esc(cleanT)}</span>
          </div>
          <span style="font-family:var(--font-sans); font-size:8.0pt; font-weight:800; color:#0f766e; white-space:nowrap; flex-shrink:0; margin-top:1px;">pp. ${startP}&ndash;${startP + 1}</span>
        </div>
        <div class="aw-cov-enq-q" style="font-family:var(--font-body); font-style:italic; font-size:8.2pt; color:#334155; line-height:1.22; margin-top:3px;">${esc(eq)}</div>
      </div>`;
    })
    .join('');

  const insideCoverHtml = generateInsideFrontCover(unitData);

  const milestoneItemsHtml = MILESTONE_SPINE.map(
    (m) => `
    <div class="spine-item">
      <div class="spine-dot"></div>
      <div class="spine-card">
        <div class="spine-card-head">
          <span class="spine-date">${esc(m.date)}</span>
          <span class="spine-title">${esc(m.title)}</span>
        </div>
        <p class="spine-desc">${esc(m.desc)}</p>
      </div>
    </div>`,
  ).join('');

  const spreadsHtml = unitData.lessons
    .map((l, idx) => {
      const versoP = idx * 2 + 4;
      const rectoP = versoP + 1;
      const blocks = l.narrative_blocks;
      const versoBlocks = blocks.slice(0, 2);
      const rectoBlocks = blocks.slice(2, 5);
      const cleanT = l.title.replace(/^KT\s*\d+\.\d+:\s*/, '');
      const wbStages = Array.isArray(l.workbook_stages) ? l.workbook_stages : [];
      const cdStages = Array.isArray(l.causal_domino_spine?.stages) ? l.causal_domino_spine.stages : [];

      const renderBlock = (b, bIdx) => {
        const rawQ = (wbStages[bIdx] && wbStages[bIdx].question) || (cdStages[bIdx] && cdStages[bIdx].question) || b.question || '';
        const q = String(rawQ).replace(/<[^>]+>/g, ' ').replace(/^["'“\s]+|["'”\s]+$/g, '').trim();
        const qHtml = q ? `<div class="spread-stage-q spread-stage-q-bottom"><span class="sq-kicker">Check</span><span class="sq-text">${esc(q)}</span></div>` : '';
        return `
      <section class="narrative-block">
        <div class="block-header">
          <span class="block-ref">Stage ${b.stage_num || bIdx + 1}</span>
          <span class="block-date">${esc(b.date)}</span>
          <h2 class="block-title">${esc(b.title)}</h2>
        </div>
        ${extractParagraphs(b.text).map((p) => `<p class="prose-p">${p}</p>`).join('\n')}
        ${qHtml}
      </section>`;
      };

      const rectoAnchor = l.narrative_blocks[4]?.desc || l.enquiry;

      const shortKtHeaders = [
        'KT1: TREATY OF VERSAILLES & PEACE TREATIES (1919–23)',
        'KT2: THE LEAGUE OF NATIONS & COLLECTIVE SECURITY (1920–36)',
        'KT3: HITLER’S FOREIGN POLICY & ROAD TO WAR (1933–39)',
        'KT4: WHO WAS TO BLAME FOR THE COLD WAR? (1945–49)',
        'KT5: US CONTAINMENT OF COMMUNISM (1950–75)',
        'KT6: USSR CONTROL OVER EASTERN EUROPE (1948–c.1989)',
      ];
      const rhKt = shortKtHeaders[Math.floor(idx / 2)] || l.prefix;

      return `
      <div class="a4-page verso textbook-page spread-density-medium" data-page="${versoP}" id="page-${versoP}">
        <header class="page-running-header">
          <span class="rh-left">CIE 0470/0977 &bull; ${esc(rhKt)}</span>
          <span class="rh-right">${esc(l.prefix)} &bull; PART I</span>
        </header>
        <div class="enquiry-title-banner">
          <div class="enquiry-meta-row">
            <span class="enquiry-badge">${esc(l.prefix)} &bull; ENQUIRY ${String(idx + 1).padStart(2, '0')} &bull; CIE 0470/0977</span>
            <span class="enquiry-subtitle-tag">${esc(versoBlocks.map((b) => b.title).join(' • '))}</span>
          </div>
          <h1 class="enquiry-main-title">${esc(cleanT)}</h1>
          <div class="enquiry-question-box">
            <span class="eq-badge">KEY ENQUIRY QUESTION</span>
            <span class="eq-text">${esc(l.enquiry)}</span>
          </div>
        </div>
        <div class="prose-body"><div class="prose-columns">${versoBlocks.map((b, i) => renderBlock(b, i)).join('\n')}</div></div>
        <footer class="page-running-footer">
          <span>HistoryStep &bull; The Twentieth Century Core, 1919&ndash;1989 (CIE 0470/0977) &bull; Enquiry ${String(idx + 1).padStart(2, '0')} Part I</span>
          <span class="page-num">Page ${versoP} / 28</span>
        </footer>
      </div>
      <div class="a4-page recto textbook-page spread-density-medium" data-page="${rectoP}" id="page-${rectoP}">
        <header class="page-running-header">
          <span class="rh-left">THE TWENTIETH CENTURY CORE, 1919&ndash;1989</span>
          <span class="rh-right">${esc(l.prefix)} &bull; PART II</span>
        </header>
        <div class="recto-header-banner">
          <div class="recto-meta-row">
            <span class="recto-part-tag">${esc(l.prefix)} PART II: CONTINUED (STAGES 3&ndash;5)</span>
            <span class="recto-subhead">${esc(rectoBlocks.map((b) => b.title).join(' • '))}</span>
          </div>
          <div class="recto-anchor-box">
            <span class="anchor-badge">KEY IDEA</span>
            <span class="anchor-text">${esc(rectoAnchor)}</span>
          </div>
        </div>
        <div class="prose-body"><div class="prose-columns">${rectoBlocks.map((b, i) => renderBlock(b, i + 2)).join('\n')}</div></div>
        <footer class="page-running-footer">
          <span>HistoryStep &bull; The Twentieth Century Core, 1919&ndash;1989 &bull; Enquiry ${String(idx + 1).padStart(2, '0')} Part II</span>
          <span class="page-num">Page ${rectoP} / 28</span>
        </footer>
      </div>`;
    })
    .join('\n');

  const quizData = buildQuizQuestionsFromUnit(unitData);
  const quizCardTitles = [
    'KT1: TREATY OF VERSAILLES (1919–23)',
    'KT2: LEAGUE OF NATIONS (1920–36)',
    'KT3: HITLER & ROAD TO WAR (1933–39)',
    'KT4: COLD WAR ORIGINS (1945–49)',
    'KT5: CONTAINMENT: KOREA/CUBA/VN',
    'KT6: EASTERN EUROPE (1956–89)',
  ];
  const quizCardsHtml = [0, 1, 2, 3, 4, 5]
    .map((c) => {
      const startP = c * 4 + 4;
      const qs = quizData['card' + (c + 1)]
        .map((q, qi) => `<li class="quiz-q-item"><span class="q-num">${c * 10 + qi + 1}.</span><span class="q-text">${esc(q)}</span></li>`)
        .join('');
      return `<div class="quiz-card"><div class="quiz-card-head"><span class="quiz-card-title">${quizCardTitles[c]}</span><span class="quiz-card-range">pp. ${startP}–${startP + 3}</span></div><ol class="quiz-card-list">${qs}</ol></div>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>The Twentieth Century Core, 1919–1989 &bull; 28-Page Master Classroom Textbook (CIE 0470/0977)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  ${styleBlock}
</head>
<body>
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead" data-department-name="The History Department">
      <span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span>
      <span class="masthead-badge">CAMBRIDGE IGCSE &bull; 0470/0977 OPTION B CORE</span>
    </header>
    <div class="cover-title-group">
      <span class="cover-spec-pill">1919 &ndash; c.1989 &bull; Cambridge IGCSE History Option B Core (2027&ndash;2029)</span>
      <h1>The Twentieth Century</h1>
      <p>International Relations since 1919 &bull; Versailles &bull; League of Nations &bull; Cold War &bull; Eastern Europe</p>
    </div>
    <div style="display: grid; grid-template-columns: 82mm 1fr; gap: 10px; align-items: stretch; margin-bottom: 3.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom: 0; display: flex; flex-direction: column;">
        <div class="cover-hero-img-box" style="height: 58mm; background: #0f172a; overflow: hidden;">
          <img src="${coverImgData}" alt="Crowds gathered along the Berlin Wall at the Brandenburg Gate in November 1989" style="object-fit: cover; object-position: center 45%; width: 100%; height: 100%;">
        </div>
        <div class="cover-hero-caption" style="flex: 1; display: flex; align-items: center;">
          Plate I: Crowds gathered along the Berlin Wall at the Brandenburg Gate, November 1989 (USAF Public Domain, U.S. National Archives).
        </div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom: 0; justify-content: center;">
        <div class="cover-synopsis-header">
          <span class="cover-synopsis-badge">HISTORICAL OVERVIEW &bull; 1919&ndash;1989</span>
          <span class="cover-synopsis-tag">SIX KEY TOPICS</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>Between 1919 and 1989, statesmen fought to build lasting peace from the ruins of two world wars. Clashing Big Three motives at Paris shaped the Treaty of Versailles and the League of Nations, until depression, aggression, and appeasement plunged Europe back into war.</p>
          <p>After 1945, rival superpowers divided Germany behind the Iron Curtain and collided in Korea, Cuba, and Vietnam. Across six Key Topics, trace how economic decay, Solidarity, and the Sinatra Doctrine finally ended Soviet control over Eastern Europe peacefully.</p>
        </div>
      </div>
    </div>
    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid rgba(245,158,11,0.75); padding-bottom:2.5px; margin-bottom:5px; font-family:var(--font-sans);">
      <span style="font-size:8.2pt; font-weight:800; color:#fbbf24; text-transform:uppercase; letter-spacing:0.7px;">Course Contents &bull; 6 Key Topics &middot; 12 Narrative Enquiries</span>
      <span style="font-size:7.8pt; font-weight:700; color:#e2e8f0; text-transform:uppercase; letter-spacing:0.5px;">Pages 4&ndash;27</span>
    </div>
    <div id="cover-enquiries-grid" style="display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; gap: 7px 9px; flex: 1; min-height: 0; align-content: stretch; margin-bottom: 2.5mm;">
      ${coverTocHtml}
    </div>
    <footer class="cover-footer-meta">
      <span>Page 1 &bull; Master Cover</span>
      <span>HistoryStep &bull; Independent Publication (Not Endorsed by Cambridge)</span>
      <span>Syllabus Directory &bull; Inside Front Cover (p. 2)</span>
    </footer>
  </div>

  <div class="a4-page inside-cover-page" id="page-2" data-page="2">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">CAMBRIDGE IGCSE HISTORY &bull; 0470/0977 OPTION B</span>
      <span class="header-right">INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>
    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 6 Key Topics &amp; 12 Enquiries (2027&ndash;2029) &bull; Zero SPaG Marks</p>
      </div>
      <span class="ichs-badge">0470/0977 Word-Lock</span>
    </div>
    <div class="inside-cover-content">${insideCoverHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; The Twentieth Century Core, 1919&ndash;1989 (CIE 0470/0977) &bull; Course Specification Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">CAMBRIDGE IGCSE HISTORY &bull; 0470/0977 OPTION B</span>
      <span class="header-right">CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>
    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>16 Defining Turning Points &amp; Causal Links (1919&ndash;1989) &bull; Pure Narrative Advance Organiser</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>
    <div class="spine-container">${milestoneItemsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; The Twentieth Century Core, 1919&ndash;1989 (CIE 0470/0977) &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  ${spreadsHtml}

  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; The Twentieth Century Core, 1919&ndash;1989 (CIE 0470/0977)</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>
    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work with a study partner or test yourself solo in your revision notebook. Each topic card covers 10 essential facts, individuals, and turning points from the 12 narrative spreads. <em>(Zero answers printed.)</em>
    </div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; The Twentieth Century Core, 1919&ndash;1989 (CIE 0470/0977) &bull; Master Knowledge Retrieval Quiz</span>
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
      key: `${UNIT_ID}_KT1`, editionId: 'KT1', lessonIndices: [0, 1, 2, 3], period: '1919–1936',
      accent: '#0f766e', accentDark: '#115e59', accentSoft: '#ccfbf1', accentTint: '#f0fdfa', secondary: '#b45309',
      coverTitle: 'Versailles & League of Nations',
      coverSubtitle: 'Big Three Motives, Treaty of Versailles, Ruhr Crisis, 1920s Peacekeeping & 1930s Failures',
      heroImage: '/images/aqa_conflict_interwar/l01_banner_big_four_paris_1919.jpg',
      heroCaption: 'Allied leaders outside the Paris Peace Conference in 1919 (Public Domain).',
      synopsis: 'Examine the clashing aims of the Big Three, terms and fairness of the Treaty of Versailles, League organisation and humanitarian triumphs, and the Great Depression, Manchuria, and Abyssinia crises.',
      milestones: MILESTONE_SPINE.slice(0, 6).concat([
        { date: '1921–1925', title: 'Nansen Passports & Humanitarian Work', desc: 'Refugees, health campaigns, ILO standards, and freeing 200,000 enslaved people in Sierra Leone.' },
        { date: 'Dec 1935', title: 'Hoare-Laval Pact Leaked', desc: 'Secret Anglo-French offer of two-thirds of Abyssinia ends faith in collective security.' },
      ]).map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [0, 1, 2, 3, 4, 6],
    },
    {
      key: `${UNIT_ID}_KT2`, editionId: 'KT2', lessonIndices: [4, 5, 6, 7], period: '1933–1949',
      accent: '#b45309', accentDark: '#78350f', accentSoft: '#fef3c7', accentTint: '#fffbeb', secondary: '#0f172a',
      coverTitle: 'Road to War & Cold War Origins',
      coverSubtitle: 'Hitler’s Aims, Appeasement, Nazi–Soviet Pact, Yalta–Potsdam & Berlin Airlift',
      heroImage: '/images/aqa_cold_war/l04_banner_berlin_airlift_tempelhof_1948.jpg',
      heroCaption: 'Berliners watching an Allied transport plane land during the 1948–49 Berlin Airlift (Public Domain).',
      synopsis: 'Trace Hitler’s dismantling of Versailles through Rhineland, Anschluss, Munich, and the Nazi–Soviet Pact; then explore how Yalta, Potsdam, salami tactics, Marshall Aid, and the Berlin Blockade locked Europe into Cold War.',
      milestones: MILESTONE_SPINE.slice(6, 12).concat([
        { date: '15 Mar 1939', title: 'German Troops Enter Prague', desc: 'Occupying non-German Czechoslovakia destroys appeasement and triggers Britain’s Polish guarantee.' },
        { date: 'Apr 1949', title: 'NATO Alliance Created', desc: 'Twelve Western states pledge mutual defence before FRG and GDR formally split Germany.' },
      ]).map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [7, 8, 9, 10, 11, 1],
    },
    {
      key: `${UNIT_ID}_KT3`, editionId: 'KT3', lessonIndices: [8, 9, 10, 11], period: '1948–1989',
      accent: '#1d4ed8', accentDark: '#1e3a8a', accentSoft: '#dbeafe', accentTint: '#eff6ff', secondary: '#b91c1c',
      coverTitle: 'Containment & Eastern Europe',
      coverSubtitle: 'Korea, Cuban Missile Crisis, Vietnam, Hungary, Prague, Solidarity & Fall of the Wall',
      heroImage: '/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg',
      heroCaption: 'Crowds gathered along the Berlin Wall at the Brandenburg Gate, November 1989 (USAF Public Domain).',
      synopsis: 'Assess US containment in Korea, Cuba, and Vietnam; then investigate Hungary (1956), the Berlin Wall (1961), the Prague Spring (1968), Solidarity in Poland, Gorbachev’s reforms, and the peaceful collapse of 1989.',
      milestones: MILESTONE_SPINE.slice(12, 16).concat([
        { date: '13 Aug 1961', title: 'Berlin Wall Built Overnight', desc: 'East Germany seals the escape hatch after 2.7 million citizens flee west.' },
        { date: 'Aug 1968', title: 'Prague Spring Crushed by Tanks', desc: 'Brezhnev Doctrine justifies Warsaw Pact invasion ending Dubček’s reforms.' },
        { date: 'Aug 1980', title: 'Solidarity Founded in Poland', desc: 'Lech Walesa unites ten million workers in the Soviet bloc’s first free union.' },
        { date: '9 Nov 1989', title: 'Fall of the Berlin Wall', desc: 'Peaceful crowds surge past border guards as Soviet control collapses.' },
      ]).map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [12, 13, 14, 15, 16, 17],
    },
  ];

  for (const kc of ktConfigs) {
    const terms = kc.lessonIndices.flatMap((li) => unitData.lessons[li].vocab.slice(0, 2)).map((v) => ({
      term: v.term, def: v.definition,
    }));
    const figures = kc.figIdx.map((fi) => {
      const f = unitData.key_individuals[fi];
      return { name: f.name, role: String(f.role || '').slice(0, 28).trim(), detail: f.significance };
    });

    TEXTBOOK_UNIT_REGISTRY[kc.key] = {
      key: kc.key,
      unitId: UNIT_ID,
      editionId: kc.editionId,
      template: '12p_4spreads',
      lessonIndices: kc.lessonIndices,
      htmlNames: [`textbook_${kc.editionId}_PUBLISHER.html`, `textbook_${kc.editionId}.html`],
      pdfName: `${UNIT_ID}_textbook_${kc.editionId}.pdf`,
      seriesKicker: `CAMBRIDGE IGCSE (0470/0977) · OPTION B CORE · ${kc.editionId}`,
      unitKicker: `20TH CENTURY CORE, 1919–1989 · ${kc.editionId} (${kc.period})`,
      coverTitle: kc.coverTitle,
      coverSubtitle: kc.coverSubtitle,
      period: kc.period,
      accent: kc.accent, accentDark: kc.accentDark, accentSoft: kc.accentSoft, accentTint: kc.accentTint, secondary: kc.secondary,
      heroImage: kc.heroImage, heroLayout: 'wide', heroFit: 'contain', heroBg: '#0f172a',
      heroCaption: kc.heroCaption, synopsis: kc.synopsis,
      driveTargets: [], desktopSandboxName: null,
      milestonesHeading: `Eight Defining Turning Points (${kc.period})`,
      milestonesSub: kc.coverSubtitle,
      milestones: kc.milestones,
      referencePage: {
        kicker: `SPECIFICATION DOSSIER · KEY INDIVIDUALS & TERMINOLOGY (${kc.editionId})`,
        heading: `Key Figures & Core Concepts (${kc.period})`,
        figures, terms,
      },
    };
  }
}

async function main() {
  console.log('======================================================================');
  console.log('🏛️ COMPILING 28-PAGE MASTER TEXTBOOK + 3x 12p BOOKLETS (CIE 0470/0977)');
  console.log('======================================================================\n');

  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', `${UNIT_ID}.json`), 'utf8'));
  const htmlContent = buildCie20cCoreTextbookHtml();
  const htmlOutputDir = path.join(ROOT_DIR, 'public', 'units', UNIT_ID);
  const rootHtmlOutputDir = path.join(ROOT_DIR, 'units', UNIT_ID);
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
    headless: true, executablePath: chromePath,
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
      // Floor guard so cover cards never shrink into tiny unreadable text
      document.querySelectorAll('.aw-cov-enq-title').forEach((el) => {
        const cur = parseFloat(getComputedStyle(el).fontSize);
        if (cur < 11.2) el.style.fontSize = '8.5pt';
      });
      document.querySelectorAll('.aw-cov-enq-q').forEach((el) => {
        const cur = parseFloat(getComputedStyle(el).fontSize);
        if (cur < 10.4) el.style.fontSize = '7.9pt';
      });
      if (typeof autoFitInsideCoverDirectory === 'function') autoFitInsideCoverDirectory();
      if (typeof autoFitPage3Milestones === 'function') autoFitPage3Milestones();
      if (typeof autoFitSpreadTypography === 'function') autoFitSpreadTypography();
    });

    await new Promise((r) => setTimeout(r, 700));
    const calibratedHtml = await page.content();
    fs.writeFileSync(htmlPath, calibratedHtml, 'utf8');
    fs.writeFileSync(rootHtmlPath, calibratedHtml, 'utf8');
    fs.writeFileSync(path.join(htmlOutputDir, 'textbook.html'), calibratedHtml, 'utf8');
    fs.writeFileSync(path.join(rootHtmlOutputDir, 'textbook.html'), calibratedHtml, 'utf8');

    const auditResults = await auditPageBudget(page, {
      maxPages: 28, exactPageCount: 28, footerVoidWarningThresholdPx: 45, pageSelector: '.a4-page',
    });
    printSpaceAuditReport(auditResults, `${UNIT_ID}/textbook_UNIFIED.html`);
    if (auditResults.hasErrors) {
      throw new Error('CIE 0470 28-page Master Textbook reprographic audit failed');
    }

    for (const pNum of [1, 2, 3, 4, 5, 28]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `${UNIT_ID}_tb_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }

    const pdfPath = path.join(pdfOutputDir, `${UNIT_ID}_textbook.pdf`);
    await page.pdf({
      path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true,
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
      for (const ktKey of [`${UNIT_ID}_KT1`, `${UNIT_ID}_KT2`, `${UNIT_ID}_KT3`]) {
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
  main().catch((err) => { console.error(err); process.exit(1); });
}

module.exports = { buildCie20cCoreTextbookHtml, main };
